/**
 * The header's gold thread. It runs from the name to the room you are in, and
 * follows the pointer along the links. Coming from another page, it starts where
 * that page left it, so the header reads as one thing that never reloads.
 */
const KEY = 'waibi:nav-thread';
const STEP = 11;
/** The same small wobble at the same place, always: a thread, not noise. */
const wobble = (i: number) => Math.sin(i * 12.9898) * 1.1 + Math.sin(i * 4.1) * 0.7;

export function mountNavThread() {
  const nav = document.querySelector<HTMLElement>('.topnav');
  const svg = nav?.querySelector<SVGSVGElement>('.topnav__thread');
  const line = svg?.querySelector('polyline');
  const bead = svg?.querySelector('path');
  const name = nav?.querySelector<HTMLElement>('.topnav__name');
  if (!nav || !line || !bead || !name) return;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const links = [...nav.querySelectorAll<HTMLAnchorElement>('a:not(.topnav__name)')];
  const current = links.find((a) => a.hasAttribute('aria-current'));

  const measureStart = () => name.getBoundingClientRect().left - nav.getBoundingClientRect().left;
  /** Under a link, its middle. In no room at all, the end of the name. */
  const spot = (a?: Element) => {
    const target = a && a.getClientRects().length ? a : name;
    const r = target.getBoundingClientRect();
    return (target !== name ? r.left + r.width / 2 : r.right) - nav.getBoundingClientRect().left;
  };
  let startX = measureStart();
  let x = spot(current);
  let to = x;
  let v = 0;
  let raf = 0;
  let last = 0;

  const draw = () => {
    const end = Math.max(startX, x);
    const pts: string[] = [];
    for (let i = 0, q = startX; q < end - 0.5; i++, q += STEP) {
      // Taper the wobble near the moving tip so knots emerge smoothly instead of popping every STEP px.
      const fade = Math.min(1, Math.max(0, (end - q) / (STEP * 1.5)));
      pts.push(`${q.toFixed(1)},${(6 + wobble(i) * fade).toFixed(1)}`);
    }
    if (!pts.length) pts.push(`${startX.toFixed(1)},6`);
    line.setAttribute('points', `${pts.join(' ')} ${end.toFixed(1)},6`);
    bead.setAttribute('transform', `translate(${end.toFixed(1)} 6)`);
  };
  const step = (now: number) => {
    raf = 0;
    const dt = Math.max(0.001, Math.min(0.032, (now - last) / 1000));
    last = now;
    // Critically damped molten-gold spring (zeta ~ 1.0): glides swiftly without SaaS overshoot.
    v += ((to - x) * 160 - v * 25.3) * dt;
    x += v * dt;
    if (Math.abs(to - x) < 0.25 && Math.abs(v) < 2) {
      x = to;
      v = 0;
    } else raf = requestAnimationFrame(step);
    draw();
  };
  const run = (a?: Element) => {
    startX = measureStart();
    to = Math.max(startX, spot(a));
    if (calm) {
      x = to;
      v = 0;
      draw();
      return;
    }
    if (Math.abs(to - x) < 0.25 && Math.abs(v) < 2) {
      x = to;
      v = 0;
      draw();
      return;
    }
    if (!raf) {
      last = performance.now();
      raf = requestAnimationFrame(step);
    }
  };

  try {
    const from = Number(sessionStorage.getItem(KEY));
    if (Number.isFinite(from) && from > 0 && !calm) {
      x = Math.max(startX, Math.min(from, nav.clientWidth));
    }
  } catch { /* private window */ }
  draw();
  run(current);

  for (const a of links) {
    a.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && run(a));
    a.addEventListener('focus', () => run(a));
    a.addEventListener('blur', (e) => {
      if (e.relatedTarget instanceof HTMLAnchorElement && links.includes(e.relatedTarget)) return;
      run(current);
    });
  }
  nav.addEventListener('pointerleave', () => run(current));
  addEventListener('pagehide', () => {
    try {
      sessionStorage.setItem(KEY, x.toFixed(0));
    } catch { /* private window */ }
  });
  addEventListener('pageshow', (e) => e.persisted && run(current));
  if ('ResizeObserver' in window) new ResizeObserver(() => run(current)).observe(nav);
  addEventListener('resize', () => run(current), { passive: true });
  document.fonts?.ready.then(() => run(current));
}
