struct Params {
  time: f32,
  angle: f32,
  explode: f32,
  dark: f32,
  light: vec2f,
  texel: vec2f,
};

@group(0) @binding(0) var<uniform> params: Params;

fn hash21(p: vec2f) -> f32 {
  return fract(sin(dot(p, vec2f(41.3, 289.1))) * 43758.5453);
}

fn noise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(hash21(i), hash21(i + vec2f(1.0, 0.0)), u.x),
    mix(hash21(i + vec2f(0.0, 1.0)), hash21(i + vec2f(1.0, 1.0)), u.x),
    u.y
  );
}

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  // Centered normalized coordinates
  let p = uv - vec2f(0.5, 0.5);
  let lightShift = params.light * vec2f(0.06, -0.04);

  // 1. Soft elliptical gallery plinth contact shadow beneath the bowl foot
  let footCenter = vec2f(0.5 - lightShift.x * 0.45, 0.80 - lightShift.y * 0.35);
  let dShadow = length((uv - footCenter) / vec2f(0.28, 0.065));
  let shadowPenumbra = exp(-dShadow * dShadow * 2.4) * (1.0 - params.explode * 0.45);

  // 2. Warm golden kintsugi caustic bounce projected onto the table around the foot
  let causticAngle = atan2(uv.y - footCenter.y, uv.x - footCenter.x) + params.angle * 0.6;
  let causticRipple = 0.5 + 0.5 * sin(causticAngle * 7.0 + params.time * 0.7 + noise(uv * 14.0) * 3.2);
  let causticRing = exp(-pow((dShadow - 1.15) / 0.55, 2.0)) * causticRipple;
  let causticGlow = causticRing * (0.14 + 0.28 * params.explode);

  // 3. Subtle studio rim light halo behind the vessel silhouette
  let vesselCenter = vec2f(0.5 + lightShift.x * 0.35, 0.48 + lightShift.y * 0.35);
  let dVessel = length((uv - vesselCenter) / vec2f(0.36, 0.31));
  let studioHalo = exp(-dVessel * dVessel * 2.1);

  // 4. Fine ceramic gallery grain
  let grain = (noise(uv / max(params.texel * 2.5, vec2f(0.001))) - 0.5) * 0.015;

  let gold = vec3f(0.86, 0.67, 0.29);
  if (params.dark > 0.5) {
    // Dark raku studio: subtle warm ambient glaze halo + golden caustic bounce
    let haloCol = vec3f(0.11, 0.14, 0.19) * studioHalo * 0.42;
    let causticCol = gold * causticGlow * 0.75;
    let shadowCol = vec3f(0.01, 0.012, 0.018) * shadowPenumbra * 0.55;
    let col = max(haloCol + causticCol - shadowCol + vec3f(grain), vec3f(0.0));
    let alpha = clamp(studioHalo * 0.32 + causticGlow * 0.55 + shadowPenumbra * 0.4, 0.0, 0.72);
    return vec4f(col, alpha);
  }

  // Light stoneware gallery: soft contact shadow + warm golden caustic bounce
  let shadowAlpha = shadowPenumbra * 0.22;
  let causticCol = gold * causticGlow * 0.48;
  let col = causticCol + vec3f(grain * 0.5);
  let alpha = clamp(shadowAlpha + causticGlow * 0.35, 0.0, 0.45);
  return vec4f(col, alpha);
}
