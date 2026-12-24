// Moves the dots. One small loop for every picture on the page; it sleeps when
// nothing is moving, and never starts for a reader who asked for less motion.
type Pic = {
  box: HTMLElement; cv: HTMLCanvasElement; g: CanvasRenderingContext2D;
  n: number; gx: Float32Array; gy: Float32Array; size: Float32Array; gold: Uint8Array;
  x: Float32Array; y: Float32Array; vx: Float32Array; vy: Float32Array; late: Float32Array;
  cols: number; rows: number; w: number; h: number; k: number; ox: number; oy: number;
  born: number; seen: boolean; px: number; py: number; touch: number;
};
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const pics: Pic[] = [];
let raf = 0;

const read = async (src: string) => {
  const im = new Image();
  im.src = src;
  await im.decode();
  const c = document.createElement('canvas');
  c.width = im.width; c.height = im.height;
  const g = c.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(im, 0, 0);
  return { px: g.getImageData(0, 0, im.width, im.height).data, cols: im.width, rows: im.height };
};

const halve = (px: Uint8ClampedArray, cols: number, rows: number) => {
  const c2 = Math.ceil(cols / 2), r2 = Math.ceil(rows / 2), out = new Uint8ClampedArray(c2 * r2 * 4);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = (y * cols + x) * 4, j = ((y >> 1) * c2 + (x >> 1)) * 4;
    if (px[i] > out[j]) out[j] = px[i];
    if (px[i + 1]) out[j + 1] = 255;
  }
  return { px: out, cols: c2, rows: r2 };
};

const fit = (p: Pic, first = false) => {
  const r = p.box.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  if (!r.width || !r.height) return;
  const oldK = p.k, oldX = p.ox, oldY = p.oy;
  p.w = r.width; p.h = r.height;
  p.cv.width = Math.round(p.w * d); p.cv.height = Math.round(p.h * d);
  p.g.setTransform(d, 0, 0, d, 0, 0);
  p.k = Math.min(p.w / p.cols, p.h / p.rows);
  p.ox = (p.w - p.cols * p.k) / 2; p.oy = (p.h - p.rows * p.k) / 2;
  if (first) return;
  for (let i = 0; i < p.n; i++) {
    p.x[i] = p.ox + ((p.x[i] - oldX) / oldK) * p.k;
    p.y[i] = p.oy + ((p.y[i] - oldY) / oldK) * p.k;
  }
};

/** Before it is seen, the picture is an even field of dots across the whole panel. */
const scatter = (p: Pic) => {
  const across = Math.max(1, Math.round(Math.sqrt((p.n * p.w) / p.h))), down = Math.ceil(p.n / across);
  for (let i = 0; i < p.n; i++) {
    const j = (i * 7919) % p.n; // a fixed shuffle: neighbours come from far apart
    p.x[i] = (((j % across) + 0.5) / across) * p.w;
    p.y[i] = ((Math.floor(j / across) + 0.5) / down) * p.h;
    p.vx[i] = p.vy[i] = 0;
    p.late[i] = (p.gx[i] / p.cols) * 420 + ((i * 31) % 97) * 2;
  }
};

