/**
 * The bowl built from its pieces, as a thing to handle (drawn by
 * scripts/bowl-3d-gl.ts, markup in components/Bowl.astro).
 *
 *  - Drag sideways to turn it on its wheel. Let go mid-turn and it coasts.
 *  - Scroll past it (when motion is allowed) and it turns and tilts gently
 *    like a vessel on a wheel, catching the light across glaze and gold.
 *  - Rearrange between By time (chronological spiral) and By domain (5 cohesive
 *    sectors), filter/highlight any domain, Break apart into floating shards
 *    or Mend with a gold luster wave, and Spin & pick an unread piece.
 *  - Rest on a piece: it eases out of the wall, its drawing bursts out of it and
 *    reassembles as its card, which settles beside it.
 *  - Click the piece or its card to go in (scripts/bowl-warp.ts).
 *  - On a phone, a tap does what resting does; a tap on the card goes in.
 *  - Keyboard: arrows move piece to piece, Enter goes in, Escape lets go.
 *
 * The SVG pieces in the markup stay as the state the page reads and writes
 * (read, off, on, gilding), so the page and the crew work the same either way.
 */
import { createBowl3dGL, type Bowl3dGL } from './bowl-3d-gl';
import { mountBowlVgpuStudio } from './bowl-vgpu-studio';
import { mountVgpuGlassDock } from './vgpu-glass-dock';
import { warpTo } from './bowl-warp';
import type { Bowl, BowlMode, BowlOptions } from './bowl';
import { FRAME } from '../lib/bowl-form';
import { resolveColor } from '../lib/gold';

const TAU = Math.PI * 2;
const TRACK_ORDER = ['technical', 'business', 'basics', 'case-studies', 'talks'];
const norm = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeWheel = (t: number) => 1 - (1 - t) ** 4;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

const artCache = new Map<string, Promise<string | null>>();
const artFor = (slug: string) => {
  if (!artCache.has(slug))
    artCache.set(slug, fetch(`/bowl-art/${slug}.txt`).then((r) => (r.ok ? r.text() : null)).catch(() => null));
  return artCache.get(slug)!;
};

