# wAIbi-sabi — SEO, AEO & GEO Plan

**Target site:** `https://janmejai.in` (Astro 5 static site on GitHub Pages via Actions; 139 blog markdown files: 138 published, 1 draft; 5 auto-publishing tracks + `/news/`, `/inference/`, `/tracker/`, `/work/`, `/tools/`).
**Operating constraints:** Free tiers and open-source software only. Unattended GitHub Actions may only use non-expiring credentials (no OAuth flows requiring human re-login); anything requiring an interactive login is marked manual.

---

## 1. Framing: What SEO, AEO, and GEO Require From a Static Site in 2026

Search and answer discovery on a static technical journal now spans three overlapping layers:

### SEO (Traditional Search)
- **What it optimizes:** Ranking organic blue links in Google and Bing for non-branded queries.
- **Static-site requirements:** Valid self-referencing `<link rel="canonical">` tags, accurate XML `sitemap` `lastmod` timestamps, zero broken internal/external links, fast Core Web Vitals (LCP, CLS, INP), semantic HTML5, tight internal link clusters, and off-site referring domains.
- **Site bottleneck:** `janmejai.in` is hosted on GitHub Pages, which exposes no raw HTTP access logs and relies on passive sitemap polling for Google (Google does not participate in IndexNow).

### AEO (Answer Engine Optimization)
- **What it optimizes:** Featured Snippets, People Also Ask (PAA), and voice readouts.
- **Static-site requirements:** Question-phrased headings (`h1`/`h2`), an immediate 40–55 word self-contained direct answer directly beneath the question, clean HTML `<table>` and `<ol>`/`<ul>` structures, and valid `BreadcrumbList` + `Article`/`FAQPage` JSON-LD.

### GEO (Generative Engine Optimization)
- **What it optimizes:** Earning grounding citations in ChatGPT Search, Perplexity, Gemini, Microsoft Copilot, and Google AI Overviews.
- **Static-site requirements:** Explicit retrieval-bot access in `robots.txt` (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, `Googlebot`, `Bingbot`), fast indexation (Bing's index underpins Copilot and ChatGPT Search; Google's index underpins AI Overviews and Gemini), chunk-atomic `h2` sections containing primary numbers/quotes/citations, and off-site earned media.

### Where They Overlap
- **Retrieval eligibility is the common gate:** An unindexed page cannot rank in SEO, cannot win an AEO snippet, and cannot enter an LLM's RAG context for GEO.
- **Structure serves both extraction and chunking:** Question-led headings + Executive TL;DR + comparison tables satisfy AEO snippet parsers and 256–512 token RAG chunkers simultaneously.
- **Freshness and authority compound across all three:** Real `updatedDate` / `lastmod` signals and external technical citations lift traditional SERPs and AI grounding priority together.

---

## 2. Current State Audit (Verified Against Repo)

### Sitemap
- **Implemented in:** `site/astro.config.mjs:47-78` (`@astrojs/sitemap` with `site: 'https://janmejai.in'`).
- **Already good:** Filters out `noindex` `/status/`, reads `updatedDate ?? pubDate` straight from blog frontmatter and `site/src/data/news.json` so `lastmod` reflects real edits, and assigns `changefreq` / `priority` by route type.
- **Missing:** `/inference/read/*`, `/tracker/`, and `/topics/*` carry no `lastmod` timestamps; Astro `redirects` (`site/astro.config.mjs:51-54`) emit HTML meta-refresh redirect stubs on static hosting.

### Robots
- **Implemented in:** `site/public/robots.txt:1-60`.
- **Already good:** Explicitly allows retrieval and user-triggered fetchers (`OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`, `Bingbot`, `Googlebot`, `Google-Extended`), explicitly disallows training-only bots (`GPTBot`, `ClaudeBot`, `Applebot-Extended`, `CCBot`, `Bytespider`), and points `Sitemap:` to `https://janmejai.in/sitemap-index.xml`.
- **Missing:** Requires quarterly user-agent review (`site/public/robots.txt:10`). Blocking training bots protects against unattributed scraping, though it may limit parametric brand memorization over time; `/status/` is `noindex` in meta (`site/src/pages/status.astro:42`) rather than disallowed in `robots.txt` (acceptable, as `noindex` keeps it out of indexes).

