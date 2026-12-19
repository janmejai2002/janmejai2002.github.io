# vgpu × wAIbi-sabi Mastery Knowledge Bank

> **Source:** Live visual study of all **41 canonical examples** on `https://vgpu.sh/examples` + `npx vgpu examples` / `npx vgpu docs` (`vgpu 0.6.0`, `revision: 072c48736ea0cf71792a97208fa75764313f0bd5daa36fe548181010d57fd430`).
> **Purpose:** Turn `vgpu` into our permanent creative & engineering canon for `janmejai.in` — combining physically based WebGPU materials, 2D/3D global illumination, HDR bloom, and organic motion with wAIbi-sabi restraint.

---

## 1. Core `vgpu` Architecture & Mindset

1. **Explicit, zero-boilerplate GPU**: One `Gpu` context (`init()`), explicit typed `.wgsl` imports via `@vgpu/wgsl/loader-vite` (`wgslVitePlugin()` in Vite/Astro), and explicit `frame(gpu)` / `frameLoop(gpu)` passes.
2. **Build-time reflection & device validation**:
   - Never ship the WGSL parser to the browser.
   - Validate every `.wgsl` file against the actual WebGPU device before shipping:
     ```powershell
     npx vgpu check site/src/shaders/<file>.wgsl --require-validation
     ```
3. **Headless pixel proof in Node (`vgpu/node`)**:
   - Render offscreen targets (`target(gpu, { size: [w, h] })`) and read back RGBA bytes (`color.read()`) without a browser, enabling deterministic visual regression tests.
4. **Pure WGSL Modules (`@vgpu/wgsl-std`)**:
   - Keep `@group`/`@binding` declarations strictly in entry shaders; share pure math/noise/lighting helpers via `import { ... } from "@vgpu/wgsl-std/..."` or local `.wgsl` modules.

---

## 2. Complete Catalog of All 41 `vgpu.sh/examples`

### A. Materials, Glass, Ceramics & Tactile Surfaces
| # | Example | Slug | Key Technique & Visual Takeaway |
|---|---|---|---|
| 1 | **Chrome Logo** | `chrome-logo` | Vector mask inflated into a 3D SDF slab, raymarched against a studio HDRI for liquid mirror chrome. |
| 2 | **Physical UI** | `physical-ui` | One `vgpu` canvas glued behind DOM controls (PortalGL) — moulds & lights HTML buttons/knobs with soft directional shadows. |
| 3 | **Liquid Layout** | `liquid-layout` | Motion DOM cards rendered as refracting smoked glass that organically merge when dragged together. |
| 4 | **Glass Sculpture** | `glass-sculpture` | Raymarched SDF (`sculpture.wgsl`) with Fresnel grazing reflection, total internal reflection, chromatic dispersion, Beer-Lambert absorption, floor reflection, and subtle HDR bloom. |
| 5 | **Glass Fractal** | `glass-fractal` | Beveled glass tetrahedron with screen-space transmission, studio reflections, and inner morphing core. |
| 6 | **Matcap Shading** | `matcap` | Pre-baked spherical lighting rig sampled in 1 texture fetch per pixel on relief-bumped geometry. |
| 7 | **Holographic Card** | `holographic-card` | Minimal dark graphite card with view-dependent pearlescent diffraction & micro-engraved foil. |
| 8 | **TypeGPU Liquid Glass** | `typegpu-liquid-glass` | Refractive faceted prism generated from TypeScript GPU functions compiled to WGSL. |
| 9 | **Transmission** | `transmission` | Two-pass screen-space refraction: render background → blur mip pyramid → sample via Snell's law + chromatic dispersion + Fresnel. |
| 10 | **Environment Map** | `environment-map` | Single 360° equirectangular HDRI lighting both background and mirror-metal reflections. |
| 11 | **Three.js WGSL Modules** | `tsl-exports` | Exported pure WGSL functions wired directly into Three.js TSL node materials. |
| 12 | **Lava Material** | `three-tsl` | Procedural crust & glowing magma cracks authored in plain WGSL modules driving 12 PBR surface slots. |

### B. Lighting, Global Illumination & HDR Bloom
| # | Example | Slug | Key Technique & Visual Takeaway |
|---|---|---|---|
| 13 | **Radiance Cascades** | `radiance-cascades` | Jump-flooded SDF (`jfa-init`, `jfa-pass`, `sdf-finalize`) → 6 linear `RGBA16F` radiance cascades merged top-down for noise-free 2D global illumination & soft colored penumbras. |
| 14 | **Agent Radiance Cascades** | `agent-radiance-cascades` | Minimal multi-emitter emblem acting simultaneously as HDR light source & occluder in a 6-cascade GI field. |
| 15 | **Next.js Flare** | `nextjs-flare` | Rim-lit glyph with 48-step blue-noise-jittered volumetric ray walk + separable Gaussian blur; breathes autonomously until pointer takes over. |
| 16 | **Triangle LED Hero** | `triangle-led-front` | Analytic edge-glow emitters + floor radiance driven by canvas-scoped pointer input. |
| 17 | **Black Hole** | `black-hole` | Relativistic null-geodesic raymarching + Keplerian Doppler-beamed accretion disk + HDR bright-pass/blur/ACES bloom chain. |
| 18 | **Optimized Black Hole** | `optimized-black-hole` | Bakes ray traversal once into a G-buffer, then reuses it every frame for cheap animated shading + HDR bloom. |
| 19 | **Earth** | `earth` | Procedural albedo/night-lights/clouds + atmospheric scattering + thresholded HDR bloom so only specular sun glints bloom. |
| 20 | **Atmosphere & Clouds** | `atmosphere` | Hillaire 2020 transmittance & multiple-scattering LUTs + Nubis-style 3D Perlin-Worley volumetric clouds. |

