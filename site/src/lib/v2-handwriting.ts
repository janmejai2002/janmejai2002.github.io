/**
 * Variable-width Apple-Pencil handwriting & doodle renderer powered by
 * `perfect-freehand` and Janmejai's 5-variant custom alphabet (`JANMEJAI_HAND`).
 *
 * Every rendered word automatically cycles/selects across 5 distinct letter
 * variants (`variants[0..4]`) deterministically per position so repeated letters
 * (like `Yoooo.`) never look identical, while emitting:
 *  - `fillD`: tapered variable-width pressure-sensitive SVG polygon path
 *  - `maskD` + `len`: smooth centerline reveal path so a line's `<mask>` can
 *    weave each stroke organically at 60fps from nib entry to lift-off.
 */

import { getStroke } from 'perfect-freehand';
import { JANMEJAI_HAND, type HandPoint } from '../data/janmejai-hand.ts';

export interface InkStroke {
  fillD: string;
  maskD: string;
  len: number;
  maskWidth: number;
  color?: string;
  isDot?: boolean;
}

export interface InkPhraseOpts {
  x: number;
  y: number;
  size?: number;
  align?: 'left' | 'center' | 'right';
  tracking?: number;
  strokeSize?: number;
  color?: string;
  seed?: number;
}

export interface InkBounds {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  strokes: InkStroke[];
}

function hashStep(a: number, b: number): number {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function pointsToSvgFill(pts: number[][]): string {
  if (pts.length < 3) return '';
  const len = pts.length;
  const parts: string[] = [`M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}Q`];
  for (let i = 0; i < len; i++) {
    const p0 = pts[i];
    const p1 = pts[(i + 1) % len];
    const mx = ((p0[0] + p1[0]) * 0.5).toFixed(1);
    const my = ((p0[1] + p1[1]) * 0.5).toFixed(1);
    parts.push(`${p0[0].toFixed(1)} ${p0[1].toFixed(1)} ${mx} ${my} `);
  }
  parts.push('Z');
  return parts.join('');
}

function centerlinePath(pts: HandPoint[]): { d: string; len: number } {
  if (!pts.length) return { d: '', len: 1 };
  if (pts.length === 1) {
    return { d: `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}l0.6 0.6`, len: 1.5 };
  }
  let total = 0;
  const segs = [`M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`];
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    segs.push(`L${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`);
  }
  return { d: segs.join(''), len: Math.round(Math.max(1.5, total) * 10) / 10 };
}

function densifyStroke(pts: HandPoint[]): HandPoint[] {
  if (pts.length < 2) return pts;
  const out: HandPoint[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0, p0] = pts[i - 1];
    const [x1, y1, p1] = pts[i];
    const d = Math.hypot(x1 - x0, y1 - y0);
    const steps = Math.max(1, Math.ceil(d / 3.5));
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      out.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, p0 + (p1 - p0) * t]);
    }
  }
  return out;
}

export function renderFreehandStroke(
  rawPts: HandPoint[],
  strokeSize: number,
  color?: string,
  isDot = false
): InkStroke | null {
  if (!rawPts.length) return null;
  const { d: maskD, len } = centerlinePath(rawPts);
  if (isDot || len <= 2.4) {
    const [cx, cy] = rawPts[0];
    const r = Math.max(1.8, strokeSize * 0.52);
    const fillD = `M${(cx - r).toFixed(1)} ${cy.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(r * 2).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-r * 2).toFixed(1)} 0`;
    return {
      fillD,
      maskD,
      len: 2.2,
      maskWidth: Math.ceil(r * 3 + 4),
      color,
      isDot: true,
    };
  }

  const dense = densifyStroke(rawPts).map(
    ([x, y, p]): HandPoint => [x, y, Math.min(0.88, Math.max(0.68, p))]
  );
  const outline = getStroke(dense, {
    size: strokeSize,
    thinning: 0.14,
    smoothing: 0.6,
    streamline: 0.35,
    last: true,
    simulatePressure: false,
    easing: (t) => t,
    start: { taper: 0, cap: true },
    end: { taper: 0, cap: true },
  });
  const fillD = pointsToSvgFill(outline);
  if (!fillD) return null;

  return {
    fillD,
    maskD,
    len,
    maskWidth: Math.ceil(strokeSize * 2.1 + 6),
    color,
    isDot: false,
  };
}

/**
 * Render a phrase using Janmejai's 5-variant custom alphabet + `perfect-freehand`.
 * Each character deterministically picks one of 5 variants (avoiding repeats on
 * consecutive identical letters like `oooo`).
 */
