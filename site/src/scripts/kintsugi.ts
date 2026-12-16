/**
 * The hero plate: a claim inscribed on glazed ceramic that fractures from a
 * point, slips out of true, and is mended in gold.
 *
 * Raw WebGL2, no library, for the same reason as GrainField: the whole effect is
 * one fragment shader. The fracture is a Voronoi diagram in log-polar space
 * around the point of impact, which is what makes shards radiate and grow away
 * from it instead of reading as cells. The headline is drawn to a texture and
 * each shard samples it at its own offset, so the letters really do break.
 *
 * It renders only while something is moving, and stops when nothing is. The DOM
 * text underneath stays in place for assistive tech, and is what readers get
 * with no WebGL2: the page just never adds the `.gl` class.
 */

import { GOLD_GLSL, goldBase, resolveColor } from '../lib/gold';

const VERT = `#version 300 es
in vec2 a;
void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2  uRes;       // drawing buffer, px
uniform float uPx;        // one CSS pixel in plane units
uniform float uGrow;      // plate height over the height the plane is measured in
uniform float uTime;
uniform vec2  uImpact;
uniform vec2  uPointer;
uniform float uSeed;
uniform float uProg;      // radius the fracture has reached
uniform float uJolt;      // shards flung apart, 0..1
uniform float uResid;     // permanent slip after settling, 0..1
uniform float uGold;      // radius the gold has reached
uniform float uFade;      // text and seams in or out
uniform vec2  uBand;      // the headline's lower and upper edge, in uv.y
uniform float uHover;     // pointer over the plate, 0..1
uniform vec3  uQuiet;     // the small print's lower and upper edge in uv.y, and its right edge in uv.x
uniform sampler2D uText;
uniform vec3  uBg, uInk, uInkAu, uAu, uMizu, uPlum;

const float TAU = 6.2831853;
const float WEDGES = 12.;
const float RADIAL = 1.15;
const float HUB = .1;

vec2 hash22(vec2 p){
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453);
}
float hash21(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float noise(vec2 p){
  // Quintic, so the surface normal derived from this has no creases on the lattice.
  vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(hash21(i), hash21(i + vec2(1, 0)), u.x),
             mix(hash21(i + vec2(0, 1)), hash21(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p){
  // Rotating each octave stops the grid lining up into visible rectangles.
  const mat2 turn = mat2(.8, .6, -.6, .8);
  float v = 0., a = .5;
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = turn * p * 2.03 + 11.7; a *= .5; }
  return v;
}

// Wrapping the angular coordinate keeps the diagram seamless across the +-PI cut.
vec2 site(vec2 c){
  c.y = mod(c.y, WEDGES);
  return .04 + .92 * hash22(c + uSeed);
}

// Inigo Quilez's exact border distance, returning (edge, centre.x, centre.y).
vec3 voronoi(vec2 q, out vec2 id){
  vec2 n = floor(q), f = fract(q), mg = vec2(0), mr = vec2(0);
  float md = 8.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(i, j), r = g + site(n + g) - f;
    float d = dot(r, r);
    if (d < md) { md = d; mr = r; mg = g; }
  }
  md = 8.;
  for (int j = -2; j <= 2; j++) for (int i = -2; i <= 2; i++) {
    vec2 g = mg + vec2(i, j), r = g + site(n + g) - f;
    if (dot(mr - r, mr - r) > 1e-5) md = min(md, dot(.5 * (mr + r), normalize(r - mr)));
  }
  id = n + mg;
  id.y = mod(id.y, WEDGES);
  return vec3(md, n + mg + site(n + mg));
}

// The glaze's slow swell. Nested sines have no lattice for a highlight to reveal.
float swell(vec2 p){
  return .5 * sin(p.x * 3.1 + 1.7 * sin(p.y * 2.3 + uSeed))
       + .5 * sin(p.y * 3.7 + 1.3 * sin(p.x * 2.9 - uSeed));
}

${GOLD_GLSL}
void main(){
  // The plane hangs from the plate's top edge and keeps its scale when the
  // plate grows (results opening under the console), so a break never moves.
  float aspect = uRes.x / uRes.y * uGrow;
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = vec2(uv.x * aspect, uv.y * uGrow + 1. - uGrow);

  // ---- fracture coordinates
  vec2 d = p - uImpact;
  float r = length(d);
  float jag = fbm(p * 26.) - .47;
  float wob = fbm(p * 5. + uSeed) - .47;
  vec2 q = vec2(log(r + HUB) * RADIAL, (atan(d.y, d.x) / TAU + .5) * WEDGES);
  q += vec2(wob * .55 + jag * .2, wob * .8 - jag * .24);

  // A real break runs out of energy, but a hard strike crosses the whole plate:
  // a little wider than tall, strongest through the headline, and still alive
  // where it reaches the plate's top and its broken edge.
  float rr = length(d * vec2(.5, .82));
  float reach = smoothstep(1.3, .12, rr + jag * .16);
  float inBand = smoothstep(uBand.x - .1, uBand.x + .03, uv.y + jag * .07)
               * smoothstep(uBand.y + .1, uBand.y - .03, uv.y + jag * .07);
  reach *= .55 + .45 * inBand;
  // Over the small print it thins to a hairline, so the words stay easy to read.
  float inQuiet = smoothstep(uQuiet.x - .02, uQuiet.x + .03, uv.y) * smoothstep(uQuiet.y + .02, uQuiet.y - .03, uv.y)
                * smoothstep(uQuiet.z + .03, uQuiet.z - .02, uv.x);
  reach *= 1. - .72 * inQuiet;

  vec2 id;
  vec3 v = voronoi(q, id);
  vec3 h = vec3(hash22(id + uSeed * 1.7), hash21(id + 3.1));

  // Back to plate space, so seam width stays even at every distance.
  float edge = v.x * (r + HUB) * TAU / WEDGES * .95;
  float rc = exp(v.y / RADIAL) - HUB;
  float ac = (v.z / WEDGES - .5) * TAU;
  vec2 dir = vec2(cos(ac), sin(ac));
  vec2 centre = uImpact + dir * rc;

  float fr = r + jag * .05;
  float crack = smoothstep(uProg, uProg - .025, fr) * uFade * smoothstep(.05, .2, reach);
  float cellHit = smoothstep(uProg + .06, uProg - .12, rc) * smoothstep(.02, .3, reach);
  float goldIn = smoothstep(uGold, uGold - .04, fr);

  // ---- each shard moves as one rigid piece
  float fling = uJolt * (.012 + .026 * h.x) * cellHit;
  float slip = uResid * (.0018 + .0052 * h.y) * cellHit;
  float spin = (h.z - .5) * (uJolt * .07 + uResid * .012) * cellHit;
  vec2 off = dir * fling + (h.xy - .5) * slip * 2.;
  float cs = cos(spin), sn = sin(spin);
  vec2 rel = p - centre;
  vec2 src = centre + vec2(cs * rel.x + sn * rel.y, -sn * rel.x + cs * rel.y) - off;
  // Red holds the plain words, green the ones set in gold.
  vec2 ink = texture(uText, vec2(src.x / aspect, (src.y - 1.) / uGrow + 1.)).rg * uFade;

  // ---- glaze
  float e = .01;
  float hC = swell(p);
  vec3 n = normalize(vec3(
    (hC - swell(p + vec2(e, 0))) * 2.6 + (h.x - .5) * .3 * cellHit,
    (hC - swell(p + vec2(0, e))) * 2.6 + (h.y - .5) * .3 * cellHit,
    1.));

  vec2 toL = uPointer - p;
  vec3 L = normalize(vec3(toL, .42));
  vec3 H = normalize(L + vec3(0, 0, 1));
  float ndh = max(dot(n, H), 0.);
  float fall = 1. / (1. + 2.2 * dot(toL, toL));
  float spec = pow(ndh, 90.) * fall;
  float sheen = pow(ndh, 12.) * fall;

  float pool = fbm(p * 1.7 + vec2(uSeed, 2.));
  vec3 col = uBg * (.82 + .5 * pool);
  col += uMizu * .11 * smoothstep(.45, .85, fbm(p * 2.3 + 7.));
  col += uPlum * .15 * smoothstep(.5, .9, fbm(p * 1.9 - 3.));
  col *= .92 + .26 * dot(n.xy, normalize(toL + 1e-4)) + .12 * h.z * cellHit;
  col += vec3(.72, .82, 1.) * (sheen * .085 + spec * .13);
  col += (hash21(gl_FragCoord.xy) - .5) * .018;

  // ---- inscription, which catches the same light as the glaze
  col = mix(col, uInk * (.94 + .14 * sheen), ink.r);
  col = mix(col, uInkAu * (.96 + .3 * sheen), ink.g);

  // ---- seam
  float wVar = noise(p * 11. + uSeed);
  float w = uPx * (.5 + 1.25 * wVar * wVar) * (.25 + .75 * smoothstep(0., .55, reach)) + uJolt * cellHit * .003;
  w *= mix(.62, 1., smoothstep(.6, 1.6, aspect)); // phones sit closer than the seam needs
  float aa = uPx * .75;
  float seam = smoothstep(w + aa, w - aa, edge) * crack * (1. - .62 * inQuiet * goldIn);

  // Gold warms the glaze just beside the join.
  col += uAu * exp(-edge / (w * 3. + .0022)) * (.16 + .5 * exp(-dot(toL, toL) * 22.) * uHover) * crack * goldIn;

  // The bare crack is dark. Gold arrives later.
  vec3 gap = uBg * .16;
  float t = clamp(edge / max(w, 1e-4), 0., 1.);
  // The site's one gold material (lib/gold.ts), brushed along the seam.
  vec2 seamTan = normalize(vec2(-dir.y, dir.x) + (h.xy - .5) * .3);
  float molten = smoothstep(.2, 0., uGold - fr) * goldIn;
  vec3 gold = kinGold(uAu, t, seamTan, toL, fall);
  gold += kinMolten(uAu, fr * 62. + wVar * 5., uTime) * molten;
  // Seams near the pointer come alive: the gold runs hot where a hand is over it.
  float near = exp(-dot(toL, toL) * 22.) * uHover * goldIn;
  gold += kinMolten(uAu, dot(p, seamTan) * 70. + wVar * 4., uTime * 1.6) * near * .9 + uAu * near * .35;
  col = mix(col, mix(gap, gold, goldIn), seam);

  // Plate edge sinks slightly, so the band reads as an object.
  vec2 c = uv - .5;
  col *= 1. - .34 * smoothstep(.34, .95, dot(c * vec2(.9, 1.15), c * vec2(.9, 1.15)) * 2.);

  outColor = vec4(col, 1.);
}`;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const outQuart = (x: number) => 1 - (1 - clamp01(x)) ** 4;
const outCubic = (x: number) => 1 - (1 - clamp01(x)) ** 3;
const inOut = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};

