# P1 Lighthouse Re-measurement & W8 GEO Readiness Audit (2026-12-03)

## Executive Summary

- **Build & Test Verification:** `cd site && npm run build` passed cleanly after `npm ci` (`50/50` Node tests, `test-crew.mjs`, `check-commerce.mjs`, `250` pages built in `89.34s`, `check-build.mjs`, `check-design.mjs`, and `harness/generate.mjs --check` all exited 0).
- **Local Lighthouse Availability:** Neither `lhci`, `lighthouse`, nor `chrome` is installed locally in this environment, so live mobile Lighthouse scores cannot be re-run locally (CI runs `npx --yes @lhci/cli@0.14.x autorun` via `.github/workflows/lighthouse.yml` on `ubuntu-latest`). Instead, we audited the built `site/dist/` HTML, CSS, JS, font preloads, and `/work/` asset weights after commits `a1d4ae4` and `f010785`.
- **Key Performance Finding:** While `a1d4ae4` successfully deferred `GrainField.astro` (`4,092 B`), Microsoft Clarity, and the interactive art modules (`bowl.DJ764Eso.js` at `44,089 B` raw / `16,244 B` gz, `kintsugi.DzuIfmFY.js` at `14,480 B` raw / `6,510 B` gz, etc.) past first paint and skipped them on `<768px`, `site/dist/index.html` is still **900,308 B raw (183,835 B gzipped)** because `<svg class="bowl__pieces" viewBox="0 0 1000 1000" data-bowl-svg aria-hidden="true">` embeds **540,681 B (528 KiB)** of inline SVG paths directly in the initial HTML.
- **W8 GEO Readiness Finding:** All **25/25** blog posts in `docs/geo-benchmark-prompts.csv` now have **50–69 word** answer-first openers before the first `##` heading (`139/161` non-draft posts across the corpus now have pre-H2 openers; `22` newer posts remain at `0`). In `docs/geo-citations.csv` (`5/31 = 16%` cited), **17 uncited prompts** triggered Google Search grounding (`grounded_uncited`) and **9** returned `no grounding chunks returned`. The highest-ROI W8 targets are the **7 Tier-1 grounded-uncited posts** (`p07`, `p05`, `p11`, `p03`, `p04`, `p17`, `p18`) and **4 Tier-2 `/tracker/` & `/inference/` hub prompts** (`p26`, `p27`, `p28`, `p30`).

---

## Part 1 — P1 Performance & `site/dist/` Asset Audit

### 1.1 Lighthouse CI Budget (`.lighthouserc.json` & `.github/workflows/lighthouse.yml`)

CI collects 1 mobile run per URL against `site/dist` for `http://localhost/`, `http://localhost/blog/kv-cache-explained/`, and `http://localhost/tracker/` with the following assertions:

| Metric / Category | Level | Threshold | Baseline (2026-12-01) |
|---|---|---|---|
| `categories:accessibility` | `error` | `>= 0.90` | `100` across all 3 |
| `categories:seo` | `error` | `>= 0.95` | `100` across all 3 |
| `cumulative-layout-shift` | `error` | `<= 0.10` | — |
| `categories:best-practices` | `warn` | `>= 0.85` | `100` across all 3 |
| `categories:performance` | `warn` | `>= 0.70` | `/` **52**, article **88**, `/tracker/` **99** |
| `first-contentful-paint` | `warn` | `<= 2500 ms` | `/` 2.9 s, article 2.8 s, `/tracker/` 1.4 s |
| `total-blocking-time` | `warn` | `<= 400 ms` | `/` **2,210 ms**, article 0 ms, `/tracker/` 110 ms |

### 1.2 Built `site/dist/` Bundle & Transfer Weights

Measured directly from `site/dist/` after `npm run build`:

