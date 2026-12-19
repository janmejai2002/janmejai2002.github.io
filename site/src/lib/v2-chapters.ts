/**
 * Builds the 3 spacious chapters of Janmejai's V2 iPad sketch using
 * `perfect-freehand` + the 5-variant `JANMEJAI_HAND` custom brand alphabet.
 */

import {
  renderHandArrow,
  renderHandBox,
  renderHandDashTicks,
  renderHandHighlightRing,
  renderHandOval,
  renderHandPhrase,
  renderHandSmiley,
  renderHandUnderline,
  type InkStroke,
} from './v2-handwriting.ts';

export interface V2Pose {
  x: number;
  y: number;
  rot: number;
  scale: number;
}

export interface V2Action {
  kind: 'track' | 'console' | 'search' | 'hold' | 'business-hub';
  value: string;
  label: string;
}

export interface V2ChapterNode {
  id: string;
  chapter: 1 | 2 | 3;
  scrollStart: number;
  scrollEnd: number;
  geoStart: number;
  geoEnd: number;
  color: string;
  origin: [number, number];
  loosePose: V2Pose;
  geoPose: V2Pose;
  strokes: InkStroke[];
  selectRing?: InkStroke[];
  autoDraw?: { start: number; end: number };
  action?: V2Action;
  hitBox?: { x: number; y: number; w: number; h: number };
}

export const V2_VIEW = { width: 1200, height: 820, maxCamY: 1840 } as const;
export const V2_HOLD_BOX = { x: 420, y: 2460, w: 360, h: 118 } as const;

