/**
 * An article's drawing as a box of parts.
 *
 *   opening   every part is laid out on a tray across the plate, in gold, then
 *             they fly home and cool into the drawing
 *   home      the drawing. Parts lean away from the cursor
 *   loose     broken: parts drift round the whole plate, and can be thrown
 *   tray      sorted: the same parts in rows, by kind and size
 *
 * One spring loop moves everything, so any state can interrupt any other. All
 * positions are in the drawing's own units (1600 by 900). Parts come from
 * lib/art.ts as `.p` groups. Not run at all under reduced motion.
 */
type Mode = 'home' | 'loose' | 'tray';

interface Part {
  el: SVGGElement;
  /** Where its ink is, and the point its transform turns about. */
  x: number;
  y: number;
  ox: number;
  oy: number;
  size: number;
  kind: string;
  /** Undoes a parent group's own transform, so a move is a move in root units. */
  inv: [number, number, number, number];
  /** Live state: centre, turn (deg), scale, and their speeds. */
  px: number;
  py: number;
  r: number;
  s: number;
  vx: number;
  vy: number;
  vr: number;
  vs: number;
  /** Where it is heading, and not before `from`. */
  tx: number;
  ty: number;
  ts: number;
  from: number;
  hot: boolean;
  /** 0..1, its place in the order the drawing assembles. */
  turn: number;
  seed: number;
}

const NEXT: Record<Mode, Mode> = { home: 'loose', loose: 'tray', tray: 'home' };
const SAY: Record<Mode, string> = { home: 'Break it apart', loose: 'Sort the pieces', tray: 'Put it back together' };
const REACH = 250;
const PUSH = 52;
const K = 92;
const C = 18.5;

