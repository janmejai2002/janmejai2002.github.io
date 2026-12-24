// The pictures on /how-it-runs/. Each one is drawn on an 80 by 80 grid and
// turned into dots when the site is built. The page shows them as they are, or
// moves one set of dots from each to the next (src/scripts/how-it-runs.ts).
import sharp from 'sharp';

/** White dots, amber dots (both as SVG path data) and how wide a dot is. */
export type Picture = { white: string; amber: string; size: number };
type Point = [x: number, y: number];

const N = 80;
const SS = 4; // samples per cell side
const W = '#f00'; // red means "a dot here"
const A = '#ff0'; // and green on top of it means "an amber one"
const K = '#000'; // no dot

const box = (x: number, y: number, w: number, h: number, c = W) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const disc = (x: number, y: number, r: number, c = W) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const line = (d: string, w = 3, c = W) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const shape = (d: string, c = W) => `<path d="${d}" fill="${c}"/>`;

/** A drawing becomes rows of dots. A run of dots is one short line, dashed so that only its dots show. */
const draw = async (body: string): Promise<Picture> => {
  const side = N * SS;
  const px = await sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${side}" height="${side}" viewBox="0 0 ${N} ${N}"><rect width="${N}" height="${N}" fill="${K}"/>${body}</svg>`))
    .removeAlpha().raw().toBuffer();
  let white = '', amber = '';
  for (let r = 0; r < N; r++) {
    let from = 0, was = 0;
    for (let c = 0; c <= N; c++) {
      let red = 0, green = 0;
      if (c < N) for (let y = 0; y < SS; y++) for (let x = 0; x < SS; x++) {
        const i = ((r * SS + y) * side + c * SS + x) * 3;
        red += px[i]; green += px[i + 1];
      }
      const full = 255 * SS * SS, is = red < full * 0.5 ? 0 : green > full * 0.4 ? 2 : 1;
      if (is === was) continue;
      const run = `M${from + 0.5} ${r + 0.5}h${c - from - 1 + 0.05}`;
      if (was === 1) white += run; else if (was === 2) amber += run;
      from = c; was = is;
    }
  }
  return { white, amber, size: 0.82 };
};
const place = (white: Point[], amber: Point[], size: number): Picture => {
  const d = (ps: Point[]) => ps.map(([x, y]) => `M${+x.toFixed(2)} ${+y.toFixed(2)}h0`).join('');
  return { white: d(white), amber: d(amber), size };
};

/** One dot per article, in a column per month. The newest one is amber. */
export const byMonth = (counts: number[]): Picture => {
  const top = Math.max(...counts), cols = counts.length;
  let across = 1, pitch = 0;
  for (let a = 1; a < 40; a++) {
    const p = Math.min(N / (cols * (a + 1)), 74 / Math.ceil(top / a));
    if (p > pitch) { pitch = p; across = a; }
  }
  const white: Point[] = [], amber: Point[] = [], wide = N / cols;
  counts.forEach((n, m) => {
    for (let i = 0; i < n; i++) {
      const at: Point = [m * wide + wide / 2 + ((i % across) - (across - 1) / 2) * pitch, N - (Math.floor(i / across) + 0.5) * pitch];
      (m === cols - 1 && i === n - 1 ? amber : white).push(at);
    }
  });
  return place(white, amber, pitch * 0.76);
};

/** 25,000 characters at 25 a dot. `sent` is how much of it goes to Gemini, in amber. */
const characters = (sent: number): Picture => {
  const white: Point[] = [], amber: Point[] = [];
  const all = 25_000 / 25, amberCount = Math.round(sent / 25), start = sent >= 25_000 ? 0 : 320;
  for (let i = 0; i < all; i++) (i >= start && i < start + amberCount ? amber : white).push([(i % 32) * 2.5 + 1.25, Math.floor(i / 32) * 2.5 + 1]);
  return place(white, amber, 1.75);
};

/** One of the five pots. (x, y) is the top left of a 22 by 30 space. */
const pot = (x: number, y: number, hat: string, look = 0) =>
  shape(`M${x + 2} ${y + 8}h18c1 8 0 14-4 17h-10c-4-3-5-9-4-17z`) +
  box(x + 6, y + 25, 2, 5) + box(x + 14, y + 25, 2, 5) + box(x + 5, y + 29, 3, 1) + box(x + 14, y + 29, 3, 1) +
  box(x + 6 + look, y + 13, 3, 4, K) + box(x + 13 + look, y + 13, 3, 4, K) + hat;

const page =
  box(8, 6, 58, 5) + box(8, 14, 40, 5) +
  [60, 63, 57, 62, 48].map((w, i) => box(8, 26 + i * 5, w, 2)).join('') +
  [62, 58, 63, 26].map((w, i) => box(8, 54 + i * 5, w, 2)).join('') +
  box(36, 67, 3, 5, A);