### Canonical & Host Consistency
- **Implemented in:** `site/astro.config.mjs:48` + `site/src/components/SEO.astro:58` (`new URL(Astro.url.pathname, Astro.site).href`).
- **Already good:** Every page renders an absolute self-referencing `<link rel="canonical">` on `https://janmejai.in`.
- **Missing / broken:**
  - `site/public/CNAME` does not exist. That is deliberate (commit `d72c8f3`): Pages publishes through a GitHub Actions artifact and the custom domain is set in Settings → Pages, so a repo CNAME file is neither created nor required. The stale comment at `site/astro.config.mjs:44-45` should be corrected instead of re-adding the file.
  - Legacy `janmejai2002.github.io` URLs still remain in `site/harness/registry.mjs:18` (`SITE_URL`), `site/src/pages/inference/glossary/index.astro:52` (JSON-LD `DefinedTerm.url`), `site/src/pages/inference/campus/index.astro:362`, `site/src/components/TrackerWidget.astro:25`, `site/src/lib/share-card.ts:360`, and fallback strings in `site/src/pages/advisory/index.astro:17` and `site/src/pages/products/index.astro:24`.

### Structured Data (JSON-LD)
- **Implemented in:** `site/src/components/SEO.astro:84-206` and `site/src/layouts/Post.astro:106-121`.
- **Already good:** Emits a unified `@graph` with `Person` (`/#person`), `Organization` (`/#org`, with `ImageObject` logo and `founder`), `WebSite` (`/#website`), `BreadcrumbList`, `BlogPosting` for articles, and typed page nodes (`ProfilePage`, `Dataset`, `CollectionPage`, `Product`, `DefinedTermSet`, `WebApplication`). `Post.astro:106-121` cleanly extracts up to two decoded `<li>` TL;DR items for `FAQPage` without splitting on hyphens.
- **Missing:** `BlogPosting` lacks a `citation` array (from `## Sources`), `about`/`mentions` Wikidata `sameAs` entities, and `TechArticle` specialization for `technical` posts; `Person.sameAs` (`SEO.astro:102`) omits Janmejai's peer-reviewed Elsevier/Springer publications listed in `site/src/pages/about.astro:71-88`; `glossary/index.astro:52` emits `github.io` URLs; no automated JSON-LD validator runs in `npm run build`.

### `llms.txt`
- **Implemented in:** `site/src/pages/llms.txt.ts:1-54`.
- **Honest status (corrected 2026-12-01):** Google Search **does not use `llms.txt`** — its own AI-features documentation says the file is ignored and will neither help nor harm ranking, including in AI Overviews and AI Mode. It is still worth serving for coding agents and some third-party tools, but it is **not a Google lever** and no further effort should go into expanding it. Verify before quoting anything else as an AI-search requirement: Google's position is that optimising for generative AI search is still SEO.
- **Already good:** Dynamically generated at build time (`text/plain; charset=utf-8`) from non-draft `blog` posts (newest first) and `inference` units on `janmejai.in`, so it never drifts out of date.
- **Missing:** Hardcodes `SITE = 'https://janmejai.in'` instead of reading `context.site`; omits `/[track]/`, `/topics/*`, `/tracker/`, `/tools/prompt-caching-calculator/`, `/news/`, and `/work/`; no `/llms-full.txt` endpoint exists for coding agents wanting full markdown/TL;DRs in one fetch.

### RSS
- **Implemented in:** `site/src/pages/rss.xml.js:1-25`, linked in `SEO.astro:264` and `Base.astro:105,128`.
- **Already good:** Uses `@astrojs/rss`, filters `!data.draft`, sorts newest first, rewrites root-relative `href`/`src` attributes to absolute `context.site` URLs, and includes full `post.rendered?.html`.
- **Missing:** Ships all 138 posts in one growing XML payload (no item cap), offers no per-track feeds, and hardcodes `<language>en-in</language>` even for global engineering posts.

### IndexNow
- **Implemented in:** `site/scripts/indexnow.mjs:1-65`, `.github/workflows/deploy.yml:61-108`, and static key `site/public/d44b7b2a4eecd2737769cd4645dae830.txt`.
- **Already good:** Uses a non-expiring static key file; `continue-on-error: true` ensures search pings never fail deploys; supports `--sitemap` backfill; maps `blog/*.md`, `/`, `/about/`, `/blog/`, `/news/`, `/tracker/`, `/tools/prompt-caching-calculator/`, `/topics/*`, and `/[track]/` while excluding `/status/`.
- **Missing:** `deploy.yml:77-81` skips submission whenever `github.event.before` is missing, zero, or force-pushed; does not map `/inference/**`, `/work/`, `/advisory/`, or `/products/`; no scheduled catch-up ping runs.