### C. Compute, Particles, Fluids & Physics
| # | Example | Slug | Key Technique & Visual Takeaway |
|---|---|---|---|
| 21 | **Spring Choreography** | `spring-choreography` | 500k GPU particles morphing between shapes on real Motion springs & scrubbable timelines. |
| 22 | **Spiral Galaxy** | `spiral-galaxy` | Compute star-field flowing along vector strokes → additive HDR quads → bloom + lens flare + ACES tone mapping. |
| 23 | **Particle Orbit** | `particle-orbit` | Zero-copy shared GPU buffer: TypeGPU compute advects dust through a `vgpu` radiance field + HDR bloom. |
| 24 | **Interactive Fluid** | `fluid` | Multi-pass Navier-Stokes compute solver (`advect-velocity`, `curl`, `vorticity`, `divergence`, `pressure`, `project`, `advect-dye`) for silky interactive smoke plumes. |
| 25 | **FFT Ocean Surface** | `fft-ocean-surface` | Compute radix-2 IFFT Phillips spectrum → displaced surface + foam + Fresnel sky reflection. |
| 26 | **Particles Ocean** | `fft-ocean` | Stockham FFT displacement driving 500k particles through an HDR bloom chain. |
| 27 | **Mechanical Garden** | `mechanical-garden` | FABRIK inverse kinematics + `vgpu/scene` instancing + soft studio shadows. |
| 28 | **Marble Machine** | `marble-machine` | `cannon-es` rigid-body physics + `vgpu/scene` instancing on a warm tabletop stage. |
| 29 | **Kinetic Sculpture** | `kinetic-sculpture` | Nested `vgpu/scene` transform hierarchy + 4 instanced shadow-mapped WGSL draws. |
| 30 | **Modular City** | `modular-city` | `vgpu/scene` instance groups + GPU ID picking pass to click and inspect individual blocks. |

### D. Core Rendering, Interop & ML
| # | Example | Slug | Key Technique & Visual Takeaway |
|---|---|---|---|
| 31 | **Batch Rendering** | `batch-rendering` | Four primitive ranges in one mesh recorded once as a WebGPU render bundle. |
| 32 | **Instanced Rendering** | `instanced-rendering` | One mesh + one instance buffer drawing 125,000 animated cubes. |
| 33 | **Anti-Aliasing** | `anti-aliasing` | Side-by-side comparison of Off, MSAA 4×, SSAA 2×, and FXAA on thin high-contrast lines. |
| 34 | **Clipping** | `clipping` | Single SDF slice plane + fitted cross-section disk exposing an animated interior. |
| 35 | **Adaptive Quality** | `adaptive-quality` | Off-screen pipeline tiering (`High` → `Low`) based on GPU tier, battery, and FPS. |
| 36 | **Video to Texture** | `video-to-texture` | `requestVideoFrameCallback` GPU copy once per decoded frame. |
| 37 | **Air Painting** | `air-painting` | ONNX Runtime Web hand-tracking on WebGPU clearing a frosted-glass shader. |
| 38 | **MNIST Classifier** | `mnist-classifier` | Zero-copy ONNX Runtime Web GPU buffer wrap visualized live. |
| 39 | **Depth Estimation** | `depth-estimation` | Live ONNX WebGPU depth map shaded beside the input frame. |
| 40 | **Raymarched Fractal** | `raymarched-fractal` | Sierpiński tetrahedron with sharp directional contrast and restrained HDR bloom. |
| 41 | **Simple Gradient** | `gradient` | Minimal fullscreen fragment shader mapping UV + clock to color. |

---

## 3. Reusable `vgpu` Recipes for `janmejai.in` (wAIbi-sabi Application Blueprint)

1. **Molten Gold Kintsugi Bloom & Radiance (`radiance-cascades` + `black-hole` HDR chain)**
   - **Why it fits wAIbi-sabi:** Instead of fake CSS `drop-shadow` or blurry blobs, render golden kintsugi seams into an `RGBA16F` offscreen target, run a 2-pass bright-threshold + separable blur (`bright-pass` → `blur` → ACES composite), so *only* the hottest molten-gold fractures bloom softly against matte stoneware and dark raku glaze.
2. **Kiln-Fired Glaze Studio & Caustic Floor (`glass-sculpture` + `bowl-studio.wgsl`)**
   - **Why it fits wAIbi-sabi:** Combine our `bowl-studio.wgsl` contact-shadow penumbra & golden caustic bounce with `glass-sculpture`'s Beer-Lambert absorption & Fresnel grazing sheen — making the ceramic bowl feel physically weighted on a gallery plinth.
3. **2D Global Illumination on the `#blog-start` Lightning Plate (`radiance-cascades` + `nextjs-flare`)**
   - **Why it fits wAIbi-sabi:** Treat the fractured gold seam on `#blog-start` as a live HDR emitter in a lightweight jump-flooded distance field so golden light spills organically across the dark glaze and softens behind typography.
4. **Vector-to-Ink & Gold-Particle Choreography (`chrome-logo` + `spiral-galaxy`)**
   - **Why it fits wAIbi-sabi:** Flow GPU particles along the exact SVG strokes of Janmejai's `Click & hold me` handwriting (`spiral-galaxy` pattern) during the 2-second hold, converging into the Kintsugi bowl's rim.
5. **Tactile Physical Controls (`physical-ui` + `liquid-layout`)**
   - **Why it fits wAIbi-sabi:** Keep DOM controls minimal and grounded (our floating smoked-ceramic pill dock beneath the bowl), letting the WebGPU light-field respond smoothly to hover, spin, and `Break apart` without visual clutter.
