struct RadianceParams {
  time: f32,
  intensity: f32,
  pointer: vec2f,
  texel: vec2f,
  accent: vec3f,
  pad: f32,
};

@group(0) @binding(0) var<uniform> params: RadianceParams;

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

fn fbm(p: vec2f) -> f32 {
  var v = 0.0;
  var amp = 0.5;
  var pos = p;
  for (var i = 0; i < 3; i = i + 1) {
    v = v + amp * noise(pos);
    pos = pos * 2.04 + vec2f(13.7, 9.2);
    amp = amp * 0.5;
  }
  return v;
}

@fragment
fn fs_main(@location(0) uv: vec2f) -> @location(0) vec4f {
  let t = params.time * 0.16;
  let ptr = clamp(params.pointer, vec2f(0.0), vec2f(1.0));

  // Organic kiln radiance cascade drifting across dark ceramic
  let warp = fbm(uv * 3.1 + vec2f(t, -t * 0.7));
  let seamCoord = (uv.x * 0.85 + uv.y * 0.35) + warp * 0.22;
  let seamBand = exp(-pow((seamCoord - 0.62) / 0.24, 2.0));

  // Pointer-reactive warm gold bloom
  let dPtr = length((uv - ptr) * vec2f(1.0, 1.6));
  let ptrBloom = exp(-dPtr * dPtr * 4.2) * 0.55;

  // Fine wabi-sabi stoneware grain
  let grain = (noise(uv / max(params.texel * 2.4, vec2f(0.002))) - 0.5) * 0.02;

  let gold = vec3f(0.86, 0.67, 0.29);
  let accent = mix(gold, params.accent, 0.42);
  let energy = (seamBand * 0.42 + ptrBloom) * params.intensity;

  let col = accent * energy + vec3f(grain);
  let alpha = clamp(energy * 0.45, 0.0, 0.42);
  return vec4f(max(col, vec3f(0.0)), alpha);
}
