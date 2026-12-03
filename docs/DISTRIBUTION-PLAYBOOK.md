# Distribution Playbook

**Status:** Active operating manual for [janmejai.in](https://janmejai.in)  
**Companion automation:** [`.github/workflows/distribution-reminder.yml`](../.github/workflows/distribution-reminder.yml)  
**Ready-to-use launch copy:** [`docs/DISTRIBUTION-KIT.md`](DISTRIBUTION-KIT.md)

---

## 1. The honest premise

Publishing more posts does not create traffic or citations on its own. Between late August and 2026-11-30, **139 published posts** across five tracks produced **185 Bing impressions and 6 clicks in 94 days** (captured in `docs/telemetry/baseline/2026-11-30-bing-github-io.json` and summarized in `docs/PLAN-2026-12.md`). Every post launched into silence: no syndication, no community placement, no backlinks to flagship assets.

Links and AI citations accrue to **standalone reference assets**, not to individual blog posts:

1. **`/tracker/` ([https://janmejai.in/tracker/](https://janmejai.in/tracker/))** — A claim-by-claim public evidence audit of enterprise AI numbers ("what was claimed, what the primary source actually says, and the verdict"), with per-claim permalinks (`/tracker/claim/<id>/`), `ItemList` + `ClaimReview` structured data, and `/tracker/feed.xml`. Journalists, analysts, consultants, and generative search engines cite primary audit tables; almost nobody else maintains one at claim granularity with source links.
2. **`/tools/prompt-caching-calculator/` ([https://janmejai.in/tools/prompt-caching-calculator/](https://janmejai.in/tools/prompt-caching-calculator/))** — A working cost and break-even calculator (`WebApplication` structured data) answering "what does prompt caching save on my workload, and when does it pay off?". Engineers bookmark and link to working calculators when debugging token bills or writing architecture docs.

**The 139+ posts are the credibility layer beneath those two pages.** A technical deep dive, case-study autopsy, or talk breakdown proves you read the primary filings and benchmarks; the outreach goal is to route readers, links, and AI retrieval from those posts back to `/tracker/` and `/tools/prompt-caching-calculator/`.

---

## 2. Per-post launch checklist

Every new post committed to `site/src/content/blog/` triggers a GitHub issue titled `Distribute: <slug>`. Aim to complete the initial launch pass **within 24 hours** of publish (respecting the 1-post/day syndication cap) by working through these **10 steps** in order:

1. **Verify the live page, primary numbers, and share card**
   - Confirm `https://janmejai.in/blog/<slug>/` returns HTTP 200 after `deploy.yml` finishes.
   - Spot-check every number in the post against its linked primary source before sharing externally (do not promote drafts with unchecked figures).
   - Confirm the generated social card `/og/<slug>.png` renders cleanly (see `docs/SHARING.md`; refresh via LinkedIn Post Inspector if cached).

2. **Check internal links and topic hubs**
   - Open `site/src/data/topics.ts` and add `<slug>` if the post belongs in one of the curated hubs (`ai-agents`, `llm-costs`, `ai-basics`, `case-studies`, `talks`).
   - Add at least 1–2 contextual links from related existing posts (or update `## Sources` / follow-up links) so crawlers reach the new page from multiple internal paths.

3. **Add the `/tracker/` or `/tools/prompt-caching-calculator/` cross-link**
   - If the post audits a named company or vendor AI claim (`case-studies`, `business`, or `talks`), link to `https://janmejai.in/tracker/` (or the specific `/tracker/claim/<id>/` entry; add the claim to `site/src/data/agent-tracker.ts` if missing).
   - If the post covers token pricing, KV/prefix caching, latency, or harness cost, link to `https://janmejai.in/tools/prompt-caching-calculator/`.

4. **Check the daily syndication cap & UTM hygiene**
   - **Rule: syndicate at most one post per day.** If another post was already syndicated to dev.to or Hashnode today, stop here and run steps 5–6 tomorrow.
   - **Canonical & UTM hygiene:** Never append `utm_*` query parameters to `rel=canonical` URLs, internal links, or Hacker News/Reddit submissions (keep them clean: `https://janmejai.in/blog/<slug>/`). If you tag outbound LinkedIn or X posts for attribution, use consistent lowercase parameters (`?utm_source=linkedin&utm_medium=social&utm_campaign=<slug>`) so Umami groups them cleanly.

5. **Syndicate to dev.to with `rel=canonical`**
   - Create a new draft on dev.to with the post body (keeping attribution and inline links intact).
   - **Exact canonical setup:** Click the **Post options (gear icon)** in the dev.to editor and paste `https://janmejai.in/blog/<slug>/` into **Canonical URL** *before publishing* (or include `canonical_url: https://janmejai.in/blog/<slug>/` in dev.to markdown frontmatter).
   - After publishing, inspect the dev.to page HTML to confirm `<link rel="canonical" href="https://janmejai.in/blog/<slug>/">` is present.

6. **Syndicate to Hashnode with `rel=canonical`**
   - Create a draft on Hashnode with the same clean markdown and source links.
   - **Exact canonical setup:** Open **Post Settings** (gear icon in the draft sidebar) → locate **Are you republishing? / Canonical URL** → paste `https://janmejai.in/blog/<slug>/` into **Original Article URL** *before publishing*.
   - After publishing, check the page source to verify `<link rel="canonical" href="https://janmejai.in/blog/<slug>/">`.

7. **Place in one community chosen by track**
   - Pick **at most one** external community for this post this week, routed by `track`:
     - **`technical` → Hacker News** (`news.ycombinator.com/submit`) **only** when the post contains a novel measurement, reproduction, or benchmark (skip HN for pure architecture summaries).
     - **`case-studies` → LinkedIn** (personal account, leading with the verified numbers and mechanism).
     - **`basics` → Reddit** (`r/LocalLLaMA` or `r/MachineLearning`) **only** where the post directly answers a recurring practitioner question (otherwise skip Reddit).
     - **`business` → LinkedIn** (unit-economics or decision-maker precedent framing).
     - **`talks` → X** (single-post distillation of the testable claim) or **LinkedIn** (if the talk is about enterprise deployment or org design).
   - If a post does not clear the bar for its track's community, skip community submission and close the issue after syndication + internal links.

8. **Stay in the thread for 2 hours**
   - Monitor comments for the first 2 hours after posting to HN, Reddit, or LinkedIn. Reply directly using primary sources, acknowledge valid counter-evidence, and update the post/tracker if someone surfaces a better source.

9. **Run the AI-engine manual citation pass**
   - Test the post's core reader question (`question` frontmatter, or a matching query from `docs/geo-benchmark-prompts.csv`) manually in **ChatGPT, Perplexity, Gemini, and Claude** with web search enabled.
   - Note whether `janmejai.in` or a primary competitor is cited; for tracked prompts, log observations in `docs/geo-citations.csv`. Confirm `deploy.yml`'s `indexnow` job submitted the URL (Bing's index feeds ChatGPT and Copilot retrieval).

10. **Check 7-day telemetry and close the issue**
    - Seven days after launch, inspect Umami referrers, the latest `docs/telemetry/YYYY-MM-DD.md` report, and `docs/geo-citations.csv`. Add a one-line outcome note to the `Distribute: <slug>` issue and close it.

---

## 3. Channel reality table

Every channel below is judged on how **evidence-dense AI audits and engineering breakdowns** actually perform — not generic consumer content.

| Channel | What actually works | Failure mode to avoid | Minimum viable post format |
|---|---|---|---|
| **Hacker News** | Novel measurements, reproducible failure modes, source-code/filing discrepancies (e.g., why `temperature=0` diverges under batching, or checking a vendor's claimed metric against its own engineering blog). | Submitting generic explainers, SEO-shaped headlines, or "thought leadership" summaries — they get flagged or die at 1 point and burn domain trust. | Exact factual title (`<= 80` chars, no hype), direct link to `https://janmejai.in/blog/<slug>/`, plus a 2–3 sentence top-level comment stating the method, limitation, and primary source. |
| **Reddit** (`r/LocalLLaMA`, `r/MachineLearning`, niche subs) | Direct answers to recurring practitioner pain points (KV cache sizing, context rot, RAG chunking, local harness bugs) with concrete numbers and reproducible setup details. | Dropping bare links without context, self-promoting across multiple subreddits on the same day, or posting high-level business takes into ML engineering subs. | Text post summarizing the finding and numbers upfront (120–200 words) with the source link included transparently, tailored to the single subreddit's rules. |
| **LinkedIn** | Concrete before/after numbers, named company autopsies, and contradictions between headline claims and financial filings/datasets (e.g., Klarna rehiring, Big Four hiring discrepancies, Block's denominator shift). | Vague AI hype, multi-hashtag walls, engagement-bait polls, or unverified stats that crumble when an operator asks for the filing. | 4–6 short lines: the headline claim, the audited counter-number from primary data, one takeaway, and the link to the post or `/tracker/` (plus staying active in comments). |
| **dev.to** | Clean developer tutorials, cost/latency math, MCP/agent debugging write-ups, and practical tooling walkthroughs (`Prompt Caching Calculator`). Search engines index dev.to quickly, passing canonical signals back to `janmejai.in`. | Publishing without setting `Canonical URL` first (creates duplicate-content competition against your own domain) or cross-posting multiple articles in one day. | Full markdown article with `canonical_url` set to `https://janmejai.in/blog/<slug>/`, clear code/math blocks, and a one-line footer pointing to `/tools/prompt-caching-calculator/` or `/tracker/`. |
| **Hashnode** | Engineering architecture deep dives, LLM systems notes, and reproducible benchmarks where developer newsletters and Google discover technical series. | Forgetting **Post Settings → Original Article URL** before hitting publish, or treating Hashnode as a pure link dump instead of a readable article. | Full markdown article with **Original Article URL** set to `https://janmejai.in/blog/<slug>/`, clean headings, and links to primary papers/repos. |
| **X** | Crisp single-post charts/diagrams, specific benchmark contradictions ("6x fast mode pricing delivered 2.5x on Blackwell NVL72"), or replying to an active engineering thread with a verified number and link. | Multi-tweet AI-slop threads ("10 things you MUST know about agents 🧵"), tagging accounts that weren't quoted, or posting bare links with zero context. | One self-contained post: 1–2 sentences with the concrete number, the `/og/<slug>.png` card or diagram, and the canonical link. |
| **Newsletters** (AI & engineering curators) | One-line pitches to editors who already cover AI ROI, agent reliability, or LLM unit economics — pointing them to `/tracker/` or `/tools/prompt-caching-calculator/` when a timely news hook hits. | Cold mass-emailing generic "check out my blog" blasts or pitching an old post with no news peg or new data. | 3-sentence email: why this matters to their next issue, the single verified discrepancy or tool URL (`/tracker/` or `/tools/prompt-caching-calculator/`), and the primary source link. |

---

## 4. Cadence

- **Site publishing cap:** Do not publish more than **5 posts per week** (`docs/PLAN-2026-12.md`). Volume is not the bottleneck; exceeding 5/week dilutes cluster authority and creates a backlog of unpromoted posts.
- **Daily syndication cap:** **No more than 1 post per day is syndicated** to dev.to and Hashnode, even when multiple Notion drafts land on `main` the same day. Space syndications across separate days.
- **Community placement cadence:** Aim for **1–2 high-conviction community placements per week** (one post, one matching channel). Not every published post belongs on Hacker News or Reddit; reserve community drops for pieces with fresh numbers, primary-source audits, or recurring practitioner questions.
- **Issue hygiene:** Keep open `Distribute: <slug>` issues current. If a post is intentionally skipped for community placement (e.g., no novel measurement for HN), complete internal links + canonical syndication when a daily slot is open and close the issue with `"Syndicated only; skipped community drop"`.

---

## 5. Measurement

Measure whether distribution worked using **only the telemetry already wired in this repository**:

1. **Bing Webmaster & Google Search Console (weekly committed reports)**
   - **Bing raw JSON:** `site/scripts/bing-telemetry.mjs` (triggered by `.github/workflows/bing-telemetry.yml`) writes `site/reports/bing-telemetry-janmejai.in.json` and `site/reports/bing-telemetry-janmejai2002.github.io.json`.
   - **GSC raw JSON:** `site/scripts/search-telemetry.mjs` (triggered by `.github/workflows/search-telemetry.yml`) writes `site/reports/search-telemetry.json` (useful once `GSC_SA_JSON` receives history on `https://janmejai2002.github.io/` or `janmejai.in` accrues rows).
   - **Weekly committed summary:** `site/scripts/telemetry-summary.mjs` merges both sources into **`docs/telemetry/YYYY-MM-DD.md`** and **`docs/telemetry/YYYY-MM-DD.json`**, compared against the baselines in `docs/telemetry/baseline/2026-11-30-bing-github-io.json` and `docs/telemetry/baseline/2026-11-30-bing-janmejai.in.json`.
   - **What to check:** Did impressions, clicks, or distinct pages increase week-over-week? Did the promoted post enter **Top 20 Queries** or **Ranking but Invisible** (`avg position <= 10`, `clicks = 0`, signaling a title/meta fix rather than a distribution fix)?

2. **Umami Cloud (`cloud.umami.is`)**
   - Wired via `UMAMI_WEBSITE_ID` (`df2f7d8f-549a-412b-a2d5-be4d82ab4426`) in `site/src/seo.ts` and `site/src/components/SEO.astro`.
   - **What to check (do not trust raw Direct pageviews — bot/scraper bursts inflate Direct):**
     - **Referrers:** Look for real traffic from `news.ycombinator.com`, `reddit.com`, `linkedin.com`, `dev.to`, `hashnode.com`, `t.co`, and AI referrers (`chatgpt.com`, `perplexity.ai`, `claude.ai`).
     - **Pages:** Check whether visits to `/blog/<slug>/` flow onward to `/tracker/` or `/tools/prompt-caching-calculator/`.
     - **Custom engagement events** (wired in `site/src/layouts/Post.astro`): `outbound_source_click` (with `{ host }`) proves a human reader clicked through to check primary sources; `share_click` measures reader sharing.
   - *(Optional companion: Microsoft Clarity via `CLARITY_PROJECT_ID` in `site/src/seo.ts` / `site/src/components/SEO.astro` for scroll depth on flagship pages.)*

3. **GEO citation log**
   - **`docs/geo-benchmark-prompts.csv`** (frozen benchmark prompt set `p01`–`p31`) and **`docs/geo-citations.csv`** (updated by `site/scripts/geo-probe.mjs` / `.github/workflows/geo-probe.yml` and manual citation checks).
   - **What to check:** Whether `cited_domain` begins recording `janmejai.in` (and at what `citation_rank`) for the target URLs, especially `/tracker/` (`p26`–`p28`) and the cluster posts.

**Decision rule:** A placement "worked" if Umami shows non-bot referral visits with real engagement (`outbound_source_click` or multi-page flow to `/tracker/` or `/tools/prompt-caching-calculator/`), or if the target URL gains search impressions/clicks in `docs/telemetry/YYYY-MM-DD.md` or a citation in `docs/geo-citations.csv` within 1–3 weeks.

---

## 6. What not to do

- **No paid promotion:** No Reddit/LinkedIn/X ads, boosted posts, or paid newsletter sponsorships.
- **No link schemes:** No link exchanges, paid guest-post networks, automated directory submissions, or comment-drop link spam.
- **No AI-generated comments:** Never draft or post LLM-written replies on Hacker News, Reddit, LinkedIn, or X. Every reply must come from your own reading of the thread and primary sources.
- **No re-posting the same piece to two communities in one week:** One community placement per piece per week. Never blast the same URL to Hacker News, `r/LocalLLaMA`, and `r/MachineLearning` simultaneously.
- **No promoting unverified numbers:** If a draft has a figure whose primary link is missing or ambiguous, verify or fix it before sharing externally.