export function renderHandPhrase(text: string, opts: InkPhraseOpts): InkBounds {
  const size = opts.size ?? 58;
  const scale = size / 100;
  const tracking = opts.tracking ?? 1.8;
  const strokeSize = opts.strokeSize ?? Math.max(3.6, size * 0.088);
  const seed = opts.seed ?? 1;
  const spaceAdv = 26 * scale;

  // Measure total width first
  let totalW = 0;
  const charMeta: { ch: string; adv: number; vIdx: number }[] = [];
  const lastVariant: Record<string, number> = {};

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === ' ') {
      totalW += spaceAdv;
      charMeta.push({ ch, adv: spaceAdv, vIdx: 0 });
      continue;
    }
    const glyph = JANMEJAI_HAND[ch];
    if (!glyph) {
      totalW += spaceAdv * 0.7;
      charMeta.push({ ch, adv: spaceAdv * 0.7, vIdx: 0 });
      continue;
    }
    const adv = glyph.advance * scale + tracking;
    let vIdx = Math.floor(hashStep(seed + i * 1.37, ch.charCodeAt(0)) * 5) % 5;
    if (lastVariant[ch] === vIdx) vIdx = (vIdx + 1 + (i % 3)) % 5;
    lastVariant[ch] = vIdx;
    totalW += adv;
    charMeta.push({ ch, adv, vIdx });
  }

  let cursorX = opts.x;
  if (opts.align === 'center') cursorX -= totalW * 0.5;
  else if (opts.align === 'right') cursorX -= totalW;

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const strokes: InkStroke[] = [];

  for (let i = 0; i < charMeta.length; i++) {
    const { ch, adv, vIdx } = charMeta[i];
    if (ch === ' ' || !JANMEJAI_HAND[ch]) {
      cursorX += adv;
      continue;
    }
    const glyph = JANMEJAI_HAND[ch];
    const variant = glyph.variants[vIdx];
    const yJitter = (hashStep(seed + i * 2.1, vIdx) - 0.5) * 1.8 * scale;

    for (const sPts of variant) {
      const scaled: HandPoint[] = sPts.map(([px, py, pr]) => {
        const sx = cursorX + px * scale;
        const sy = opts.y + py * scale + yJitter;
        if (sx < minX) minX = sx;
        if (sx > maxX) maxX = sx;
        if (sy < minY) minY = sy;
        if (sy > maxY) maxY = sy;
        return [sx, sy, pr];
      });
      const isDot =
        scaled.length === 2 &&
        Math.hypot(scaled[1][0] - scaled[0][0], scaled[1][1] - scaled[0][1]) < 2.2;
      const st = renderFreehandStroke(scaled, strokeSize, opts.color, isDot);
      if (st) strokes.push(st);
    }
    cursorX += adv;
  }

  if (!Number.isFinite(minX)) {
    minX = opts.x;
    maxX = opts.x;
    minY = opts.y - size * 0.7;
    maxY = opts.y;
  }

  return { x0: minX, y0: minY, x1: maxX, y1: maxY, strokes };
}

/* ---------- Organic Hand-Drawn Freehand Doodles ---------- */

export function renderHandBox(
  x: number,
  y: number,
  w: number,
  h: number,
  rx = 18,
  strokeSize = 4.2,
  color?: string,
  seed = 1
): InkStroke[] {
  const r = Math.min(rx, w * 0.25, h * 0.35);
  const raw: HandPoint[] = [];
  const pushLine = (x0: number, y0: number, x1: number, y1: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const t = i / n;
      raw.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, 0.56]);
    }
  };
  const pushArc = (cx: number, cy: number, a0: number, a1: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const t = i / n;
      const a = a0 + (a1 - a0) * t;
      raw.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0.5]);
    }
  };

  pushLine(x + r, y, x + w - r, y, 10);
  pushArc(x + w - r, y + r, -Math.PI / 2, 0, 5);
  pushLine(x + w, y + r, x + w, y + h - r, 8);
  pushArc(x + w - r, y + h - r, 0, Math.PI / 2, 5);
  pushLine(x + w - r, y + h, x + r, y + h, 10);
  pushArc(x + r, y + h - r, Math.PI / 2, Math.PI, 5);
  pushLine(x, y + h - r, x, y + r, 8);
  pushArc(x + r, y + r, Math.PI, 1.48 * Math.PI, 5);

  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const wobbled: HandPoint[] = raw.slice(1).map(([px, py], i) => {
    const t = i / raw.length;
    const dx = px - cx;
    const dy = py - cy;
    const dn = Math.hypot(dx, dy) || 1;
    const w1 = 2.1 * (0.6 * Math.sin(t * 9.2 + seed) + 0.4 * Math.cos(t * 17.5 + seed * 2));
    const pr = 0.46 + 0.24 * Math.sin(t * Math.PI * 2 + seed);
    return [px + (dx / dn) * w1, py + (dy / dn) * w1, pr];
  });
  const st = renderFreehandStroke(wobbled, strokeSize, color);
  return st ? [st] : [];
}

export function renderHandOval(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  turns = 1.18,
  strokeSize = 4.0,
  color?: string,
  seed = 2
): InkStroke[] {
  const pts: HandPoint[] = [];
  const steps = 38;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const ang = -2.2 + t * turns * Math.PI * 2;
    const drift = 1 + (t - 0.5) * 0.08;
    const w = 2.2 * Math.sin(t * 11 + seed);
    pts.push([
      cx + (rx * drift + w) * Math.cos(ang),
      cy + (ry * drift + w * 0.8) * Math.sin(ang),
      0.42 + 0.3 * Math.sin(t * Math.PI),
    ]);
  }
  const st = renderFreehandStroke(pts, strokeSize, color);
  return st ? [st] : [];
}

