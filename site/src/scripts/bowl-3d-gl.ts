/**
 * Draws the bowl built from its pieces (lib/bowl-wall.ts) in WebGL2.
 *
 * One shell, seen from above and in front: the front of the wall from outside,
 * the back of it from inside, so every piece shows wherever it has turned to.
 * Supports smooth 3D transitions between:
 *  - Time spiral (oldest at foot, newest at rim)
 *  - Domain sectors (5 cohesive track wedges with glowing gold meridian seams)
 *  - Break apart / Mend (shards lift and tilt along 3D normals with molten gold,
 *    then draw back in with a sweeping kintsugi gold luster wave)
 *  - Scroll-coupled potter's-wheel turn and gentle elevation tilt
 *
 * Each piece is glazed in stoneware with clay micro-grain, studio key + cool rim
 * lighting, Fresnel glaze sheen, ambient occlusion, and anisotropic kintsugi
 * gold seams (lib/gold.ts). Grounded by a soft 3D contact shadow on the table.
 *
 * Draws on demand. Turning, hovering, morphing, exploding and gilding ask for
 * frames; nothing loops idly by itself.
 */
import { GOLD_GLSL, GOLD_FALL_GLSL, goldBase, resolveColor } from '../lib/gold';
import { PHI0, PHI1, ELEVATION, FRAME } from '../lib/bowl-form';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const Y_MID = (FRAME.yMax + FRAME.yMin) / 2;
const Y_HALF = (FRAME.yMax - FRAME.yMin) / 2;
const TRACK_COUNT = 5;

export interface CellState {
  read: boolean;
  /** 0..1, how far the piece has lifted out toward the reader. */
  lift: number;
  off: boolean;
  /** 0..1 while being gilded, else -1. */
  gild: number;
  /** 1 when matching the active domain filter (or when 'all'), else 0. */
  domainMatch: boolean;
}

export interface Bowl3dGL {
  draw(): void;
  setAngle(radians: number): void;
  /** Tilt offset in radians around the base camera elevation. */
  setTilt(radians: number): void;
  /** 0 = chronological spiral, 1 = 5 domain wedges. */
  setDomainMix(mix: number): void;
  /** 0 = intact vessel, 1 = broken apart / floating shards. */
  setExplodeMix(mix: number): void;
  /** -1 when inactive, or 0..1 sweeping gold luster wave across the vessel. */
  setMendWave(wave: number): void;
  /** Whether a specific domain filter is currently active. */
  setDomainFilter(active: boolean): void;
  /** Pointer in frame units (x across, y up), for the glints. */
  setLight(x: number, y: number): void;
  /** Which written piece is under a canvas pixel, or -1. */
  pick(px: number, py: number): number;
  readPalette(): void;
  /** Screen position (canvas CSS px) of a point on the shell, and whether it faces the reader. */
  project(u: number, phi: number): { x: number; y: number; front: boolean };
  /** Screen position (canvas CSS px) of piece `i` in its current 3D morphed/exploded state. */
  projectCell(i: number): { x: number; y: number; front: boolean };
  /** Current (u, phi) center of piece `i`, interpolating Time <-> Domain. */
  centre(i: number): { u: number; phi: number };
  readonly n: number;
}