### Internal Linking
- **Implemented in:** `site/plugins/rehype-internal-links.mjs:1-174`, `site/src/layouts/Post.astro:46-50,166-173`, and `site/src/data/topics.ts:1-72`.
- **Already good:** Build-time rehype plugin links up to `MAX_LINKS = 5` first mentions from `TERMS` (skipping headings, code, links, TL;DR, `## Sources`, and drafts); `Post.astro` adds a "Next question" link, 3 rotating "Related questions" links, and topic hub links.
- **Missing:** `TERMS` (~60 patterns) and `TOPICS` (3 hubs: `ai-agents`, `llm-costs`, `ai-basics`) are manually curated, leaving newer `case-studies` and `talks` posts lightly interlinked; no broken-link checker runs on `site/dist` in CI.

### Meta & Open Graph
- **Implemented in:** `site/src/components/SEO.astro:209-256`, `site/src/lib/share-card.ts`, `site/scripts/check-build.mjs:68-81`.
- **Already good:** Full OG + Twitter `summary_large_image` tags, reading-time labels (`twitter:label1/data1`), Satori-generated 1200×630 cards, `check-build.mjs` asserting emitted `og:image` exists and is `<= 300 KB` for WhatsApp, and `/news/`-scoped `en-IN`/`en_IN` vs `en`/`en_US`.
- **Missing:** `share-card.ts:360` still prints `janmejai2002.github.io` on generated cards; `Base.astro:53` hardcodes `<html lang="en">` even on `/news/`; `Post.astro:158-159` drops `— wAIbi-sabi` above 60 chars.

### Page Speed
- **Implemented in:** `Base.astro`, `Post.astro`, `GrainField.astro`, `make-images.mjs`.
- **Already good:** Zero client JS UI framework; WebP hero image pairs; `GrainField.astro` (~5 KB raw WebGL) disabled on articles (`grain={false}` in `Post.astro:199`); Umami & Clarity gated to `PROD`.
- **Missing:** `SEO.astro:266-273` loads `Inter` and `Newsreader` from `fonts.googleapis.com` over the network even though `@fontsource/inter` and `@fontsource/newsreader` are already installed in `site/package.json:19-20` (used only by `share-card.ts`); no Lighthouse/CWV budget gate runs in CI; GitHub Pages provides no edge caching/bot analytics layer.

---

## 3. Tool Shortlist (Open-Source & Free Only)

**Explicitly out of scope (proprietary / paid):** Screaming Frog SEO Spider (proprietary; free GUI capped at 500 URLs, CLI/scheduling requires paid licence), Ahrefs, Semrush, and commercial GEO monitors (Profound, Otterly, Peec) — none are open source or sustainably free.

