// Draws the punch card and packs it into a link. Works only with counts.
import { TOOLS, dateOf } from './read.js';

export const SITE = 'janmejai.in/punchcard';
const LABELS = ['new', 'day', 'night', 'early', 'weekend', 'polite', 'stuck', 'few', 'essay', 'marathon', 'evening'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const clock = (h) => `${h % 12 || 12} ${h < 12 ? 'am' : 'pm'}`;
export const shortDate = (year, doy) => { const d = dateOf(year, doy); return `${d.getUTCDate()} ${MON[d.getUTCMonth()]}`; };

// stock: [card, ink, what shows through the holes]
export const TEXT = {
  night: { title: 'Night shift', line: (c) => `${c.a}% of my prompts went in between 10 pm and 5 am.`, stock: ['#23408e', '#f6efda', '#ffc42e'] },
  early: { title: 'Early shift', line: (c) => `${c.a}% of my prompts went in between 5 and 9 am.`, stock: ['#f4a88c', '#43150f', '#a62216'] },
  weekend: { title: 'Weekend job', line: (c) => `${c.a}% of my prompts were on a Saturday or Sunday.`, stock: ['#2c7a55', '#f7f1dc', '#ffb0c4'] },
  polite: { title: 'Says please', line: (c) => `${c.a.toLocaleString('en')} prompts with a please or thank you. To a computer.`, stock: ['#f3bccb', '#5b102f', '#b0143f'] },
  stuck: { title: 'Still not working', line: (c) => `I typed that, or something like it, ${c.a.toLocaleString('en')} times.`, stock: ['#d5432d', '#fff1df', '#1d1a19'] },
  few: { title: 'Few words', line: (c) => `Half my prompts were ${c.a} word${c.a === 1 ? '' : 's'} or shorter.`, stock: ['#efdca2', '#242018', '#242018'] },
  essay: { title: 'Writes essays', line: (c) => `Half my prompts were ${c.a >= 2000 ? 'over 2,000' : c.a} words or longer.`, stock: ['#bfd8e6', '#11314a', '#dd4f27'] },
  marathon: { title: 'One more prompt', line: (c) => `${c.a.toLocaleString('en')} prompts in a single day, ${shortDate(c.year, c.b)}.`, stock: ['#ee8a2b', '#231402', '#231402'] },
  day: { title: 'Day shift', line: (c) => `My busiest hour was ${clock(c.a)}.`, stock: ['#efdca2', '#1c3d73', '#1c3d73'] },
  evening: { title: 'After hours', line: (c) => `My busiest hour was ${clock(c.a)}.`, stock: ['#0e5a63', '#f5efda', '#ff9166'] },
  new: { title: 'Just clocked in', line: (c) => `${c.a} day${c.a === 1 ? '' : 's'} in. Ask me again next year.`, stock: ['#cfe0c0', '#1e3f2b', '#1e3f2b'] },
};

/* ---------- counts to holes ---------- */

const firstDay = (year) => new Date(Date.UTC(year, 0, 1)).getUTCDay();

/** Where the day rows start: never so late that they run past 31 December. */
const fromDay = (c) => Math.min(c.first, 365 - 53);

/** Rows are weeks for a long history and days for a short one. Each cell is 0 to 3. */
export function gridFor(s, daily = false) {
  const span = s.last - s.first + 1, byDay = daily || span <= 53;
  const from = daily ? 0 : fromDay(s), off = firstDay(s.year);
  const rows = 53 * (daily ? 7 : 1), sums = new Uint32Array(rows * 24);
  for (let d = 0; d < 366; d++) for (let h = 0; h < 24; h++) {
    const n = s.grid[d * 24 + h]; if (!n) continue;
    const r = byDay ? d - from : Math.min(52, Math.floor((d + off) / 7));
    sums[r * 24 + h] += n;
  }
  const v = [...sums].filter(Boolean).sort((a, b) => a - b), q = (p) => v[Math.floor(v.length * p)] || 1;
  const mid = Math.max(2, q(0.5)), top = Math.max(3, q(0.85));
  return { byDay, rows, levels: Uint8Array.from(sums, (n) => !n ? 0 : n >= top ? 3 : n >= mid ? 2 : 1) };
}

/* ---------- the link ---------- */

const HEAD = 16, CELLS = 53 * 24, SIZE = HEAD + CELLS / 4;
const check = (b) => b.slice(1).reduce((a, x) => (a * 31 + x) % 251, 7);

export function encode(s, pick) {
  const c = s.choices[pick], g = gridFor(s), b = new Uint8Array(SIZE), n = Math.min(s.prompts, 0xffffff);
  const a = Math.min(c.a, 0xffff);
  b.set([0, s.year - 2020, LABELS.indexOf(c.label), a >> 8, a & 255, c.b >> 8, c.b & 255, n >> 16, (n >> 8) & 255, n & 255,
    s.days >> 8, s.days & 255, s.first >> 1, s.last >> 1, (s.first & 1) | (s.last & 1) << 1 | (g.byDay ? 4 : 0), s.tools.reduce((x, on, i) => x | (on ? 1 << i : 0), 0)]);
  g.levels.forEach((v, i) => { b[HEAD + (i >> 2)] |= v << (i & 3) * 2; });
  b[0] = check(b);
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decode(code) {
  if (!/^[\w-]{40,520}$/.test(code || '')) return null;
  let b; try { b = Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), (x) => x.charCodeAt(0)); } catch { return null; }
  if (b.length !== SIZE || b[0] !== check(b) || !LABELS[b[2]] || !b[15] || b[15] > 7) return null;
  const c = { year: 2020 + b[1], label: LABELS[b[2]], a: b[3] << 8 | b[4], b: b[5] << 8 | b[6], prompts: b[7] << 16 | b[8] << 8 | b[9],
    days: b[10] << 8 | b[11], first: b[12] << 1 | b[14] & 1, last: b[13] << 1 | (b[14] >> 1) & 1, byDay: !!(b[14] & 4), rows: 53,
    tools: TOOLS.map((_, i) => !!(b[15] & 1 << i)), levels: Uint8Array.from({ length: CELLS }, (_, i) => b[HEAD + (i >> 2)] >> (i & 3) * 2 & 3) };
  return c.year >= 2026 && c.year < 2040 && c.first <= c.last && c.last < 366 && c.b < 366 && c.days >= 1 && c.days <= c.last - c.first + 1 && c.prompts >= c.days ? c : null;
}

