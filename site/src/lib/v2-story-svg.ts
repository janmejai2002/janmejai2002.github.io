/**
 * Kintsugi Storytelling Theatre artwork for janmejai.in V2 (`viewBox="0 0 1200 800"`).
 *
 * Transitions seamlessly from electric iPad dotted lines -> a Japanese urushi
 * kintsugi brush -> porcelain cracks mended in liquid gold -> a 3/4-perspective
 * 7-shard ceramic chawan bowl -> the 5 canonical wAIbi-sabi pottery crew members
 * (`tsugi`, `oops`, `uso`, `kiki`, `fude`).
 *
 * Zero hardcoded hex or rgb() colours: every fill/stroke resolves through site
 * tokens (`var(--...)`) or `url(#v2-kintsugi-gold)`. Completely deterministic.
 */

import { CREW_VIEW, drawCrew, type Mood, type Who } from './crew.ts';

export const STORY_VIEW = { width: 1200, height: 800, cx: 600, cy: 400 } as const;

type Pt = [number, number];

export interface VortexRibbon {
  id: string;
  d: string;
  len: number;
  neonColor: string;
  wabiColor: string;
  dash: string;
  width: number;
  delay: number;
  layer: 'back' | 'front';
}

export interface BrushPart {
  id: string;
  d: string;
  len: number;
  fill?: string;
  stroke: string;
  width: number;
  kind: 'shaft' | 'ferrule' | 'bristle' | 'wrap' | 'gold-drop';
}

export interface CrackPath {
  id: string;
  d: string;
  len: number;
  width: number;
  delay: number;
  branch?: boolean;
}

export interface BowlShard {
  id: string;
  d: string;
  glazeToken: string;
  dx: number;
  dy: number;
  drot: number;
  delay: number;
  label: string;
}

export interface BowlSeam {
  id: string;
  d: string;
  len: number;
  width: number;
  delay: number;
}

export interface CrewSlot {
  who: Who;
  mood: Mood;
  x: number;
  y: number;
  size: number;
  threadColor: string;
  threadPath: string;
  threadLen: number;
  caption: string;
  delay: number;
}

export interface SparkTrail {
  d: string;
  len: number;
  color: string;
  delay: number;
}

/* ---------- deterministic geometry helpers ---------- */

function polyLen(pts: Pt[]): number {
  let total = 0;
  for (let i = 1; i < pts.length; i++) {
    total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  }
  return Math.round(Math.max(1, total) * 10) / 10;
}

function cubicLen(p0: Pt, p1: Pt, p2: Pt, p3: Pt, steps = 40): number {
  let total = 0;
  let px = p0[0];
  let py = p0[1];
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const mt = 1 - t;
    const x =
      mt * mt * mt * p0[0] +
      3 * mt * mt * t * p1[0] +
      3 * mt * t * t * p2[0] +
      t * t * t * p3[0];
    const y =
      mt * mt * mt * p0[1] +
      3 * mt * mt * t * p1[1] +
      3 * mt * t * t * p2[1] +
      t * t * t * p3[1];
    total += Math.hypot(x - px, y - py);
    px = x;
    py = y;
  }
  return Math.round(Math.max(1, total) * 10) / 10;
}