| Tool | GitHub Repo & Licence | What It Measures | Where It Runs | Exact Command / Workflow Step |
|---|---|---|---|---|
| **Lighthouse & LHCI** | [GoogleChrome/lighthouse](https://github.com/GoogleChrome/lighthouse), [GoogleChrome/lighthouse-ci](https://github.com/GoogleChrome/lighthouse-ci) (Apache-2.0); [treosh/lighthouse-ci-action](https://github.com/treosh/lighthouse-ci-action) (MIT) | LCP, CLS, INP/TBT, SEO & accessibility scores on representative URLs. | Local CLI & GitHub Action | `npx @lhci/cli autorun --collect.staticDistDir=site/dist --collect.url=/ --collect.url=/blog/salesforce-agentforce-autopsy/` |
| **Unlighthouse** | [harlan-zw/unlighthouse](https://github.com/harlan-zw/unlighthouse) (MIT) | Site-wide Lighthouse scan across all 138+ sitemap URLs. | Local CLI | `npx unlighthouse --site https://janmejai.in --sitemaps /sitemap-index.xml --reporter json` |
| **SEOnaut** | [StJudeWasHere/seonaut](https://github.com/StJudeWasHere/seonaut) (MIT) | Full-site SEO crawl: duplicate titles/meta, H1 gaps, redirect chains, click depth, orphans. | Local / self-hosted Docker | `docker compose up -d` (from cloned `StJudeWasHere/seonaut`) and crawl `https://janmejai.in` |
| **lychee** | [lycheeverse/lychee](https://github.com/lycheeverse/lychee), [lycheeverse/lychee-action](https://github.com/lycheeverse/lychee-action) (Apache-2.0 OR MIT) | Broken internal links, anchor fragments, and dead external `## Sources` links. | Local CLI & GitHub Action | `uses: lycheeverse/lychee-action@v2` with `args: '--no-progress --offline site/dist/**/*.html'` (PRs) and online sweep weekly |
| **html-validate / vnu** | [html-validate/html-validate](https://github.com/html-validate/html-validate) (MIT; GitHub mirror of GitLab); [validator/validator](https://github.com/validator/validator) (MIT) | Semantic HTML5 validity, heading order, ARIA attributes, duplicate IDs. | Local CLI & GitHub Action | `npx html-validate "site/dist/**/*.html"` |
| **Structured Data Validator** | [adobe/structured-data-validator](https://github.com/adobe/structured-data-validator) (Apache-2.0, maintained) *(Note: [iaincollins/structured-data-testing-tool](https://github.com/iaincollins/structured-data-testing-tool), ISC, is unmaintained since ~2023.)* | Validates JSON-LD `@graph` blocks against Schema.org definitions. | Node script in CLI / CI | Node check parsing `<script type="application/ld+json">` from `site/dist/**/index.html` through `@adobe/structured-data-validator` |
| **SerpBear** | [towfiqi/serpbear](https://github.com/towfiqi/serpbear) (MIT) | Daily keyword rank history. **SERP source caveat:** requires an external scraper/proxy (Serper gives 2,500 one-time free credits; ScrapingRobot gives ~5,000 one-time scrapes; no recurring free SERP API exists). | Self-hosted Docker | `docker run -d -p 3000:3000 -e USER=admin -e PASSWORD=... towfiqi/serpbear` (prefer GSC API over paid SERP scraping) |
| **Umami** | [umami-software/umami](https://github.com/umami-software/umami) (MIT) | Cookieless traffic & custom events. **Cloud vs Self-hosted:** Cloud Hobby (free) allows 1 site, 100k events/mo, 6-mo retention, **no API access**; self-hosting unlocks the read API. | Umami Cloud (current) or self-hosted Docker | Self-host `ghcr.io/umami-software/umami:postgresql-latest` if programmatic topic-radar feedback is needed |
| **GSC & Bing APIs** | [googleapis/google-api-nodejs-client](https://github.com/googleapis/google-api-nodejs-client) (Apache-2.0) + Bing Webmaster JSON API | Impressions, clicks, CTR, URL Inspection, and Bing AI citations. | Scheduled GitHub Action | `node site/scripts/search-telemetry.mjs` (weekly cron using GSC Service Account JSON + Bing API Key) |
| **IndexNow** | `site/scripts/indexnow.mjs` (in repo) | Fast-lane URL pushes to Bing/Yandex/Seznam/Naver (feeds Copilot & ChatGPT Search). | GitHub Action (`deploy.yml`) & CLI | `node site/scripts/indexnow.mjs --sitemap` |
| **`llms.txt` tools** | [AnswerDotAI/llms-txt](https://github.com/AnswerDotAI/llms-txt) (Apache-2.0); [tfmurad/astro-llms-md](https://github.com/tfmurad/astro-llms-md) (MIT) | Generates `/llms.txt` and `/llms-full.txt` for coding agents. | Build time in Astro | Extend native `site/src/pages/llms.txt.ts` + add `site/src/pages/llms-full.txt.ts` (zero extra deps) |

---

## 4. Measuring GEO Without Paid APIs

Because AI citations fluctuate **9–28% across identical runs** (`docs/research/ai-citability.md`), evaluate trend lines across a **fixed prompt benchmark** stored in git:

1. **Fixed Benchmark Set (`docs/geo-benchmark-prompts.csv`):**
   - Select 25–30 canonical `question` prompts across all 5 tracks + `/tracker/` + `/inference/` (never reword prompts mid-series).
   - Columns: `prompt_id,track,slug,target_url,prompt_text`.
   - Example targets from existing posts: `salesforce-agentforce-autopsy`, `klarna-ai-customer-service-graded-honestly`, `what-is-mcp-model-context-protocol`, `kv-cache-explained`, `uber-querygpt-text-to-sql-case-study`.
2. **Append-Only Citation Log (`docs/geo-citations.csv`):**
   - Columns: `date,prompt_id,engine,mode,cited_domain,cited_url,citation_rank,matches_tldr,notes`.
3. **Manual vs. Free-API Automation Split:**
   - **Manual (bi-weekly 30-minute pass):** Run the 25 prompts in logged-out/incognito sessions of **ChatGPT Search**, **Perplexity**, **Claude Web Search**, and **Google AI Overviews** and append rows to `docs/geo-citations.csv`. These lack free unattended search-grounded APIs, and automating their consumer web UIs hits anti-bot/CAPTCHA controls.
   - **Automatable with free non-expiring credentials:**
     - **Gemini Search Grounding:** Weekly script calling the Gemini API (`GEMINI_API_KEY`, free tier ~1,500 Search-grounded RPD at low RPM) with the `google_search` tool enabled on the 25 prompts, recording any `janmejai.in` URLs in `groundingMetadata.groundingChunks`.
     - **Bing / Copilot AI Performance:** Weekly pull via Bing Webmaster API (`apikey`) or CSV export (`docs/research/search-and-ai-performance-audit-2026.md`).
     - **Bot Crawl Telemetry (post-Cloudflare):** Cloudflare Free **AI Crawl Control** counts for `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, and `Googlebot`.

---

## 5. Prioritised Execution Plan

### Phase 1 — This Week (No New Credentials)
1. **Finish `janmejai.in` canonical cleanup:** Update `SITE_URL` in `site/harness/registry.mjs:18` and run `node site/harness/generate.mjs`; replace remaining `janmejai2002.github.io` strings in `site/src/lib/share-card.ts:360`, `site/src/pages/inference/glossary/index.astro:52`, `site/src/pages/inference/campus/index.astro:362`, `site/src/pages/news/[archive].astro:60-73`, `site/src/components/TrackerWidget.astro:25`, `site/src/pages/advisory/index.astro:17`, and `site/src/pages/products/index.astro:24`, preferring `Astro.site` over literals. Do **not** re-add `site/public/CNAME`: Pages is published by Actions with the custom domain set in repository settings (see `d72c8f3`). *Verify:* `rg 'janmejai2002\.github\.io' site/src site/harness` returns only GitHub repository URLs and comments.
2. **Fix `llms.txt.ts` & ship `/llms-full.txt`:** Read `context.site` in `site/src/pages/llms.txt.ts:14`, add `/[track]/`, `/topics/*`, `/tracker/`, `/tools/prompt-caching-calculator/`, `/news/`, `/work/`, and add `site/src/pages/llms-full.txt.ts` concatenating Executive TL;DRs. *Verify:* `npm --prefix site run build` emits both files in `site/dist/`.
3. **Harden IndexNow CI & run backfill:** Add `/inference/**`, `/work/`, `/advisory/`, `/products/` mappings plus a fallback when `github.event.before` is unusable in `.github/workflows/deploy.yml:76-107`; run `node site/scripts/indexnow.mjs --sitemap` once. *Verify:* HTTP 200/202 printed for live sitemap URLs.
4. **Add static CI quality gates:** Wire `lychee --offline site/dist/**/*.html`, `html-validate`, `@adobe/structured-data-validator`, and `lhci autorun` into `.github/workflows/site-check.yml`. *Verify:* PR checks pass with 0 broken internal links and 0 schema errors.
5. **Self-host `@fontsource` fonts:** Import `@fontsource/inter` and `@fontsource/newsreader` CSS in `site/src/layouts/Base.astro` and remove the `fonts.googleapis.com` `<link>` in `site/src/components/SEO.astro:266-273`. *Verify:* Lighthouse shows 0 third-party font requests.
6. **Baseline GEO benchmark:** Create `docs/geo-benchmark-prompts.csv` and `docs/geo-citations.csv` and log the first manual sweep.

### Phase 2 — Needs Search Console & Bing Webmaster APIs
1. **Weekly search telemetry job:** Add `site/scripts/search-telemetry.mjs` in GitHub Actions using a **GSC Service Account** and **Bing Webmaster API Key** to log impressions, clicks, index coverage, and Bing AI citations. *Verify:* Weekly workflow run succeeds and outputs telemetry summary.
2. **Deepen JSON-LD (`SEO.astro` & `Post.astro`):** Emit `TechArticle` for `technical` posts, extract `citation` URLs from `## Sources`, add `about`/`mentions` Wikidata `sameAs` links on top GSC-impression posts, and add Elsevier/Springer DOIs to `Person.sameAs`. *Verify:* `@adobe/structured-data-validator` passes with 0 errors.
3. **Expand internal link hubs:** Use GSC query data to grow `TERMS` in `site/plugins/rehype-internal-links.mjs` and add topic hubs in `site/src/data/topics.ts` for `case-studies` and `talks`. *Verify:* Orphan/low-inlink posts receive contextual links in `site/dist/`.

### Phase 3 — Needs Owner Account Connections / Domain Setup
1. **Front `janmejai.in` with Cloudflare Free:** Enable Full (Strict) SSL + **AI Crawl Control** for `OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`, and `Googlebot` visibility. *Verify:* `curl -I https://janmejai.in/` returns `server: cloudflare` and bot traffic appears in AI Crawl Control.
2. **Automate Gemini Search-grounded GEO probe:** Add a weekly GitHub Action using `GEMINI_API_KEY` (`google_search` tool) to append citation results for the 25 benchmark prompts into `docs/geo-citations.csv`. *Verify:* Weekly rows commit cleanly within free RPD caps.
3. **Decide Umami self-hosting & earned media:** Choose between Umami Cloud Hobby (dashboard-only) vs self-hosting `umami-software/umami` for automated Radar feedback, and run `site/scripts/backlink-intelligence.mjs` + `TrackerWidget.astro` outreach for top cornerstone autopsies.

---

## 6. Access Needed From the Owner

| Property / API | What It Unlocks | Free Tier Limit | Credential Type & Expiry (CI Safe?) |
|---|---|---|---|
| **Google Search Console** (`sc-domain:janmejai.in` + legacy `github.io`) | Automated impressions, clicks, CTR, and URL Inspection checks. | Free; ~25k–50k Search Analytics rows/day; strict daily URL Inspection quota. | **Service Account JSON key** (email added as GSC user): **never expires — CI safe**. *(Do not use OAuth user refresh tokens, which expire/revoke.)* |
| **Bing Webmaster Tools API** (`https://janmejai.in`) | Programmatic Bing search stats, crawl errors, and AI citation counts. | Free; daily/monthly URL submission quotas (`GetUrlSubmissionQuota`). | **Master API Key** (`Settings > API Access`): **never expires unless revoked — CI safe**. |
| **Cloudflare Free** (DNS + Proxy for `janmejai.in`) | AI Crawl Control bot telemetry (`OAI-SearchBot`, `PerplexityBot`, etc.) + edge caching. | Free plan: unlimited bandwidth, DNS, SSL, AI Crawl Control; scoped API Token for GraphQL logs. | **Scoped read-only API Token**: **never expires unless TTL set — CI safe**. |
| **Google AI Studio (`GEMINI_API_KEY`)** | Weekly automated GEO checks using Gemini + `google_search` grounding. | Free tier: per-project RPM caps (~5–10 RPM) and ~1,500 Search-grounded RPD. | **API Key**: **never expires — CI safe**. |
| **Umami Analytics** | Reader engagement events + automated topic-radar loop. | **Cloud Hobby:** 1 site, 100k events/mo, 6-mo retention, **no API**. **Self-hosted (MIT):** unlimited + full API. | **Self-hosted API token:** CI safe. **Cloud Hobby:** dashboard-only (manual; API requires paid Pro). |
| **SERP Scraper API (SerpBear)** | Automated daily Google rank tracking beyond GSC averages. | Serper: 2,500 one-time free queries; ScrapingRobot: ~5,000 one-time free scrapes. | API key does not expire, **but free credits exhaust** — unsafe for unattended CI; rely on GSC API instead. |
| **ChatGPT / Perplexity / Claude Web UIs** | Direct cross-engine citation checks across non-Google assistants. | Free consumer web tiers (rate-limited). | **Consumer login / anti-bot gates** — **cannot go in CI**; run manually using `docs/geo-benchmark-prompts.csv`. |