const VERT = `#version 300 es
in vec2 aPos;       // (u, phi) on the shell; (u, h) on foot/shadow/wall
in float aMode;     // 0 shell, 1 foot ring, 2 contact shadow, 3 backing wall
in float aCell;     // piece id, -1 floor, -2 foot, -3 shadow, -4 backing wall
in vec4 aEdge;      // this triangle's own join: two (u, phi)
in vec4 aAdj;       // the joins either side of it, by their far ends
in vec3 aCen;       // the piece's centre (u, phi) and size
in vec2 aKind;      // the cell across the join; and 1 if this piece is unwritten
uniform float uAngle;
uniform vec4 uView; // sinE, cosE, yMid, yHalf
uniform float uFrameX;
uniform highp sampler2D uState;
uniform float uDomain;
uniform float uExplode;
uniform float uDomainFilterOn;

out vec3 vW;
out vec3 vN;
out vec2 vLocal;
out vec2 vUP;
flat out vec3 vA, vB, vP, vQ;
flat out float vCell, vOther, vGhost;
flat out vec2 vAlong;
out vec2 vScr;

vec3 shell(vec2 up){
  float th = up.x * ${TAU} + uAngle;
  float s = sin(up.y);
  return vec3(s * cos(th), 1. - cos(up.y), s * sin(th));
}
vec2 scr(vec3 p){ return vec2(p.x, p.y * uView.y - p.z * uView.x); }

vec2 morphUP(vec2 up, vec4 cen, vec4 meta, float dom){
  if (dom <= 0.0001) return up;
  float du = up.x - cen.x;
  du -= floor(du + 0.5);
  float dphi = up.y - cen.y;
  float su = mix(1., meta.x * .91, dom);
  float sp = mix(1., .91, dom);
  float dCenU = cen.z - cen.x;
  dCenU -= floor(dCenU + 0.5);
  float cu = cen.x + dCenU * dom;
  float cp = mix(cen.y, cen.w, dom);
  return vec2(cu + du * su, cp + dphi * sp);
}

vec3 rot3(vec3 v, float rx, float ry, float rz){
  float cx = cos(rx), sx = sin(rx);
  v = vec3(v.x, v.y * cx - v.z * sx, v.y * sx + v.z * cx);
  float cy = cos(ry), sy = sin(ry);
  v = vec3(v.x * cy + v.z * sy, v.y, -v.x * sy + v.z * cy);
  float cz = cos(rz), sz = sin(rz);
  return vec3(v.x * cz - v.y * sz, v.x * sz + v.y * cz, v.z);
}

void main(){
  vec3 p; vec3 n;
  bool piece = aCell >= 0.;
  bool ghost = aKind.y > .5;
  if (piece) {
    int ci = int(aCell);
    vec4 st = texelFetch(uState, ivec2(ci, 0), 0);
    vec4 glz = texelFetch(uState, ivec2(ci, 1), 0);
    vec4 cen = texelFetch(uState, ivec2(ci, 2), 0);
    vec4 meta = texelFetch(uState, ivec2(ci, 3), 0);

    float dom = ghost ? 0. : uDomain;
    float ex = ghost ? 0. : uExplode;
    vec2 curUP = morphUP(aPos, cen, meta, dom);
    vec2 curCenUP = morphUP(cen.xy, cen, meta, dom);
    vUP = curUP;

    vec3 pBase = shell(curUP);
    vec3 pCen = shell(curCenUP);
    vec3 nBase = normalize(pBase - vec3(0., 1., 0.));
    vec3 nCen = normalize(pCen - vec3(0., 1., 0.));

    float h1 = meta.y;
    float h2 = meta.z;
    float h3 = fract(h1 * 17.3 + h2 * 31.7);

    float morphArc = sin(dom * 3.14159265) * (.045 + .065 * h1);
    float domLift = ghost ? 0. : uDomainFilterOn * (glz.a > .5 ? .032 : -.016);
    float microZ = dom * (h1 - .5) * .003;
    float hoverLift = st.g * (.055 + .035 * ex);

    vec3 radXZ = normalize(vec3(pCen.x, 0., pCen.z) + vec3(1e-5, 0., 0.));
    vec3 exOffset = (nCen * (.18 + .28 * h1) + radXZ * (.05 + .08 * h2) + vec3(0., .14 + .16 * h3, 0.)) * ex;
    vec3 disp = nCen * (hoverLift + domLift + morphArc + microZ) + exOffset;

    float rx = ex * (h2 - .5) * .44;
    float ry = ex * (h3 - .5) * .44;
    float rz = ex * (h1 - .5) * .32;

    p = pCen + rot3(pBase - pCen, rx, ry, rz) + disp;
    n = normalize(rot3(nBase, rx, ry, rz));

    vec3 eA = shell(morphUP(aEdge.xy, cen, meta, dom));
    vec3 eB = shell(morphUP(aEdge.zw, cen, meta, dom));
    vec3 aP = shell(morphUP(aAdj.xy, cen, meta, dom));
    vec3 aQ = shell(morphUP(aAdj.zw, cen, meta, dom));
    vA = pCen + rot3(eA - pCen, rx, ry, rz) + disp;
    vB = pCen + rot3(eB - pCen, rx, ry, rz) + disp;
    vP = pCen + rot3(aP - pCen, rx, ry, rz) + disp;
    vQ = pCen + rot3(aQ - pCen, rx, ry, rz) + disp;
    vAlong = normalize(scr(vB) - scr(vA) + 1e-6);

    float du = aPos.x - aCen.x; du -= floor(du + .5);
    vLocal = vec2(du * ${TAU} * sin(aCen.y), aPos.y - aCen.y) / max(aCen.z, 1e-3);
  } else if (aMode < .5) {
    // Plain inner glaze floor below the oldest pieces.
    p = shell(aPos);
    n = normalize(p - vec3(0., 1., 0.));
    vUP = aPos;
    vA = vB = vP = vQ = vec3(0.);
    vAlong = vec2(1., 0.);
    vLocal = vec2(0.);
  } else if (aMode < 1.5) {
    // Unglazed clay foot ring: tuck its top edge cleanly below the bowl shell at radius r.
    float th = aPos.x * ${TAU} + uAngle;
    float r = sin(${PHI0}) * .9;
    float yTop = 1. - sqrt(1. - r * r) - .002;
    p = vec3(r * cos(th), mix(yTop, -.035, aPos.y), r * sin(th));
    n = vec3(cos(th), 0., sin(th));
    vUP = aPos;
    vA = vB = vP = vQ = vec3(0.);
    vAlong = vec2(1., 0.);
    vLocal = vec2(0.);
  } else if (aMode < 2.5) {
    // Grounded contact shadow disc on the table beneath the foot.
    float th = aPos.x * ${TAU} + uAngle;
    float rMax = sin(${PHI0}) * 1.65;
    float r = aPos.y * rMax;
    p = vec3(r * cos(th), -.038, r * sin(th));
    n = vec3(0., 1., 0.);
    vUP = aPos;
    vA = vB = vP = vQ = vec3(0.);
    vAlong = vec2(1., 0.);
    vLocal = vec2(cos(th) * aPos.y, sin(th) * aPos.y);
  } else {
    // Stoneware backing wall visible behind the wedges in Domain mode.
    p = shell(aPos);
    n = normalize(p - vec3(0., 1., 0.));
    p += n * .008;
    vUP = aPos;
    vA = vB = vP = vQ = vec3(0.);
    vAlong = vec2(1., 0.);
    vLocal = vec2(0.);
  }

  vW = p; vN = n;
  vCell = aCell; vOther = aKind.x; vGhost = aKind.y;
  vec2 s = scr(p);
  vScr = s;
  float depth = p.y * uView.x + p.z * uView.y;
  gl_Position = vec4(s.x / uFrameX, (s.y - uView.z) / uView.w, -depth * .35, 1.);
}`;