export const V2_CHAPTER_NODES: V2ChapterNode[] = (() => {
  const nodes: V2ChapterNode[] = [];

  // =====================================================================
  // CHAPTER 1 (y: 0..820) — Pure black arrival, safe horizontal margins
  // =====================================================================
  const pYoooo = renderHandPhrase('Yoooo.', { x: 112, y: 132, size: 70, strokeSize: 5.2, color: 'var(--v2-cyan)', seed: 11 });
  nodes.push({
    id: 'c1-yoooo',
    chapter: 1,
    scrollStart: 0,
    scrollEnd: 0.05,
    geoStart: 0.03,
    geoEnd: 0.2,
    color: 'var(--v2-cyan)',
    origin: [195, 108],
    loosePose: { x: -4, y: 4, rot: -4.0, scale: 1.01 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: pYoooo.strokes,
    autoDraw: { start: 0.08, end: 0.44 },
  });

  const pTalk = renderHandPhrase('I like talking about AI . . .', { x: 326, y: 136, size: 62, strokeSize: 4.6, color: 'var(--v2-pink)', seed: 22 });
  nodes.push({
    id: 'c1-talking',
    chapter: 1,
    scrollStart: 0,
    scrollEnd: 0.09,
    geoStart: 0.03,
    geoEnd: 0.2,
    color: 'var(--v2-pink)',
    origin: [690, 112],
    loosePose: { x: 8, y: -4, rot: -2.1, scale: 1 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: pTalk.strokes,
    autoDraw: { start: 0.48, end: 1.08 },
  });

  const pWhy = renderHandPhrase('Why', { x: 185, y: 266, size: 64, strokeSize: 4.7, color: 'var(--v2-white)', seed: 33 });
  const whyUl = renderHandUnderline(pWhy.x0 - 4, pWhy.x1 + 6, pWhy.y1 + 10, 4.0, 'var(--v2-white)', 3);
  const whyBox = renderHandBox(pWhy.x0 - 24, pWhy.y0 - 22, pWhy.x1 - pWhy.x0 + 48, pWhy.y1 - pWhy.y0 + 50, 18, 4.1, 'var(--v2-mint-cyan)', 4);
  nodes.push({
    id: 'c1-why',
    chapter: 1,
    scrollStart: 0,
    scrollEnd: 0.11,
    geoStart: 0.04,
    geoEnd: 0.22,
    color: 'var(--v2-white)',
    origin: [232, 246],
    loosePose: { x: -16, y: -6, rot: -6.5, scale: 1.02 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: [...pWhy.strokes, ...whyUl, ...whyBox],
    autoDraw: { start: 1.12, end: 1.48 },
  });

  const pShared = renderHandPhrase('The shared human experience', { x: 605, y: 368, size: 58, align: 'center', strokeSize: 4.4, color: 'var(--v2-white)', seed: 44 });
  nodes.push({
    id: 'c1-shared',
    chapter: 1,
    scrollStart: 0,
    scrollEnd: 0.12,
    geoStart: 0.05,
    geoEnd: 0.24,
    color: 'var(--v2-white)',
    origin: [605, 348],
    loosePose: { x: 16, y: 12, rot: -4.2, scale: 1 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: pShared.strokes,
    autoDraw: { start: 1.5, end: 1.94 },
  });

  const pAround = renderHandPhrase('around', { x: 505, y: 452, size: 56, align: 'center', strokeSize: 4.4, color: 'var(--v2-white)', seed: 55 });
  const pAiExcl = renderHandPhrase('AI!', { x: pAround.x1 + 30, y: 460, size: 78, strokeSize: 5.5, color: 'var(--v2-cyan)', seed: 56 });
  nodes.push({
    id: 'c1-around',
    chapter: 1,
    scrollStart: 0,
    scrollEnd: 0.13,
    geoStart: 0.06,
    geoEnd: 0.25,
    color: 'var(--v2-white)',
    origin: [570, 434],
    loosePose: { x: 8, y: 12, rot: -5.2, scale: 1.02 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: [...pAround.strokes, ...pAiExcl.strokes],
    autoDraw: { start: 1.94, end: 2.24 },
  });

  const pIsof = renderHandPhrase('is of', { x: 382, y: 542, size: 58, strokeSize: 4.4, color: 'var(--v2-white)', seed: 66 });
  const pHope = renderHandPhrase('Hope,', { x: pIsof.x1 + 26, y: 544, size: 70, strokeSize: 5.0, color: 'var(--v2-yellow)', seed: 67 });
  const pAnx = renderHandPhrase('Anxiety', { x: pHope.x1 + 24, y: 544, size: 72, strokeSize: 5.0, color: 'var(--v2-coral)', seed: 68 });
  nodes.push({
    id: 'c1-isof',
    chapter: 1,
    scrollStart: 0,
    scrollEnd: 0.14,
    geoStart: 0.07,
    geoEnd: 0.26,
    color: 'var(--v2-white)',
    origin: [600, 522],
    loosePose: { x: 14, y: 8, rot: -3.6, scale: 1 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: [...pIsof.strokes, ...pHope.strokes, ...pAnx.strokes],
    autoDraw: { start: 2.24, end: 2.58 },
  });

  const pAnd = renderHandPhrase('and', { x: 555, y: 612, size: 54, align: 'center', strokeSize: 4.3, color: 'var(--v2-white)', seed: 77 });
  nodes.push({
    id: 'c1-and',
    chapter: 1,
    scrollStart: 0,
    scrollEnd: 0.15,
    geoStart: 0.08,
    geoEnd: 0.27,
    color: 'var(--v2-white)',
    origin: [555, 594],
    loosePose: { x: -16, y: 6, rot: -4.0, scale: 1 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: pAnd.strokes,
    autoDraw: { start: 2.58, end: 2.7 },
  });

  const pConf = renderHandPhrase('Confusion', { x: 600, y: 696, size: 64, align: 'center', strokeSize: 4.8, color: 'var(--v2-white)', seed: 88 });
  const cbx = pConf.x0 - 28;
  const cby = pConf.y0 - 18;
  const cbw = pConf.x1 - pConf.x0 + 56;
  const cbh = pConf.y1 - pConf.y0 + 36;
  const confBox = renderHandBox(cbx, cby, cbw, cbh, 16, 4.4, 'var(--v2-sky)', 8);
  const bangL = renderHandPhrase('!!', { x: cbx - 52, y: 696, size: 64, strokeSize: 4.6, color: 'var(--v2-white)', seed: 89 });
  const bangR = renderHandPhrase('!!', { x: cbx + cbw + 18, y: 696, size: 64, strokeSize: 4.6, color: 'var(--v2-white)', seed: 90 });
  nodes.push({
    id: 'c1-confusion',
    chapter: 1,
    scrollStart: 0,
    scrollEnd: 0.16,
    geoStart: 0.09,
    geoEnd: 0.28,
    color: 'var(--v2-white)',
    origin: [600, 676],
    loosePose: { x: -18, y: 10, rot: -6.2, scale: 1.02 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: [...pConf.strokes, ...confBox, ...bangL.strokes, ...bangR.strokes],
    autoDraw: { start: 2.7, end: 3.05 },
  });

  // =====================================================================
  // CHAPTER 2 (y: 920..1720) — Spacious 2×2 organic compass mind map
  // =====================================================================
  const pSo1 = renderHandPhrase('So I', { x: 160, y: 985, size: 54, strokeSize: 4.3, color: 'var(--v2-amber)', seed: 101 });
  const pSo2 = renderHandPhrase('made this', { x: pSo1.x1 + 20, y: 985, size: 54, strokeSize: 4.3, color: 'var(--v2-amber)', seed: 102 });
  const pSo3 = renderHandPhrase("so it's", { x: pSo2.x1 + 20, y: 985, size: 54, strokeSize: 4.3, color: 'var(--v2-amber)', seed: 103 });
  const pEasy = renderHandPhrase('easy to learn', { x: pSo3.x1 + 38, y: 985, size: 54, strokeSize: 4.3, color: 'var(--v2-amber)', seed: 104 });
  const madeUl = renderHandUnderline(pSo2.x0 - 4, pSo2.x1 + 6, pSo2.y1 + 10, 3.8, 'var(--v2-purple)', 105);
  const easyOval = renderHandOval((pEasy.x0 + pEasy.x1) / 2, (pEasy.y0 + pEasy.y1) / 2, (pEasy.x1 - pEasy.x0) / 2 + 28, (pEasy.y1 - pEasy.y0) / 2 + 18, 1.12, 3.6, 'var(--v2-purple)', 106);
  nodes.push({
    id: 'c2-soimade',
    chapter: 2,
    scrollStart: 0.16,
    scrollEnd: 0.28,
    geoStart: 0.22,
    geoEnd: 0.42,
    color: 'var(--v2-amber)',
    origin: [580, 965],
    loosePose: { x: -10, y: 14, rot: -4.0, scale: 1 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: [...pSo1.strokes, ...pSo2.strokes, ...pSo3.strokes, ...pEasy.strokes, ...madeUl, ...easyOval],
  });

  const pAbout = renderHandPhrase('about', { x: 472, y: 1090, size: 54, strokeSize: 4.3, color: 'var(--v2-amber)', seed: 111 });
  const pC2Ai = renderHandPhrase('AI', { x: pAbout.x1 + 44, y: 1092, size: 62, strokeSize: 4.7, color: 'var(--v2-neon-green)', seed: 112 });
  const aiRing = renderHandOval((pC2Ai.x0 + pC2Ai.x1) / 2, (pC2Ai.y0 + pC2Ai.y1) / 2, 50, 44, 1.32, 4.0, 'var(--v2-cyan)', 113);
  nodes.push({
    id: 'c2-about',
    chapter: 2,
    scrollStart: 0.19,
    scrollEnd: 0.31,
    geoStart: 0.24,
    geoEnd: 0.44,
    color: 'var(--v2-amber)',
    origin: [570, 1072],
    loosePose: { x: 10, y: 10, rot: -4.5, scale: 1.02 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: [...pAbout.strokes, ...pC2Ai.strokes, ...aiRing],
  });

  const pHub1 = renderHandPhrase("What I've got for you", { x: 600, y: 1265, size: 42, align: 'center', strokeSize: 3.9, color: 'var(--v2-white)', seed: 121 });
  const pHub2 = renderHandPhrase('!!! FREE !!!', { x: 600, y: 1322, size: 40, align: 'center', strokeSize: 4.0, color: 'var(--v2-white)', seed: 122 });
  nodes.push({
    id: 'c2-hub',
    chapter: 2,
    scrollStart: 0.22,
    scrollEnd: 0.34,
    geoStart: 0.26,
    geoEnd: 0.46,
    color: 'var(--v2-white)',
    origin: [600, 1286],
    loosePose: { x: -6, y: 12, rot: -4.0, scale: 1 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: [...pHub1.strokes, ...pHub2.strokes],
  });

  // Upper-Left: Tell me what 2 read
  const pTm1 = renderHandPhrase('Tell me what', { x: 215, y: 1248, size: 38, align: 'center', strokeSize: 3.7, color: 'var(--v2-mint)', seed: 131 });
  const pTm2 = renderHandPhrase('2 read', { x: 215, y: 1294, size: 38, align: 'center', strokeSize: 3.7, color: 'var(--v2-mint)', seed: 132 });
  const tmArr = renderHandArrow([395, 1272], [332, 1268], [364, 1260], 3.7, 'var(--v2-mint)', 133);
  const tmHit = { x: Math.min(pTm1.x0, pTm2.x0) - 18, y: pTm1.y0 - 16, w: Math.max(pTm1.x1, pTm2.x1) - Math.min(pTm1.x0, pTm2.x0) + 36, h: pTm2.y1 - pTm1.y0 + 32 };
  nodes.push({
    id: 'c2-tellme',
    chapter: 2,
    scrollStart: 0.26,
    scrollEnd: 0.38,
    geoStart: 0.3,
    geoEnd: 0.49,
    color: 'var(--v2-mint)',
    origin: [215, 1268],
    loosePose: { x: -16, y: 14, rot: -8.0, scale: 1 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: [...tmArr, ...pTm1.strokes, ...pTm2.strokes],
    selectRing: renderHandHighlightRing(tmHit.x, tmHit.y, tmHit.w, tmHit.h, 'var(--v2-mint)', 301),
    action: { kind: 'console', value: '', label: 'Ask the console' },
    hitBox: tmHit,
  });

  // Upper-Right: Start from basics :)
  const pBs1 = renderHandPhrase('Start from', { x: 970, y: 1248, size: 38, align: 'center', strokeSize: 3.7, color: 'var(--v2-white)', seed: 141 });
  const pBs2 = renderHandPhrase('basics', { x: 952, y: 1294, size: 40, align: 'center', strokeSize: 3.8, color: 'var(--v2-white)', seed: 142 });
  const bsSmile = renderHandSmiley(pBs2.x1 + 26, 1280, 15, 3.8, 'var(--v2-amber)');
  const bsArr = renderHandArrow([805, 1272], [862, 1268], [834, 1260], 3.7, 'var(--v2-amber)', 143);
  const bsHit = { x: Math.min(pBs1.x0, pBs2.x0) - 18, y: pBs1.y0 - 16, w: pBs2.x1 + 48 - Math.min(pBs1.x0, pBs2.x0) + 18, h: pBs2.y1 - pBs1.y0 + 32 };
  nodes.push({
    id: 'c2-basics',
    chapter: 2,
    scrollStart: 0.28,
    scrollEnd: 0.4,
    geoStart: 0.32,
    geoEnd: 0.51,
    color: 'var(--v2-white)',
    origin: [970, 1268],
    loosePose: { x: 14, y: -10, rot: -5.0, scale: 1 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: [...bsArr, ...pBs1.strokes, ...pBs2.strokes, ...bsSmile],
    selectRing: renderHandHighlightRing(bsHit.x, bsHit.y, bsHit.w, bsHit.h, 'var(--v2-amber)', 302),
    action: { kind: 'track', value: 'basics', label: 'Basics track' },
    hitBox: bsHit,
  });

  // Lower-Left: You're in Business
  const pBu1 = renderHandPhrase("You're in", { x: 265, y: 1478, size: 40, align: 'center', strokeSize: 3.8, color: 'var(--v2-bright-yellow)', seed: 161 });
  const pBu2 = renderHandPhrase('Business', { x: 265, y: 1528, size: 44, align: 'center', strokeSize: 4.0, color: 'var(--v2-bright-yellow)', seed: 163 });
  const buArr = renderHandArrow([475, 1352], [355, 1442], [412, 1390], 3.8, 'var(--v2-bright-yellow)', 162);
  const buHit = { x: Math.min(pBu1.x0, pBu2.x0) - 20, y: pBu1.y0 - 16, w: Math.max(pBu1.x1, pBu2.x1) - Math.min(pBu1.x0, pBu2.x0) + 40, h: pBu2.y1 - pBu1.y0 + 32 };
  nodes.push({
    id: 'c2-business',
    chapter: 2,
    scrollStart: 0.32,
    scrollEnd: 0.45,
    geoStart: 0.36,
    geoEnd: 0.56,
    color: 'var(--v2-bright-yellow)',
    origin: [265, 1498],
    loosePose: { x: -8, y: 10, rot: -5.5, scale: 1.01 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: [...buArr, ...pBu1.strokes, ...pBu2.strokes],
    selectRing: renderHandHighlightRing(buHit.x, buHit.y, buHit.w, buHit.h, 'var(--v2-orchid)', 304),
    action: { kind: 'business-hub', value: 'business', label: "You're in Business" },
    hitBox: buHit,
  });

  // Lower-Right: You are an engineer
  const pEn1 = renderHandPhrase('You are an', { x: 935, y: 1478, size: 38, align: 'center', strokeSize: 3.7, color: 'var(--v2-bright-yellow)', seed: 151 });
  const pEn2 = renderHandPhrase('engineer', { x: 935, y: 1528, size: 44, align: 'center', strokeSize: 4.0, color: 'var(--v2-bright-yellow)', seed: 152 });
  const enUl = renderHandUnderline(pEn2.x0 - 4, pEn2.x1 + 10, pEn2.y1 + 10, 3.6, 'var(--v2-bright-yellow)', 153);
  const enArr = renderHandArrow([725, 1352], [832, 1442], [782, 1390], 3.8, 'var(--v2-bright-yellow)', 154);
  const enHit = { x: Math.min(pEn1.x0, pEn2.x0) - 18, y: pEn1.y0 - 16, w: Math.max(pEn1.x1, pEn2.x1) - Math.min(pEn1.x0, pEn2.x0) + 36, h: pEn2.y1 - pEn1.y0 + 36 };
  nodes.push({
    id: 'c2-engineer',
    chapter: 2,
    scrollStart: 0.34,
    scrollEnd: 0.47,
    geoStart: 0.38,
    geoEnd: 0.58,
    color: 'var(--v2-bright-yellow)',
    origin: [935, 1498],
    loosePose: { x: 14, y: 12, rot: -4.5, scale: 1 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: [...enArr, ...pEn1.strokes, ...pEn2.strokes, ...enUl],
    selectRing: renderHandHighlightRing(enHit.x, enHit.y, enHit.w, enHit.h, 'var(--v2-bright-yellow)', 303),
    action: { kind: 'track', value: 'technical', label: 'Technical track' },
    hitBox: enHit,
  });

  // =====================================================================
  // CHAPTER 3 (y: 1840..2660) — Honest turn & Click & hold me
  // =====================================================================
  const pNt = renderHandPhrase('This is not the theme btw.', { x: 600, y: 1990, size: 58, align: 'center', strokeSize: 4.5, color: 'var(--v2-sky)', seed: 171 });
  const btwUl = renderHandUnderline(pNt.x1 - 115, pNt.x1 - 8, pNt.y1 + 10, 4.0, 'var(--v2-sky)', 172);
  nodes.push({
    id: 'c3-nottheme',
    chapter: 3,
    scrollStart: 0.54,
    scrollEnd: 0.68,
    geoStart: 0.58,
    geoEnd: 0.78,
    color: 'var(--v2-sky)',
    origin: [600, 1968],
    loosePose: { x: -10, y: 12, rot: -3.5, scale: 1 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: [...pNt.strokes, ...btwUl],
  });

  const pFi = renderHandPhrase('I wanted our first interaction', { x: 600, y: 2094, size: 60, align: 'center', strokeSize: 4.5, color: 'var(--v2-magenta)', seed: 181 });
  nodes.push({
    id: 'c3-firstint',
    chapter: 3,
    scrollStart: 0.6,
    scrollEnd: 0.74,
    geoStart: 0.64,
    geoEnd: 0.82,
    color: 'var(--v2-magenta)',
    origin: [600, 2072],
    loosePose: { x: 10, y: 10, rot: -3.0, scale: 1 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: pFi.strokes,
  });

  const pNf = renderHandPhrase('To not feel AI.', { x: 600, y: 2196, size: 64, align: 'center', strokeSize: 4.8, color: 'var(--v2-bright-yellow)', seed: 191 });
  nodes.push({
    id: 'c3-notfeel',
    chapter: 3,
    scrollStart: 0.65,
    scrollEnd: 0.78,
    geoStart: 0.68,
    geoEnd: 0.86,
    color: 'var(--v2-bright-yellow)',
    origin: [600, 2172],
    loosePose: { x: -8, y: 8, rot: -5.5, scale: 1 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: pNf.strokes,
  });

  const a1 = renderHandArrow([600, 2224], [600, 2292], [594, 2258], 4.2, 'var(--v2-mint-cyan)', 201);
  nodes.push({
    id: 'c3-arrow1',
    chapter: 3,
    scrollStart: 0.7,
    scrollEnd: 0.82,
    geoStart: 0.72,
    geoEnd: 0.88,
    color: 'var(--v2-mint-cyan)',
    origin: [600, 2258],
    loosePose: { x: 4, y: 0, rot: 2.5, scale: 1 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: a1,
  });

  const pBn = renderHandPhrase('But now', { x: 600, y: 2354, size: 62, align: 'center', strokeSize: 4.7, color: 'var(--v2-emerald)', seed: 211 });
  nodes.push({
    id: 'c3-butnow',
    chapter: 3,
    scrollStart: 0.74,
    scrollEnd: 0.85,
    geoStart: 0.76,
    geoEnd: 0.9,
    color: 'var(--v2-emerald)',
    origin: [600, 2332],
    loosePose: { x: -6, y: 6, rot: -3.0, scale: 1 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: pBn.strokes,
  });

  const a2 = renderHandArrow([600, 2374], [600, 2420], [606, 2398], 4.0, 'var(--v2-lavender)', 221);
  nodes.push({
    id: 'c3-arrow2',
    chapter: 3,
    scrollStart: 0.78,
    scrollEnd: 0.87,
    geoStart: 0.8,
    geoEnd: 0.92,
    color: 'var(--v2-lavender)',
    origin: [600, 2396],
    loosePose: { x: 0, y: 0, rot: -2, scale: 1 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: a2,
  });

  const { x: hx, y: hy, w: hw, h: hh } = V2_HOLD_BOX;
  const pCh1 = renderHandPhrase('Click & hold', { x: 600, y: hy + 52, size: 52, align: 'center', strokeSize: 4.4, color: 'var(--v2-lavender)', seed: 231 });
  const pCh2 = renderHandPhrase('me', { x: 600, y: hy + 100, size: 50, align: 'center', strokeSize: 4.4, color: 'var(--v2-lavender)', seed: 232 });
  const hbBox = renderHandBox(hx, hy, hw, hh, 22, 4.6, 'var(--v2-cyan)', 233);
  const hbBangL = renderHandPhrase('!', { x: hx - 42, y: hy + 82, size: 64, strokeSize: 4.6, color: 'var(--v2-cyan)', seed: 234 });
  const hbBangR = renderHandPhrase('!', { x: hx + hw + 24, y: hy + 82, size: 64, strokeSize: 4.6, color: 'var(--v2-cyan)', seed: 235 });
  const hbTicks = renderHandDashTicks(hx, hy, hw, hh, 3.6, 'var(--v2-cyan)');

  nodes.push({
    id: 'c3-holdbox',
    chapter: 3,
    scrollStart: 0.82,
    scrollEnd: 0.94,
    geoStart: 0.84,
    geoEnd: 0.96,
    color: 'var(--v2-cyan)',
    origin: [600, hy + hh * 0.5],
    loosePose: { x: 0, y: 6, rot: -2.2, scale: 1 },
    geoPose: { x: 0, y: 0, rot: 0, scale: 1 },
    strokes: [...pCh1.strokes, ...pCh2.strokes, ...hbBox, ...hbBangL.strokes, ...hbBangR.strokes, ...hbTicks],
    action: { kind: 'hold', value: 'enter', label: 'Click & hold me' },
  });

  return nodes;
})();