export function mountArtPlay(svg: SVGSVGElement) {
  const plate = svg.closest<HTMLElement>('.ahead');
  const figure = svg.closest<HTMLElement>('.plateart');
  const button = figure?.querySelector<HTMLButtonElement>('[data-art-break]');
  const root = svg.getScreenCTM();
  if (!plate || !figure || !root) return;

  const toRoot = (x: number, y: number) => {
    const m = svg.getScreenCTM();
    return m ? new DOMPoint(x, y).matrixTransform(m.inverse()) : new DOMPoint(800, 450);
  };

  /* ---------- what there is to move ---------- */
  const els = [...svg.querySelectorAll<SVGGElement>('.p')];
  const parts = els.flatMap((el, i): Part[] => {
    const shape = el.firstElementChild as SVGGraphicsElement | null;
    const ctm = shape?.getScreenCTM();
    if (!shape || !ctm) return [];
    const m = root.inverse().multiply(ctm);
    const at = (x: number, y: number) => new DOMPoint(x, y).matrixTransform(m);
    const b = shape.getBBox();
    const o = at(b.x + b.width / 2, b.y + b.height / 2);
    let box = [at(b.x, b.y), at(b.x + b.width, b.y + b.height)];
    const dash = shape.getAttribute('stroke-dasharray');
    if (dash && shape.getAttribute('pathLength') === '1') {
      // One stretch of a longer line: what counts is the part it draws.
      const line = shape as unknown as SVGGeometryElement;
      const len = line.getTotalLength();
      const start = -parseFloat(shape.getAttribute('stroke-dashoffset') ?? '0');
      const run = parseFloat(dash);
      box = [0, 0.25, 0.5, 0.75, 1].map((k) => {
        const p = line.getPointAtLength(len * Math.min(1, start + run * k));
        return at(p.x, p.y);
      });
    }
    const xs = box.map((p) => p.x);
    const ys = box.map((p) => p.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const det = m.a * m.d - m.b * m.c || 1;
    const x = (x0 + x1) / 2;
    const y = (y0 + y1) / 2;
    return [{
      el, x, y, ox: o.x, oy: o.y,
      size: Math.max(x1 - x0, y1 - y0, 14),
      kind: shape.tagName,
      inv: [m.d / det, -m.b / det, -m.c / det, m.a / det],
      px: x, py: y, r: 0, s: 1, vx: 0, vy: 0, vr: 0, vs: 0,
      tx: x, ty: y, ts: 1, from: 0, hot: false,
      turn: els.length > 1 ? i / (els.length - 1) : 0,
      seed: Math.abs(Math.sin(i * 127.1 + 3.7)),
    }];
  });
  if (!parts.length) return;

  const place = (p: Part) => {
    const a = (p.r * Math.PI) / 180;
    const c = Math.cos(a) * p.s;
    const s = Math.sin(a) * p.s;
    const mx = p.x - p.ox;
    const my = p.y - p.oy;
    // Turned and scaled about its origin, its ink still lands on (px, py).
    const gx = p.px - p.ox - (c * mx - s * my);
    const gy = p.py - p.oy - (s * mx + c * my);
    const x = p.inv[0] * gx + p.inv[2] * gy;
    const y = p.inv[1] * gx + p.inv[3] * gy;
    p.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${p.r.toFixed(1)}deg) scale(${Math.max(0, p.s).toFixed(3)})`;
  };
  const heat = (p: Part, hot: boolean) => {
    if (p.hot === hot) return;
    p.hot = hot;
    p.el.classList.toggle('is-hot', hot);
  };
  const unwind = (r: number) => ((((r + 180) % 360) + 360) % 360) - 180;

  /** The whole plate, in the drawing's units. On a phone, the drawing's own band of it. */
  const arena = () => {
    const r = plate.getBoundingClientRect();
    const f = figure.getBoundingClientRect();
    const narrow = innerWidth <= 768;
    const brief = plate.querySelector('.ahead__brief')?.getBoundingClientRect();
    const a = toRoot(r.left + 24, narrow ? f.top : r.top + 84);
    const b = toRoot(r.right - 24, narrow ? f.bottom : (brief?.top ?? r.bottom) - 12);
    return { x0: a.x, y0: a.y, x1: b.x, y1: b.y };
  };

  /* ---------- the tray: rows, by kind and then size, like a drawer of type ---------- */
  const layTray = (then: (p: Part, i: number, spot: { x: number; y: number; s: number }) => void) => {
    const { x0, y0, x1, y1 } = arena();
    const w = x1 - x0;
    const h = y1 - y0;
    const list = [...parts].sort((a, b) => a.kind.localeCompare(b.kind) || b.size - a.size);
    const cols = Math.max(1, Math.ceil(Math.sqrt((list.length * w) / h)));
    const rows = Math.ceil(list.length / cols);
    const cell = Math.min(w / cols, h / rows);
    list.forEach((p, i) =>
      then(p, i, {
        x: x0 + ((i % cols) + 0.5) * (w / cols),
        y: y0 + (Math.floor(i / cols) + 0.5) * (h / rows),
        s: Math.max(0.1, Math.min(1.5, (cell * 0.6) / p.size)),
      })
    );
  };

  /* ---------- the loop ---------- */
  let mode: Mode = 'home';
  let raf = 0;
  let last = 0;
  let seen = false;
  let openingPending = false;
  let cursor: { x: number; y: number } | null = null;
  let held: Part | null = null;
  let heldPointerId: number | null = null;
  let hand = { x: 0, y: 0, vx: 0, vy: 0, t: 0 };
  let walls = arena();

  const wake = () => {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(step);
  };

  /** How hard the cursor leans on a part at (x, y), and which way. */
  const push = (x: number, y: number) => {
    if (!cursor) return { k: 0, x: 0, y: 0 };
    const dx = x - cursor.x;
    const dy = y - cursor.y;
    const d = Math.hypot(dx, dy) || 1;
    return d < REACH ? { k: (1 - d / REACH) ** 2, x: dx / d, y: dy / d } : { k: 0, x: 0, y: 0 };
  };

  // Adrift: a slow ambient current and soft, damped rebounds off the plate's edges.
  const drift = (p: Part, t: number, dt: number) => {
    p.vx += Math.sin(t * 0.7 + p.seed * 40) * 44 * dt;
    p.vy += Math.cos(t * 0.6 + p.seed * 70) * 44 * dt;
    p.vx *= Math.exp(-1.15 * dt);
    p.vy *= Math.exp(-1.15 * dt);
    p.vr = p.vr * Math.exp(-0.65 * dt) + Math.sin(t * 0.5 + p.seed * 20) * 5 * dt;
    p.px += p.vx * dt;
    p.py += p.vy * dt;
    p.r += p.vr * dt;
    if (p.px < walls.x0) {
      if (p.vx < 0) {
        p.vx = -p.vx * 0.68;
        p.vy *= 0.88;
        p.vr = -p.vr * 0.7 + p.vy * 0.06;
        p.px = walls.x0;
      } else {
        p.vx += (walls.x0 - p.px) * 14 * dt;
      }
    } else if (p.px > walls.x1) {
      if (p.vx > 0) {
        p.vx = -p.vx * 0.68;
        p.vy *= 0.88;
        p.vr = -p.vr * 0.7 - p.vy * 0.06;
        p.px = walls.x1;
      } else {
        p.vx += (walls.x1 - p.px) * 14 * dt;
      }
    }
    if (p.py < walls.y0) {
      if (p.vy < 0) {
        p.vy = -p.vy * 0.68;
        p.vx *= 0.88;
        p.vr = -p.vr * 0.7 - p.vx * 0.06;
        p.py = walls.y0;
      } else {
        p.vy += (walls.y0 - p.py) * 14 * dt;
      }
    } else if (p.py > walls.y1) {
      if (p.vy > 0) {
        p.vy = -p.vy * 0.68;
        p.vx *= 0.88;
        p.vr = -p.vr * 0.7 + p.vx * 0.06;
        p.py = walls.y1;
      } else {
        p.vy += (walls.y1 - p.py) * 14 * dt;
      }
    }
    p.s += (p.ts - p.s) * (1 - Math.exp(-6 * dt));
  };

  /** Pulled to its place. True once it is there. */
  const spring = (p: Part, dt: number) => {
    const c = push(p.tx, p.ty);
    const tx = p.tx + c.x * c.k * PUSH;
    const ty = p.ty + c.y * c.k * PUSH;
    const tr = c.k * 6 * (c.x < 0 ? -1 : 1);
    p.vx += ((tx - p.px) * K - p.vx * C) * dt;
    p.vy += ((ty - p.py) * K - p.vy * C) * dt;
    p.vr += ((tr - p.r) * K - p.vr * C) * dt;
    p.vs += ((p.ts - p.s) * K - p.vs * C) * dt;
    p.px += p.vx * dt;
    p.py += p.vy * dt;
    p.r += p.vr * dt;
    p.s += p.vs * dt;
    const off = Math.abs(tx - p.px) + Math.abs(ty - p.py);
    if (mode === 'home' && off < 14) heat(p, false);
    if (
      off + Math.abs(p.vx) + Math.abs(p.vy) > 0.6 ||
      Math.abs(p.ts - p.s) > 0.004 ||
      Math.abs(p.vs) > 0.05 ||
      Math.abs(tr - p.r) > 0.2 ||
      Math.abs(p.vr) > 2
    ) {
      return false;
    }
    Object.assign(p, { px: tx, py: ty, r: tr, s: p.ts, vx: 0, vy: 0, vr: 0, vs: 0 });
    return true;
  };

  function step(now: number) {
    raf = 0;
    const dt = Math.min(0.032, Math.max(0.001, (now - last) / 1000));
    last = now;
    let busy = false;
    for (const p of parts) {
      if (p === held) {
        const follow = 1 - Math.exp(-26 * dt);
        p.px += (hand.x - p.px) * follow;
        p.py += (hand.y - p.py) * follow;
        p.vx = 0;
        p.vy = 0;
        p.vr *= Math.exp(-10 * dt);
        p.r += p.vr * dt;
        busy = true;
      } else if (now < p.from) {
        // Coast and damp gently until this piece's turn, instead of freezing in mid-air.
        const damp = Math.exp(-7 * dt);
        p.vx *= damp;
        p.vy *= damp;
        p.vr *= damp;
        p.px += p.vx * dt;
        p.py += p.vy * dt;
        p.r += p.vr * dt;
        busy = true;
      } else if (mode === 'loose') {
        drift(p, now / 1000, dt);
        busy = true;
      } else if (!spring(p, dt)) busy = true;
      place(p);
    }
    if (!busy && mode === 'home') svg.classList.add('is-settled');
    if (busy && seen && !document.hidden) raf = requestAnimationFrame(step);
  }

  /* ---------- the states ---------- */
  const releaseHeld = () => {
    if (heldPointerId !== null && plate.hasPointerCapture?.(heldPointerId)) {
      try { plate.releasePointerCapture(heldPointerId); } catch { /* already released */ }
    }
    held = null;
    heldPointerId = null;
    plate.classList.remove('is-grabbing');
  };

  const go = (to: Mode, at = { x: 800, y: 450 }) => {
    openingPending = false;
    releaseHeld();
    mode = to;
    const now = performance.now();
    plate.dataset.art = to;
    if (button) button.textContent = SAY[to];
    svg.classList.remove('is-settled');
    walls = arena();
    if (to === 'home') {
      for (const p of parts) {
        Object.assign(p, { tx: p.x, ty: p.y, ts: 1, r: unwind(p.r), from: now + p.turn * 520 });
        heat(p, true);
      }
    } else if (to === 'tray') {
      layTray((p, i, spot) => {
        Object.assign(p, { tx: spot.x, ty: spot.y, ts: spot.s, r: unwind(p.r), from: now + i * Math.min(14, 600 / parts.length) });
        heat(p, false);
      });
    } else {
      const wide = walls.x1 - walls.x0;
      for (const p of parts) {
        const a = Math.atan2(p.y - at.y, p.x - at.x) + (p.seed - 0.5) * 1.5;
        const v = wide * (0.55 + p.seed * 1.25);
        // The blow runs outward: the parts nearest it go first.
        Object.assign(p, {
          from: now + Math.hypot(p.x - at.x, p.y - at.y) * 0.14,
          vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8, vr: (p.seed - 0.5) * 620, ts: 0.72 + p.seed * 0.6,
        });
        heat(p, true);
        window.setTimeout(() => mode === 'loose' && heat(p, false), 500 + p.seed * 900);
      }
    }
    wake();
  };

  const opening = () => {
    svg.classList.add('is-live');
    if (document.documentElement.classList.contains('carried')) {
      document.documentElement.classList.remove('carried');
      // The drawing arrived whole, carried from the list. Wait for the glide to
      // settle before taking one quiet breath, so it never double-animates.
      openingPending = true;
      window.setTimeout(() => {
        if (!openingPending || mode !== 'home') return;
        openingPending = false;
        for (const p of parts) {
          Object.assign(p, { vx: (p.x - 800) * 1.4, vy: (p.y - 450) * 1.4, vr: (p.seed - 0.5) * 42 });
          heat(p, true);
        }
        wake();
      }, 450);
      return;
    }
    const now = performance.now();
    const sweep = 460;
    openingPending = true;
    layTray((p, i, spot) => {
      Object.assign(p, { px: spot.x, py: spot.y, s: 0, tx: spot.x, ty: spot.y, ts: spot.s, from: now + (i / parts.length) * sweep });
      heat(p, true);
      place(p);
    });
    wake();
    window.setTimeout(() => openingPending && mode === 'home' && go('home'), sweep + 420);
  };

  /* ---------- the reader's hand ---------- */
  const nearest = (x: number, y: number, within: number) => {
    let best: Part | null = null;
    for (const p of parts) {
      const d = Math.hypot(p.px - x, p.py - y);
      if (d < within) {
        within = d;
        best = p;
      }
    }
    return best;
  };
  plate.addEventListener('pointermove', (e) => {
    const q = toRoot(e.clientX, e.clientY);
    if (held) {
      if (e.pointerId !== heldPointerId) return;
      const now = performance.now();
      const dt = Math.max(0.008, (now - hand.t) / 1000);
      const alpha = 1 - Math.exp(-dt * 28);
      hand = {
        x: q.x,
        y: q.y,
        vx: hand.vx + ((q.x - hand.x) / dt - hand.vx) * alpha,
        vy: hand.vy + ((q.y - hand.y) / dt - hand.vy) * alpha,
        t: now,
      };
    } else if (e.pointerType === 'mouse') {
      cursor = q;
      if (started) wake();
    }
  });
  plate.addEventListener('pointerleave', () => {
    if (!held) cursor = null;
    if (started) wake();
  });
  let threw = false;
  plate.addEventListener('pointerdown', (e) => {
    threw = false;
    if (mode !== 'loose' || !e.isPrimary || e.button || (e.target as Element).closest('a, button')) return;
    const q = toRoot(e.clientX, e.clientY);
    held = nearest(q.x, q.y, 140);
    if (!held) return;
    threw = true;
    heldPointerId = e.pointerId;
    plate.classList.add('is-grabbing');
    try { plate.setPointerCapture(e.pointerId); } catch { /* synthetic events */ }
    e.preventDefault(); // no text selection while throwing things
    hand = { x: q.x, y: q.y, vx: 0, vy: 0, t: performance.now() };
    heat(held, true);
    wake();
  });
  const drop = (e: PointerEvent) => {
    if (!held || e.pointerId !== heldPointerId) return;
    const p = held;
    releaseHeld();
    const age = (performance.now() - hand.t) / 1000;
    const decay = age > 0.05 ? Math.exp(-(age - 0.05) * 18) : 1;
    const cap = (n: number) => Math.max(-5200, Math.min(5200, n * decay));
    const vx = cap(hand.vx);
    const vy = cap(hand.vy);
    Object.assign(p, { vx, vy, vr: vx * 0.12 });
    window.setTimeout(() => mode !== 'home' && heat(p, false), 500);
    wake();
  };
  addEventListener('pointerup', drop);
  addEventListener('pointercancel', drop);

  button?.addEventListener('click', (e) => {
    e.stopPropagation();
    go(NEXT[mode]);
  });
  figure.addEventListener('click', (e) => {
    if (threw || mode !== 'home') return;
    (window as unknown as { goldThread?: { spark(x: number, y: number, size?: number): void } }).goldThread?.spark(e.clientX, e.clientY, 2.2);
    go('loose', toRoot(e.clientX, e.clientY));
  });

  addEventListener('resize', () => {
    walls = arena();
    if (mode === 'tray') go('tray');
  }, { passive: true });
  document.addEventListener('visibilitychange', () => !document.hidden && started && wake());

  // Starts when it comes on screen (on a phone it begins below the fold), and rests when it leaves.
  let started = false;
  new IntersectionObserver(
    (entries) => {
      seen = entries[entries.length - 1].isIntersecting;
      svg.classList.toggle('is-away', !seen);
      if (!seen) return;
      if (started) return wake();
      started = true;
      opening();
    },
    { threshold: 0.2 }
  ).observe(figure);
}