| Route (`site/dist/...`) | HTML Raw (Gzip) | Inline `<style>` | Inline `<script>` (incl. JSON-LD/data) | External CSS Raw (Gzip) | Module JS Raw (Gzip) | Preloaded `.woff2` Fonts | Unique `<img>` | Total HTML+CSS+JS Raw (Gzip) |
|---|---|---|---|---|---|---|---|---|
| `/` (`index.html`) | **900,308 B** (183,835 B) | 1 (`3,627 B`) | 7 (`10,442 B`) | `54,337 B` (`13,151 B`) | `17,961 B` (`6,972 B`) | 2 (`48,064 B`) | 1 (1×1 GIF) | **972,606 B** (203,958 B) |
| `/blog/kv-cache-explained/` | `134,355 B` (38,282 B) | 1 (`3,627 B`) | 5 (`8,368 B`) | `44,307 B` (`11,066 B`) | `14,537 B` (`5,699 B`) | 3 (`71,688 B`) | 0 | **193,199 B** (55,047 B) |
| `/tracker/` | `124,136 B` (30,009 B) | 1 (`2,250 B`) | 6 (`31,407 B`) | `23,444 B` (`5,818 B`) | `0 B` | 2 (`48,064 B`) | 0 | **147,580 B** (35,827 B) |
| `/inference/` | `101,713 B` (23,258 B) | 0 (`0 B`) | 6 (`13,869 B`) | `47,181 B` (`9,839 B`) | `58,698 B` (`19,660 B`) | 2 (`48,064 B`) | 0 | **207,592 B** (52,757 B) |
| `/work/` | `106,251 B` (23,475 B) | 1 (`3,627 B`) | 7 (`25,710 B`) | `39,763 B` (`10,126 B`) | `9,745 B` (`3,647 B`) | 2 (`48,064 B`) | 0 | **155,759 B** (37,248 B) |

### 1.3 Commit `a1d4ae4` & `f010785` Verification + Remaining Bottlenecks

1. **Homepage (`/`) — `a1d4ae4`:**
   - **What improved:** `GrainField.astro` (`4,092 B` inline module) and Clarity (`document.head.insertBefore` interception in `site/src/layouts/Base.astro`) are deferred to `requestIdleCallback({ timeout: 1200 })` after `DOMContentLoaded` + `requestAnimationFrame` and skipped when `innerWidth < 768`, `prefers-reduced-motion: reduce`, or `navigator.connection.saveData` is set. `index.astro_...js` (`17,961 B` raw / `6,972 B` gz) dynamically imports `bowl.DJ764Eso.js` (`44,089 B` / `16,244 B` gz), `kintsugi.DzuIfmFY.js` (`14,480 B` / `6,510 B` gz), `crew-lines`, `crew-director`, `crew-actor`, `edge-scenes`, and `bowl-scenes`, eliminating the `1,141 ms` `crew-lines` / `4,634 ms` main-module bootup cost on mobile first paint.
   - **Remaining bottleneck:** `site/dist/index.html` still contains **104 inline `<svg>` elements totaling 610,304 B**, dominated by `<svg class="bowl__pieces" viewBox="0 0 1000 1000" data-bowl-svg aria-hidden="true">` at **540,681 B (528 KiB)**. Even when JS skips animating it on mobile, the browser must download, tokenize, and build DOM nodes for 540 KB of inline SVG paths before finishing HTML parsing. Moving or simplifying `bowl__pieces` (or lazy-hydrating its path geometry on `art-on` viewports) is the single highest-leverage fix if `/` remains below the `0.70` perf / `2.5 s` FCP budget in CI.
2. **Article (`/blog/kv-cache-explained/`) — `f010785`:**
   - **What improved:** `Base.astro` switched from full `@fontsource/inter/*.css` and `@fontsource/newsreader/*.css` to `latin-*.css` subsets and added `<link rel="preload" as="font" type="font/woff2" crossorigin>` for `inter-latin-800` (`24,400 B`) and `inter-latin-400` (`23,664 B`), plus `newsreader-latin-500` (`23,624 B`) on article pages. `site/src/styles/article.css` added `content-visibility: auto` on `.related` and `.aend` and removed `backdrop-filter` on `.topnav` inside `.apage`; `Base.astro` skips the `.topnav` `ResizeObserver` on `.apage`.
   - **Render-blocking CSS:** `_slug_.OAW6cLbJ.css` (`23,444 B` raw / `5,818 B` gz) + `_slug_.gQiUBCdw.css` (`20,863 B` raw / `5,248 B` gz) = `11,066 B` gzipped total. Combined with `Post.astro_...js` (`14,537 B` raw / `5,699 B` gz), the article shell is lean (`55,047 B` gzipped HTML+CSS+JS).
3. **`/work/` Asset Weight:**
   - Total HTML+CSS+JS is **155,759 B raw (37,248 B gz)** with **0 `<img>` tags**. The `25,710 B` of inline `<script>` tags is mostly `<script type="application/json" id="work-data">` (`16,041 B`) plus `GrainField` (`4,092 B`). External CSS (`39,763 B` raw / `10,126 B` gz) and `work.astro_...js` (`9,745 B` raw / `3,647 B` gz) are lightweight; `/work/` is not in `sitemap-0.xml` and remains blocked only on owner copy review.

---

