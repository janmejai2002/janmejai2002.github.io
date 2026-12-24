/**
 * Unit tests for the single-slot WebGPU arbiter (src/scripts/vgpu-arbiter.ts) plus
 * source-level regression guards for the compositor / GPU fixes.
 *
 * Run: node --experimental-strip-types --no-warnings --test scripts/vgpu-arbiter.test.mjs
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';
import esbuild from 'esbuild';

import { createVgpuArbiter, vgpuSupported } from '../src/scripts/vgpu-arbiter.ts';
import { PHI0, PHI1 } from '../src/lib/bowl-form.ts';

const here = dirname(fileURLToPath(import.meta.url));
const src = (p) => readFileSync(join(here, '..', 'src', p), 'utf8');

const setGlobal = (name, value) =>
  Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });

/** Installs a fake browser; returns helpers to drive it. */
function installEnv({ width = 1440, media = {}, nav = {} } = {}) {
  const observers = [];
  class FakeIO {
    constructor(cb) {
      this.cb = cb;
      this.el = null;
      this.live = true;
      observers.push(this);
    }
    observe(el) {
      this.el = el;
    }
    unobserve() {}
    disconnect() {
      this.live = false;
    }
    fire(isIntersecting, area = 1000) {
      this.cb([{ isIntersecting, intersectionRect: { width: area, height: 1 }, intersectionRatio: isIntersecting ? 1 : 0 }]);
    }
  }
  const docListeners = {};
  const doc = {
    hidden: false,
    addEventListener(type, fn) {
      (docListeners[type] ??= []).push(fn);
    },
  };
  setGlobal('navigator', { gpu: {}, deviceMemory: 8, hardwareConcurrency: 8, ...nav });
  setGlobal('innerWidth', width);
  setGlobal('document', doc);
  setGlobal('IntersectionObserver', FakeIO);
  setGlobal('matchMedia', (q) => ({
    matches: Boolean(media[q]),
    addEventListener() {},
  }));
  setGlobal('requestAnimationFrame', (cb) => {
    cb();
    return 1;
  });
  delete globalThis.__waibiVgpu;
  delete globalThis.__waibiVgpuArbiter;
  return {
    doc,
    observers,
    ioFor: (el) => observers.find((o) => o.el === el && o.live),
    visibilityChange: () => (docListeners.visibilitychange ?? []).forEach((fn) => fn()),
  };
}

/** A claim that records how many of its kind are running at once. */
function makeClaims(env, arb, defs) {
  const state = { running: new Set(), maxRunning: 0, log: [] };
  const claims = defs.map((d) => {
    const el = { name: d.id };
    const claim = {
      id: d.id,
      priority: d.priority,
      el,
      start() {
        state.running.add(d.id);
        state.maxRunning = Math.max(state.maxRunning, state.running.size);
        state.log.push(`start:${d.id}`);
        if (d.throws) throw new Error('boom');
        return () => {
          state.running.delete(d.id);
          state.log.push(`stop:${d.id}`);
        };
      },
    };
    const unregister = arb.register(claim);
    return { ...d, el, unregister };
  });
  return { state, claims, show: (id, area) => env.ioFor(claims.find((c) => c.id === id).el).fire(true, area), hide: (id) => env.ioFor(claims.find((c) => c.id === id).el).fire(false) };
}

const FIVE = [
  { id: 'bowl-studio', priority: 100 },
  { id: 'glass-dock', priority: 60 },
  { id: 'ledger-field', priority: 50 },
  { id: 'rail', priority: 40 },
  { id: 'radiance', priority: 30 },
];

test('desktop with WebGPU is supported', () => {
  installEnv();
  assert.equal(vgpuSupported(), true);
});