export function renderHandUnderline(
  x1: number,
  x2: number,
  y: number,
  strokeSize = 3.8,
  color?: string,
  seed = 3
): InkStroke[] {
  const pts: HandPoint[] = [];
  const steps = 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const px = x1 + (x2 - x1) * t;
    const py = y + Math.sin(t * Math.PI) * 3.8 + 1.1 * Math.sin(t * 9 + seed);
    pts.push([px, py, 0.35 + 0.42 * Math.sin(t * Math.PI)]);
  }
  const st = renderFreehandStroke(pts, strokeSize, color);
  return st ? [st] : [];
}

export function renderHandArrow(
  p0: [number, number],
  p1: [number, number],
  ctrl?: [number, number],
  strokeSize = 4.0,
  color?: string,
  seed = 4
): InkStroke[] {
  const shaft: HandPoint[] = [];
  const steps = 16;
  const cx = ctrl ? ctrl[0] : (p0[0] + p1[0]) * 0.5;
  const cy = ctrl ? ctrl[1] : (p0[1] + p1[1]) * 0.5 - 6;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const x = mt * mt * p0[0] + 2 * mt * t * cx + t * t * p1[0];
    const y = mt * mt * p0[1] + 2 * mt * t * cy + t * t * p1[1];
    shaft.push([x, y + Math.sin(t * 8 + seed) * 1.1, 0.38 + 0.38 * Math.sin(t * Math.PI)]);
  }
  const ang = Math.atan2(p1[1] - cy, p1[0] - cx);
  const hl = 17;
  const h1: [number, number] = [p1[0] + Math.cos(ang + Math.PI - 0.54) * hl, p1[1] + Math.sin(ang + Math.PI - 0.54) * hl];
  const h2: [number, number] = [p1[0] + Math.cos(ang + Math.PI + 0.56) * hl, p1[1] + Math.sin(ang + Math.PI + 0.56) * hl];
  const head: HandPoint[] = [
    [h1[0], h1[1], 0.4],
    [p1[0], p1[1], 0.72],
    [h2[0], h2[1], 0.36],
  ];
  const out: InkStroke[] = [];
  const s1 = renderFreehandStroke(shaft, strokeSize, color);
  const s2 = renderFreehandStroke(head, strokeSize * 0.95, color);
  if (s1) out.push(s1);
  if (s2) out.push(s2);
  return out;
}

export function renderHandSmiley(cx: number, cy: number, r = 18, strokeSize = 4.2, color?: string): InkStroke[] {
  const out: InkStroke[] = [];
  const e1 = renderFreehandStroke([[cx - r * 0.45, cy - r * 0.3, 0.8], [cx - r * 0.45 + 0.5, cy - r * 0.3 + 0.5, 0.8]], strokeSize, color, true);
  const e2 = renderFreehandStroke([[cx + r * 0.42, cy - r * 0.34, 0.8], [cx + r * 0.42 + 0.5, cy - r * 0.34 + 0.5, 0.8]], strokeSize, color, true);
  const smilePts: HandPoint[] = [];
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const mt = 1 - t;
    const p0x = cx - r * 0.72;
    const p0y = cy + r * 0.14;
    const c1x = cx;
    const c1y = cy + r * 0.95;
    const p1x = cx + r * 0.76;
    const p1y = cy + r * 0.08;
    smilePts.push([
      mt * mt * p0x + 2 * mt * t * c1x + t * t * p1x,
      mt * mt * p0y + 2 * mt * t * c1y + t * t * p1y,
      0.38 + 0.38 * Math.sin(t * Math.PI),
    ]);
  }
  const sm = renderFreehandStroke(smilePts, strokeSize, color);
  if (e1) out.push(e1);
  if (e2) out.push(e2);
  if (sm) out.push(sm);
  return out;
}

export function renderHandHighlightRing(
  x: number,
  y: number,
  w: number,
  h: number,
  color = 'var(--v2-amber)',
  seed = 7
): InkStroke[] {
  return renderHandOval(
    x + w * 0.5,
    y + h * 0.5,
    w * 0.56,
    h * 0.58,
    1.14,
    3.6,
    color,
    seed
  );
}

export function renderHandDashTicks(
  x: number,
  y: number,
  w: number,
  h: number,
  strokeSize = 3.4,
  color?: string
): InkStroke[] {
  const out: InkStroke[] = [];
  for (let i = 0; i < 5; i++) {
    const t = i / 4;
    const tx = x + 22 + t * (w - 44);
    const tyTop = y - 16 - Math.sin(t * Math.PI) * 5;
    const tyBot = y + h + 16 + Math.sin(t * Math.PI) * 5;
    const s1 = renderFreehandStroke([[tx - 8, tyTop + 1.5, 0.55], [tx + 8, tyTop - 1.5, 0.6]], strokeSize, color);
    const s2 = renderFreehandStroke([[tx - 8, tyBot - 1.5, 0.55], [tx + 8, tyBot + 1.5, 0.6]], strokeSize, color);
    if (s1) out.push(s1);
    if (s2) out.push(s2);
  }
  return out;
}