## Part 2 — W8 GEO Readiness Audit (31 Benchmark Prompts)

### 2.1 Corpus & Citation Baseline (`docs/geo-citations.csv`, 2026-12-01)

- **Cited (`5 / 31` = 16%):** `p12` `uber-querygpt-text-to-sql-case-study` (rank 2), `p13` `airbnb-glowc-classifier-autopsy` (rank 6), `p14` `shopify-sidekick-task-experts-autopsy` (rank 2), `p19` `agent-memory-memgpt-kv-cache-memoryarena` (rank 12), `p20` `reiner-pope-blackwell-roofline-fast-mode` (rank 3).
- **Grounded but Uncited (`17 / 31` = 55%):** Gemini triggered Google Search grounding and returned competing chunks, but `janmejai.in` was not cited.
- **No Grounding Chunks (`9 / 31` = 29%):** `p01`, `p06`, `p08`, `p10`, `p21`, `p24`, `p25`, `p29`, `p31` returned `no grounding chunks returned` (answered from parametric memory without web grounding).
- **Answer-First Opener Coverage:** All **25/25** blog posts in `docs/geo-benchmark-prompts.csv` now have **50–69 word** pre-H2 openers (`preH2w`). Across the full corpus (`161` non-draft posts, `1` draft), **139** have pre-H2 openers and **22** newer posts have `0` pre-H2 words (including the 18 posts audited in `docs/research/2026-12-03-new-18-posts-seo-aeo-audit.md`).

### 2.2 Highest-ROI Uncited Prompts for W8

#### Tier 1 — High-ROI Blog Posts (Grounded SERP, Weak/Fragmented Competitors)

| Prompt | Slug (`pubDate`) | Internal Links | `topics.ts` | `agent-tracker.ts` | Top Grounded Competitors | Why Winnable & W8 Action |
|---|---|---|---|---|---|---|
| `p07` | `enterprise-ai-bill-rising-token-price-falling` (`2026-11-11`) | 1 | Yes | Yes | `reddit.com` (2/10), `bricks-bytes.com`, `softwareseni.com`, `medium.com` | Already ranks in Bing (`1` imp); no 1st-party vendor owns this query. Cross-link from `ai-coding-20-percent-gains-developer-token-costs-10x`, `anthropic-takes-72-percent-dual-lab-enterprise-spend`, `thinking-tokens-reasoning-ai-scratchpaper-cost`, and `/inference/`. |
| `p05` | `coding-agent-diff-application-failure` (`2026-11-12`) | **0** | Yes | Yes | `morphllm.com` (2/5), `dev.to`, `agentpatterns.ai`, `aider.chat` | Small 5-chunk SERP with no academic/big-lab dominance. Add internal links to/from `git-hooks-stop-coding-agents-faking-tests-packages` and `ai-coding-20-percent-gains-developer-token-costs-10x`; verify `Aider` / `SWE-bench` entity coverage. |
| `p11` | `klarna-ai-customer-service-graded-honestly` (`2026-09-01`) | 3 | Yes | Yes | `digitalapplied.com` (1/7), `kaamfu.ai`, `youtube.com`, `futureskills.academy` | Very weak SERP (no `klarna.com` or tier-1 press in top slots). Tighten bidirectional links with `/tracker/claim/` Klarna entries and ensure `Klarna` / `OpenAI` Wikidata entities are clean. |
| `p03` | `speculative-decoding-agent-tool-calling` (`2026-11-12`) | **0** | Yes | Yes | `arxiv.org` (4/12), `topic-breakdown.com`, `medium.com`, `spheron.network` | Competes against generic explainers + raw arXiv; add internal links from `p04` and `/topics/ai-agents/`, highlighting SPEED-Bench `<25%` acceptance and `0.87x` slowdown numbers in structured headings/tables. |
| `p04` | `structured-outputs-latency-overhead` (`2026-11-11`) | 1 | Yes | Yes | `arxiv.org` (3/12), `medium.com`, `gmicloud.ai`, `blog.squeezebits.com` | Already ranks in Bing (`1` imp); pair with `p03` via bidirectional links and surface XGrammar/Outlines overhead numbers cleanly. |
| `p17` | `stanford-cs329z-gepa-vs-grpo-distillation` (`2026-11-18`) | **0** | Yes | Yes | `dspy.ai` (1/12), `observablehq.com`, `github.com`, `decagon.ai` | Same `talks` format that won `p19` and `p20`. Add internal links from `offline-search-simulators-4b-dr-tulu-2-rival-397b-qwen` and `/topics/ai-agents/`. |
| `p18` | `stanford-cs329z-when-multi-agent-systems-hurt` (`2026-11-19`) | **0** | Yes | Yes | `augmentcode.com` (3/20), `arxiv.org`, `reddit.com`, `medium.com` | Same `talks` format; cross-link with `p05`, `p17`, and `/tracker/`. |

