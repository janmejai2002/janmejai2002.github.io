# Homepage `bowl__pieces` SVG Budget & Optimization Audit (2026-12-03)

## Executive Summary

- **Root Cause:** `site/dist/index.html` is **899,546 B raw (183,837 B gz)** because `site/src/components/Bowl.astro` embeds `<svg class="bowl__pieces" viewBox="0 0 1000 1000" data-bowl-svg aria-hidden="true">` inline at **540,681 B raw (102,445 B gz)** — **60.1%** of raw HTML and **55.7%** of gzipped HTML.
- **4× Path Duplication:** Each of the **161** article shards repeats the exact same `d="..."` path string **4 times** (`<clipPath>`, `.shard__ground`, `.shard__tint`, `.shard__seam`), producing **483** redundant `<path>` copies (`~290 KB` raw).
- **Wasted Parse on WebGL2 Desktop:** On viewports `>= 768px` with WebGL2, `site/src/scripts/bowl-3d.ts` adds `.gl3d` to `#bowl`, which sets `.bowl__outside, .bowl__inside, .bowl__rimplane { display: none; }` (`Bowl.astro:417`). Thus **100% of `bowl__pieces` (1,159 DOM nodes, 540 KB)** is never painted on WebGL2 desktop, yet every client (mobile, desktop, bots) downloads and parses it before first paint.
- **Recommended Path:** Combining `<use>` path deduplication + integer (`0`-decimal) coordinates + `roughen` depth `3 → 2` cuts `bowl__pieces` by **62.2% raw / 62.6% gz** (`540.7 KB → 204.5 KB` raw, `102.4 KB → 38.4 KB` gz) with no visible change. Lazy-hydrating `bowl__pieces` behind `IntersectionObserver` (when `!gl3d`) removes the entire **540.7 KB (102.4 KB gz)** and **1,159 DOM nodes** from initial HTML.

---

## 1. Exact Measurements (`site/dist/index.html` & `_astro/` Bundles)

Measured directly from `npx astro build` output in `site/dist/`:

| Artifact / Metric | Raw Size | Gzipped Size | Share of `index.html` |
|---|---|---|---|
| `site/dist/index.html` | **899,546 B** | **183,837 B** | 100% |
| All inline `<svg>` in `index.html` (`104` total) | 610,304 B | — | 67.8% raw |
| `<svg class="bowl__pieces">` (`data-bowl-svg`) | **540,681 B** | **102,445 B** | **60.1% raw / 55.7% gz** |
| All `d="..."` attributes in `bowl__pieces` (`663` total) | 386,873 B | — | 71.6% of `bowl__pieces` |
| `data-(card-)?(light\|dark)` image URL attrs (`bowl__pieces`) | 57,605 B | — | 10.7% of `bowl__pieces` |
| `site/dist/_astro/bowl.DJ764Eso.js` (deferred, `>=768px`) | 44,089 B | 16,244 B | — |
| `site/dist/_astro/kintsugi.DzuIfmFY.js` (deferred, `>=768px`) | 14,476 B | 6,509 B | — |

### `bowl__pieces` DOM Node & Geometry Breakdown

- **Total DOM elements inside `bowl__pieces`:** **1,159**
  - `1` `<svg>`, `1` `<defs>`, `3` `<g>`, `1` `<circle>`, `1` `<linearGradient>`, `5` `<stop>`
  - `162` `<clipPath>` (`1` `#bowl-disc` + `161` `#shard-0..160`)
  - `161` `<a class="shard">` + `161` `<image class="shard__art">`
  - `663` `<path>`: `161` inside `<clipPath>`, `161` `.shard__ground`, `161` `.shard__tint`, `161` `.shard__seam`, `19` `[data-ghost]`
- **Vertex & Precision Counts:**
  - **161** unique article shards: **7,800** unique vertices (avg **48.4** vertices/shard).
  - **19** unwritten outer-ring ghosts: **936** vertices (avg **49.3** vertices/ghost).
  - **32,136** total vertices (`64,272` coordinate numbers) across all `663` `<path>` elements.
  - **Coordinate precision:** **100% (`64,272 / 64,272`)** formatted to **1 decimal place** via `toPath(pts, decimals = 1)` (`site/src/lib/bowl.ts:97-98`).

---

## 2. How `Bowl.astro`, `bowl.*.js`, and `kintsugi.*.js` Use `bowl__pieces`

1. **Generation (`site/src/components/Bowl.astro` + `site/src/lib/bowl.ts`):**
   - `bowlGeometry(n)` (`lib/bowl.ts:27-88`) computes a Voronoi diagram on `capacity = Math.ceil((n + 12) / 20) * 20` sunflower-spiral points, then calls `roughen(a, b)` with `depth = 3` (`8` segments per Voronoi edge, ~48 vertices/cell).
   - `Bowl.astro:183,212,224,225` emits `s.d` **4 times** per shard (`<clipPath>`, `.shard__ground`, `.shard__tint`, `.shard__seam`).
   - By contrast, `site/src/components/MiniBowl.astro:8,45` already uses whole-number coordinates (`toFixed(0)`) *"because it ships on every page"*.
