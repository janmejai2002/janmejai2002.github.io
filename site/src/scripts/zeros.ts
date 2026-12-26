// The zeros and ones band. Picks the visitor's language from their browser and
// lets the left half of the field teach the right half. Nothing is sent or saved.
import { LINES, lineFor } from '../data/zeros';

const box = document.querySelector<HTMLElement>('[data-zeros]');
if (box) {
  const line = box.querySelector<HTMLElement>('[data-zeros-line]')!;
  const pick = box.querySelector<HTMLSelectElement>('select')!;
  const show = (id: string) => {
    const l = LINES.find((x) => x.id === id)!;
    line.textContent = l.text;
    line.lang = l.id;
    line.dir = l.rtl ? 'rtl' : 'ltr';
    pick.value = l.id;
  };
  show(lineFor(navigator.languages ?? [navigator.language]));
  pick.addEventListener('change', () => show(pick.value));
  pick.closest<HTMLElement>('[hidden]')?.removeAttribute('hidden');

  const canvas = box.querySelector('canvas')!;
  const g = canvas.getContext('2d')!;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = getComputedStyle(box);
  const [soft, spark] = [css.getPropertyValue('--dot'), css.getPropertyValue('--spark')].map((c) => c.trim());
  const ROWS = 5, CELL = 24;
  const bit = () => (Math.random() < 0.5 ? 0 : 1);
  let half = 0, left: number[] = [], right: number[] = [], lit: number[] = [], w = 0;

  const size = () => {
    if (canvas.clientWidth === w) return;
    w = canvas.clientWidth;
    const d = Math.min(devicePixelRatio || 1, 2);
    canvas.width = w * d;
    canvas.height = ROWS * CELL * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    half = Math.max(1, Math.floor((w / CELL - 1) / 2));
    left = Array.from({ length: half * ROWS }, bit);
    right = calm ? [...left] : left.map(bit);
    lit = left.map(() => 0);
    draw();
  };
  const draw = () => {
    g.clearRect(0, 0, w, ROWS * CELL);
    g.font = `500 17px ${css.fontFamily}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const x1 = w - half * CELL;
    left.forEach((v, i) => {
      const x = (i % half) * CELL + CELL / 2, y = Math.floor(i / half) * CELL + CELL / 2, knows = right[i] === v;
      g.fillStyle = soft;
      g.globalAlpha = 0.9;
      g.fillText(String(v), x, y);
      g.globalAlpha = knows ? 0.9 : 0.35;
      g.fillStyle = lit[i] > 0 ? spark : soft;
      g.fillText(String(right[i]), x1 + x, y);
      if (lit[i] > 0) { g.globalAlpha = 0.9; g.fillText(String(v), x, y); }
    });
    g.globalAlpha = 1;
  };
  // One at a time, a digit on the left shows its twin on the right what it is.
  // When the right side knows them all, the left side thinks of something new.
  let rest = 0;
  const step = () => {
    lit = lit.map((n) => Math.max(0, n - 1));
    const wrong = left.flatMap((v, i) => (right[i] === v ? [] : [i]));
    if (wrong.length) {
      const i = wrong[Math.floor(Math.random() * wrong.length)];
      right[i] = left[i];
      lit[i] = 5;
    } else if (++rest > 20) {
      rest = 0;
      left = left.map(bit);
    }
    draw();
  };
  size();
  addEventListener('resize', size);
  if (!calm) {
    let t = 0;
    new IntersectionObserver(([e]) => {
      clearInterval(t);
      if (e.isIntersecting) t = window.setInterval(step, 130);
    }).observe(canvas);
  }
}