#### Tier 2 — `/tracker/` & `/inference/` Hub Prompts (`p26`, `p27`, `p28`, `p30`)

- **`p26` (`which public enterprise ai deployment roi and deflection claims are backed by primary evidence`)** — Competes against `rsmus.com` (1/16), `querynow.com`, `academic.oup.com`, `minerval.ai`. `/tracker/` already has `45` `ClaimReview` items in `ItemList` JSON-LD and `lastmod: 2026-12-01` in `sitemap-0.xml`, **but only 4 of the 25 blog benchmark posts (`p04`, `p07`, `p11`, `p12`) link to `/tracker/`**. Adding contextual `/tracker/` links from all case-study autopsies (`p13`, `p14`, `p15`, plus the 18 new posts) concentrates internal PageRank on `/tracker/`.
- **`p27` (`evidence tracker checking klarna block uber and commonwealth bank ai deployment claims`)** — Competes against `youtube.com` (3/18), `forbes.com`, `cxtoday.com`, `imagine.ai`. Add a compact summary comparison table at the top of `/tracker/` naming Klarna, Block, Uber, and Commonwealth Bank with direct `/tracker/claim/<id>/` anchors.
- **`p28` (`how accurate is gartner forecast that 40 percent of agentic ai projects will be canceled`)** — Competes against `gartner.com` (3/11), `moring.ai`, `forbes.com`, `dev.to`. Link `/tracker/` and the Gartner claim permalink from `54-percent-enterprises-fund-2027-ai-cutting-sga-staff` and `ai-coding-20-percent-gains-developer-token-costs-10x`.
- **`p30` (`how do dpdp act, rbi free-ai framework, and indic tokenizer tax affect enterprise ai in india`)** — Competes against `arxiv.org` (2/15), `assets.kpmg.com`, `legal500.com`, `kpmg.com`. `/inference/` already renders `INDIA_MATRIX` and `ECON_METRICS` (`2.4× – 3.1×` Indic tokenizer tax), **but `0/25` benchmark blog posts link to `/inference/`**, and `/inference/` has no `<lastmod>` in `sitemap-0.xml`. Add `<lastmod>` for `/inference/` and link to `/inference/` from India-compliance and unit-economics posts (`it-rules-2026-ai-takedown-compliance`, `cert-in-ai-agent-incident-reporting-vs-safe`, `p07`, `p08`).

#### Tier 3 — Harder SERPs & Non-Grounded Queries

- **Grounded, strong 1st-party/tier-1 SERPs (`6`):** `p02` (`platform.claude.com` 2/11), `p09` (`searchenginejournal.com` 2/15; `topics=false`), `p15` (`investors.duolingo.com` 2/17, `techcrunch.com`), `p16` (`anthropic.com` 5/20), `p22` (`ovaledge.com`, `redis.io`; `topics=false`), `p23` (`docs.langchain.com`, `arize.com`; `topics=false`). Notably, **0/5 `basics` prompts (`p21`–`p25`) are in `site/src/data/topics.ts`**—adding `p22` and `p23` to `topics.ts` (`ai-basics` / `rag`) is low-effort hygiene.
- **No grounding chunks (`9`):** `p01`, `p06`, `p08`, `p10`, `p21`, `p24`, `p25`, `p29`, `p31`. These textbook/conceptual queries are answered from parametric weights without web search; do not prioritize them for W8 citation lift unless reframed around specific benchmarks or years.

---

## Recommended Next Actions

1. **P1 (Lighthouse):** Run `.github/workflows/lighthouse.yml` (or `lhci autorun` in CI) to capture post-`a1d4ae4`/`f010785` scores. If `/` still fails `categories:performance >= 0.70` or `TBT <= 400 ms`, target the **540,681 B inline `<svg class="bowl__pieces">`** in `dist/index.html`.
2. **W8 (GEO):** Execute an internal-linking + entity pass on the **7 Tier-1 posts** (`p07`, `p05`, `p11`, `p03`, `p04`, `p17`, `p18`) and wire bidirectional links from the `161`-post corpus into **`/tracker/`** (`p26`, `p27`, `p28`) and **`/inference/`** (`p30`), then re-run the 31-prompt Gemini grounded benchmark to measure citation lift above `5/31 (16%)`.