const paint = (p: Pic, now: number) => {
  const { g, k } = p, age = now - p.born, push = Math.max(34, p.w * 0.07), white: number[] = [], amber: number[] = [];
  let moving = age < 900;
  for (let i = 0; i < p.n; i++) {
    const tx = p.ox + p.gx[i] * k, ty = p.oy + p.gy[i] * k;
    if (p.seen && age > p.late[i]) {
      p.vx[i] += (tx - p.x[i]) * 0.05; p.vy[i] += (ty - p.y[i]) * 0.05;
      if (p.touch) {
        const dx = p.x[i] - p.px, dy = p.y[i] - p.py, d2 = dx * dx + dy * dy;
        if (d2 < push * push && d2 > 0.01) { const d = Math.sqrt(d2), f = ((1 - d / push) * 5) / d; p.vx[i] += dx * f; p.vy[i] += dy * f; }
      }
      p.vx[i] *= 0.78; p.vy[i] *= 0.78;
      p.x[i] += p.vx[i]; p.y[i] += p.vy[i];
      if (Math.abs(tx - p.x[i]) + Math.abs(ty - p.y[i]) + Math.abs(p.vx[i]) + Math.abs(p.vy[i]) > 0.15) moving = true;
      else { p.x[i] = tx; p.y[i] = ty; }
    }
    (p.gold[i] ? amber : white).push(i);
  }
  g.fillStyle = p.box.dataset.ground!;
  g.fillRect(0, 0, p.w, p.h);
  for (const [list, colour] of [[white, p.box.dataset.dot!], [amber, p.box.dataset.spark!]] as const) {
    g.fillStyle = colour;
    g.beginPath();
    for (const i of list) { const r = p.size[i] * k; g.moveTo(p.x[i] + r, p.y[i]); g.arc(p.x[i], p.y[i], r, 0, 6.2832); }
    g.fill();
  }
  return moving || p.touch > 0;
};

const loop = (now: number) => {
  raf = 0;
  let again = false;
  for (const p of pics) if (p.seen && paint(p, now)) again = true;
  if (again) raf = requestAnimationFrame(loop);
};
const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };

const start = async (box: HTMLElement) => {
  let { px, cols, rows } = await read(box.dataset.dots!);
  // On a phone the full grid would be specks. Four dots become one bigger dot.
  const r0 = box.getBoundingClientRect();
  if (Math.min(r0.width / cols, r0.height / rows) < 3.2) ({ px, cols, rows } = halve(px, cols, rows));
  const at: number[] = [];
  for (let i = 0; i < cols * rows; i++) if (px[i * 4]) at.push(i);
  const n = at.length, f = () => new Float32Array(n);
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  const css = getComputedStyle(box);
  box.dataset.ground = css.getPropertyValue('--night').trim();
  box.dataset.dot = css.getPropertyValue('--dot').trim();
  box.dataset.spark = css.getPropertyValue('--spark').trim();
  const p: Pic = {
    box, cv, g: cv.getContext('2d')!, n, gx: f(), gy: f(), size: f(), gold: new Uint8Array(n), x: f(), y: f(), vx: f(), vy: f(), late: f(),
    cols, rows, w: 0, h: 0, k: 1, ox: 0, oy: 0, born: 0, seen: false, px: 0, py: 0, touch: 0,
  };
  at.forEach((c, i) => {
    p.gx[i] = (c % cols) + 0.5; p.gy[i] = Math.floor(c / cols) + 0.5;
    p.size[i] = Math.sqrt(px[c * 4] / 255) * 0.42; p.gold[i] = px[c * 4 + 1] ? 1 : 0;
  });
  fit(p, true);
  if (!p.w) return;
  scatter(p);
  box.append(cv);
  paint(p, 0);
  box.classList.add('is-live');
  pics.push(p);
  new ResizeObserver(() => { fit(p); paint(p, performance.now()); wake(); }).observe(box);
  // Gathers when a good part of it is on screen, so nobody scrolls past the moment.
  new IntersectionObserver((es, io) => {
    if (!es.some((e) => e.isIntersecting)) return;
    io.disconnect(); p.seen = true; p.born = performance.now(); wake();
  }, { threshold: 0.35 }).observe(box);
  let left = 0;
  const move = (e: PointerEvent) => {
    const r = box.getBoundingClientRect();
    p.px = e.clientX - r.left; p.py = e.clientY - r.top; p.touch = 1; wake();
    clearTimeout(left);
    left = window.setTimeout(() => { p.touch = 0; }, 260);
  };
  box.addEventListener('pointermove', move, { passive: true });
  box.addEventListener('pointerdown', move, { passive: true });
};

if (!calm.matches) {
  // Read a picture's dots only when it is close.
  const near = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) { near.unobserve(e.target); start(e.target as HTMLElement).catch(() => {}); }
  }, { rootMargin: '60% 0px' });
  document.querySelectorAll<HTMLElement>('[data-dots]').forEach((b) => near.observe(b));
}