const DEFAULT_BG: [number, number, number] = [0.078, 0.118, 0.180];

const rgb = (value: string, fallback: [number, number, number] = [0.5, 0.5, 0.5]): [number, number, number] => {
  const s = value.trim();
  const hex = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i);
  if (hex) {
    const raw = hex[1].length === 3 ? [...hex[1]].map((c) => c + c).join('') : hex[1].slice(0, 6);
    const n = parseInt(raw, 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const srgb = s.match(/color\(srgb\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)/i);
  if (srgb) {
    const out: [number, number, number] = [+srgb[1], +srgb[2], +srgb[3]];
    return out.every(Number.isFinite) ? out : fallback;
  }
  const m = s.match(/\d+(\.\d+)?/g);
  if (m && m.length >= 3) {
    const out: [number, number, number] = [+m[0] / 255, +m[1] / 255, +m[2] / 255];
    return out.every(Number.isFinite) ? out : fallback;
  }
  return fallback;
};

const safeColor = (c: [number, number, number], fallback: [number, number, number]): [number, number, number] =>
  c.every((x) => Number.isFinite(x) && x >= 0 && x <= 1) ? c : fallback;

const isWhiteish = (c: [number, number, number]) => c[0] > 0.85 && c[1] > 0.85 && c[2] > 0.85;

export interface SeamPoint {
  x: number;       // CSS px from plate top-left
  y: number;       // CSS px from plate top-left
  r: number;       // radius in shader units (aspect-scaled)
  angle: number;   // angle of tangent in radians
  progress: number; // 0..1
}

export function getSeamTrajectory(
  uImpact: { x: number; y: number },
  uSeed: number,
  box: { width: number; height: number },
  count = 30
): SeamPoint[] {
  const aspect = box.width / Math.max(1, box.height);
  const points: SeamPoint[] = [];
  // The crack travels westward through the headline band.
  // We bound maxSeamR so it stays within the plate and matches the shader's energy reach (length(d * vec2(.5, .82))).
  const maxSeamR = Math.max(0.15, Math.min(uImpact.x - 0.06, aspect * 0.8, 1.7));

  for (let i = 0; i <= count; i++) {
    const s = i / count;
    const prog = Math.pow(s, 0.95);
    const r = prog * maxSeamR;

    // Log-polar Voronoi path: crack travels predominantly westward through the headline
    const w1 = Math.sin(prog * 5.2 + uSeed * 1.7) * 0.24;
    const w2 = Math.sin(prog * 13.4 - uSeed * 0.8) * 0.12;
    const w3 = Math.cos(prog * 24.0 + uSeed * 3.1) * 0.05;
    const theta = Math.PI + (w1 + w2 + w3);

    // Vertical displacement is scaled to match the fragment shader's length(d * vec2(.5, .82))
    const rawPx = uImpact.x + r * Math.cos(theta);
    const rawPy = uImpact.y + (r * (0.5 / 0.82)) * Math.sin(theta);

    const px = Math.max(0.04, Math.min(aspect - 0.04, rawPx));
    const py = Math.max(0.12, Math.min(0.88, rawPy));

    const cssX = Math.max(16, Math.min(box.width - 16, px * box.height));
    const cssY = Math.max(16, Math.min(box.height - 16, (1.0 - py) * box.height));

    let angle = Math.PI;
    if (i > 0) {
      const prev = points[i - 1];
      angle = Math.atan2(cssY - prev.y, cssX - prev.x);
    }

    points.push({
      x: cssX,
      y: cssY,
      r,
      angle,
      progress: s,
    });
  }

  if (points.length > 1) {
    points[0].angle = points[1].angle;
  }

  return points;
}

export interface Plate {
  /** Break claim n. `at` is a point in viewport px; omit to use its default.
   *  With `hold`, the crack stays open until setGoldProgress() fills it. */
  strike(n: number, at?: { x: number; y: number }, hold?: boolean): void;
  /** Where the last strike landed, in CSS px from the plate's top left. */
  impactPx(): { x: number; y: number };
  durationToMend: number;
  /** Normalized shader coordinates of the impact point */
  getImpact(): { x: number; y: number };
  /** Seed value used for the Voronoi fracture pattern */
  getSeed(): number;
  /** Evaluates points along the active fracture seam in CSS px */
  getSeamTrajectory(count?: number): SeamPoint[];
  /** Couples uGold shader expansion to Tsugi's brush tip position */
  setGoldRadius(r: number): void;
  /** Sets gold progress as a normalized 0..1 factor of max radius */
  setGoldProgress(prog01: number): void;
  /** Triggers a soundless golden luster wave across WebGL glaze */
  triggerGoldLusterWave(): void;
  /** Maximum radius in shader units */
  getMaxRadius(): number;
  /** Bring the light to a point (viewport px) and let the gold there run warm for a moment. */
  lightAt(x: number, y: number, ms?: number): void;
  /** Rest to settled state */
  settle(n?: number): void;
}

interface Options {
  plate: HTMLElement;
  claims: HTMLElement[];
  reduced: boolean;
  /** Run even on a CPU renderer (testing only). */
  force?: boolean;
}

/** Wait for the GPU to finish compiling without blocking the main thread:
 *  KHR_parallel_shader_compile where it exists, a few yields where it does not. */
const linked = async (gl: WebGL2RenderingContext, prog: WebGLProgram) => {
  const ext = gl.getExtension('KHR_parallel_shader_compile') as { COMPLETION_STATUS_KHR: number } | null;
  const frame = () => new Promise<void>((r) => setTimeout(r, 16));
  if (ext) {
    for (let i = 0; i < 300 && !gl.getProgramParameter(prog, ext.COMPLETION_STATUS_KHR); i++) await frame();
  } else {
    await frame();
  }
  return gl.getProgramParameter(prog, gl.LINK_STATUS) as boolean;
};

export async function createPlate({ plate, claims, reduced, force = false }: Options): Promise<Plate | null> {
  const canvas = document.createElement('canvas');
  canvas.className = 'plate__gl';
  canvas.setAttribute('aria-hidden', 'true');
  // A full-screen shader on a CPU renderer (no GPU, or a blocklisted one) costs
  // whole seconds of main thread per break, so those machines get the CSS break.
  // `?gl=force` overrides it for testing.
  const gl = canvas.getContext('webgl2', {
    antialias: false,
    depth: false,
    alpha: true,
    premultipliedAlpha: true,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: !force,
  });
  if (!gl) return null;
  if (!force) {
    const info = gl.getExtension('WEBGL_debug_renderer_info');
    const renderer = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer)) return null;
  }

  // Compile and link first, ask how it went afterwards: asking straight away
  // makes the browser finish the whole compile in one long task.
  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const vs = shader(gl.VERTEX_SHADER, VERT);
  const fs = shader(gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!(await linked(gl, prog))) {
    console.warn('kintsugi: shader did not link', gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(prog));
    return null;
  }
  if (gl.isContextLost()) return null;
  gl.useProgram(prog);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = Object.fromEntries(
    ['uRes', 'uPx', 'uGrow', 'uTime', 'uImpact', 'uPointer', 'uSeed', 'uProg', 'uJolt', 'uResid', 'uGold', 'uFade', 'uBand', 'uHover', 'uQuiet', 'uBg', 'uInk', 'uInkAu', 'uAu', 'uMizu', 'uPlum'].map(
      (n) => [n, gl.getUniformLocation(prog, n)]
    )
  ) as Record<string, WebGLUniformLocation | null>;

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  const fullDpr = Math.min(window.devicePixelRatio || 1, 1.6);
  let dpr = fullDpr;
  let lowDpr = 0; // set once this machine has shown it cannot hold the frame rate
  let cssW = 1;
  let cssH = 1;
  // Plane units are this many CSS px. Taken from the plate at rest and kept while it grows.
  let unit = 0;
  let current = 0;
  const pointer = { x: 0.72, y: 0.8, tx: 0.72, ty: 0.8 };
  const hover = { v: 0, t: 0, until: 0 };
  const mark = (v: string) => (plate.dataset.gl = v);
  const impact = { x: 0.5, y: 0.5 };
  let seed = 3.7;
  let maxR = 2;
  let manualGoldRadius = -1;
  const state = { prog: 0, jolt: 0, resid: 0, gold: 0, fade: 0 };

  const paint = document.createElement('canvas');
  const paintCtx = paint.getContext('2d')!;

  /** Re-set the DOM headline into the texture, word by word, where layout put it.
   *  Hyphens end a word here, because a line may break after one. */
  const inscribe = (n: number) => {
    if (gl.isContextLost()) return;
    const piece = claims[n].querySelector<HTMLElement>('.claim__pc--l')!;
    const box = plate.getBoundingClientRect();
    const cs = getComputedStyle(piece);
    const size = parseFloat(cs.fontSize);
    paint.width = gl.drawingBufferWidth;
    paint.height = gl.drawingBufferHeight;
    const k = paint.width / box.width;
    paintCtx.setTransform(k, 0, 0, k, 0, 0);
    paintCtx.fillStyle = '#000';
    paintCtx.fillRect(0, 0, box.width, box.height);
    paintCtx.font = `${cs.fontWeight} ${size}px ${cs.fontFamily}`;
    paintCtx.textBaseline = 'alphabetic';
    if ('letterSpacing' in paintCtx) (paintCtx as any).letterSpacing = cs.letterSpacing;
    const ascent = paintCtx.measureText('H').fontBoundingBoxAscent;
    const range = document.createRange();
    const words = document.createTreeWalker(piece, NodeFilter.SHOW_TEXT);
    for (let node = words.nextNode() as Text | null; node; node = words.nextNode() as Text | null) {
      paintCtx.fillStyle = node.parentElement?.closest('[data-gold]') ? '#0f0' : '#f00';
      for (const m of node.data.matchAll(/[^\s-]+-*|-+/g)) {
        range.setStart(node, m.index!);
        range.setEnd(node, m.index! + m[0].length);
        const rect = range.getClientRects()[0];
        if (rect) paintCtx.fillText(m[0], rect.left - box.left, rect.top - box.top + ascent);
      }
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paint);
  };

  const readPalette = () => {
    if (gl.isContextLost()) return;
    const cs = getComputedStyle(document.documentElement);
    const v = (n: string, fb?: [number, number, number]) => rgb(cs.getPropertyValue(n), fb);
    const rawBg = cs.getPropertyValue('--tldr-bg').trim();
    let bg = rawBg && !/(?:var|color-mix)\(/i.test(rawBg)
      ? rgb(rawBg, DEFAULT_BG)
      : resolveColor(plate, 'var(--tldr-bg)');
    bg = safeColor(bg, DEFAULT_BG);
    if (isWhiteish(bg)) bg = DEFAULT_BG;
    gl.uniform3fv(U.uBg, bg);
    gl.uniform3fv(U.uInk, v('--tldr-ink', [0.96, 0.95, 0.93]));
    gl.uniform3fv(U.uInkAu, safeColor(resolveColor(plate, 'var(--ochre)'), [0.76, 0.57, 0.23]));
    const a = v('--gold', [0.76, 0.57, 0.23]);
    gl.uniform3fv(U.uAu, goldBase(a));
    gl.uniform3fv(U.uMizu, v('--mizu', [0.0, 0.66, 0.72]));
    gl.uniform3fv(U.uPlum, v('--plum', [0.54, 0.40, 0.56]));
  };

  const draw = (now: number) => {
    if (gl.isContextLost()) return;
    gl.uniform1f(U.uTime, now / 1000);
    gl.uniform2f(U.uImpact, impact.x, impact.y);
    gl.uniform2f(U.uPointer, pointer.x, pointer.y);
    gl.uniform1f(U.uSeed, seed);
    gl.uniform1f(U.uProg, state.prog);
    gl.uniform1f(U.uJolt, state.jolt);
    gl.uniform1f(U.uResid, state.resid);
    gl.uniform1f(U.uGold, state.gold);
    gl.uniform1f(U.uFade, state.fade);
    gl.uniform1f(U.uHover, hover.v);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const size = () => {
    if (gl.isContextLost()) return;
    const box = plate.getBoundingClientRect();
    if (!unit || Math.abs(box.width - cssW) >= 1) unit = box.height;
    cssW = box.width;
    cssH = box.height;
    const w = Math.max(1, Math.round(cssW * dpr));
    const h = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.uniform2f(U.uRes, w, h);
    gl.uniform1f(U.uPx, 1 / unit);
    gl.uniform1f(U.uGrow, cssH / unit);
    maxR = Math.hypot(cssW / unit, Math.max(1, cssH / unit)) + 0.25;
  };

  const settled = () => {
    state.prog = maxR;
    state.jolt = 0;
    state.resid = 1;
    // A held break keeps whatever gold has been poured so far.
    state.gold = manualGoldRadius >= 0 ? manualGoldRadius : maxR;
    state.fade = 1;
  };

  const quiet = plate.querySelector<HTMLElement>('[data-quiet-zone], .plate__id');
  const narrowPlate = (box: DOMRect) => box.width < 620;
  /** Where the headline and the small print sit, so the break is strongest on one and thin on the other. */
  const placeBands = (n: number) => {
    const box = plate.getBoundingClientRect();
    if (quiet) {
      const q = quiet.getBoundingClientRect();
      // Everything between the headline and the end of the small print is for reading.
      const top = Math.min(q.top, claims[n].querySelector('.claim__said')!.getBoundingClientRect().bottom);
      gl.uniform3f(U.uQuiet, (box.bottom - q.bottom) / box.height, (box.bottom - top) / box.height, narrowPlate(box) ? 2 : (q.right - box.left) / box.width);
    } else gl.uniform3f(U.uQuiet, 2, 2, 2);
    const said = claims[n].querySelector<HTMLElement>('.claim__said')!.getBoundingClientRect();
    gl.uniform2f(U.uBand, (box.bottom - said.bottom) / box.height, (box.bottom - said.top) / box.height);
    return { box, said };
  };
  const placeImpact = (n: number, at?: { x: number; y: number }) => {
    const { box, said } = placeBands(n);
    if (at) {
      impact.x = (at.x - box.left) / unit;
      impact.y = 1 - (at.y - box.top) / unit;
      return;
    }
    // Struck to the right of the words, so the hub of the break never sits on a
    // letter and the longest cracks run back through the sentence.
    const seam = parseFloat(claims[n].dataset.seam ?? '45') / 100;
    const narrow = said.width < 620;
    impact.x = (said.left - box.left + said.width * (narrow ? 0.62 + seam * 0.5 : 0.56 + seam * 0.5)) / unit;
    impact.y = 1 - (said.top - box.top + said.height * (0.34 + seam * 0.5)) / unit;
  };

  /** On a slow machine motion runs small, but the frame people read is full size. */
  const sharpen = () => {
    if (dpr === fullDpr) return;
    dpr = fullDpr;
    canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    plate.classList.remove('gl');
    canvas.style.display = 'none';
    mark('lost');
  });

  size();
    inscribe(current);
  };

  // ---- timeline
  type Phase = 'idle' | 'out' | 'break';
  let phase: Phase = 'idle';
  let t0 = 0;
  let raf = 0;
  let visible = true;
  let queued: { n: number; at?: { x: number; y: number }; hold?: boolean } | null = null;
  let frames = 0;
  let frameStart = 0;

  const adapt = (now: number) => {
    // Halve the pixels once if this machine cannot hold the frame rate.
    if (!frameStart) frameStart = now;
    frames++;
    if (now - frameStart > 900) {
      const fps = (frames * 1000) / (now - frameStart);
      frames = 0;
      frameStart = now;
      if (phase !== 'idle' && fps < 42 && dpr > 0.75) {
        dpr = lowDpr = Math.max(0.75, dpr * 0.7);
        canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    plate.classList.remove('gl');
    canvas.style.display = 'none';
    mark('lost');
  });

  size();
        inscribe(current);
      }
    }
  };

  const OUT = 240;
  const MEND = 2700;

  const begin = (n: number, at?: { x: number; y: number }, hold = false) => {
    current = n;
    if (lowDpr && dpr !== lowDpr) {
      dpr = lowDpr;
      canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    plate.classList.remove('gl');
    canvas.style.display = 'none';
    mark('lost');
  });

  size();
    }
    seed = 1.3 + n * 4.17 + (at ? (at.x % 13) * 0.61 : 0);
    placeImpact(n, at);
    inscribe(n);
    manualGoldRadius = hold ? 0 : -1;
    state.prog = state.jolt = state.resid = state.gold = 0;
    state.fade = 0;
    phase = 'break';
    mark('striking');
    t0 = performance.now();
  };

  const tick = (now: number) => {
    raf = 0;
    if (!visible) return;
    const lerp = 0.14;
    pointer.x += (pointer.tx - pointer.x) * lerp;
    pointer.y += (pointer.ty - pointer.y) * lerp;
    hover.v += (hover.t - hover.v) * 0.08;
    const glowing = hover.v > 0.02 && now < hover.until;
    const moving =
      Math.abs(pointer.tx - pointer.x) + Math.abs(pointer.ty - pointer.y) > 0.0008 ||
      Math.abs(hover.t - hover.v) > 0.01 ||
      glowing;

    if (phase === 'out') {
      state.fade = 1 - clamp01((now - t0) / OUT);
      if (now - t0 >= OUT && queued) begin(queued.n, queued.at, queued.hold);
    } else if (phase === 'break') {
      const t = now - t0;
      state.fade = inOut(t / 260);
      const c = t - 320;
      state.prog = outQuart(c / 950) * maxR;
      const jr = outCubic((c - 170) / 190);
      const jf = 1 - outCubic((c - 400) / 780);
      state.jolt = c < 170 ? 0 : Math.min(jr, jf);
      state.resid = inOut((c - 420) / 700);
      if (manualGoldRadius >= 0) {
        state.gold = manualGoldRadius;
      } else {
        state.gold = inOut((c - 900) / 1500) * maxR;
      }
      if (c >= MEND - 320) {
        settled();
        phase = 'idle';
        mark('struck');
        sharpen();
      }
    }

    draw(now);
    adapt(now);
    if (phase !== 'idle' || (moving && !lowDpr)) raf = requestAnimationFrame(tick);
  };

  const wake = () => {
    if (!raf && visible && !gl.isContextLost()) raf = requestAnimationFrame(tick);
  };

  const rest = (n: number, at?: { x: number; y: number }) => {
    current = n;
    manualGoldRadius = -1;
    seed = 1.3 + n * 4.17;
    placeImpact(n, at);
    inscribe(n);
    settled();
    mark('rest');
    draw(0);
  };

  const strike = (n: number, at?: { x: number; y: number }, hold = false) => {
    if (reduced) {
      rest(n, at);
      return;
    }
    queued = { n, at, hold };
    phase = 'out';
    t0 = performance.now();
    wake();
  };

  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    plate.classList.remove('gl');
    canvas.style.display = 'none';
    mark('lost');
  });

  size();
  readPalette();
  gl.activeTexture(gl.TEXTURE0);
  gl.uniform1i(gl.getUniformLocation(prog, 'uText'), 0);

  // The light follows the reader. Tracking the window means it is already in
  // the right place when the pointer arrives on the plate.
  if (!reduced) {
    addEventListener(
      'pointermove',
      (e) => {
        const box = plate.getBoundingClientRect();
        if (box.bottom < -80 || box.top > innerHeight) return;
        pointer.tx = (e.clientX - box.left) / unit;
        pointer.ty = 1 - (e.clientY - box.top) / unit;
        const over = e.clientY >= box.top && e.clientY <= box.bottom;
        hover.t = over ? 1 : 0;
        // The hot gold shimmers for a moment after the hand stops, then rests.
        if (over) hover.until = performance.now() + 1400;
        wake();
      },
      { passive: true }
    );
    // A finger only reports while it is down, so touch lights the seams it drags across.
    plate.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse') return;
      hover.t = 1;
      hover.until = performance.now() + 2200;
      wake();
    });
    addEventListener('pointerup', (e) => {
      if (e.pointerType === 'mouse') return;
      hover.t = 0;
      wake();
    });
  }

  new IntersectionObserver((entries) => {
    visible = entries[0].isIntersecting;
    if (visible && phase !== 'idle') wake();
  }).observe(plate);

  let resizeTimer = 0;
  new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    // Only taller or shorter: results opening or closing. Redraw before this
    // frame paints, so the headline never stretches while the reader types.
    const now = plate.getBoundingClientRect();
    if (Math.abs(now.width - cssW) < 1) {
      if (Math.abs(now.height - cssH) < 1) return;
      const wasFull = state.gold >= maxR - 1e-3;
      canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    plate.classList.remove('gl');
    canvas.style.display = 'none';
    mark('lost');
  });

  size();
      placeBands(current);
      inscribe(current);
      if (phase === 'idle') {
        state.prog = maxR;
        if (wasFull) state.gold = maxR;
      }
      draw(performance.now());
      return;
    }
    resizeTimer = window.setTimeout(() => {
      const box = plate.getBoundingClientRect();
      if (Math.abs(box.width - cssW) < 1 && Math.abs(box.height - cssH) < 1) return;
      canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    if (raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
    plate.classList.remove('gl');
    canvas.style.display = 'none';
    mark('lost');
  });

  size();
      placeImpact(current);
      inscribe(current);
      if (phase === 'idle') {
        if (manualGoldRadius < 0 && state.prog) settled();
        draw(performance.now());
      }
    }, 120);
  }).observe(plate);

  const repaint = () => {
    if (gl.isContextLost()) return;
    readPalette();
    draw(performance.now());
  };
  new MutationObserver(repaint).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', repaint);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return;
    if (gl.isContextLost()) {
      plate.classList.remove('gl');
      canvas.style.display = 'none';
      return;
    }
    readPalette();
    draw(performance.now());
    if (phase !== 'idle') wake();
  });

  // Only swap in once the first frame is drawn: the claim, whole, on the glaze.
  // Until then the page's own plate and headline stay in place.
  placeImpact(0);
  inscribe(0);
  state.fade = 1;
  draw(performance.now());
  plate.prepend(canvas);
  plate.classList.add('gl');
  mark('ready');
  const impactPx = () => {
    return { x: impact.x * unit, y: (1 - impact.y) * unit };
  };
  const getImpact = () => ({ x: impact.x, y: impact.y });
  const getSeed = () => seed;
  const getTrajectory = (count = 30) => {
    return getSeamTrajectory(impact, seed, { width: cssW, height: unit }, count);
  };
  const setGoldRadius = (r: number) => {
    const clampedR = Math.max(0, Math.min(maxR, r));
    manualGoldRadius = clampedR;
    state.gold = clampedR;
    wake();
  };
  const setGoldProgress = (prog01: number) => {
    const clamped = Math.max(0, Math.min(1.0, prog01));
    setGoldRadius(clamped * maxR);
  };
  /** A reward: a band of hot gold sweeps through every seam, left to right. */
  const triggerGoldLusterWave = () => {
    if (reduced) return;
    const aspect = cssW / unit;
    const from = { x: pointer.tx, y: pointer.ty };
    const tStart = performance.now();
    const sweep = (tNow: number) => {
      const k = clamp01((tNow - tStart) / 1800);
      pointer.tx = pointer.x = -0.2 + (aspect + 0.4) * inOut(k);
      pointer.ty = pointer.y = 0.5 + 0.18 * Math.sin(k * Math.PI * 2);
      hover.t = hover.v = k < 0.92 ? 1 : 0;
      hover.until = tNow + 300;
      wake();
      if (k < 1) requestAnimationFrame(sweep);
      else {
        pointer.tx = from.x;
        pointer.ty = from.y;
      }
    };
    requestAnimationFrame(sweep);
  };
  let lightTimer = 0;
  const lightAt = (x: number, y: number, ms = 1200) => {
    if (reduced) return;
    const box = plate.getBoundingClientRect();
    pointer.tx = (x - box.left) / unit;
    pointer.ty = 1 - (y - box.top) / unit;
    hover.t = 1;
    hover.until = performance.now() + ms;
    clearTimeout(lightTimer);
    lightTimer = window.setTimeout(() => {
      hover.t = 0;
      wake();
    }, ms);
    wake();
  };
  const getMaxRadius = () => maxR;
  const settle = (n = current) => {
    current = n;
    seed = 1.3 + n * 4.17;
    placeImpact(n);
    inscribe(n);
    manualGoldRadius = -1;
    settled();
    sharpen();
    wake();
  };

  return {
    strike,
    impactPx,
    durationToMend: MEND,
    getImpact,
    getSeed,
    getSeamTrajectory: getTrajectory,
    setGoldRadius,
    setGoldProgress,
    triggerGoldLusterWave,
    lightAt,
    getMaxRadius,
    settle,
  };
}