const clock =
  `<circle cx="40" cy="40" r="36" fill="none" stroke="${W}" stroke-width="3"/>` +
  Array.from({ length: 12 }, (_, i) => `<g transform="rotate(${i * 30} 40 40)">${box(39, 8, 2, i % 3 ? 3 : 6)}</g>`).join('') +
  box(38.5, 14, 3, 27) + `<g transform="rotate(30 40 40)">${box(38, 20, 4, 21, A)}</g>` + disc(40, 40, 3.5);

const sheet =
  box(3, 8, 74, 8) +
  Array.from({ length: 7 }, (_, i) => box(3, 16 + i * 8, 74, 1)).join('') +
  [3, 17, 45, 76].map((x) => box(x, 8, 1, 57)).join('') +
  [[20, 24], [17, 20], [22, 26], [14, 22], [19, 17]].map(([a, b], i) => box(6, 19 + i * 8, 8, 2) + box(20, 19 + i * 8, a, 2) + box(48, 19 + i * 8, b, 2)).join('') +
  box(3, 56, 74, 9, A) + box(6, 59, 8, 3, K) + box(20, 59, 21, 3, K) + box(48, 59, 24, 3, K);

const checks = [0, 1, 2, 3].map((i) => {
  const y = 5 + i * 19;
  return line(`M5 ${y + 7}l5 5l10-11`, 3.4, i === 3 ? A : W) + box(30, y + 2, [44, 36, 46, 40][i], 3) + box(30, y + 8, [30, 40, 26, 32][i], 3);
}).join('');

const live =
  box(3, 8, 74, 1) + box(3, 71, 74, 1) + box(3, 8, 1, 64) + box(76, 8, 1, 64) + box(3, 19, 74, 1) +
  box(8, 12, 19, 4) + disc(31, 14, 2.6, A) + box(56, 13, 7, 2) + box(66, 13, 6, 2) +
  box(8, 25, 28, 5) + box(8, 33, 22, 5) + box(8, 44, 27, 2) + box(8, 49, 29, 2) + box(8, 54, 24, 2) + box(8, 61, 15, 6) +
  box(42, 25, 30, 42) + disc(57, 46, 12, K) + disc(57, 46, 6);

const gate =
  box(4, 74, 72, 2) + box(7, 22, 7, 52) + disc(10.5, 14, 5, A) +
  box(14, 28, 62, 1) + box(14, 35, 62, 1) + box(75, 28, 1, 8) +
  [16, 30, 44, 58, 70].map((x) => box(x, 28, 7, 8)).join('') +
  [22, 41, 60].map((x) => box(x, 48, 14, 1) + box(x, 68, 14, 1) + box(x, 48, 1, 21) + box(x + 13, 48, 1, 21) + box(x + 3, 52, 8, 2) + box(x + 3, 57, 8, 1) + box(x + 3, 60, 8, 1) + box(x + 3, 63, 5, 1)).join('');

const quiet = line('M2 40h9l4-16l6 32l5-22l3 6h41', 2.4) + disc(74, 40, 3.2, A);

const bowl =
  shape('M4 24C7 50 20 66 30 68H50C60 66 73 50 76 24Z') + box(29, 68, 22, 5) +
  `<ellipse cx="40" cy="24" rx="36" ry="8" fill="${W}"/><ellipse cx="40" cy="24" rx="32" ry="5.4" fill="${K}"/>` +
  [['M24 31l5 10l-7 8l9 8l-2 11', 0], ['M29 41l13 4l8-10l-3-4', 0], ['M42 45l4 12l-5 11', 0], ['M50 35l11 7l4 9', 0]]
    .map(([d]) => line(d as string, 4.6, K) + line(d as string, 2.4, A)).join('');

const pots =
  pot(14, 4, box(14 + 6, 9, 10, 2) + box(14 + 10, 6, 2, 3), 1) +
  pot(44, 4, line('M66 13q7 0 5 6t-7 5', 2)) +
  pot(1, 44, line('M9 48q-3-3 0-5M14 48q-3-3 0-5', 1.6)) +
  pot(29, 44, line('M49 60l7-5', 2) + line('M55 57l3-11', 1.6) + shape('M55 46l6 1l1-9z', A), 1) +
  pot(57, 44, line('M67 52l3 5l-3 4l2 4', 1.4, K), -1);

const bolt = shape('M47 1L17 45H36L27 79L64 31H44L58 1Z', A) + shape('M46.500 5L22 42H40L33.500 66L57 34H39L53 5Z');

const seed = disc(40, 40, 7, A);

const grid = (() => {
  const white: Point[] = [], amber: Point[] = [];
  for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) (x === 8 && y === 4 ? amber : white).push([4 + x * 6, 4 + y * 6]);
  return place(white, amber, 3.2);
})();

export const pictures = async () => ({
  page: await draw(page), clock: await draw(clock), sheet: await draw(sheet), checks: await draw(checks), live: await draw(live),
  seed: await draw(seed), gate: await draw(gate), quiet: await draw(quiet), bowl: await draw(bowl), pots: await draw(pots), bolt: await draw(bolt),
  grid, whole: characters(25_000), part: characters(6_600),
});
