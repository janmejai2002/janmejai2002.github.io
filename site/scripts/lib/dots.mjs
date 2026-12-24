/**
 * Turns one article drawing into dots: white on black, the drawing's own accent
 * colour in amber. The same dots are drawn by the build and moved by the page.
 *
 * Input: an SVG source with {{palette}} tokens. Output: a grid of dot sizes.
 */
import sharp from 'sharp';

export const COLS = 160;
export const ROWS = 90;
const SS = 6; // samples per cell side

// Flat stand-ins for the palette: how bright each token's dots should be.
// Paper is nothing, ink is full, the tints are quiet, any accent is amber.
const LEVEL = {
  paper: '#000000', 'paper-2': '#120000', paper2: '#120000', card: '#180000', border: '#5a0000',
  ink: '#ff0000', 'ink-soft': '#a00000', 'ink-faint': '#700000', solid: '#ff0000', 'on-solid': '#000000',
};
const ACCENT = '#ffff00'; // red = brightness, green = "this is the accent"

/** Strip the grain, swap tokens for levels, drop words (dots cannot spell small text). */
export function flat(svg) {
  return svg
    .replace(/<filter[\s\S]*?<\/filter>/g, '')
    .replace(/<(\w+)[^>]*filter="url\([^>]*?(\/>|>[\s\S]*?<\/\1>)/g, '')
    .replace(/<text[\s\S]*?<\/text>/g, '')
    .replace(/\{\{\s*([\w-]+)\s*\}\}/g, (_, t) => LEVEL[t] ?? ACCENT);
}

/** @returns {Promise<{size: Uint8Array, accent: Uint8Array}>} one byte per cell, 0 to 255 */
export async function dots(svg) {
  const w = COLS * SS, h = ROWS * SS;
  // The drawings sit on a grid of tens, which is where our cells meet. Half a cell
  // across puts each line down the middle of one row of dots instead of two.
  const moved = flat(svg).replace(/(<svg[^>]*?)viewBox="0 0 1600 900"/, '$1viewBox="-5 -5 1600 900"');
  const { data } = await sharp(Buffer.from(moved), { density: 96 })
    .resize(w, h, { fit: 'fill' }).flatten({ background: '#000' }).removeAlpha().raw()
    .toBuffer({ resolveWithObject: true });
  const size = new Uint8Array(COLS * ROWS), accent = new Uint8Array(COLS * ROWS);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    let sum = 0, top = 0, gold = 0;
    for (let y = 0; y < SS; y++) for (let x = 0; x < SS; x++) {
      const i = ((r * SS + y) * w + c * SS + x) * 3, v = data[i];
      sum += v; if (v > top) top = v; gold += data[i + 1];
    }
    // A thin line must survive, a filled area must not blind: mix the peak and the mean.
    const v = 0.55 * top + 0.45 * (sum / (SS * SS)), i = r * COLS + c;
    size[i] = Math.round(v); accent[i] = gold > sum * 0.4 && v > 20 ? 1 : 0;
  }
  return frame({ size, accent });
}

/** Drops the pale border most drawings carry, then moves in on what is left. */
function frame({ size, accent }) {
  let l = COLS, t = ROWS, r = 0, b = 0;
  for (let i = 0; i < size.length; i++) if (size[i] > 90) {
    const x = i % COLS, y = i / COLS | 0;
    if (x < l) l = x; if (x > r) r = x; if (y < t) t = y; if (y > b) b = y;
  }
  if (r <= l) return { size, accent, cols: COLS, rows: ROWS };
  const pad = 5; l = Math.max(0, l - pad); t = Math.max(0, t - pad); r = Math.min(COLS - 1, r + pad); b = Math.min(ROWS - 1, b + pad);
  const cols = r - l + 1, rows = b - t + 1, s2 = new Uint8Array(cols * rows), a2 = new Uint8Array(cols * rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const i = (y + t) * COLS + x + l; s2[y * cols + x] = size[i]; a2[y * cols + x] = accent[i]; }
  return { size: s2, accent: a2, cols, rows };
}

/** A tiny picture, one pixel a dot: red is the size, green says amber. The page reads it back. */
export async function toData({ size, accent, cols, rows }) {
  const px = Buffer.alloc(cols * rows * 3);
  for (let i = 0; i < size.length; i++) { px[i * 3] = size[i] < 16 ? 0 : size[i]; px[i * 3 + 1] = accent[i] ? 255 : 0; }
  const png = await sharp(px, { raw: { width: cols, height: rows, channels: 3 } }).png({ compressionLevel: 9, palette: false }).toBuffer();
  return `data:image/png;base64,${png.toString('base64')}`;
}

/** The dots as an SVG, for the still picture. */
export function toSvg({ size, accent, cols, rows }, { ink = '#fff', spark = '#F5A300', ground = '#000' } = {}, k = 10) {
  let a = '', b = '';
  for (let i = 0; i < size.length; i++) {
    if (size[i] < 16) continue;
    const x = (i % cols + .5) * k, y = ((i / cols | 0) + .5) * k, r = (Math.sqrt(size[i] / 255) * k * .42).toFixed(1);
    const s = `<circle cx="${x}" cy="${y}" r="${r}"/>`;
    if (accent[i]) b += s; else a += s;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cols * k} ${rows * k}" width="${cols * k}" height="${rows * k}"><rect width="100%" height="100%" fill="${ground}"/><g fill="${ink}">${a}</g><g fill="${spark}">${b}</g></svg>`;
}

/** A square close-up in big dots, for lists. It sits where the amber is, which is the point of the drawing. */
export function small({ size, accent, cols, rows }, n = 26) {
  let sx = 0, sy = 0, w = 0;
  for (let i = 0; i < size.length; i++) if (accent[i]) { sx += (i % cols) * size[i]; sy += (i / cols | 0) * size[i]; w += size[i]; }
  const step = Math.max(1, Math.min(cols, rows) / n), side = n * step;
  const l = Math.max(0, Math.min(cols - side, (w ? sx / w : cols / 2) - side / 2)), t = Math.max(0, Math.min(rows - side, (w ? sy / w : rows / 2) - side / 2));
  const s2 = new Uint8Array(n * n), a2 = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    let top = 0, gold = 0;
    for (let v = Math.floor(t + y * step); v < t + (y + 1) * step; v++) for (let u = Math.floor(l + x * step); u < l + (x + 1) * step; u++) {
      if (u >= cols || v >= rows) continue;
      const i = v * cols + u; if (size[i] > top) top = size[i]; if (accent[i]) gold = 1;
    }
    s2[y * n + x] = top; a2[y * n + x] = gold;
  }
  return { size: s2, accent: a2, cols: n, rows: n };
}

/** Half as many dots each way, each twice the size: for a phone, a card, a small picture. */
export function halve({ size, accent, cols, rows }) {
  const c2 = Math.ceil(cols / 2), r2 = Math.ceil(rows / 2), s2 = new Uint8Array(c2 * r2), a2 = new Uint8Array(c2 * r2);
  for (let i = 0; i < size.length; i++) {
    const j = ((i / cols | 0) >> 1) * c2 + ((i % cols) >> 1);
    if (size[i] > s2[j]) s2[j] = size[i];
    if (accent[i]) a2[j] = 1;
  }
  return { size: s2, accent: a2, cols: c2, rows: r2 };
}
