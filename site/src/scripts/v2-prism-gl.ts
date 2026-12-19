/**
 * WebGL2 Prismatic Spectral Light Waves -> Molten Kintsugi Gold Seams.
 *
 * Inspired by `scripts/kintsugi.ts` and `lib/gold.ts`: renders Pink Floyd /
 * Tame Impala-inspired chromatic wave ribbons on pure #000000 void that
 * converge into glowing molten kintsugi gold seams tracing the 3D bowl.
 *
 * Always call `dispose()` once Act II cross-fades into the real 3D Bowl so
 * the browser's WebGL2 context pool stays completely clean.
 */

import { GOLD_GLSL, goldBase, resolveColor } from '../lib/gold';

const VERT = `#version 300 es
in vec2 a;
void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
out vec4 outColor;

uniform vec2  uRes;
uniform float uTime;
uniform float uCharge;    // 0..1 while user holds button
uniform float uConverge;  // 0..1 waves converging into bowl seams
uniform float uGold;      // 0..1 spectral -> metallic kintsugi gold
uniform float uOpacity;   // master fade
uniform vec3  uAu;

float hash21(vec2 p){
  return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453);
}

float noise(vec2 p){
  vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(
    mix(hash21(i), hash21(i + vec2(1., 0.)), u.x),
    mix(hash21(i + vec2(0., 1.)), hash21(i + vec2(1., 1.)), u.x),
    u.y
  );
}

float fbm(vec2 p){
  const mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
  float v = 0., a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = m * p * 2.02 + 7.3;
    a *= 0.5;
  }
  return v;
}

const float TAU = 6.2831853;
const float WEDGES = 10.0;

vec2 hash22(vec2 p){
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453);
}

vec2 voronoiSite(vec2 c){
  c.y = mod(c.y, WEDGES);
  return 0.06 + 0.88 * hash22(c + 3.7);
}

// Log-polar Voronoi crack field (ported from kintsugi.ts)
vec3 voronoiCrack(vec2 q){
  vec2 n = floor(q), f = fract(q), mg = vec2(0.0), mr = vec2(0.0);
  float md = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 r = g + voronoiSite(n + g) - f;
      float d = dot(r, r);
      if (d < md) { md = d; mr = r; mg = g; }
    }
  }
  md = 8.0;
  for (int j = -2; j <= 2; j++) {
    for (int i = -2; i <= 2; i++) {
      vec2 g = mg + vec2(float(i), float(j));
      vec2 r = g + voronoiSite(n + g) - f;
      if (dot(mr - r, mr - r) > 1e-5) {
        md = min(md, dot(0.5 * (mr + r), normalize(r - mr)));
      }
    }
  }
  return vec3(md, n + mg + voronoiSite(n + mg));
}

${GOLD_GLSL}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / max(1., uRes.y);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  // Impact starts right inside Click & hold me (y = -0.22), then centers as the bowl forms
  vec2 impact = mix(vec2(0.0, -0.22), vec2(0.0, 0.0), uConverge);
  vec2 d = p - impact;
  float r = length(d);
  float ang = atan(d.y, d.x);

  // Jagged organic fBm perturbation so seams crackle like real ceramic lightning
  float jig = (fbm(p * 6.5 + vec2(uTime * 0.08, -uTime * 0.06)) - 0.5) * 0.16;
  float jigFine = (fbm(p * 17.0 - vec2(uTime * 0.12)) - 0.5) * 0.055;

  vec2 q = vec2(log(r + 0.075) * 1.45 + jig, (ang / TAU + 0.5) * WEDGES + jig * 2.2);
  vec3 vor = voronoiCrack(q);
  float edge = vor.x;

  // Fine secondary lightning capillaries
  vec2 qSub = vec2(log(r + 0.05) * 2.5 + jigFine * 2.0, (ang / TAU + 0.5) * (WEDGES * 2.0) + jig * 3.0);
  float subEdge = voronoiCrack(qSub).x;

  // Fracture radius expands outward from Click & hold me as uCharge grows 0..1
  float reach = mix(0.05, 1.25, smoothstep(0.0, 1.0, max(uCharge, uConverge)));
  float radialMask = 1.0 - smoothstep(reach - 0.14, reach + 0.04, r);

  // During uConverge, softly frame the lightning veins inside the 3D bowl silhouette
  float bowlR = length(p / vec2(0.46, 0.30));
  float bowlMask = mix(1.0, 1.0 - smoothstep(0.76, 1.18, bowlR), uConverge);

  // Razor-sharp molten-gold seam + fine secondary veins
  float coreW = mix(0.011, 0.008, uConverge);
  float primarySeam = exp(-pow(edge / coreW, 1.75));
  float secondarySeam = exp(-pow(subEdge / (coreW * 0.65), 1.8)) * 0.34 * smoothstep(0.2, 0.9, max(uCharge, uConverge));
  float halo = exp(-edge / (coreW * 6.0)) * 0.28;

  float seamEnergy = (primarySeam + secondarySeam + halo) * radialMask * bowlMask;

  vec2 along = normalize(vec2(-d.y, d.x) + vec2(1e-4));
  vec2 toL = vec2(-0.35, 0.45) - p;
  float fall = 1.0 / (1.0 + 1.6 * dot(toL, toL));
  vec3 goldCol = kinGold(uAu, clamp(edge / max(0.001, coreW * 2.5), 0.0, 1.0), along, toL, fall);
  goldCol += kinMolten(uAu, vor.y * 1.9 + vor.z * 0.7, uTime) * (0.32 + 0.25 * uGold);

  vec3 col = goldCol * seamEnergy * (0.85 + 0.45 * max(uCharge, uConverge));
  col += vec3(1.0, 0.94, 0.78) * (primarySeam * 0.55) * radialMask * bowlMask;

  float alpha = clamp(max(col.r, max(col.g, col.b)) * 1.25, 0.0, 1.0) * uOpacity;
  outColor = vec4(col * uOpacity, alpha);
}
`;