test('no navigator.gpu, touch, hover:none, narrow, reduced motion, low memory, low cores, Save-Data are all unsupported', () => {
  installEnv({ nav: { gpu: undefined } });
  assert.equal(vgpuSupported(), false, 'no gpu');
  installEnv({ media: { '(pointer: coarse)': true } });
  assert.equal(vgpuSupported(), false, 'coarse pointer');
  installEnv({ media: { '(hover: none)': true } });
  assert.equal(vgpuSupported(), false, 'hover none');
  installEnv({ width: 820 });
  assert.equal(vgpuSupported(), false, '<= 820px');
  installEnv({ width: 821 });
  assert.equal(vgpuSupported(), true, '821px is desktop');
  installEnv({ media: { '(prefers-reduced-motion: reduce)': true } });
  assert.equal(vgpuSupported(), false, 'reduced motion');
  installEnv({ nav: { deviceMemory: 2 } });
  assert.equal(vgpuSupported(), false, 'low memory');
  installEnv({ nav: { hardwareConcurrency: 2 } });
  assert.equal(vgpuSupported(), false, 'low cores');
  installEnv({ nav: { connection: { saveData: true } } });
  assert.equal(vgpuSupported(), false, 'saveData');
});

test('an unsupported device never registers, never observes, never starts', () => {
  const env = installEnv({ media: { '(pointer: coarse)': true } });
  const arb = createVgpuArbiter();
  const { state } = makeClaims(env, arb, FIVE);
  assert.equal(env.observers.length, 0, 'no IntersectionObserver created');
  assert.equal(state.log.length, 0, 'nothing started');
  assert.equal(arb.activeCount(), 0);
});

test('five claims all on screen: exactly one runs, the highest priority', () => {
  const env = installEnv();
  const arb = createVgpuArbiter();
  const { state, show } = makeClaims(env, arb, FIVE);
  // Legacy behaviour: all five would have started -> 5 concurrent devices.
  for (const d of [...FIVE].reverse()) show(d.id);
  assert.equal(state.maxRunning, 1, 'never more than one concurrent WebGPU canvas');
  assert.deepEqual([...state.running], ['bowl-studio']);
  assert.equal(arb.activeCount(), 1);
  assert.equal(globalThis.__waibiVgpu.active, 'bowl-studio');
  assert.equal(globalThis.__waibiVgpu.activeCount, 1);
});

test('when the winner scrolls off screen it stops and the next one takes over', () => {
  const env = installEnv();
  const arb = createVgpuArbiter();
  const { state, show, hide } = makeClaims(env, arb, FIVE);
  for (const d of FIVE) show(d.id);
  assert.deepEqual([...state.running], ['bowl-studio']);
  hide('bowl-studio');
  assert.deepEqual([...state.running], ['glass-dock']);
  hide('glass-dock');
  assert.deepEqual([...state.running], ['ledger-field']);
  for (const d of FIVE) hide(d.id);
  assert.equal(state.running.size, 0, 'everything offscreen: nothing runs');
  assert.equal(arb.activeCount(), 0);
  assert.equal(state.maxRunning, 1);
  // stop always happens before the next start
  assert.deepEqual(state.log.filter((l) => l.startsWith('stop')).length > 0, true);
  const iStop = state.log.indexOf('stop:bowl-studio');
  const iStart = state.log.indexOf('start:glass-dock');
  assert.ok(iStop !== -1 && iStop < iStart, 'old device is stopped before the new one starts');
});

test('a higher priority claim entering the viewport pre-empts the running one', () => {
  const env = installEnv();
  const arb = createVgpuArbiter();
  const { state, show, hide } = makeClaims(env, arb, FIVE);
  show('radiance');
  assert.deepEqual([...state.running], ['radiance']);
  show('bowl-studio');
  assert.deepEqual([...state.running], ['bowl-studio']);
  hide('bowl-studio');
  assert.deepEqual([...state.running], ['radiance'], 'radiance resumes once the hero leaves');
  assert.equal(state.maxRunning, 1);
});

test('hidden tab pauses the slot, returning resumes it', () => {
  const env = installEnv();
  const arb = createVgpuArbiter();
  const { state, show } = makeClaims(env, arb, FIVE);
  show('bowl-studio');
  assert.deepEqual([...state.running], ['bowl-studio']);
  env.doc.hidden = true;
  env.visibilityChange();
  assert.equal(state.running.size, 0, 'document.hidden stops the frame loop');
  env.doc.hidden = false;
  env.visibilityChange();
  assert.deepEqual([...state.running], ['bowl-studio']);
});

