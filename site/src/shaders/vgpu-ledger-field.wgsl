struct LedgerParams {
  time: f32,
  engage: f32,
  pointer: vec2f,
  texel: vec2f,
  pad0: vec2f,
  accent: vec3f,
  pad1: f32,
};

@group(0) @binding(0) var<uniform> params: LedgerParams;

fn hash21(p: vec2f) -> f32 {
  return fract(sin(dot(p, vec2f(41.3, 289.1))) * 43758.5453123);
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
  let t = params.time * 0.22;
  let ptr = clamp(params.pointer, vec2f(0.0), vec2f(1.0));

  // Organic kiln light drift across the gallery wall
  let n = noise(uv * 4.5 + vec2f(t, -t * 0.6));
  let ambientWave = exp(-pow((uv.y - 0.35 + n * 0.14) / 0.34, 2.0)) * 0.16;

  // Pointer-tracked pigment + gold caustic bloom behind the hovered card
  let dPtr = length((uv - ptr) * vec2f(1.0, 1.4));
  let ptrAura = exp(-dPtr * dPtr * 8.5) * (0.18 + 0.42 * params.engage);

  // Subtle vertical kintsugi seam shimmer
  let seam = exp(-abs(uv.x - ptr.x + (n - 0.5) * 0.04) * 28.0) * 0.14 * params.engage;

  let gold = vec3f(0.86, 0.67, 0.29);
  let col = params.accent * ptrAura + gold * (ambientWave + seam);
  let alpha = clamp(ambientWave * 0.45 + ptrAura * 0.55 + seam * 0.5, 0.0, 0.42);
  return vec4f(max(col, vec3f(0.0)), alpha);
}
