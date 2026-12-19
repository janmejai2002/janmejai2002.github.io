struct DockParams {
  time: f32,
  dark: f32,
  hover: f32,
  pad: f32,
  pointer: vec2f,
  texel: vec2f,
};

@group(0) @binding(0) var<uniform> params: DockParams;

fn hash21(p: vec2f) -> f32 {
  return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453123);
}

fn noise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2f(1.0, 0.0)), u.x),
    mix(hash21(i + vec2f(0.0, 1.0)), hash21(i + vec2f(1.0, 1.0)), u.x),
    u.y
  );
}

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  // Pointer-tracked anamorphic golden caustic flare inside smoked ceramic glass
  let ptr = clamp(params.pointer, vec2f(0.0), vec2f(1.0));
  let d = (uv - ptr) * vec2f(1.0, 3.2);
  let dist = length(d);

  // Specular rim & liquid-glass sheen
  let flare = exp(-dist * dist * 6.5) * (0.28 + 0.52 * params.hover);
  let streak = exp(-abs(uv.y - ptr.y) * 9.0) * exp(-abs(uv.x - ptr.x) * 2.4) * (0.18 + 0.35 * params.hover);

  // Subtle top/bottom smoked-glass bevel refraction
  let topRim = exp(-uv.y * 16.0) * 0.22;
  let botRim = exp(-(1.0 - uv.y) * 18.0) * 0.10;
  let wave = 0.5 + 0.5 * sin(uv.x * 8.0 - params.time * 0.55 + noise(uv * 6.0) * 2.2);

  let gold = vec3f(0.86, 0.67, 0.29);
  let mizu = vec3f(0.32, 0.72, 0.78);
  let grain = (noise(uv / max(params.texel * 2.0, vec2f(0.002))) - 0.5) * 0.014;

  if (params.dark > 0.5) {
    let col = gold * (flare * 0.42 + streak * 0.30 + topRim * wave * 0.24)
      + mizu * (botRim * 0.16)
      + vec3f(grain);
    let alpha = clamp(flare * 0.34 + streak * 0.22 + topRim * 0.18 + 0.08, 0.06, 0.42);
    return vec4f(max(col, vec3f(0.0)), alpha);
  }

  let colLight = gold * (flare * 0.28 + streak * 0.18 + topRim * wave * 0.14)
    + vec3f(grain * 0.35);
  let alphaLight = clamp(flare * 0.24 + streak * 0.14 + topRim * 0.12 + 0.05, 0.04, 0.32);
  return vec4f(max(colLight, vec3f(0.0)), alphaLight);
}