export interface PrismGL {
  setState(opts: { charge?: number; converge?: number; gold?: number; opacity?: number }): void;
  start(): void;
  stop(): void;
  dispose(): void;
}

export function createPrismGL(canvas: HTMLCanvasElement): PrismGL | null {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: true,
    premultipliedAlpha: true,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type);
    if (!sh) return null;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;

  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const locA = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(locA);
  gl.vertexAttribPointer(locA, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uTime = gl.getUniformLocation(prog, 'uTime');
  const uCharge = gl.getUniformLocation(prog, 'uCharge');
  const uConverge = gl.getUniformLocation(prog, 'uConverge');
  const uGold = gl.getUniformLocation(prog, 'uGold');
  const uOpacity = gl.getUniformLocation(prog, 'uOpacity');
  const uAu = gl.getUniformLocation(prog, 'uAu');

  const au = goldBase(resolveColor(canvas, 'var(--gold)'));

  let charge = 0;
  let converge = 0;
  let gold = 0;
  let opacity = 0;
  let raf = 0;
  let running = false;
  const t0 = performance.now();

  const resize = () => {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
  };

  const draw = (now: number) => {
    if (!running) return;
    resize();
    gl.useProgram(prog);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, (now - t0) / 1000);
    gl.uniform1f(uCharge, charge);
    gl.uniform1f(uConverge, converge);
    gl.uniform1f(uGold, gold);
    gl.uniform1f(uOpacity, opacity);
    gl.uniform3f(uAu, au[0], au[1], au[2]);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    raf = requestAnimationFrame(draw);
  };

  return {
    setState(opts) {
      if (opts.charge !== undefined) charge = opts.charge;
      if (opts.converge !== undefined) converge = opts.converge;
      if (opts.gold !== undefined) gold = opts.gold;
      if (opts.opacity !== undefined) opacity = opts.opacity;
    },
    start() {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(draw);
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
    },
    dispose() {
      running = false;
      cancelAnimationFrame(raf);
      try {
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      } catch {
        // Ignore if extension unavailable.
      }
    },
  };
}
