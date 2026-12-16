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
  let x = 12;
  const pts: string[] = [];
  for (let i = 0; i <= 44; i++) {
    x += (rand() - 0.5) * 9;
    x = Math.max(5, Math.min(19, x));
    pts.push(`${x.toFixed(1)},${((i / 44) * 1000).toFixed(1)}`);
  }
  raw.setAttribute('points', pts.join(' '));
  gold.setAttribute('points', pts.join(' '));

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