/* ---------- drawing ---------- */

const FONT = '"IBM Plex Sans Condensed", "Arial Narrow", sans-serif', MONO = '"IBM Plex Mono", monospace';
export const loadFonts = () => Promise.all(['400 20px ', '600 20px ', '700 20px '].map((w) => document.fonts.load(w + '"IBM Plex Sans Condensed"')).concat(document.fonts.load('500 20px "IBM Plex Mono"')));

function wrap(x, text, width) {
  const out = []; let l = '';
  for (const w of text.split(' ')) { const n = l ? l + ' ' + w : w; if (l && x.measureText(n).width > width) { out.push(l); l = w; } else l = n; }
  return out.concat(l);
}
function slot(x, X, Y, w, h) { x.beginPath(); x.roundRect(X, Y, w, h, Math.min(w, h) * 0.18); }

/** Draws a card. `shown` (0 to 1) is how much has been punched, for the animation. */
export function draw(canvas, c, { shown = 1, W = 1080, H = 1350, poster = false } = {}) {
  canvas.width = W; canvas.height = H;
  const x = canvas.getContext('2d'), T = TEXT[c.label], [stock, ink, back] = T.stock, u = W / 1080;
  const m = 44 * u, L = m, R = W - m, top = m, bot = H - m, cut = 92 * u, pad = 48 * u;
  x.fillStyle = back; x.fillRect(0, 0, W, H);
  const outline = () => { x.beginPath(); x.moveTo(L + cut, top); x.lineTo(R, top); x.lineTo(R, bot); x.lineTo(L, bot); x.lineTo(L, top + cut); x.closePath(); };
  x.save(); x.shadowColor = 'rgba(0,0,0,.38)'; x.shadowBlur = 26 * u; x.shadowOffsetY = 9 * u; outline(); x.fillStyle = stock; x.fill(); x.restore();

  x.fillStyle = ink; x.textBaseline = 'alphabetic';
  const l = L + pad, r = R - pad;
  let y = top + 78 * u;
  x.font = `600 ${27 * u}px ${FONT}`; x.textAlign = 'right'; x.fillText(TOOLS.filter((_, i) => c.tools[i]).join('  +  '), r, y);
  x.textAlign = 'left'; x.fillText(String(c.year), l + 62 * u, y);
  let size = 158 * u; do { x.font = `700 ${size}px ${FONT}`; size -= 2 * u; } while (x.measureText(T.title).width > r - l);
  y += 144 * u; x.fillText(T.title, l - 5 * u, y);
  x.font = `400 ${38 * u}px ${FONT}`; y += 70 * u;
  for (const t of wrap(x, T.line(c), r - l)) { x.fillText(t, l, y); y += 45 * u; }

  // the field: hours across, weeks or days down
  const foot = bot - 142 * u, gx = l + 58 * u, gy = y + 26 * u, cw = (r - gx) / 24, rh = (foot - gy) / c.rows;
  x.font = `500 ${17 * u}px ${MONO}`; x.textAlign = 'center';
  [0, 3, 6, 9, 12, 15, 18, 21].forEach((h) => x.fillText(h === 0 ? '12am' : h === 12 ? '12pm' : String(h % 12), gx + (h + 0.5) * cw, gy - 8 * u));
  x.textAlign = 'left';
  const off = firstDay(c.year); let lastM = -1, lastY = -99;
  for (let i = 0; i < c.rows; i++) {
    const doy = poster ? i : c.byDay ? fromDay(c) + i : Math.max(0, i * 7 - off + 3), d = dateOf(c.year, doy);
    if (d.getUTCFullYear() !== c.year) break;
    if (d.getUTCMonth() !== lastM && i * rh - lastY > 20 * u) { lastM = d.getUTCMonth(); lastY = i * rh; x.fillText(MON[lastM], l, gy + i * rh + 15 * u); }
  }
  const total = c.rows * 24, upto = Math.floor(total * shown), sh = rh * 0.64;
  x.fillStyle = ink; x.globalAlpha = 0.17;
  for (let i = 0; i < total; i++) if (!c.levels[i] || i >= upto) x.fillRect(gx + (i % 24 + 0.42) * cw, gy + ((i / 24 | 0) + 0.42) * rh, cw * 0.16, Math.max(1, rh * 0.16));
  x.globalAlpha = 1;
  for (let i = 0; i < upto; i++) {
    const v = c.levels[i]; if (!v) continue;
    const w = cw * [0, 0.34, 0.62, 0.9][v], X = gx + (i % 24 + 0.5) * cw - w / 2, Y = gy + (i / 24 | 0) * rh + (rh - sh) / 2;
    slot(x, X, Y, w, sh); x.fillStyle = back; x.fill();
    x.save(); x.clip(); x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(X, Y, w, sh * 0.2); x.restore();
  }

  x.fillStyle = ink;
  x.font = `700 ${72 * u}px ${FONT}`; const num = c.prompts.toLocaleString('en'); x.fillText(num, l, bot - 50 * u);
  const nw = x.measureText(num).width;
  x.font = `600 ${31 * u}px ${FONT}`; x.fillText('prompts', l + nw + 14 * u, bot - 50 * u);
  x.textAlign = 'right';
  x.fillText(SITE, r, bot - 50 * u);
  x.font = `400 ${27 * u}px ${FONT}`; x.fillText(`on ${c.days} day${c.days === 1 ? '' : 's'}, ${shortDate(c.year, c.first)} to ${shortDate(c.year, c.last)}`, r, bot - 89 * u);
}

/** The same card with every single day on it, sized for an A3 print. */
export function drawPoster(canvas, s, pick, scale = 1) {
  const g = gridFor(s, true), ch = s.choices[pick];
  draw(canvas, { ...s, ...ch, levels: g.levels, rows: 365, byDay: true }, { W: Math.round(3508 * scale), H: Math.round(4961 * scale), poster: true });
}