2. **Deferred Interactive Art (`site/src/pages/index.astro:403,765-783`):**
   - `skipArt = reduced || saveData || window.innerWidth < 768` skips dynamically importing `bowl.*.js` and `kintsugi.*.js` on mobile, reduced-motion, and Save-Data.
   - However, `index.astro:690-717` still runs an `IntersectionObserver` (`rootMargin: '200px'`) on all viewports (unless `saveData`) to populate `.shard__art` `href` attributes and toggle `.bowl.grow`.
3. **WebGL2 3D Bowl (`site/src/scripts/bowl-3d.ts`):**
   - When WebGL2 succeeds (`bowl.gl3d`), `.bowl__pieces` is hidden (`display: none`). `bowl-3d.ts:45-63,123-133` only queries `[data-shard]` elements for `data-shard`, `data-i`, computed `--accent`/`--mix-l`/`--mix-d`, and `MutationObserver` class changes (`read`, `off`, `gilding`).
4. **2D SVG + Live Gold Fallback (`site/src/scripts/bowl-svg.ts` + `bowl-gold.ts`):**
   - Used when WebGL2 is unavailable on `>= 768px`. `bowl-svg.ts:152` reads `s.querySelector('.shard__ground')?.getAttribute('d')` and passes the path strings to `createBowlGold()`, which parses numbers via `d.match(/-?\d+(?:\.\d+)?/g)` and deduplicates shared seam endpoints at `Math.round(x * 2), Math.round(y * 2)` (`bowl-gold.ts:201-203`).
5. **Hero Plate (`site/src/scripts/kintsugi.ts` -> `kintsugi.*.js`):**
   - Purely drives the hero plate WebGL2 shader and `.claim__pc--l` / `.claim__said` DOM bounds. Does **not** touch `bowl__pieces` or `.shard`.

---

## 3. Safe Optimization Options (Simulated on `bowl__pieces`)

All byte figures below were measured directly by transforming the extracted `bowl__pieces` SVG from `site/dist/index.html`:

| Option | `bowl__pieces` Raw | `bowl__pieces` Gzip | Savings vs Baseline (Raw / Gz) | Visual Impact & Compatibility Notes |
|---|---|---|---|---|
| **Baseline (current)** | **540,681 B** | **102,445 B** | — | 1-decimal, 4× path copies, `depth = 3` |
| **1. `<use>` path deduplication** | 273,990 B | 59,309 B | **−266,691 B (−49.3%) / −43,136 B (−42.1%)** | **Zero visual change.** Define `<path id="sp-N" d="...">` once in `<defs>`, reference via `<use href="#sp-N">` in `<clipPath>`, `.shard__ground`, `.shard__tint`, `.shard__seam`. Requires 2-line update in `bowl-svg.ts:152` to resolve `href` when reading `d` for `bowl-gold.ts` (or keep `d` on `.shard__ground` only). |
| **2. Integer coordinates (`toPath(pts, 0)`)** | 412,148 B | 79,175 B | **−128,533 B (−23.8%) / −23,270 B (−22.7%)** | **Imperceptible (`≤ 0.35 px`).** In `1000×1000` viewBox tipped `58°` (`FLOOR_SCALE = 0.86`), `±0.5` units is sub-pixel. Shared Voronoi vertices round identically on both neighbours (no seam gaps); `bowl-gold.ts` `Math.round(x * 2)` remains exact. |
| **3. `<use>` + `0`-decimal** | 239,051 B | 49,537 B | **−301,630 B (−55.8%) / −52,908 B (−51.6%)** | Combines Options 1 + 2; drops `index.html` gz by ~53 KB. |
| **4. Path simplification (`roughen` `depth = 2`) + `<use>` + `0`-dec** | 204,494 B | 38,356 B | **−336,187 B (−62.2%) / −64,089 B (−62.6%)** | **Negligible visual change.** `depth = 3` creates ~1.5 px segments under a `6.5`-unit (`~2–4 px`) gold stroke; `depth = 2` (4 segments/edge, ~24 vertices/shard, matching `bowl-wall.ts:77`) preserves the organic fracture silhouette while halving path vertices and DOM geometry cost. |
| **5. Lazy hydration / external `/bowl/pieces.svg`** | ~0 B inline (stub/JSON) | ~0 B inline | **−540,681 B / −102,445 B** from initial HTML | **Highest Lighthouse impact** (removes all 1,159 SVG nodes from initial parse; `index.html` drops to **~359 KB raw / ~81 KB gz**). On `gl3d` desktop, `pieces.svg` never needs to be fetched at all; on mobile (`skipArt`) or non-WebGL2, `index.astro`'s existing `IntersectionObserver` fetches and injects it. Trade-off: no-JS visitors lose the static inline SVG unless a lightweight `<noscript>` fallback is kept. |

### Recommended Sequence
1. **Immediate, zero-risk PR (`Bowl.astro`, `lib/bowl.ts`, `bowl-svg.ts`):** Apply **Option 4** (`<use>` deduplication + `toPath(pts, 0)` + `depth = 2`), saving **336 KB raw / 64 KB gz** with identical appearance on both mobile SVG and desktop WebGL2 fallback.
2. **If `/` Lighthouse Performance remains `< 0.70` or TBT `> 400 ms`:** Apply **Option 5** (lazy-hydrate `bowl__pieces` in `IntersectionObserver` only when `!gl3d`), eliminating the remaining **204 KB raw / 38 KB gz** and **1,159** SVG DOM nodes from initial HTML.