const FRAG = `#version 300 es
precision highp float;
in vec3 vW;
in vec3 vN;
in vec2 vLocal;
in vec2 vUP;
flat in vec3 vA, vB, vP, vQ;
flat in float vCell, vOther, vGhost;
flat in vec2 vAlong;
in vec2 vScr;
uniform highp sampler2D uState;
uniform sampler2D uAtlas;
uniform vec2 uAtlasGrid;    // cols, rows
uniform float uAtlasReady;
uniform float uDark;
uniform float uPick;
uniform float uGhostPass;
uniform float uShadowPass;
uniform float uBackPass;
uniform float uDomain;
uniform float uExplode;
uniform float uMendWave;
uniform float uDomainFilterOn;
uniform float uSectorEnds[5];
uniform float uAngle;
uniform vec3 uAu, uGlaze, uGlazeIn, uClay, uLight;
uniform vec2 uPointer;      // frame units
uniform vec2 uView2;        // sinE, cosE
uniform float uTime;
uniform float uSeam;        // half width, world units
uniform float uExposure, uLacquer;
uniform float uAmbient, uKey, uGloss;
uniform float uN;           // written pieces
out vec4 outColor;

${GOLD_GLSL}
${GOLD_FALL_GLSL}

float hash(vec3 p){ return fract(sin(dot(p, vec3(41.3, 289.1, 113.7))) * 43758.5453); }
float noise(vec3 p){
  vec3 i = floor(p), f = fract(p), u = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), u.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), u.x), u.y),
             mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), u.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), u.x), u.y), u.z);
}
float seg(vec3 p, vec3 a, vec3 b, out float along){
  vec3 ab = b - a;
  float t = clamp(dot(p - a, ab) / max(dot(ab, ab), 1e-9), 0., 1.);
  along = t * length(ab);
  return length(p - a - ab * t);
}

void main(){
  bool piece = vCell >= 0.;
  bool ghost = vGhost > .5;
  bool isShadow = vCell < -2.5 && vCell > -3.5;
  bool isBackWall = vCell < -3.5;

  if (uPick > .5) {
    if (!piece || ghost) discard;
    float id = vCell + 1.;
    outColor = vec4(mod(id, 256.) / 255., floor(id / 256.) / 255., 0., 1.);
    return;
  }

  if (uShadowPass > .5) {
    if (!isShadow) discard;
    float rUmbra = length(vLocal * vec2(1., 1.05));
    float rPen = length(vLocal - vec2(.08, -.06));
    float umbra = exp(-pow(max(0., rUmbra - .40) / .16, 2.)) * .46;
    float pen = smoothstep(1., .16, rPen) * .24;
    float exFade = mix(1., .52, uExplode);
    float a = clamp((umbra + pen) * exFade * (uDark > .5 ? .88 : .56), 0., .74);
    vec3 shCol = uDark > .5 ? vec3(.01, .012, .018) : mix(uClay, vec3(.08, .10, .14), .75);
    outColor = vec4(shCol * a, a);
    return;
  }
  if (isShadow) discard;

  if ((uBackPass > .5) != isBackWall) discard;
  if (isBackWall && (uDomain <= .005 || uExplode > .88)) discard;
  if (!isBackWall && (uGhostPass > .5) != ghost) discard;
  if (ghost && (uDomain > .98 || uExplode > .98)) discard;

  // Outside if the wall's outward face is turned toward the reader.
  vec3 V = vec3(0., uView2.x, uView2.y);
  bool outside = dot(vN, V) > 0.;
  float g1 = noise(vW * 78.);
  float g2 = noise(vW * 195.);
  float grain = g1 * .62 + g2 * .38;
  bool isFoot = vCell < -1.5 && vCell > -2.5;
  vec3 microBump = vec3(g1 - .5, g2 - .5, (g1 + g2) * .5 - .5);
  vec3 N = normalize(vN * (outside ? 1. : -1.) + microBump * (isFoot ? .085 : .026));

  vec3 L = normalize(uLight);
  vec3 Lrim = normalize(vec3(.68, .52, -.52));
  vec4 st = piece ? texelFetch(uState, ivec2(int(vCell), 0), 0) : vec4(0.);
  vec4 glz = piece ? texelFetch(uState, ivec2(int(vCell), 1), 0) : vec4(1.);

  // ---- glaze / stoneware base
  vec3 base;
  if (isFoot) base = uClay;
  else if (!piece) base = (outside ? uGlaze : uGlazeIn) * (isBackWall ? .88 : 1.);
  else base = glz.rgb;

  if (piece && !ghost && uAtlasReady > .5) {
    vec2 l = vLocal;
    if (!outside) l.x = -l.x;
    vec2 uv = vec2(.5 + l.x * .3, .5 - l.y * .53);
    uv = clamp(uv, .02, .98);
    float c = mod(vCell, uAtlasGrid.x), r = floor(vCell / uAtlasGrid.x);
    vec3 art = texture(uAtlas, (vec2(c, r) + uv) / uAtlasGrid).rgb;
    base = uDark > .5 ? 1. - (1. - base) * (1. - art * .95) : base * mix(vec3(1.), art, .9);
  }
  if (piece && st.a > .5 && (uDomainFilterOn <= .5 || glz.a > .5)) base = mix(base, vec3(dot(base, vec3(.3, .5, .2))), .68) * .74;
  if (piece && st.r > .5) base = mix(base, uAu, .1);

  float diff = max(dot(N, L), 0.);
  float rimDiff = max(dot(N, Lrim), 0.);
  float NoV = clamp(dot(N, V), 0., 1.);
  float fresnel = pow(1. - NoV, 3.2);
  float NoH = max(dot(N, normalize(L + V)), 0.);
  float specBroad = pow(NoH, 26.) * (isFoot ? 0. : (uDark > .5 ? .12 : .08));
  float specSharp = pow(NoH, 92.) * (isFoot ? 0. : uGloss * 1.45);
  // Tight kiln-fired clearcoat catchlight
  float specClearcoat = pow(NoH, 210.) * (isFoot ? 0. : uGloss * 2.15);
  float rimSpec = pow(max(dot(N, normalize(Lrim + V)), 0.), 42.) * fresnel * (isFoot ? 0. : .28);

  // Ambient occlusion: deeper into the interior well and under the foot ring.
  float ao = outside
    ? mix(.76, 1., smoothstep(.05, .32, vW.y))
    : mix(.42, .96, smoothstep(.02, .78, vW.y));
  if (isFoot) ao *= mix(.58, .95, smoothstep(-.035, .10, vW.y));

  vec3 warmKey = vec3(1.04, .99, .92);
  vec3 coolRim = uDark > .5 ? vec3(.55, .68, .86) : vec3(.84, .90, .98);
  float lit = uAmbient * ao + uKey * diff;
  if (!outside) lit *= mix(.56, .92, smoothstep(0., .75, vW.y));
  vec3 col = base * (lit * warmKey + .16 * rimDiff * coolRim);
  col *= isFoot ? (.88 + grain * .24) : (.97 + grain * .06);
  vec3 sheen = mix(vec3(1.), coolRim, .45) * fresnel * (isFoot ? .03 : (uDark > .5 ? .24 : .16));
  vec3 clayScatter = vec3(.96, .76, .52) * pow(1. - NoV, 2.2) * diff * (isFoot ? .08 : .06);
  col += vec3(1., .98, .94) * (specBroad + specSharp + specClearcoat + rimSpec) + sheen + clayScatter;

  if (piece) {
    col *= 1. + st.g * .09;
    if (uDomainFilterOn > .5) {
      if (glz.a > .5 && st.a <= .5) col *= 1.07;
      else col = mix(col, vec3(dot(col, vec3(.3, .5, .2))), .54) * .70;
    }
  }

  // Mend gold luster wave sweeps across the bowl's ceramic and seams.
  float waveBand = 0.;
  if (uMendWave >= 0. && uMendWave <= 1.) {
    float waveY = mix(.04, .88, uMendWave);
    waveBand = exp(-pow((vW.y - waveY + .07 * sin(vUP.x * 12.566)) / .12, 2.));
    col += uAu * waveBand * .15;
  }

  // Backing wall in By-domain mode: glowing kintsugi gold seams between the 5 sectors.
  if (isBackWall) {
    float minDu = 1.;
    for (int k = 0; k < 5; k++) {
      float du = abs(fract(vUP.x - uSectorEnds[k] + .5) - .5);
      minDu = min(minDu, du);
    }
    float dSec = minDu * ${TAU} * sin(vUP.y);
    float secT = dSec / (uSeam * 1.6);
    float secBead = smoothstep(1.18, .72, secT);
    vec2 toPtr = (uPointer - vScr) * .72;
    vec2 meridianAlong = vec2(-sin(vUP.x * ${TAU} + uAngle), cos(vUP.x * ${TAU} + uAngle));
    vec3 secGold = kinGoldG(uAu, min(secT, 1.), normalize(meridianAlong + 1e-5), toPtr, kinFall(toPtr), 1.55) * uExposure;
    secGold += vec3(1., .86, .48) * .28 * exp(-secT * secT) + vec3(1., .90, .56) * waveBand * 1.2;
    col = mix(col, secGold, secBead);
    float wallAlpha = uDomain * (1. - clamp((uExplode - .3) / .55, 0., 1.)) * mix(.28, 1., secBead);
    outColor = vec4(col * wallAlpha, wallAlpha);
    return;
  }

  if (!piece) {
    outColor = vec4(col, 1.);
    return;
  }

  // ---- the joins
  float alA, alP, alQ;
  float dA = seg(vW, vA, vB, alA);
  float dP = seg(vW, vP, vA, alP);
  float dQ = seg(vW, vB, vQ, alQ);
  float d = min(dA, min(dP, dQ));
  bool own = dA <= min(dP, dQ);
  float wv = noise(vW * 34.);
  float w = uSeam * (.42 + 1.2 * wv * wv) * (st.r > .5 ? 1.35 : 1.);
  if (uDomainFilterOn > .5 && glz.a > .5 && st.a <= .5) w *= 1.30;
  if (uExplode > .01) w *= 1. + .35 * uExplode;
  float g = st.b > 0. ? (st.b * 255. - 1.) / 254. : -1.;
  if (g >= 0.) w *= g < .45 ? mix(.3, 2.2, g / .45) : mix(2.2, 1.35, (g - .45) / .55);
  float t = d / w;
  float aa = fwidth(t) * 1.2;

  if (ghost) {
    float dash = step(.5, fract(alA * 70.));
    float line = smoothstep(1.2 + aa, 1.2 - aa, dA / (uSeam * .5)) * dash;
    float fade = (1. - uDomain) * (1. - uExplode);
    float a = (line * .4 + .035) * fade;
    outColor = vec4(mix(uGlaze, uAu, line * .5) * a, a);
    return;
  }

  // The top of the written pieces has nothing joined to it yet in Time mode: raw clay.
  bool open = own && (vOther < 0. || vOther >= uN) && vW.y > 1. - cos(${PHI0}) + .06 && uDomain < .5 && uExplode < .15;
  bool foot = own && vOther < 0. && !open && uDomain < .5 && uExplode < .15;
  if (foot) {
    outColor = vec4(col, 1.);
    return;
  }
  float bead = smoothstep(1. + aa, 1. - aa, t);
  if (open) {
    float edge = smoothstep(1.6 + aa, 1.6 - aa, dA / uSeam);
    col = mix(col, uClay * (.8 + .3 * diff), edge);
    outColor = vec4(col, 1.);
    return;
  }

  // Anisotropic metallic gold response: reacts to both pointer and studio light as the bowl rotates/scrolls.
  vec2 toPtr = (uPointer - vScr) * .72;
  vec2 studioSpot = vec2(-.42 + .18 * sin(uAngle * .7), .72);
  vec2 toStu = (studioSpot - vScr) * .55;
  float fallPtr = kinFall(toPtr);
  float fallStu = kinFall(toStu);
  vec3 gold = (
    kinGoldG(uAu, min(t, 1.), vAlong, toPtr, fallPtr, 1.35) * .72 +
    kinGoldG(uAu, min(t, 1.), vAlong, toStu, fallStu, 1.15) * .46
  ) * uExposure;
  gold *= .72 + .46 * diff;
  if (g >= 0.) gold += kinMolten(uAu, alA * 60. + wv * 5., uTime) * (1. - g) * .8;
  if (uExplode > .01) gold += kinMolten(uAu, alA * 52. + wv * 4.5, uTime) * uExplode * .58;
  if (uDomainFilterOn > .5 && glz.a > .5 && st.a <= .5) gold += vec3(1., .88, .52) * (1. - min(t, 1.)) * .38;
  if (waveBand > 0.) gold += vec3(1., .90, .56) * waveBand * 1.45;
  float lac = smoothstep(.58, .97, t) * uLacquer;
  gold = mix(gold, uAu * vec3(.36, .27, .2), lac);
  gold = gold / (1. + max(vec3(0.), gold - .85) * .9);
  if (st.a > .5) gold = mix(gold, col, .55);
  else if (uDomainFilterOn > .5 && glz.a <= .5) gold = mix(gold, col, .45);
  col = mix(col, gold, bead);
  outColor = vec4(col, 1.);
}`;