test('equal priority: the running claim keeps the slot (no flapping)', () => {
  const env = installEnv();
  const arb = createVgpuArbiter();
  const { state, show } = makeClaims(env, arb, [
    { id: 'rail-a', priority: 40 },
    { id: 'rail-b', priority: 40 },
  ]);
  show('rail-a', 100);
  show('rail-b', 5000);
  assert.deepEqual([...state.running], ['rail-a']);
  assert.equal(state.log.filter((l) => l.startsWith('start')).length, 1);
});

test('equal priority with nothing running: the larger on-screen area wins', () => {
  const env = installEnv();
  const arb = createVgpuArbiter();
  const { state, show } = makeClaims(env, arb, [
    { id: 'rail-a', priority: 40 },
    { id: 'rail-b', priority: 40 },
  ]);
  show('rail-a', 100);
  show('rail-b', 9000);
  env.doc.hidden = true;
  env.visibilityChange();
  assert.equal(state.running.size, 0);
  env.doc.hidden = false;
  env.visibilityChange();
  assert.deepEqual([...state.running], ['rail-b']);
});

test('unregistering the running claim stops it and promotes the next', () => {
  const env = installEnv();
  const arb = createVgpuArbiter();
  const { state, claims, show } = makeClaims(env, arb, FIVE);
  for (const d of FIVE) show(d.id);
  claims.find((c) => c.id === 'bowl-studio').unregister();
  assert.deepEqual([...state.running], ['glass-dock']);
  assert.equal(env.observers.filter((o) => o.live).length, FIVE.length - 1, 'observer disconnected');
});

test('a claim whose start() throws does not wedge the arbiter', () => {
  const env = installEnv();
  const arb = createVgpuArbiter();
  const { state, show, hide } = makeClaims(env, arb, [
    { id: 'bad', priority: 90, throws: true },
    { id: 'good', priority: 10 },
  ]);
  show('good');
  show('bad');
  assert.equal(arb.activeCount(), 0, 'failed start leaves the slot empty');
  hide('bad');
  show('good');
  assert.ok(state.maxRunning <= 2);
});

test('stopAll (pagehide) releases the slot', () => {
  const env = installEnv();
  const arb = createVgpuArbiter();
  const { state, show } = makeClaims(env, arb, FIVE);
  show('bowl-studio');
  arb.stopAll();
  assert.equal(state.running.size, 0);
  assert.equal(arb.activeCount(), 0);
});

/* ---------- source-level regression guards ---------- */

test('vgpu modules only run through the arbiter', () => {
  for (const f of ['bowl-vgpu-studio.ts', 'vgpu-glass-dock.ts', 'vgpu-ledger-field.ts', 'vgpu-radiance.ts']) {
    const s = src(`scripts/${f}`);
    assert.match(s, /vgpu-arbiter/, `${f} imports the arbiter`);
    assert.match(s, /getVgpuArbiter\(\)\.register\(/, `${f} registers a claim`);
    // init() may only be called inside the claim's start(): never at module/mount level.
    const beforeStart = s.slice(0, s.indexOf('const start'));
    assert.doesNotMatch(beforeStart, /\binit\(\)/, `${f} does not init the GPU before it is granted the slot`);
    // (the ledger field keeps one IntersectionObserver of its own, for the card reveal only)
    if (f !== 'vgpu-ledger-field.ts') assert.doesNotMatch(s, /\bIntersectionObserver\b/, `${f} leaves visibility to the arbiter`);
  }
});

test('the repeating .q card has no backdrop-filter and no resting transform', () => {
  const css = src('styles/v2-opening.css');
  const rule = css.match(/body\.v2-home \.q \{[^}]*\}/);
  assert.ok(rule, '.q rule exists');
  assert.doesNotMatch(rule[0], /backdrop-filter/);
  assert.match(rule[0], /transform:\s*none/);
});

test('no repeating or full-width glass layers are left', () => {
  const css = src('styles/v2-opening.css') + src('styles/global.css');
  assert.doesNotMatch(css, /(?<!-)backdrop-filter:\s*blur/, 'no backdrop-filter: blur(...) in the global/home stylesheets');
});

