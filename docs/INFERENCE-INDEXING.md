# INFERENCE — Public Library & Paced Google Indexing

All 36 units of **INFERENCE** live publicly on `janmejai.in/inference/read/<slug>/` so any human visitor can read the entire library without paywalls or friction.

To avoid flooding Googlebot with 30+ long-form URLs in a single deploy (which can trigger crawl-budget throttling or soft quality-gate delays on a personal domain), **search indexing is released in paced waves**.

---

## How It Works

1. **Single source of truth:** `ACTIVE_INDEX_WAVE` and each unit's `indexWave` (`1..6`) in `site/src/data/inference.ts`.
2. **Robots meta tag (`site/src/pages/inference/read/[slug].astro`):**
   - If `isInferenceIndexed(slug)` is `true` (`unit.indexWave <= ACTIVE_INDEX_WAVE`), the page emits `index, follow` (default).
   - Otherwise, it passes `noindex={true}` to `<Base>`, emitting `<meta name="robots" content="noindex, follow">` so humans and internal link equity still flow cleanly without asking Google to index all 36 pages at once.
3. **Sitemap filter (`site/astro.config.mjs`):**
   - `/inference/`, `/inference/read/`, and `/inference/glossary/` are always in `sitemap-0.xml`.
   - `/inference/read/<slug>/` is included in `sitemap-0.xml` **only when** `isInferenceIndexed(slug)` is `true`.
   - `/inference/campus/` is excluded from the sitemap and marked `noindex`.

---

## Wave Schedule

| Wave | Scope | Units |
| --- | --- | --- |
| **Wave 1** | Core openers & briefings (`ai-in-one-sitting`, `kinds-of-ai`, `state-of-play`, `india-briefing`, `ai-casebook-preview`) | 5 |
| **Wave 2** | Remaining Foundations (`next-word-machine`, `confidently-wrong`, `delegation-brief`, `your-documents`, `models-that-act`, `judging-output`, `what-is-a-model`) | 7 |
| **Wave 3** | Consulting & Strategy + Interview Room (`who-pays`, `pilots-stall`, `consulting-firm`, `work-changes`, `ai-casebook`, `interview-room`) | 6 |
| **Wave 4** | Product Management (`ai-product-lifecycle`, `product-architecture-economics`, `agentic-ux-and-interfaces`, `product-casebook`) | 4 |
| **Wave 5** | Finance & Marketing | 8 |
| **Wave 6** | Operations & HR | 6 |

---

## Releasing the Next Wave

1. Increment `ACTIVE_INDEX_WAVE` in `site/src/data/inference.ts` (e.g., `1` → `2`).
2. Run `npm --prefix site run build` and verify `dist/sitemap-0.xml` includes the new wave's slugs.
3. Push to `main` and submit/inspect the updated sitemap in Google Search Console once the previous wave is cleanly indexed.