/** Unpacks lib/bowl-wall.ts's packWall(). */
function unpack(counts: string, data: string) {
  const bin = atob(data);
  const u16 = new Uint16Array(bin.length / 2);
  for (let i = 0; i < u16.length; i++) u16[i] = bin.charCodeAt(i * 2) | (bin.charCodeAt(i * 2 + 1) << 8);
  const cells: [number, number][][] = [];
  let k = 0;
  for (const c of counts.split(',').map(Number)) {
    const cell: [number, number][] = [];
    for (let j = 0; j < c; j++, k += 2) cell.push([(u16[k] / 65535) * 2 - 0.5, (u16[k + 1] / 65535) * (Math.PI / 2)]);
    cells.push(cell);
  }
  return cells;
}

/** Deterministic 0..1 hash for organic per-shard 3D seeds. */
const seed01 = (i: number, salt: number) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453123;
  return x - Math.floor(x);
};

export function createBowl3dGL(
  canvas: HTMLCanvasElement,
  opts: {
    n: number;
    counts: string;
    data: string;
    atlas: { light: string; dark: string; cols: number };
    isDark(): boolean;
    state(i: number): CellState;
    /** Each written piece's glaze colour, 0..1 rgb. */
    glaze(i: number): [number, number, number];
    /** Each written piece's domain/track index 0..4. */
    trackIndex(i: number): number;
    reduced: boolean;
    /** The bowl is on the canvas, artwork and all. */
    onReady(): void;
    onContextLost?(): void;
  }
): Bowl3dGL | null {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: true,
    depth: true,
    preserveDrawingBuffer: true,
  });
  if (!gl) return null;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader');
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link');
  gl.useProgram(prog);

  const cells = unpack(opts.counts, opts.data);
  const cap = cells.length;
  const n = Math.min(opts.n, cap);

  /* ---------- who is across each join ---------- */
  const wrap = (u: number) => ((u % 1) + 1) % 1;
  const jkey = (a: [number, number], b: [number, number]) => {
    const ka = `${(wrap(a[0]) * 1000).toFixed(0)},${(a[1] * 1000).toFixed(0)}`;
    const kb = `${(wrap(b[0]) * 1000).toFixed(0)},${(b[1] * 1000).toFixed(0)}`;
    return ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
  };
  const owners = new Map<string, number[]>();
  cells.forEach((poly, c) => {
    for (let k = 0; k < poly.length; k++) {
      const id = jkey(poly[k], poly[(k + 1) % poly.length]);
      const o = owners.get(id);
      if (o) o.push(c);
      else owners.set(id, [c]);
    }
  });

  /* ---------- the mesh ---------- */
  const centres: { u: number; phi: number; size: number }[] = [];
  const v: number[] = [];
  const push = (pos: number[], mode: number, cell: number, edge: number[], adj: number[], cen: number[], kind: number[]) =>
    v.push(pos[0], pos[1], mode, cell, ...edge, ...adj, ...cen, ...kind);

  cells.forEach((poly, c) => {
    let cu = 0;
    let cp = 0;
    for (const [u, p] of poly) {
      cu += u;
      cp += p;
    }
    cu /= poly.length;
    cp /= poly.length;
    let size = 0;
    for (const [u, p] of poly) size = Math.max(size, Math.hypot((u - cu) * TAU * Math.sin(cp), p - cp));
    centres.push({ u: cu, phi: cp, size });
    const ghost = c >= n ? 1 : 0;
    const L = poly.length;
    for (let k = 0; k < L; k++) {
      const a = poly[k];
      const b = poly[(k + 1) % L];
      const pr = poly[(k - 1 + L) % L];
      const nx = poly[(k + 2) % L];
      const other = (owners.get(jkey(a, b)) ?? []).find((o) => o !== c) ?? -1;
      const edge = [a[0], a[1], b[0], b[1]];
      const adj = [pr[0], pr[1], nx[0], nx[1]];
      const cen = [cu, cp, size];
      const kind = [other, ghost];
      push([cu, cp], 0, c, edge, adj, cen, kind);
      push(a, 0, c, edge, adj, cen, kind);
      push(b, 0, c, edge, adj, cen, kind);
    }
  });

  const far = [9, 9, 9, 9];
  const SEG = 64;
  const RINGS = 6;
  // Plain floor inside, below the oldest pieces (aMode 0, aCell -1).
  for (let r = 0; r < RINGS; r++) {
    const p0 = (PHI0 * r) / RINGS;
    const p1 = (PHI0 * (r + 1)) / RINGS;
    for (let s = 0; s < SEG; s++) {
      const u0 = s / SEG;
      const u1 = (s + 1) / SEG;
      for (const [u, p] of [[u0, p0], [u1, p0], [u1, p1], [u0, p0], [u1, p1], [u0, p1]]) push([u, p], 0, -1, far, far, [0, 0, 1], [-1, 0]);
    }
  }
  // Unglazed clay foot ring (aMode 1, aCell -2).
  for (let s = 0; s < SEG; s++) {
    const u0 = s / SEG;
    const u1 = (s + 1) / SEG;
    for (const [u, h] of [[u0, 0], [u1, 0], [u1, 1], [u0, 0], [u1, 1], [u0, 1]]) push([u, h], 1, -2, far, far, [0, 0, 1], [-1, 0]);
  }
  // Grounded contact shadow disc (aMode 2, aCell -3).
  for (let s = 0; s < SEG; s++) {
    const u0 = s / SEG;
    const u1 = (s + 1) / SEG;
    for (const [u, r] of [[u0, 0], [u1, 0], [u1, 1], [u0, 0], [u1, 1], [u0, 1]]) push([u, r], 2, -3, far, far, [0, 0, 1], [-1, 0]);
  }
  // Stoneware backing wall for By-domain wedges (aMode 3, aCell -4).
  const WALL_RINGS = 8;
  for (let r = 0; r < WALL_RINGS; r++) {
    const p0 = PHI0 + ((PHI1 - PHI0) * r) / WALL_RINGS;
    const p1 = PHI0 + ((PHI1 - PHI0) * (r + 1)) / WALL_RINGS;
    for (let s = 0; s < SEG; s++) {
      const u0 = s / SEG;
      const u1 = (s + 1) / SEG;
      for (const [u, p] of [[u0, p0], [u1, p0], [u1, p1], [u0, p0], [u1, p1], [u0, p1]]) push([u, p], 3, -4, far, far, [0, 0, 1], [-1, 0]);
    }
  }

  /* ---------- 5 cohesive domain sector targets ---------- */
  const groups: number[][] = Array.from({ length: TRACK_COUNT }, () => []);
  for (let i = 0; i < n; i++) {
    const t = Math.max(0, Math.min(TRACK_COUNT - 1, opts.trackIndex(i)));
    groups[t].push(i);
  }
  const weights = groups.map((g) => Math.max(1, g.length));
  const totalW = weights.reduce((a, b) => a + b, 0);
  const sectorEnds: number[] = [];
  const domCentres: { u: number; phi: number; scaleU: number; track: number; r1: number; r2: number }[] = Array.from(
    { length: cap },
    (_, i) => ({
      u: centres[i].u,
      phi: centres[i].phi,
      scaleU: 1,
      track: -1,
      r1: seed01(i, 1),
      r2: seed01(i, 2),
    })
  );

  const GAP_U = 0.015;
  const cLo = Math.cos(PHI0 + 0.035);
  const cHi = Math.cos(PHI1 - 0.035);
  let uCursor = 0;
  groups.forEach((items, t) => {
    const span = weights[t] / totalW;
    const uStart = uCursor + GAP_U * 0.5;
    const uWidth = Math.max(0.02, span - GAP_U);
    sectorEnds.push(uCursor);
    uCursor += span;
    if (!items.length) return;

    const m = items.length;
    const rowCount = Math.max(2, Math.round(Math.sqrt(m * 1.35)));
    const rowPhis = Array.from({ length: rowCount }, (_, r) => {
      const a = (r + 0.5) / rowCount;
      return Math.acos(cLo - a * (cLo - cHi));
    });
    const rowSinSum = rowPhis.reduce((s, p) => s + Math.sin(p), 0);
    const counts = rowPhis.map((p) => Math.max(1, Math.round((m * Math.sin(p)) / rowSinSum)));
    while (counts.reduce((a, b) => a + b, 0) > m) {
      const idx = counts.indexOf(Math.max(...counts));
      if (counts[idx] > 1) counts[idx]--;
      else break;
    }
    while (counts.reduce((a, b) => a + b, 0) < m) {
      let best = rowCount - 1;
      let bestErr = -Infinity;
      for (let r = 0; r < rowCount; r++) {
        const err = (m * Math.sin(rowPhis[r])) / rowSinSum - counts[r];
        if (err > bestErr) {
          bestErr = err;
          best = r;
        }
      }
      counts[best]++;
    }

    let cursor = 0;
    for (let r = 0; r < rowCount; r++) {
      const cnt = counts[r];
      const phiBand = rowPhis[r];
      for (let j = 0; j < cnt && cursor < m; j++, cursor++) {
        const cellIdx = items[cursor];
        const uPos = uStart + ((j + 0.5 + (seed01(cellIdx, 3) - 0.5) * 0.14) / cnt) * uWidth;
        const pPos = phiBand + (seed01(cellIdx, 4) - 0.5) * 0.022;
        const clampedPhi = Math.max(PHI0 + 0.025, Math.min(PHI1 - 0.025, pPos));
        domCentres[cellIdx] = {
          u: uPos,
          phi: clampedPhi,
          scaleU: Math.sin(centres[cellIdx].phi) / Math.max(0.25, Math.sin(clampedPhi)),
          track: t,
          r1: seed01(cellIdx, 1),
          r2: seed01(cellIdx, 2),
        };
      }
    }
  });

  const verts = new Float32Array(v);
  const count = verts.length / 17;
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);
  let off = 0;
  for (const [name, size] of [['aPos', 2], ['aMode', 1], ['aCell', 1], ['aEdge', 4], ['aAdj', 4], ['aCen', 3], ['aKind', 2]] as const) {
    const loc = gl.getAttribLocation(prog, name);
    if (loc >= 0) {
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 17 * 4, off * 4);
    }
    off += size;
  }

  const U = Object.fromEntries(
    [
      'uAngle', 'uView', 'uFrameX', 'uState', 'uPick', 'uAtlas', 'uAtlasGrid', 'uAtlasReady', 'uDark', 'uGhostPass',
      'uShadowPass', 'uBackPass', 'uDomain', 'uExplode', 'uMendWave', 'uDomainFilterOn', 'uSectorEnds',
      'uAu', 'uGlaze', 'uGlazeIn', 'uClay', 'uLight', 'uPointer', 'uView2', 'uTime', 'uSeam', 'uExposure', 'uLacquer', 'uN',
      'uAmbient', 'uKey', 'uGloss',
    ].map((u) => [u, gl.getUniformLocation(prog, u) ?? (u === 'uSectorEnds' ? gl.getUniformLocation(prog, 'uSectorEnds[0]') : null)])
  ) as Record<string, WebGLUniformLocation | null>;

  let tiltRad = 0;
  const viewTrig = () => {
    const elev = Math.max(18 * DEG, Math.min(46 * DEG, ELEVATION * DEG + tiltRad));
    return { sinE: Math.sin(elev), cosE: Math.cos(elev) };
  };
  const syncViewUniforms = () => {
    const { sinE, cosE } = viewTrig();
    gl.uniform4f(U.uView, sinE, cosE, Y_MID, Y_HALF);
    gl.uniform2f(U.uView2, sinE, cosE);
  };
  syncViewUniforms();
  gl.uniform1f(U.uFrameX, FRAME.x);
  gl.uniform1f(U.uSeam, 0.0058);
  gl.uniform1f(U.uN, n);
  gl.uniform3f(U.uLight, -0.5, 0.78, 0.55);
  gl.uniform1fv(U.uSectorEnds, new Float32Array(sectorEnds));
  gl.uniform1f(U.uMendWave, -1);

  /* ---------- textures: per-piece RGBA32F state (4 rows), and the artwork atlas ---------- */
  const stateTex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, stateTex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(U.uState, 0);

  const stateFloats = new Float32Array(cap * 4 * 4);
  for (let c = 0; c < cap; c++) {
    const row2 = (cap * 2 + c) * 4;
    stateFloats[row2] = centres[c].u;
    stateFloats[row2 + 1] = centres[c].phi;
    stateFloats[row2 + 2] = domCentres[c].u;
    stateFloats[row2 + 3] = domCentres[c].phi;

    const row3 = (cap * 3 + c) * 4;
    stateFloats[row3] = domCentres[c].scaleU;
    stateFloats[row3 + 1] = domCentres[c].r1;
    stateFloats[row3 + 2] = domCentres[c].r2;
    stateFloats[row3 + 3] = domCentres[c].track;
  }

  const atlasTex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, atlasTex);
  gl.uniform1i(U.uAtlas, 1);
  gl.uniform2f(U.uAtlasGrid, opts.atlas.cols, Math.ceil(n / opts.atlas.cols));
  gl.uniform1f(U.uAtlasReady, 0);
  let atlasTheme = '';
  let atlasIn = false;
  let told = false;
  /** The context went away: everything made above is gone, and a new bowl replaces this one. */
  let dead = false;
  const loadAtlas = () => {
    const theme = opts.isDark() ? 'dark' : 'light';
    if (theme === atlasTheme) return;
    atlasTheme = theme;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (dead || atlasTheme !== theme) return;
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, atlasTex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1f(U.uAtlasReady, 1);
      atlasIn = true;
      api.draw();
    };
    img.onerror = () => {
      atlasIn = true;
      api.draw();
    };
    img.src = theme === 'dark' ? opts.atlas.dark : opts.atlas.light;
  };

  /* ---------- picking ---------- */
  const fbo = gl.createFramebuffer();
  const pickTex = gl.createTexture();
  const pickDepth = gl.createRenderbuffer();
  let pickW = 0;
  let pickH = 0;
  let pickDirty = true;

  let angle = 0;
  let domainMix = 0;
  let explodeMix = 0;
  let mendWave = -1;
  let domainFilterOn = false;
  let pointer = { x: -0.4, y: 1.1 };
  let raf = 0;

  const size = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(r.width * dpr));
    const h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    pickDirty = true;
  };

  const latestStates: CellState[] = Array.from({ length: cap }, () => ({
    read: false,
    lift: 0,
    off: false,
    gild: -1,
    domainMatch: true,
  }));

  const upload = () => {
    let busy = false;
    for (let c = 0; c < cap; c++) {
      const s = c < n ? opts.state(c) : { read: false, lift: 0, off: false, gild: -1, domainMatch: true };
      latestStates[c] = s;
      const r0 = c * 4;
      stateFloats[r0] = s.read ? 1 : 0;
      stateFloats[r0 + 1] = Math.max(0, Math.min(1, s.lift));
      stateFloats[r0 + 2] = s.gild >= 0 ? (1 + Math.round(Math.min(1, s.gild) * 254)) / 255 : 0;
      stateFloats[r0 + 3] = s.off ? 1 : 0;
      if (s.gild >= 0 && s.gild < 1) busy = true;

      const g = c < n ? opts.glaze(c) : [0.9, 0.9, 0.9];
      const r1 = (cap + c) * 4;
      stateFloats[r1] = g[0];
      stateFloats[r1 + 1] = g[1];
      stateFloats[r1 + 2] = g[2];
      stateFloats[r1 + 3] = s.domainMatch ? 1 : 0;
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, stateTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, cap, 4, 0, gl.RGBA, gl.FLOAT, stateFloats);
    return busy;
  };

  const syncDynamicUniforms = () => {
    syncViewUniforms();
    gl.uniform1f(U.uAngle, angle);
    gl.uniform1f(U.uDomain, domainMix);
    gl.uniform1f(U.uExplode, explodeMix);
    gl.uniform1f(U.uMendWave, mendWave);
    gl.uniform1f(U.uDomainFilterOn, domainFilterOn ? 1 : 0);
  };

  const render = (pick: boolean) => {
    syncDynamicUniforms();
    gl.uniform1f(U.uPick, pick ? 1 : 0);
    gl.bindVertexArray(vao);
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LESS);
    gl.disable(gl.CULL_FACE);
    gl.clearColor(0, 0, 0, 0);
    gl.clearDepth(1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    if (!pick) {
      // Pass 0: grounded table contact shadow behind the vessel.
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.uniform1f(U.uShadowPass, 1);
      gl.uniform1f(U.uBackPass, 0);
      gl.uniform1f(U.uGhostPass, 0);
      gl.drawArrays(gl.TRIANGLES, 0, count);
    }

    // Pass 1: opaque ceramic shards, floor, and foot.
    gl.disable(gl.BLEND);
    gl.depthMask(true);
    gl.uniform1f(U.uShadowPass, 0);
    gl.uniform1f(U.uBackPass, 0);
    gl.uniform1f(U.uGhostPass, 0);
    gl.drawArrays(gl.TRIANGLES, 0, count);
    if (pick) return;

    // Pass 1.5: domain-mode stoneware backing wall + glowing gold meridian seams.
    if (domainMix > 0.005 && explodeMix < 0.88) {
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.uniform1f(U.uBackPass, 1);
      gl.drawArrays(gl.TRIANGLES, 0, count);
      gl.uniform1f(U.uBackPass, 0);
    }

    // Pass 2: unwritten dashed ghost cells.
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.depthMask(false);
    gl.uniform1f(U.uGhostPass, 1);
    gl.drawArrays(gl.TRIANGLES, 0, count);
    gl.depthMask(true);
  };

  const frame = (now: number) => {
    raf = 0;
    if (dead) return;
    const busy = upload();
    gl.uniform2f(U.uPointer, pointer.x, pointer.y);
    gl.uniform1f(U.uTime, now / 1000);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    render(false);
    pickDirty = true;
    if (atlasIn && !told) {
      told = true;
      opts.onReady();
    }
    if (busy && !opts.reduced) raf = requestAnimationFrame(frame);
  };

  const project3D = (x: number, y: number, z: number) => {
    const { sinE, cosE } = viewTrig();
    const sx = x;
    const sy = y * cosE - z * sinE;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    return { x: ((sx / FRAME.x + 1) / 2) * w, y: ((1 - (sy - Y_MID) / Y_HALF) / 2) * h, front: z > 0 };
  };

  const activeCentre = (i: number) => {
    const c = centres[i];
    const d = domCentres[i];
    if (!c || !d || domainMix <= 0.0001) return { u: c.u, phi: c.phi };
    let du = d.u - c.u;
    du -= Math.floor(du + 0.5);
    return {
      u: c.u + du * domainMix,
      phi: c.phi + (d.phi - c.phi) * domainMix,
    };
  };

  const api: Bowl3dGL = {
    n,
    draw() {
      if (!raf && !dead) raf = requestAnimationFrame(frame);
    },
    setAngle(r) {
      angle = r;
      pickDirty = true;
      api.draw();
    },
    setTilt(r) {
      tiltRad = r;
      pickDirty = true;
      api.draw();
    },
    setDomainMix(m) {
      domainMix = Math.max(0, Math.min(1, m));
      pickDirty = true;
      api.draw();
    },
    setExplodeMix(m) {
      explodeMix = Math.max(0, Math.min(1, m));
      pickDirty = true;
      api.draw();
    },
    setMendWave(w) {
      mendWave = w;
      api.draw();
    },
    setDomainFilter(active) {
      domainFilterOn = active;
      pickDirty = true;
      api.draw();
    },
    setLight(x, y) {
      pointer = { x, y };
      api.draw();
    },
    pick(px, py) {
      if (dead) return -1;
      const w = canvas.width;
      const h = canvas.height;
      if (pickDirty || pickW !== w || pickH !== h) {
        if (pickW !== w || pickH !== h) {
          pickW = w;
          pickH = h;
          gl.bindTexture(gl.TEXTURE_2D, pickTex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          gl.bindRenderbuffer(gl.RENDERBUFFER, pickDepth);
          gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
          gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, pickTex, 0);
          gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, pickDepth);
        }
        upload();
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
        gl.viewport(0, 0, w, h);
        render(true);
        pickDirty = false;
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      const out = new Uint8Array(4);
      const dpr = w / Math.max(1, canvas.clientWidth);
      gl.readPixels(Math.round(px * dpr), Math.round(h - py * dpr), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, out);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      const id = out[0] + out[1] * 256 - 1;
      return id >= 0 && id < n ? id : -1;
    },
    readPalette() {
      if (dead) return;
      const host = canvas.parentElement ?? canvas;
      const v = (name: string) => resolveColor(host, `var(${name})`);
      const dark = opts.isDark();
      gl.uniform3fv(U.uAu, goldBase(v('--gold')));
      gl.uniform3fv(U.uGlaze, v('--glaze'));
      gl.uniform3fv(U.uGlazeIn, v('--glaze-in'));
      gl.uniform3fv(U.uClay, v('--clay'));
      gl.uniform1f(U.uDark, dark ? 1 : 0);
      gl.uniform1f(U.uExposure, dark ? 0.92 : 1.02);
      gl.uniform1f(U.uLacquer, dark ? 0.35 : 0.82);
      gl.uniform1f(U.uAmbient, dark ? 0.46 : 0.80);
      gl.uniform1f(U.uKey, dark ? 0.58 : 0.34);
      gl.uniform1f(U.uGloss, dark ? 0.16 : 0.11);
      loadAtlas();
      api.draw();
    },
    project(u, phi) {
      const th = u * TAU + angle;
      const s = Math.sin(phi);
      return project3D(s * Math.cos(th), 1 - Math.cos(phi), s * Math.sin(th));
    },
    projectCell(i) {
      const { u, phi } = activeCentre(i);
      const th = u * TAU + angle;
      const s = Math.sin(phi);
      const cx = s * Math.cos(th);
      const cy = 1 - Math.cos(phi);
      const cz = s * Math.sin(th);
      const nx = cx;
      const ny = cy - 1;
      const nz = cz;
      const d = domCentres[i];
      const st = latestStates[i];
      const h1 = d.r1;
      const h2 = d.r2;
      const h3 = (h1 * 17.3 + h2 * 31.7) % 1;
      const morphArc = Math.sin(domainMix * Math.PI) * (0.045 + 0.065 * h1);
      const domLift = domainFilterOn ? (st.domainMatch ? 0.032 : -0.016) : 0;
      const hoverLift = st.lift * (0.055 + 0.035 * explodeMix);
      const radLen = Math.hypot(cx, cz) || 1;
      const rx = cx / radLen;
      const rz = cz / radLen;
      const nScale = hoverLift + domLift + morphArc + explodeMix * (0.18 + 0.28 * h1);
      const px = cx + nx * nScale + rx * explodeMix * (0.05 + 0.08 * h2);
      const py = cy + ny * nScale + explodeMix * (0.14 + 0.16 * h3);
      const pz = cz + nz * nScale + rz * explodeMix * (0.05 + 0.08 * h2);
      return project3D(px, py, pz);
    },
    centre: activeCentre,
  };

  size();
  api.readPalette();
  new ResizeObserver(() => {
    size();
    api.draw();
  }).observe(canvas);
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault();
      dead = true;
      opts.onContextLost?.();
    },
    { once: true }
  );
  return api;
}