function fmt(p: Pt): string {
  return `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
}

function polyPath(pts: Pt[], close = false): string {
  if (!pts.length) return '';
  return `M${pts.map(fmt).join('L')}${close ? 'Z' : ''}`;
}

/* ---------- 1. Dotted-Line Vortex Ribbons (28 sweeping 3D loops) ---------- */

const NEON_PAL = [
  'var(--v2-cyan)',
  'var(--v2-neon-green)',
  'var(--v2-bright-yellow)',
  'var(--v2-pink)',
  'var(--v2-mint)',
  'var(--v2-sky)',
  'var(--v2-orchid)',
] as const;

const WABI_PAL = [
  'var(--mizu)',
  'var(--moss)',
  'var(--ochre)',
  'var(--hanko)',
  'var(--plum)',
  'var(--indigo)',
  'var(--gold)',
] as const;

function buildVortexRibbons(): VortexRibbon[] {
  const out: VortexRibbon[] = [];
  const tipX = 555;
  const tipY = 418;
  const cx = 600;
  const cy = 400;

  for (let i = 0; i < 28; i++) {
    const k = i / 28;
    const angle = k * Math.PI * 2 + (i % 2) * 0.24;
    const outerRx = 310 + (i % 7) * 58 + Math.sin(i * 1.9) * 34;
    const outerRy = 128 + (i % 5) * 44 + Math.cos(i * 1.4) * 26;
    const tilt = Math.sin(i * 0.9) * 0.34;
    const cosT = Math.cos(tilt);
    const sinT = Math.sin(tilt);

    const rot = (x: number, y: number): Pt => [
      cx + x * cosT - y * sinT,
      cy + x * sinT + y * cosT,
    ];

    const start = rot(Math.cos(angle) * outerRx, Math.sin(angle) * outerRy);
    const c1 = rot(
      Math.cos(angle + 1.05) * (outerRx * 0.94),
      Math.sin(angle + 1.05) * (outerRy * 1.12)
    );
    const c2 = rot(
      Math.cos(angle + 2.25) * (outerRx * 0.42),
      Math.sin(angle + 2.25) * (outerRy * 0.56)
    );
    const end: Pt = [
      tipX + Math.cos(angle + 3.05) * (24 + (i % 4) * 14),
      tipY + Math.sin(angle + 3.05) * (14 + (i % 3) * 10),
    ];

    const d = `M${fmt(start)}C${fmt(c1)} ${fmt(c2)} ${fmt(end)}`;
    const dashLong = 5 + (i % 4) * 4;
    const dashGap = 11 + (i % 5) * 4;
    out.push({
      id: `rib-${i + 1}`,
      d,
      len: cubicLen(start, c1, c2, end, 40),
      neonColor: NEON_PAL[i % NEON_PAL.length],
      wabiColor: WABI_PAL[i % WABI_PAL.length],
      dash: `${dashLong} ${dashGap}`,
      width: Number((1.6 + (i % 4) * 0.65).toFixed(2)),
      delay: Number(((i % 10) * 0.08).toFixed(2)),
      layer: i % 2 === 0 ? 'back' : 'front',
    });
  }
  return out;
}

export const VORTEX_RIBBONS: VortexRibbon[] = buildVortexRibbons();

/* ---------- 2. Japanese Kintsugi Urushi Brush -> tip at (555, 418) ---------- */

export const BRUSH_PATHS: BrushPart[] = [
  // Tapered bamboo / black-lacquer shaft body outline
  {
    id: 'br-shaft',
    d: 'M664 196C671 191 681 196 680 205L604 352L587 343L664 196Z',
    len: 375,
    fill: 'var(--v2-void-soft)',
    stroke: 'var(--v2-white)',
    width: 2.3,
    kind: 'shaft',
  },
  // Wood/lacquer central spine highlight along shaft
  {
    id: 'br-spine',
    d: 'M669 208L599 344',
    len: 153,
    stroke: 'var(--v2-gold-mid)',
    width: 1.4,
    kind: 'shaft',
  },
  // Bamboo end cap knot ring
  {
    id: 'br-cap',
    d: 'M662 200Q671 206 679 209',
    len: 20,
    stroke: 'var(--v2-gold-hi)',
    width: 2.2,
    kind: 'wrap',
  },
  // Hanging silk loop at top of brush handle
  {
    id: 'br-loop',
    d: 'M673 195C682 178 702 178 697 192C694 200 684 201 679 199',
    len: 68,
    stroke: 'var(--v2-gold-mid)',
    width: 1.8,
    kind: 'wrap',
  },
  // Cord wrap bands gripping shaft above ferrule
  {
    id: 'br-wrap-1',
    d: 'M616 300Q625 305 632 308M610 311Q619 316 626 319M604 322Q613 327 620 330',
    len: 60,
    stroke: 'var(--ochre)',
    width: 2.1,
    kind: 'wrap',
  },
  // Brushed gold ferrule ring joining shaft to tuft
  {
    id: 'br-ferrule',
    d: 'M586 342L605 352L594 374L575 364Z',
    len: 92,
    fill: 'url(#v2-kintsugi-gold)',
    stroke: 'var(--v2-gold-hi)',
    width: 1.8,
    kind: 'ferrule',
  },
  // Calligraphic tapered bristle tuft soaked in molten gold
  {
    id: 'br-bristle',
    d: 'M576 364C566 378 559 396 555 418C571 404 585 390 594 374Z',
    len: 132,
    fill: 'url(#v2-kintsugi-gold)',
    stroke: 'var(--v2-gold-hi)',
    width: 1.9,
    kind: 'bristle',
  },
  // Inner hairlines sweeping into contact tip
  {
    id: 'br-hairs',
    d: 'M580 369C571 384 564 399 558 414M587 372C579 386 571 399 560 415',
    len: 98,
    stroke: 'var(--v2-gold-deep)',
    width: 1.3,
    kind: 'bristle',
  },
  // Three suspended molten gold sheen droplets near tip
  {
    id: 'br-drop-1',
    d: 'M547 424c-3 5-1 9 2 9s5-4-2-9z',
    len: 24,
    fill: 'url(#v2-kintsugi-gold)',
    stroke: 'var(--v2-gold-hi)',
    width: 1.1,
    kind: 'gold-drop',
  },
  {
    id: 'br-drop-2',
    d: 'M539 406c-2 4-1 7 1.5 7s3.5-3-1.5-7z',
    len: 19,
    fill: 'url(#v2-kintsugi-gold)',
    stroke: 'var(--v2-gold-hi)',
    width: 1.0,
    kind: 'gold-drop',
  },
  {
    id: 'br-drop-3',
    d: 'M568 429c-2 3.5-1 6 1.4 6s3.4-2.5-1.4-6z',
    len: 16,
    fill: 'url(#v2-kintsugi-gold)',
    stroke: 'var(--v2-gold-hi)',
    width: 1.0,
    kind: 'gold-drop',
  },
];

/* ---------- 3. Fracture Cracks Radiating From (555, 418) ---------- */

const RAW_CRACKS: { id: string; pts: Pt[]; width: number; delay: number; branch?: boolean }[] = [
  { id: 'ck-1', pts: [[555, 418], [520, 396], [486, 405], [442, 378], [398, 386], [358, 360]], width: 3.4, delay: 0.0 },
  { id: 'ck-1b', pts: [[486, 405], [468, 438], [434, 456], [408, 488]], width: 1.8, delay: 0.24, branch: true },
  { id: 'ck-2', pts: [[555, 418], [584, 392], [622, 400], [666, 372], [718, 382], [762, 355]], width: 3.2, delay: 0.06 },
  { id: 'ck-2b', pts: [[666, 372], [692, 340], [728, 326]], width: 1.6, delay: 0.28, branch: true },
  { id: 'ck-3', pts: [[555, 418], [540, 456], [562, 492], [538, 536], [556, 578]], width: 3.5, delay: 0.08 },
  { id: 'ck-3b', pts: [[562, 492], [598, 514], [624, 548], [648, 574]], width: 1.9, delay: 0.3, branch: true },
  { id: 'ck-4', pts: [[555, 418], [598, 438], [634, 466], [684, 458], [732, 486], [778, 476]], width: 2.8, delay: 0.12 },
  { id: 'ck-4b', pts: [[684, 458], [708, 424], [748, 414]], width: 1.5, delay: 0.34, branch: true },
  { id: 'ck-5', pts: [[555, 418], [510, 444], [472, 482], [430, 502], [386, 536]], width: 2.9, delay: 0.16 },
  { id: 'ck-6', pts: [[555, 418], [548, 372], [526, 336], [540, 294], [520, 258]], width: 2.2, delay: 0.18 },
  { id: 'ck-6b', pts: [[526, 336], [492, 318], [462, 298]], width: 1.4, delay: 0.38, branch: true },
];

export const CRACK_PATHS: CrackPath[] = RAW_CRACKS.map((c) => ({
  id: c.id,
  d: polyPath(c.pts, false),
  len: polyLen(c.pts),
  width: c.width,
  delay: c.delay,
  branch: c.branch,
}));

/* ---------- 4. 3/4-Perspective 7-Shard Kintsugi Chawan Bowl ---------- */

/*
 * Bowl silhouette centered around (600, 448):
 *   Outer rim ellipse: left (355, 404), front-center (600, 466), right (845, 404)
 *   Belly curves smoothly down to foot-ring: left-foot (502, 588) .. right-foot (698, 588)
 *
 * Shared internal fracture polylines guarantee zero gaps when assembled (`dx=0, dy=0, drot=0`):
 */
const RIM_FRONT: Pt[] = [
  [355, 404], [404, 428], [462, 446], [524, 459],
  [586, 465], [648, 463], [708, 454], [766, 439],
  [814, 421], [845, 404],
];

const FOOT_LINE: Pt[] = [
  [502, 588], [546, 598], [600, 602], [654, 598], [698, 588],
];

const LEFT_WALL: Pt[] = [[355, 404], [362, 452], [386, 504], [430, 550], [502, 588]];
const RIGHT_WALL: Pt[] = [[845, 404], [838, 452], [814, 504], [770, 550], [698, 588]];

// Internal jagged fracture seams shared strictly by adjacent shards
const SM_1: Pt[] = [[462, 446], [446, 476], [458, 502], [430, 550]];
const SM_2: Pt[] = [[458, 502], [506, 508], [542, 496], [524, 459]];
const SM_3: Pt[] = [[542, 496], [528, 542], [546, 598]];
const SM_4: Pt[] = [[542, 496], [596, 514], [640, 496], [648, 463]];
const SM_5: Pt[] = [[640, 496], [662, 546], [654, 598]];
const SM_6: Pt[] = [[640, 496], [698, 510], [744, 488], [766, 439]];
const SM_7: Pt[] = [[744, 488], [760, 524], [770, 550]];

const rev = (pts: Pt[]): Pt[] => [...pts].reverse();

const SHARD_POLYS: {
  id: string;
  label: string;
  pts: Pt[];
  glazeToken: string;
  dx: number;
  dy: number;
  drot: number;
  delay: number;
}[] = [
  {
    id: 'sh-1',
    label: 'Left rim & shoulder',
    pts: [...LEFT_WALL.slice(0, 4), ...rev(SM_1), [404, 428], [355, 404]],
    glazeToken: 'var(--mizu)',
    dx: -156,
    dy: -72,
    drot: -22,
    delay: 0.0,
  },
  {
    id: 'sh-2',
    label: 'Upper-left glaze',
    pts: [[462, 446], [524, 459], ...rev(SM_2), [446, 476]],
    glazeToken: 'var(--ochre)',
    dx: -84,
    dy: -116,
    drot: -14,
    delay: 0.05,
  },
  {
    id: 'sh-3',
    label: 'Lower-left belly',
    pts: [[430, 550], [458, 502], [506, 508], [542, 496], [528, 542], [546, 598], [502, 588]],
    glazeToken: 'var(--plum)',
    dx: -124,
    dy: 94,
    drot: 18,
    delay: 0.08,
  },
  {
    id: 'sh-4',
    label: 'Center heart',
    pts: [[524, 459], [586, 465], [648, 463], [640, 496], [596, 514], [542, 496]],
    glazeToken: 'var(--moss)',
    dx: 4,
    dy: -126,
    drot: -6,
    delay: 0.02,
  },
  {
    id: 'sh-5',
    label: 'Lower center base',
    pts: [[542, 496], [596, 514], [640, 496], [662, 546], [654, 598], [600, 602], [546, 598], [528, 542]],
    glazeToken: 'var(--hanko)',
    dx: 12,
    dy: 112,
    drot: 8,
    delay: 0.1,
  },
  {
    id: 'sh-6',
    label: 'Upper-right shoulder',
    pts: [[648, 463], [708, 454], [766, 439], ...rev(SM_6)],
    glazeToken: 'var(--indigo)',
    dx: 98,
    dy: -102,
    drot: 16,
    delay: 0.06,
  },
  {
    id: 'sh-7',
    label: 'Right rim & lower belly',
    pts: [[766, 439], [814, 421], ...RIGHT_WALL, [654, 598], [662, 546], [640, 496], [698, 510], [744, 488]],
    glazeToken: 'var(--mizu)',
    dx: 162,
    dy: 68,
    drot: 23,
    delay: 0.12,
  },
];

export const STORY_BOWL_SHARDS: BowlShard[] = SHARD_POLYS.map((s) => ({
  id: s.id,
  label: s.label,
  d: polyPath(s.pts, true),
  glazeToken: s.glazeToken,
  dx: s.dx,
  dy: s.dy,
  drot: s.drot,
  delay: s.delay,
}));

// Keep outer silhouette curve handy if needed by consumers
void RIM_FRONT;
void FOOT_LINE;

const RAW_SEAMS: { id: string; pts: Pt[]; width: number; delay: number }[] = [
  { id: 'bsm-1', pts: SM_1, width: 3.4, delay: 0.0 },
  { id: 'bsm-2', pts: SM_2, width: 3.2, delay: 0.08 },
  { id: 'bsm-3', pts: SM_3, width: 3.8, delay: 0.14 },
  { id: 'bsm-4', pts: SM_4, width: 3.6, delay: 0.04 },
  { id: 'bsm-5', pts: SM_5, width: 3.7, delay: 0.18 },
  { id: 'bsm-6', pts: SM_6, width: 3.5, delay: 0.1 },
  { id: 'bsm-7', pts: SM_7, width: 2.5, delay: 0.22 },
  // Subtle gold hairline along the mended rim lip
  { id: 'bsm-rim', pts: [[524, 459], [586, 465], [648, 463]], width: 2.2, delay: 0.26 },
];

export const STORY_BOWL_SEAMS: BowlSeam[] = RAW_SEAMS.map((s) => ({
  id: s.id,
  d: polyPath(s.pts, false),
  len: polyLen(s.pts),
  width: s.width,
  delay: s.delay,
}));

export function buildBowlMarkup(): string {
  const frame = [
    `<g data-story-bowl-frame="">`,
    // Soft grounded table shadow
    `<ellipse cx="600" cy="616" rx="188" ry="28" fill="var(--v2-void-soft)" fill-opacity="0.88" stroke="var(--v2-gold-deep)" stroke-opacity="0.22" stroke-width="1"/>`,
    // Back lip & interior cavity wall (dark ceramic glaze depth)
    `<path d="M355 404C355 344 845 344 845 404C845 466 355 466 355 404Z" fill="var(--v2-void-soft)" stroke="var(--stone)" stroke-opacity="0.48" stroke-width="2"/>`,
    `<path d="M372 405C372 356 828 356 828 405C828 456 372 456 372 405Z" fill="var(--stone)" fill-opacity="0.12" stroke="var(--v2-gold-mid)" stroke-opacity="0.28" stroke-width="1.2"/>`,
    // Back rim kintsugi gleam arc
    `<path d="M355 404C392 346 808 346 845 404" fill="none" stroke="url(#v2-kintsugi-gold)" stroke-opacity="0.58" stroke-width="2.4"/>`,
    // Subtle inner rim lip highlight
    `<path d="M396 382C462 352 738 352 804 382" fill="none" stroke="var(--v2-white)" stroke-opacity="0.18" stroke-width="1.3"/>`,
    // Unglazed stoneware foot-ring at base
    `<path d="M500 588L495 606C545 620 655 620 705 606L700 588C652 604 548 604 500 588Z" fill="var(--stone)" fill-opacity="0.24" stroke="var(--v2-gold-mid)" stroke-opacity="0.42" stroke-width="1.4"/>`,
    `</g>`,
  ].join('');

  const shards = STORY_BOWL_SHARDS.map(
    (s) =>
      `<g class="v2-bowl-shard" data-story-shard="${s.id}" data-dx="${s.dx}" data-dy="${s.dy}" data-drot="${s.drot}">` +
      `<path d="${s.d}" fill="${s.glazeToken}" fill-opacity="0.28" stroke="${s.glazeToken}" stroke-opacity="0.72" stroke-width="1.5"/>` +
      `<path d="${s.d}" fill="var(--v2-white)" fill-opacity="0.06" stroke="var(--v2-white)" stroke-opacity="0.16" stroke-width="0.9"/>` +
      `</g>`
  ).join('');

  const seams = STORY_BOWL_SEAMS.map(
    (sm) =>
      `<path class="v2-bowl-seam" data-story-seam="${sm.id}" data-len="${sm.len}" d="${sm.d}" stroke-width="${sm.width}" />`
  ).join('');

  return `<g data-story-bowl="">${frame}${shards}${seams}</g>`;
}

/* ---------- 5. Canonical Crew Storytelling Vignettes ---------- */

const CREW_DEF: Omit<CrewSlot, 'threadLen'>[] = [
  {
    who: 'tsugi',
    mood: 'paint',
    x: 690,
    y: 274,
    size: 148,
    threadColor: 'var(--mizu)',
    threadPath: 'M555 418C594 374 628 338 690 348',
    caption: 'Tsugi mends every crack in gold.',
    delay: 0.0,
  },
  {
    who: 'oops',
    mood: 'swing',
    x: 240,
    y: 225,
    size: 126,
    threadColor: 'var(--hanko)',
    threadPath: 'M462 446C396 402 342 356 306 322',
    caption: 'Oops breaks bold claims.',
    delay: 0.14,
  },
  {
    who: 'uso',
    mood: 'doubt',
    x: 948,
    y: 225,
    size: 126,
    threadColor: 'var(--plum)',
    threadPath: 'M766 439C824 398 866 356 896 324',
    caption: 'Uso checks the denominator.',
    delay: 0.28,
  },
  {
    who: 'kiki',
    mood: 'listen',
    x: 230,
    y: 520,
    size: 126,
    threadColor: 'var(--moss)',
    threadPath: 'M430 550C374 568 320 578 292 566',
    caption: 'Kiki catches what changed.',
    delay: 0.42,
  },
  {
    who: 'fude',
    mood: 'scribble',
    x: 955,
    y: 520,
    size: 126,
    threadColor: 'var(--indigo)',
    threadPath: 'M770 550C826 568 878 576 902 564',
    caption: 'Fude keeps the ledger.',
    delay: 0.56,
  },
];

export const CREW_SLOTS: CrewSlot[] = CREW_DEF.map((c) => {
  // Approximate Bezier length cleanly from anchor coordinates
  const nums = c.threadPath.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [0, 0, 0, 0, 0, 0, 0, 0];
  const threadLen = cubicLen(
    [nums[0], nums[1]],
    [nums[2], nums[3]],
    [nums[4], nums[5]],
    [nums[6], nums[7]],
    32
  );
  return { ...c, threadLen };
});

function propDoodleFor(slot: CrewSlot): string {
  switch (slot.who) {
    case 'oops':
      // Tiny hairline spark crack flaring near Oops's hammer
      return `<g fill="none" stroke="var(--v2-gold-hi)" stroke-width="1.6" stroke-linecap="round" stroke-opacity="0.82"><path d="M312 184l-8-14M324 190l10-12M318 202l14-2"/><path d="M314 214l-7 10l9 6l-5 11" stroke="var(--hanko)"/></g>`;
    case 'uso':
      // Floating claim card lines beside Uso's magnifying glass
      return `<g fill="none" stroke="var(--plum)" stroke-width="1.5" stroke-linecap="round" stroke-opacity="0.72"><rect x="988" y="166" width="54" height="36" rx="5" stroke-dasharray="4 4"/><path d="M996 178h34M996 187h24M1000 195h16" stroke="var(--v2-gold-mid)"/></g>`;
    case 'kiki':
      // Concentric dotted soundwave arcs drifting into Kiki's horn
      return `<g fill="none" stroke="var(--moss)" stroke-width="1.6" stroke-dasharray="3 6" stroke-opacity="0.76"><path d="M308 504a26 26 0 0 1 0 36"/><path d="M320 494a40 40 0 0 1 0 56"/><path d="M332 484a54 54 0 0 1 0 76"/></g>`;
    case 'fude':
      // Ruled dotted ledger lines flowing out of Fude's pen
      return `<g fill="none" stroke="var(--indigo)" stroke-width="1.4" stroke-dasharray="5 6" stroke-opacity="0.74"><path d="M876 508h52M870 524h58M878 540h50M872 556h56"/></g>`;
    default:
      // Quiet gold halo arc behind Tsugi on the rim
      return `<path d="M636 226a66 66 0 0 1 112 0" fill="none" stroke="var(--v2-gold-mid)" stroke-width="1.2" stroke-dasharray="4 8" stroke-opacity="0.5"/>`;
  }
}

export function buildCrewTheatreMarkup(): string {
  return CREW_SLOTS.map((slot) => {
    const half = slot.size / 2;
    const svgX = Math.round(slot.x - half);
    const svgY = Math.round(slot.y - half);
    const capY = slot.who === 'tsugi' ? svgY - 10 : svgY + slot.size + 18;
    return (
      `<path class="v2-crew-thread" data-story-thread="${slot.who}" data-len="${slot.threadLen}" d="${slot.threadPath}" stroke="${slot.threadColor}" stroke-width="2.4" />` +
      `<g class="v2-crew-slot on-plate" data-story-crew="${slot.who}">` +
      propDoodleFor(slot) +
      `<svg class="crew v2-crew-svg on-plate" x="${svgX}" y="${svgY}" width="${slot.size}" height="${slot.size}" viewBox="${CREW_VIEW}">${drawCrew(slot.who, slot.mood)}</svg>` +
      `<text x="${slot.x}" y="${capY}" text-anchor="middle" fill="var(--v2-dim)" font-size="13" font-style="italic">${slot.caption}</text>` +
      `</g>`
    );
  }).join('');
}

/* ---------- 6. Hold-Button Erupting Dotted Neon Spark Trails ---------- */

function buildSparkTrails(): SparkTrail[] {
  const origin: Pt = [600, 680];
  const specs: { c1: Pt; c2: Pt; end: Pt; color: string; delay: number }[] = [
    { c1: [520, 640], c2: [380, 610], end: [210, 560], color: 'var(--v2-cyan)', delay: 0.0 },
    { c1: [680, 640], c2: [820, 610], end: [990, 540], color: 'var(--v2-neon-green)', delay: 0.04 },
    { c1: [500, 700], c2: [330, 710], end: [160, 690], color: 'var(--v2-bright-yellow)', delay: 0.08 },
    { c1: [700, 700], c2: [870, 712], end: [1040, 686], color: 'var(--v2-pink)', delay: 0.1 },
    { c1: [540, 620], c2: [430, 520], end: [320, 400], color: 'var(--v2-mint)', delay: 0.12 },
    { c1: [660, 620], c2: [770, 515], end: [880, 390], color: 'var(--v2-sky)', delay: 0.14 },
    { c1: [560, 720], c2: [460, 770], end: [290, 800], color: 'var(--v2-orchid)', delay: 0.16 },
    { c1: [640, 720], c2: [740, 772], end: [910, 802], color: 'var(--v2-cyan)', delay: 0.18 },
    { c1: [580, 610], c2: [520, 460], end: [470, 300], color: 'var(--v2-amber)', delay: 0.2 },
    { c1: [620, 610], c2: [680, 460], end: [730, 295], color: 'var(--v2-neon-green)', delay: 0.22 },
    { c1: [490, 675], c2: [350, 660], end: [120, 620], color: 'var(--v2-lavender)', delay: 0.26 },
    { c1: [710, 675], c2: [850, 660], end: [1080, 615], color: 'var(--v2-gold-hi)', delay: 0.28 },
  ];

  return specs.map((sp) => ({
    d: `M${fmt(origin)}C${fmt(sp.c1)} ${fmt(sp.c2)} ${fmt(sp.end)}`,
    len: cubicLen(origin, sp.c1, sp.c2, sp.end, 36),
    color: sp.color,
    delay: sp.delay,
  }));
}

export const BUTTON_SPARK_PATHS: SparkTrail[] = buildSparkTrails();