test('.bowl__3d absolute inset rule is intact', () => {
  const css = src('styles/v2-opening.css');
  assert.match(css, /\.v2-bowl-hero \.bowl__3d \{\s*position: absolute;\s*inset: 0;/);
});

test('home body class is server-rendered (no flash of unstyled home on cold load)', () => {
  assert.match(src('layouts/Base.astro'), /<body class:list=\{\[isHome && 'v2-home'\]\}>/);
});

test('vgpu-radiance stacking rule does not override .plate__gl absolute positioning', () => {
  const globalCss = src('styles/global.css');
  assert.match(
    globalCss,
    /:where\(\[data-vgpu-radiance\]\s*>\s*:not\(\.vgpu-radiance-canvas\):not\(\.plate__gl\)\)/,
    'radiance child stacking rule keeps low specificity and excludes .plate__gl'
  );
  // The look C home (Dec 2026) has no GPU plate; only check it if one returns.
  const indexHtml = src('pages/index.astro');
  if (indexHtml.includes('plate__gl')) {
    assert.match(indexHtml, /\.plate__gl\s*\{\s*position:\s*absolute;\s*inset:\s*0;/);
  }
});

test('homepage mobile layout clips horizontal overflow and hides .seam rail below 768px', () => {
  const globalCss = src('styles/global.css');
  const v2Css = src('styles/v2-opening.css');
  const threadCss = src('styles/thread.css');
  assert.match(globalCss, /html\s*\{[^}]*overflow-x:\s*clip;/);
  assert.match(v2Css, /html\.v2-page\s*\{[^}]*overflow-x:\s*clip;/);
  assert.match(v2Css, /body\.v2-home\s*\{[^}]*overflow-x:\s*clip;/);
  assert.match(v2Css, /body\.v2-home \.plate--console\s*\{[^}]*overflow-x:\s*clip;/);
  assert.match(threadCss, /@media\s*\(max-width:\s*767px\)\s*\{\s*\.seam\s*\{\s*display:\s*none;\s*\}\s*\}/);
});

test('bowlWall tiles [PHI0, PHI1] with zero circumferential gaps and foot ring stays below interior floor', () => {
  const built = esbuild.buildSync({
    entryPoints: [join(here, '..', 'src', 'lib', 'bowl-wall.ts')],
    bundle: true,
    write: false,
    platform: 'node',
    format: 'cjs',
  });
  const mod = { exports: {} };
  const req = createRequire(import.meta.url);
  new Function('require', 'module', 'exports', built.outputFiles[0].text)(req, mod, mod.exports);
  const { bowlWall, packWall } = mod.exports;

  for (const n of [20, 100, 244]) {
    const w = bowlWall(n);
    assert.equal(w.cells.length, w.capacity);
    for (const phi of [PHI0 + 0.002, PHI0 + 0.015, PHI0 + 0.05, (PHI0 + PHI1) / 2, PHI1 - 0.015, PHI1 - 0.002]) {
      let covered = 0;
      const BINS = 180;
      for (let b = 0; b < BINS; b++) {
        const u = (b + 0.5) / BINS;
        let hit = false;
        for (const poly of w.cells) {
          for (const shift of [-1, 0, 1]) {
            const uu = u + shift;
            let inside = false;
            for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
              const [xi, yi] = poly[i];
              const [xj, yj] = poly[j];
              if (((yi > phi) !== (yj > phi)) && (uu < (xj - xi) * (phi - yi) / (yj - yi) + xi)) {
                inside = !inside;
              }
            }
            if (inside) { hit = true; break; }
          }
          if (hit) break;
        }
        if (hit) covered++;
      }
      assert.equal(covered, BINS, `n=${n} phi=${phi.toFixed(4)} has ${BINS - covered} uncovered bins`);
    }
    const packed = packWall(w);
    assert.equal(packed.counts.split(',').length, w.capacity);
  }

  const gl = src('scripts/bowl-3d-gl.ts');
  assert.match(gl, /float yTop = 1\. - sqrt\(1\. - r \* r\) - \.002;/, 'foot ring top sits cleanly below bowl shell');
});