export function createBowl3d(o: BowlOptions): Bowl | null {
  const { root, reduced } = o;
  const canvas = root.querySelector<HTMLCanvasElement>('[data-bowl-3d]');
  const body = root.querySelector<HTMLElement>('[data-bowl-body]');
  const card = root.querySelector<HTMLElement>('[data-bowl-card]');
  const frameBox = card?.querySelector<HTMLElement>('.bowl__frame') ?? null;
  const artSvg = frameBox?.querySelector<SVGSVGElement>('.bowl__art') ?? null;
  const artImg = frameBox?.querySelector<HTMLImageElement>('img') ?? null;
  // Missing markup means the 3D bowl cannot run: hand back to the 2D bowl instead of throwing.
  if (!canvas || !body || !card || !frameBox || !artSvg || !artImg) return null;
  const warpEl = root.querySelector<HTMLElement>('[data-warp]');
  const inCard = <T extends Element>(s: string) => card.querySelector<T>(s)!;

  const pieces = [...root.querySelectorAll<SVGElement>('[data-shard]')].sort((a, b) => Number(a.dataset.i) - Number(b.dataset.i));
  const slugs = pieces.map((p) => p.dataset.shard!);
  const pieceTracks = pieces.map((p) => p.dataset.track ?? '');
  const trackIndices = pieceTracks.map((t) => {
    const idx = TRACK_ORDER.indexOf(t);
    return idx >= 0 ? idx : 0;
  });
  const index = new Map(slugs.map((s, i) => [s, i]));
  const isDark = o.isDark;

  // Each piece's glaze, from its theme's accent, the way the CSS mixes it.
  const glazes: [number, number, number][] = [];
  const readGlazes = () => {
    const dark = isDark();
    const host = canvas.parentElement ?? canvas;
    const floor = resolveColor(host, 'var(--glaze-in)');
    pieces.forEach((p, i) => {
      const cs = getComputedStyle(p);
      const accent = resolveColor(host, cs.getPropertyValue('--accent') || 'gray');
      const mix = parseFloat(cs.getPropertyValue(dark ? '--mix-d' : '--mix-l')) / 100 || 0.25;
      glazes[i] = [0, 1, 2].map((k) => accent[k] * mix + floor[k] * (1 - mix)) as [number, number, number];
    });
  };
  readGlazes();

  const lift = new Float32Array(pieces.length);
  const gildFrom = new Map<number, number>();
  let hovered = -1;
  let opened: string | null = null;

  let mode: BowlMode = 'time';
  let domain = 'all';
  let broken = false;
  let domainMix = 0;
  let explodeMix = 0;
  let mendWave = -1;

  let angle = 0; // degrees (user/API rotation)
  let scrollYaw = 0; // degrees (scroll-coupled rotation)
  let scrollTilt = 0; // degrees (scroll-coupled elevation tilt)
  let targetScrollYaw = 0;
  let targetScrollTilt = 0;
  let studioLightX = 0;
  let studioLightY = 0;
  const totalAngle = () => angle + scrollYaw;

  const vgpuCanvas = root.querySelector<HTMLCanvasElement>('[data-bowl-vgpu]');
  const disposeGpu: Array<() => void> = [];
  // The studio light and the dock glass go through the single-slot WebGPU arbiter
  // (vgpu-arbiter.ts): at most one canvas runs, and only while it is on screen.
  if (vgpuCanvas && !reduced) {
    disposeGpu.push(
      mountBowlVgpuStudio(vgpuCanvas, () => ({
        angle: (totalAngle() * Math.PI) / 180,
        explode: explodeMix,
        dark: isDark(),
        lightX: studioLightX,
        lightY: studioLightY,
      }))
    );
  }
  body.addEventListener(
    'pointermove',
    (e) => {
      const r = body.getBoundingClientRect();
      if (!r.width || !r.height) return;
      studioLightX = ((e.clientX - r.left) / r.width) * 2 - 1;
      studioLightY = ((e.clientY - r.top) / r.height) * 2 - 1;
    },
    { passive: true }
  );
  const controlsEl = root.querySelector<HTMLElement>('[data-bowl-controls]');
  if (controlsEl && !reduced) disposeGpu.push(mountVgpuGlassDock(controlsEl));
  window.addEventListener('pagehide', () => disposeGpu.forEach((fn) => fn()), { once: true });

  // Is the bowl on screen? The showcase spin has no business running when it is not.
  let onScreen = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      onScreen = entries.some((e) => e.isIntersecting);
    }).observe(root);
  }

  const hideCanvasForLoss = () => {
    root.classList.remove('live3d');
    root.classList.add('gl-lost');
    canvas.hidden = true;
  };

  const build = () =>
    createBowl3dGL(canvas, {
      n: pieces.length,
      counts: canvas.dataset.wallCounts ?? '',
      data: canvas.dataset.wall ?? '',
      atlas: { light: canvas.dataset.atlasLight ?? '', dark: canvas.dataset.atlasDark ?? '', cols: Number(canvas.dataset.atlasCols ?? 10) },
      isDark,
      reduced,
      glaze: (i) => glazes[i] ?? [0.8, 0.8, 0.8],
      trackIndex: (i) => trackIndices[i] ?? 0,
      state(i) {
        const c = pieces[i].classList;
        const from = gildFrom.get(i);
        return {
          read: c.contains('read'),
          lift: lift[i],
          off: c.contains('off'),
          gild: from === undefined ? -1 : Math.min(1, (performance.now() - from) / 1600),
          domainMatch: domain === 'all' || pieceTracks[i] === domain,
        };
      },
      onReady: () => {
        canvas.hidden = false;
        root.classList.remove('gl-lost');
        root.classList.add('live3d');
      },
      onContextLost: hideCanvasForLoss,
    });

  let g: Bowl3dGL | null = null;
  try {
    g = build();
  } catch (e) {
    console.warn('bowl: 3D unavailable', e);
  }
  if (!g) return null;
  let gl3 = g;

  canvas.addEventListener('webglcontextlost', hideCanvasForLoss);
  canvas.addEventListener('webglcontextrestored', () => {
    try {
      canvas.hidden = false;
      root.classList.remove('gl-lost');
      gl3 = build() ?? gl3;
      gl3.setAngle((totalAngle() * Math.PI) / 180);
      gl3.setTilt((scrollTilt * Math.PI) / 180);
      gl3.setDomainMix(domainMix);
      gl3.setExplodeMix(explodeMix);
      gl3.setMendWave(mendWave);
      gl3.setDomainFilter(domain !== 'all');
    } catch (e) {
      console.warn('bowl: 3D did not come back', e);
    }
  });

  const handlers: Record<string, ((...a: never[]) => void)[]> = {};
  const emit = (ev: string, ...a: unknown[]) => handlers[ev]?.forEach((f) => (f as (...x: unknown[]) => void)(...a));

  /* ---------- lifting pieces out of the wall ---------- */
  let liftRaf = 0;
  const target = (i: number) => (i === hovered || slugs[i] === opened ? 1 : 0);
  const liftStep = () => {
    liftRaf = 0;
    let moving = false;
    for (let i = 0; i < lift.length; i++) {
      const t = target(i);
      if (lift[i] === t) continue;
      lift[i] += (t - lift[i]) * (reduced ? 1 : 0.22);
      if (Math.abs(t - lift[i]) < 0.01) lift[i] = t;
      else moving = true;
    }
    gl3.draw();
    if (moving) liftRaf = requestAnimationFrame(liftStep);
  };
  const relift = () => {
    if (!liftRaf) liftRaf = requestAnimationFrame(liftStep);
  };

  /* ---------- morphing between Time <-> Domain and Break <-> Mend ---------- */
  let modeRaf = 0;
  const animateDomain = (to: number) => {
    cancelAnimationFrame(modeRaf);
    modeRaf = 0;
    if (reduced) {
      domainMix = to;
      gl3.setDomainMix(domainMix);
      if (opened) placeCard(opened);
      return;
    }
    const from = domainMix;
    if (Math.abs(to - from) < 0.001) return;
    const t0 = performance.now();
    const dur = 820;
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / dur);
      domainMix = from + (to - from) * easeInOut(t);
      gl3.setDomainMix(domainMix);
      if (opened) placeCard(opened);
      if (t < 1) modeRaf = requestAnimationFrame(step);
      else modeRaf = 0;
    };
    modeRaf = requestAnimationFrame(step);
  };

  let explodeRaf = 0;
  const animateExplode = (to: number) => {
    cancelAnimationFrame(explodeRaf);
    explodeRaf = 0;
    if (reduced) {
      explodeMix = to;
      mendWave = -1;
      gl3.setExplodeMix(explodeMix);
      gl3.setMendWave(-1);
      if (opened) placeCard(opened);
      return;
    }
    const from = explodeMix;
    const t0 = performance.now();
    const dur = to > from ? 880 : 1280;
    const step = (now: number) => {
      const elapsed = now - t0;
      if (to > from) {
        const t = Math.min(1, elapsed / dur);
        explodeMix = from + (to - from) * easeOut(t);
        mendWave = -1;
        gl3.setExplodeMix(explodeMix);
        gl3.setMendWave(-1);
        if (opened) placeCard(opened);
        if (t < 1) explodeRaf = requestAnimationFrame(step);
        else explodeRaf = 0;
      } else {
        // Draw shards back in over first 760ms, while a gold luster wave sweeps from 320ms..1280ms.
        const tShard = Math.min(1, elapsed / 760);
        explodeMix = from * (1 - easeInOut(tShard));
        const tWave = (elapsed - 320) / 960;
        mendWave = tWave >= 0 && tWave <= 1 ? tWave : -1;
        gl3.setExplodeMix(explodeMix);
        gl3.setMendWave(mendWave);
        if (opened) placeCard(opened);
        if (elapsed < dur) explodeRaf = requestAnimationFrame(step);
        else {
          explodeMix = 0;
          mendWave = -1;
          gl3.setExplodeMix(0);
          gl3.setMendWave(-1);
          explodeRaf = 0;
        }
      }
    };
    explodeRaf = requestAnimationFrame(step);
  };

  // Any change to a piece's state (read, dimmed, gilded) is a reason to redraw.
  new MutationObserver((list) => {
    for (const m of list) {
      const el = m.target as SVGElement;
      const i = Number(el.dataset?.i);
      if (Number.isNaN(i)) continue;
      if (el.classList.contains('gilding')) {
        if (!gildFrom.has(i)) gildFrom.set(i, performance.now());
      } else gildFrom.delete(i);
    }
    gl3.draw();
  }).observe(root.querySelector('.bowl__shards')!, { attributes: true, attributeFilter: ['class'], subtree: true });

  const repalette = () => {
    readGlazes();
    gl3.readPalette();
  };
  new MutationObserver(repalette).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', repalette);

  /* ---------- turning ---------- */
  let coast = 0;
  let tween = 0;
  let vel = 0;
  const setAngle = (next: number) => {
    const delta = next - angle;
    angle = next;
    gl3.setAngle((totalAngle() * Math.PI) / 180);
    if (opened) placeCard(opened);
    if (delta) emit('spin', totalAngle(), delta);
  };
  const stopMotion = () => {
    cancelAnimationFrame(coast);
    cancelAnimationFrame(tween);
    coast = tween = 0;
    vel = 0;
  };
  const coastFrom = (v: number) => {
    stopMotion();
    if (reduced) return;
    vel = v;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      vel *= Math.exp(-2.2 * dt);
      setAngle(angle + vel * dt);
      coast = Math.abs(vel) > 4 ? requestAnimationFrame(step) : 0;
    };
    coast = requestAnimationFrame(step);
  };

  /* ---------- scroll-reactive potter's wheel & tilt ---------- */
  let dragging = false;
  let scrollRaf = 0;
  const scrollStep = () => {
    scrollRaf = 0;
    if (reduced || dragging) return;
    const dy = targetScrollYaw - scrollYaw;
    const dt = targetScrollTilt - scrollTilt;
    if (Math.abs(dy) < 0.02 && Math.abs(dt) < 0.01) {
      scrollYaw = targetScrollYaw;
      scrollTilt = targetScrollTilt;
      gl3.setAngle((totalAngle() * Math.PI) / 180);
      gl3.setTilt((scrollTilt * Math.PI) / 180);
      if (opened) placeCard(opened);
      return;
    }
    scrollYaw += dy * 0.16;
    scrollTilt += dt * 0.16;
    gl3.setAngle((totalAngle() * Math.PI) / 180);
    gl3.setTilt((scrollTilt * Math.PI) / 180);
    if (opened) placeCard(opened);
    scrollRaf = requestAnimationFrame(scrollStep);
  };

  const updateScroll = () => {
    if (reduced || dragging) return;
    const r = root.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    if (r.bottom < -80 || r.top > vh + 80) return;
    const span = vh + r.height;
    const p = span > 0 ? Math.max(0, Math.min(1, (vh - r.top) / span)) : 0.5;
    targetScrollYaw = (p - 0.5) * 42;
    targetScrollTilt = (p - 0.5) * 7.5;
    if (!scrollRaf) scrollRaf = requestAnimationFrame(scrollStep);
  };

  if (!reduced) {
    addEventListener('scroll', updateScroll, { passive: true });
    addEventListener('resize', updateScroll, { passive: true });
    updateScroll();
  }

  /* ---------- pointer ---------- */
  const local = (e: { clientX: number; clientY: number }) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
  };
  const pxPerUnit = () => canvas.clientWidth / (2 * FRAME.x);
  let down: { id: number; x: number; y: number; from: number } | null = null;
  let justDragged = false;
  let lastPointer = 'mouse';
  let samples: { t: number; a: number }[] = [];

  canvas.addEventListener('pointerdown', (e) => {
    lastPointer = e.pointerType || 'mouse';
    if (e.button !== 0 || !e.isPrimary) return;
    stopMotion();
    down = { id: e.pointerId, x: e.clientX, y: e.clientY, from: angle };
    samples = [{ t: performance.now(), a: angle }];
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = local(e);
    gl3.setLight((p.x / p.w) * 2 * FRAME.x - FRAME.x, FRAME.yMax - (p.y / p.h) * (FRAME.yMax - FRAME.yMin));
    if (down && e.pointerId === down.id) {
      if (!dragging) {
        if (Math.abs(e.clientX - down.x) < 7) return;
        dragging = true;
        root.classList.add('dragging');
        setHover(-1);
        if (cardMode === 'hover') api.close();
        emit('grab');
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {
          // The pointer went away. The drag simply ends.
        }
      }
      setAngle(down.from - ((e.clientX - down.x) / pxPerUnit()) * (180 / Math.PI));
      const now = performance.now();
      samples.push({ t: now, a: angle });
      while (samples.length > 2 && now - samples[0].t > 90) samples.shift();
      return;
    }
    if (e.pointerType === 'mouse') hoverAt(p.x, p.y);
  });
  const release = (e: PointerEvent) => {
    if (!down || e.pointerId !== down.id) return;
    down = null;
    if (!dragging) return;
    dragging = false;
    justDragged = true;
    setTimeout(() => (justDragged = false), 0);
    root.classList.remove('dragging');
    const first = samples[0];
    const last = samples[samples.length - 1];
    const dt = (last.t - first.t) / 1000;
    const v = dt > 0.008 && performance.now() - last.t < 80 ? (last.a - first.a) / dt : 0;
    const capped = Math.max(-1400, Math.min(1400, v));
    if (Math.abs(capped) > 30) coastFrom(capped);
    if (Math.abs(capped) > 520) emit('flick', capped);
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', (e) => {
    if (e.pointerType !== 'mouse' || dragging) return;
    setHover(-1);
    scheduleClose();
  });

  canvas.addEventListener('click', (e) => {
    if (justDragged) return;
    const p = local(e);
    const i = gl3.pick(p.x, p.y);
    if (i < 0) {
      if (opened) api.close();
      return;
    }
    const slug = slugs[i];
    if (lastPointer === 'mouse' || lastPointer === 'pen' || opened === slug) go(slug);
    else api.open(slug);
  });

  let hoverRaf = 0;
  let hoverXY = { x: 0, y: 0 };
  let dwell = 0;
  const hoverAt = (x: number, y: number) => {
    hoverXY = { x, y };
    if (hoverRaf) return;
    hoverRaf = requestAnimationFrame(() => {
      hoverRaf = 0;
      const i = gl3.pick(hoverXY.x, hoverXY.y);
      setHover(i);
    });
  };
  const setHover = (i: number) => {
    if (i === hovered) return;
    hovered = i;
    canvas.style.cursor = i >= 0 ? 'pointer' : '';
    relift();
    clearTimeout(dwell);
    if (i < 0) {
      root.classList.remove('hot');
      scheduleClose();
      return;
    }
    o.preview(slugs[i]);
    const slug = slugs[i];
    if (opened && cardMode === 'hover') {
      api.open(slug, { mode: 'hover' });
      return;
    }
    dwell = window.setTimeout(() => hovered === i && !dragging && api.open(slug, { mode: 'hover' }), 150);
  };

  /* ---------- the card that comes out of a piece ---------- */
  let cardMode: 'hover' | 'pinned' = 'hover';
  let closeTimer = 0;
  const scheduleClose = () => {
    if (cardMode !== 'hover' || !opened) return;
    clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      if (!card.matches(':hover') && hovered < 0) api.close();
    }, 260);
  };
  card.addEventListener('pointerenter', () => clearTimeout(closeTimer));
  card.addEventListener('pointerleave', () => scheduleClose());

  const pieceScreen = (slug: string) => {
    const p = gl3.projectCell(index.get(slug)!);
    const cr = canvas.getBoundingClientRect();
    const br = body.getBoundingClientRect();
    return { x: p.x + cr.left - br.left, y: p.y + cr.top - br.top };
  };
  const placeCard = (slug: string) => {
    const p = pieceScreen(slug);
    const bw = body.clientWidth;
    const cw = card.offsetWidth;
    const ch = card.offsetHeight;
    let x: number;
    if (bw < cw * 1.7) x = (bw - cw) / 2;
    else x = p.x < bw / 2 ? p.x + 28 : p.x - cw - 28;
    x = Math.max(-bw * 0.08, Math.min(bw - cw * 0.92, x));
    const y = Math.max(-ch * 0.15, Math.min(body.clientHeight - ch * 0.6, p.y - ch * 0.45));
    card.style.left = `${x.toFixed(0)}px`;
    card.style.top = `${y.toFixed(0)}px`;
    return p;
  };

  const showArt = (slug: string, from: { x: number; y: number }) => {
    const s = pieces[index.get(slug)!];
    const info = o.info(slug);
    if (info) artImg.alt = `Artwork for ${info.title}`;
    const src = isDark() ? s.dataset.cardDark : s.dataset.cardLight;
    if (src) artImg.src = src;
    frameBox.classList.remove('live');
    artSvg.replaceChildren();
    artSvg.classList.remove('play', 'bloom');
    frameBox.dataset.for = slug;
    if (!s.hasAttribute('data-live')) return;
    artFor(slug).then((markup) => {
      if (!markup || frameBox.dataset.for !== slug) return;
      artSvg.innerHTML = markup;
      const fr = frameBox.getBoundingClientRect();
      const br = body.getBoundingClientRect();
      const k = 1600 / Math.max(1, fr.width);
      artSvg.style.setProperty('--ox', `${((br.left + from.x - (fr.left + fr.width / 2)) * k).toFixed(0)}px`);
      artSvg.style.setProperty('--oy', `${((br.top + from.y - (fr.top + fr.height / 2)) * k).toFixed(0)}px`);
      frameBox.classList.add('live');
      void artSvg.getBoundingClientRect();
      artSvg.classList.add('bloom');
    });
  };

  const go = (slug: string) => {
    const info = o.info(slug);
    if (!info) return;
    const s = pieces[index.get(slug)!];
    if (!opened) api.open(slug, { mode: 'hover' });
    warpTo(info.href, {
      warp: warpEl,
      art: frameBox.classList.contains('live') ? artSvg : null,
      from: frameBox.getBoundingClientRect(),
      who: info.who,
      accent: s.style.getPropertyValue('--accent'),
      reduced,
    });
  };
  card.addEventListener('click', (e) => {
    const t = e.target as Element;
    if (t.closest('[data-card-another], [data-card-close]')) return;
    e.preventDefault();
    if (opened) go(opened);
  });
  card.querySelector('[data-card-close]')?.addEventListener('click', () => api.close());
  card.querySelector('[data-card-another]')?.addEventListener('click', () => opened && emit('another', opened));
  root.querySelector('[data-bowl-pick]')?.addEventListener('click', () => emit('pick'));

  /* ---------- interactive editorial controls ---------- */
  const modeBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-bowl-mode]')];
  const domainBtns = [...root.querySelectorAll<HTMLButtonElement>('[data-bowl-domain]')];
  const breakBtn = root.querySelector<HTMLButtonElement>('[data-bowl-break]');

  const syncControlUI = () => {
    for (const b of modeBtns) b.setAttribute('aria-pressed', String(b.dataset.bowlMode === mode));
    for (const b of domainBtns) b.setAttribute('aria-pressed', String(b.dataset.bowlDomain === domain));
    if (breakBtn) {
      breakBtn.setAttribute('aria-pressed', String(broken));
      const label = breakBtn.querySelector('[data-bowl-break-label]');
      if (label) label.textContent = broken ? 'Mend' : 'Break apart';
      else breakBtn.textContent = broken ? 'Mend' : 'Break apart';
    }
    root.classList.toggle('is-domain', mode === 'domain');
    root.classList.toggle('is-broken', broken);
  };

  for (const b of modeBtns) {
    b.addEventListener('click', () => {
      const next = (b.dataset.bowlMode as BowlMode) || 'time';
      api.setMode(next);
    });
  }
  for (const b of domainBtns) {
    b.addEventListener('click', () => {
      const next = b.dataset.bowlDomain || 'all';
      api.setDomain(domain === next && next !== 'all' ? 'all' : next);
    });
  }
  breakBtn?.addEventListener('click', () => api.setBroken(!broken));
  syncControlUI();

  addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && opened) {
      const inside = root.contains(document.activeElement);
      api.close();
      if (inside) body.focus({ preventScroll: true });
    }
  });
  document.addEventListener('pointerdown', (e) => {
    if (opened && !root.contains(e.target as Node)) api.close();
  });

  body.addEventListener('keydown', (e) => {
    if (e.target !== body) return;
    const list = o.order();
    if (!list.length) return;
    const at = api.selected ? list.indexOf(api.selected) : -1;
    let next: string | undefined;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = list[(at + 1) % list.length];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = list[(at - 1 + list.length) % list.length];
    else if (e.key === 'Home') next = list[0];
    else if (e.key === 'End') next = list[list.length - 1];
    else if ((e.key === 'Enter' || e.key === ' ') && api.selected) {
      e.preventDefault();
      go(api.selected);
      return;
    } else return;
    e.preventDefault();
    if (!next) return;
    api.selected = next;
    o.preview(next);
    api.turnTo(next, { at: 90, ms: 420 }).then(() => api.selected === next && api.open(next, { mode: 'pinned' }));
  });

  const api: Bowl = {
    get angle() {
      return totalAngle();
    },
    get opened() {
      return opened;
    },
    get dragging() {
      return dragging;
    },
    get mode() {
      return mode;
    },
    get domain() {
      return domain;
    },
    get broken() {
      return broken;
    },
    selected: null,
    setMode(next) {
      if (next === mode) return;
      mode = next;
      syncControlUI();
      animateDomain(mode === 'domain' ? 1 : 0);
      emit('mode', mode);
    },
    setDomain(track) {
      const next = track || 'all';
      if (next === domain) return;
      domain = next;
      gl3.setDomainFilter(domain !== 'all');
      syncControlUI();
      gl3.draw();
      emit('domain', domain);
    },
    setBroken(next) {
      if (next === broken) return;
      broken = next;
      syncControlUI();
      animateExplode(broken ? 1 : 0);
      emit('broken', broken);
    },
    turnTo(slug, opts = {}) {
      const i = index.get(slug);
      if (i === undefined) return Promise.resolve();
      stopMotion();
      const at = opts.at ?? -90;
      const base = gl3.centre(i).u * 360;
      const from = angle;
      const to = from + norm(at - (base + from + scrollYaw)) + (opts.spins ?? 0) * 360;
      if (reduced || opts.ms === 0) {
        setAngle(to);
        return Promise.resolve();
      }
      const ms = opts.ms ?? 700;
      const t0 = performance.now();
      const ease = opts.inertia ? easeWheel : opts.spins ? easeOut : easeInOut;
      return new Promise((done) => {
        const step = (now: number) => {
          const t = Math.min(1, (now - t0) / ms);
          setAngle(from + (to - from) * ease(t));
          if (t < 1) tween = requestAnimationFrame(step);
          else {
            tween = 0;
            done();
          }
        };
        tween = requestAnimationFrame(step);
      });
    },
    async spinPick(slug) {
      api.close();
      api.selected = slug;
      o.preview(slug);
      await api.turnTo(slug, { at: 90, spins: reduced ? 0 : 2, ms: reduced ? 0 : 2100, inertia: true });
      api.open(slug, { mode: 'pinned' });
    },
    open(slug, opts = {}) {
      const info = o.info(slug);
      const i = index.get(slug);
      if (!info || i === undefined) return;
      clearTimeout(closeTimer);
      const fresh = opened !== slug || card.hidden;
      cardMode = opts.mode ?? 'pinned';
      opened = slug;
      api.selected = slug;
      relift();
      if (!fresh) return;
      const s = pieces[i];
      card.style.setProperty('--accent', s.style.getPropertyValue('--accent'));
      inCard('[data-card-track]').textContent = info.meta;
      inCard('[data-card-ask]').textContent = info.ask;
      inCard('[data-card-title]').textContent = info.title;
      inCard<HTMLElement>('[data-card-read]').hidden = !info.read;
      inCard<HTMLAnchorElement>('[data-card-go]').href = info.href;
      card.hidden = false;
      card.classList.add('bloom');
      card.classList.remove('in', 'away');
      const from = placeCard(slug);
      showArt(slug, from);
      void card.offsetWidth;
      if (!reduced) card.classList.add('in');
      if (opts.focus) inCard<HTMLElement>('[data-card-go]').focus({ preventScroll: true });
      if (!document.querySelector(`link[rel="prefetch"][href="${info.href}"]`)) {
        const l = document.createElement('link');
        l.rel = 'prefetch';
        l.href = info.href;
        document.head.append(l);
      }
      if (cardMode === 'pinned') emit('open', slug);
    },
    close() {
      if (!opened) return;
      const slug = opened;
      opened = null;
      relift();
      card.classList.remove('in');
      card.hidden = true;
      frameBox.dataset.for = '';
      emit('close', slug);
    },
    shard: (slug) => pieces[index.get(slug) ?? -1],
    rim(deg) {
      const top = Math.max(...pieces.slice(-12).map((_, k) => gl3.centre(pieces.length - 1 - k).phi)) + 0.015;
      const u = ((deg * Math.PI) / 180 - (totalAngle() * Math.PI) / 180) / TAU;
      const here = gl3.project(u, top);
      const ahead = gl3.project(u + 0.004, top);
      const cr = canvas.getBoundingClientRect();
      const stage = root.querySelector<HTMLElement>('[data-bowl-stage]') ?? body;
      const st = stage.getBoundingClientRect();
      const slope = (Math.atan2(ahead.y - here.y, ahead.x - here.x) * 180) / Math.PI;
      return { x: here.x + cr.left - st.left, y: here.y + cr.top - st.top, tilt: Math.abs(slope) < 90 ? slope * 0.5 : 0 };
    },
    async nudge() {
      if (reduced || dragging || coast || tween) return;
      const from = angle;
      const t0 = performance.now();
      await new Promise<void>((done) => {
        const step = (now: number) => {
          const t = Math.min(1, (now - t0) / 1500);
          setAngle(from + 18 * Math.sin(t * Math.PI) * (1 - t * 0.35));
          if (t < 1 && !dragging) tween = requestAnimationFrame(step);
          else {
            tween = 0;
            if (!dragging) setAngle(from);
            done();
          }
        };
        tween = requestAnimationFrame(step);
      });
    },
    setCinematicState(opts) {
      if (opts.explode !== undefined) {
        explodeMix = opts.explode;
        broken = explodeMix > 0.5;
        gl3.setExplodeMix(explodeMix);
      }
      if (opts.mendWave !== undefined) {
        mendWave = opts.mendWave;
        gl3.setMendWave(mendWave);
      }
      if (opts.domainMix !== undefined) {
        domainMix = opts.domainMix;
        gl3.setDomainMix(domainMix);
      }
      if (opts.angle !== undefined) {
        setAngle(opts.angle);
      }
      if (opts.tilt !== undefined) {
        scrollTilt = opts.tilt;
        targetScrollTilt = opts.tilt;
        gl3.setTilt((scrollTilt * Math.PI) / 180);
      }
    },
    startShowcase(slugList, onSpotlight) {
      let stopped = false;
      let scRaf = 0;
      let idx = 0;
      let lastSwitch = performance.now();
      let lastT = lastSwitch;
      const valid = slugList.filter((s) => index.has(s));
      const pickHighlight = (slug: string | null) => {
        hovered = slug ? (index.get(slug) ?? -1) : -1;
        relift();
        onSpotlight(slug);
      };
      if (valid.length) pickHighlight(valid[0]);

      const yieldNow = () => {
        if (stopped) return;
        stopped = true;
        cancelAnimationFrame(scRaf);
        hovered = -1;
        relift();
        onSpotlight(null);
      };
      const evOpts = { once: true, passive: true } as const;
      body.addEventListener('pointerdown', yieldNow, evOpts);
      body.addEventListener('touchstart', yieldNow, evOpts);
      body.addEventListener('wheel', yieldNow, evOpts);

      const step = (now: number) => {
        if (stopped) return;
        if (dragging || opened) {
          yieldNow();
          return;
        }
        // Off screen or tab hidden: keep the clock honest but do no work.
        if (!onScreen || document.hidden) {
          lastT = now;
          scRaf = requestAnimationFrame(step);
          return;
        }
        const dt = Math.min(0.05, (now - lastT) / 1000);
        lastT = now;
        setAngle(angle + dt * 9.5);
        if (valid.length && now - lastSwitch > 4400) {
          lastSwitch = now;
          idx = (idx + 1) % valid.length;
          pickHighlight(valid[idx]);
        }
        scRaf = requestAnimationFrame(step);
      };
      if (!reduced) scRaf = requestAnimationFrame(step);

      return () => {
        stopped = true;
        cancelAnimationFrame(scRaf);
        body.removeEventListener('pointerdown', yieldNow);
        body.removeEventListener('touchstart', yieldNow);
        body.removeEventListener('wheel', yieldNow);
      };
    },
    on(ev, fn) {
      (handlers[ev] ??= []).push(fn as never);
    },
  };
  return api;
}
