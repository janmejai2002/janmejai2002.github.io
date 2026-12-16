/**
 * The page's own seam, down the right edge. Every page cracks differently (the
 * line is grown from its address), and the gold fills it as far as the reader
 * has come. Each section leaves a small branch, which lights as it is passed.
 * It also glows on a note when the kiln radio is on (scripts/kiln-radio.ts).
 */
import { rng } from '../lib/bowl';

const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

export function mountSeam() {
  const el = document.querySelector<HTMLElement>('[data-seam]');
  const gold = el?.querySelector<SVGPolylineElement>('[data-seam-gold]');
  const raw = el?.querySelector<SVGPolylineElement>('[data-seam-raw]');
  if (!el || !gold || !raw) return;

  const rand = rng(hash(location.pathname));
  const STEPS = 88;
  const phase = rand() * Math.PI * 2;
  const macroKnots = Array.from({ length: 11 }, () => (rand() - 0.5) * 8.4);
  const midKnots = Array.from({ length: 29 }, () => (rand() - 0.5) * 3.8);
  const sample = (vals: number[], t: number) => {
    const pos = t * (vals.length - 1);
    const idx = Math.min(vals.length - 2, Math.floor(pos));
    return vals[idx] + (vals[idx + 1] - vals[idx]) * (pos - idx);
  };
  const pts: string[] = [];
  for (let i = 0; i <= STEPS; i++) {
    const t = i / STEPS;
    const swell = Math.sin(t * Math.PI * 2.4 + phase) * 1.4;
    const crackle = (rand() - 0.5) * 0.7;
    const x = Math.max(4.5, Math.min(19.5, 12 + swell + sample(macroKnots, t) + sample(midKnots, t) + crackle));
    pts.push(`${x.toFixed(1)},${(t * 1000).toFixed(1)}`);
  }
  const pointsAttr = pts.join(' ');
  raw.setAttribute('points', pointsAttr);
  gold.setAttribute('points', pointsAttr);
  el.querySelector<SVGPolylineElement>('[data-seam-shadow]')?.setAttribute('points', pointsAttr);
  el.querySelector<SVGPolylineElement>('[data-seam-shine]')?.setAttribute('points', pointsAttr);

  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const doc = document.documentElement;
  const room = () => Math.max(0, doc.scrollHeight - innerHeight);
  let maxScroll = 0;
  let lastK = -1;
  let nodes: { el: HTMLElement; at: number }[] = [];

  const draw = () => {
    raf = 0;
    const k = maxScroll > 0 ? Math.min(1, Math.max(0, scrollY / maxScroll)) : 0;
    if (Math.abs(k - lastK) < 0.0002) return;
    lastK = k;
    el.style.setProperty('--come', k.toFixed(4));
    for (const n of nodes) n.el.classList.toggle('lit', k >= n.at - 0.001 && k > 0);
  };

  const place = () => {
    const max = room();
    maxScroll = max;
    lastK = -1;
    el.hidden = max < innerHeight * 0.6;
    if (el.hidden) return;
    nodes.forEach((n) => n.el.remove());
    const heads = [...document.querySelectorAll<HTMLElement>('main h2')].filter((h) => h.offsetParent);
    let last = -1;
    nodes = heads.flatMap((h) => {
      const at = Math.min(1, Math.max(0, (h.getBoundingClientRect().top + scrollY - innerHeight * 0.4) / max));
      if (at - last < 0.025) return []; // too close to tell apart
      last = at;
      const i = document.createElement('i');
      i.style.top = `${(at * 100).toFixed(2)}%`;
      el.append(i);
      return [{ el: i, at }];
    });
    draw();
  };

  let raf = 0;
  addEventListener('scroll', () => { if (!raf && !el.hidden) raf = requestAnimationFrame(draw); }, { passive: true });
  let timer = 0;
  const schedulePlace = () => {
    clearTimeout(timer);
    timer = window.setTimeout(place, 200);
  };
  new ResizeObserver(schedulePlace).observe(document.body);
  addEventListener('resize', schedulePlace, { passive: true });
  document.fonts?.ready.then(schedulePlace);

  addEventListener('kiln:note', () => {
    if (calm || el.hidden || getComputedStyle(el).display === 'none') return;
    el.classList.remove('sings');
    void el.offsetWidth;
    el.classList.add('sings');
  });
}
