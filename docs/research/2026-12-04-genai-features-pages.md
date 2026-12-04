# Google Search Console: Generative AI Features Analysis (2026-11-30 to 2026-12-02)

> **Sample size caveat:** 21 total impressions (0 clicks) across 16 URLs over 3 days is a **tiny sample**. Treat these patterns as early directional signals, not statistically significant proof.

## 1. Summary of Findings

Comparing the 16 pages that earned Generative AI feature impressions (15 blog posts + 1 news archive page) against 16 published blog posts with 0 AI-feature impressions reveals that **site-wide structural templates already standardize most on-page GEO/AEO signals** across both groups:

- **First-60-word direct answer:** 15/15 (100%) of impression blog posts and 16/16 (100%) of non-impression posts open with an `<div class="tldr">Executive TL;DR` block that directly answers the core question.
- **Sources & external citations:** 14/15 (93%) vs 16/16 (100%) include a Sources section, averaging **6.4 external citations** in both groups.
- **Lists & tables:** 100% of posts in both groups use lists; tables appear in 60% (9/15) of impression posts vs 75% (12/16) of non-impression posts.
- **FAQ sections:** Rare in both groups (1/15 vs 1/16).

Where the two groups **do** differ:
1. **Indexing age (publish date):** All 15 impression blog posts were published on or before `2026-11-17` (6 in late Aug/early Sep 2026; 9 between `2026-11-09` and `2026-11-17`). Posts published `2026-11-19` through `2026-12-04` (9 of the 16 non-impression sample) had not yet accumulated AI-feature impressions in the `2026-11-30`–`2026-12-02` window.
2. **Track mix:** `technical` (5/15, 33%) and `case-studies` (3/15, 20%) account for over half of impression posts, compared to 19% and 12.5% in the non-impression sample.
3. **Word count & question H2s:** Impression posts are slightly longer (**1,905** vs **1,679** words on average) and use slightly more question-phrased H2s (**0.8** vs **0.5** per post).
4. **Non-blog page (`/news/2026-08/`):** Earned 2 impressions. It is a monthly B-school interview news archive (`site/src/pages/news/[archive].astro`) emitting `Person, Organization, WebSite, BreadcrumbList, WebPage` JSON-LD.
5. **Truncated slug (`/blog/openai-keeps-deleting-models-you-depend-on-here-s-the-archit/`):** The slug is cut mid-word (`archit`). A cleaner slug + 301 redirect is worth doing for future slug-generation hygiene (keep slugs concise and never mid-word truncated), though for this already-indexed URL, changing it now is low priority unless a 301 redirect is in place.

---

## 2. Group A: 16 Pages With Generative AI Feature Impressions

| URL / Slug | Track / Type | Words | First 60w Answers? | Q-H2s | FAQ | Sources (Ext. Citations) | Tables / Lists | Named Entities in Title | Pub Date | JSON-LD Types |
|---|---|---:|:---:|---:|:---:|:---:|:---:|---|---|---|
| `musk-yc-ai-startup-school-talk` (4 imp) | talks | 1579 | Yes | 2 | No | Yes (1) | No / Yes | Musk | 2026-09-01 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `morgan-stanley-debrief-ai-autopsy` (2 imp) | case-studies | 1944 | Yes | 0 | No | Yes (4) | Yes / Yes | Morgan Stanley | 2026-11-11 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `/news/2026-08/` (2 imp) | news-archive | — | N/A | — | No | No (0) | No / Yes | — | 2026-08 | Person, Organization, WebSite, BreadcrumbList, WebPage |
| `agentic-shift-llms-chat-to-autonomous-actions` | technical | 1706 | Yes | 2 | No | Yes (13) | No / Yes | — | 2026-08-25 | Person, Organization, WebSite, BreadcrumbList, BlogPosting, TechArticle |
| `ai-uncertainty-ghahramani-deepmind-podcast` | talks | 1545 | Yes | 4 | No | Yes (7) | No / Yes | — | 2026-08-27 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `airbnb-glowc-classifier-autopsy` | case-studies | 1794 | Yes | 0 | No | Yes (4) | Yes / Yes | Airbnb | 2026-11-14 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `claude-code-agents-md-loading` | technical | 1911 | Yes | 0 | No | Yes (5) | Yes / Yes | Claude Code, GitHub | 2026-11-15 | Person, Organization, WebSite, BreadcrumbList, BlogPosting, TechArticle |
| `handshake-ai-rl-environments-frontier-data` | talks | 1577 | Yes | 0 | No | Yes (4) | No / Yes | — | 2026-11-17 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `it-rules-2026-ai-takedown-compliance` | business | 1934 | Yes | 1 | No | Yes (7) | No / Yes | India | 2026-08-26 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `mixture-of-experts-explained-simple` | basics | 2155 | Yes | 0 | No | Yes (10) | Yes / Yes | — | 2026-11-13 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `open-weight-vs-closed-api-total-cost-ownership` | business | 2365 | Yes | 0 | No | Yes (8) | Yes / Yes | — | 2026-11-11 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `openai-keeps-deleting-models-you-depend-on-here-s-the-archit` | technical | 1327 | Yes | 1 | Yes | Yes (6) | No / Yes | OpenAI | 2026-09-02 | Person, Organization, WebSite, BreadcrumbList, BlogPosting, TechArticle, FAQPage |
| `prefix-caching-agent-harness` | technical | 1609 | Yes | 2 | No | Yes (11) | Yes / Yes | — | 2026-11-09 | Person, Organization, WebSite, BreadcrumbList, BlogPosting, TechArticle |
| `query-key-value-attention-explained-simply` | basics | 2213 | Yes | 0 | No | Yes (6) | Yes / Yes | — | 2026-11-12 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `shopify-sidekick-task-experts-autopsy` | case-studies | 2663 | Yes | 0 | No | No (4) | Yes / Yes | Shopify Sidekick | 2026-11-11 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `speculative-decoding-agent-tool-calling` | technical | 2245 | Yes | 0 | No | Yes (6) | Yes / Yes | — | 2026-11-12 | Person, Organization, WebSite, BreadcrumbList, BlogPosting, TechArticle |

---

## 3. Group B: 16 Sampled Blog Posts With 0 AI-Feature Impressions

| Slug | Track | Words | First 60w Answers? | Q-H2s | FAQ | Sources (Ext. Citations) | Tables / Lists | Named Entities in Title | Pub Date | JSON-LD Types |
|---|---|---:|:---:|---:|:---:|:---:|:---:|---|---|---|
| `ai-procurement-readiness-drives-value` | business | 1487 | Yes | 0 | No | Yes (3) | Yes / Yes | — | 2026-12-04 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `anthropic-takes-72-percent-dual-lab-enterprise-spend` | business | 1550 | Yes | 0 | No | Yes (3) | Yes / Yes | Anthropic | 2026-12-03 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `hybrid-search-bm25-vectors-exact-lookups-explained` | basics | 1663 | Yes | 0 | No | Yes (6) | Yes / Yes | — | 2026-12-03 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `instacart-agentic-ml-modeling-griffin-autopsy` | case-studies | 1673 | Yes | 0 | No | Yes (4) | Yes / Yes | Instacart | 2026-12-01 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `pinterest-4b-journey-llm-gpu-cost-autopsy` | case-studies | 1642 | Yes | 0 | No | Yes (4) | Yes / Yes | Pinterest | 2026-11-28 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `rethinking-claude-code-sandboxed-loops` | talks | 1421 | Yes | 0 | No | Yes (6) | No / Yes | Claude Code | 2026-11-25 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `model-distillation-teacher-student-soft-labels` | basics | 1670 | Yes | 0 | No | Yes (3) | Yes / Yes | — | 2026-11-23 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `enterprise-ai-measurable-roi-gap-kpmg-insurance-outlook` | business | 1776 | Yes | 0 | No | Yes (3) | Yes / Yes | — | 2026-11-21 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `context-window-fixed-desk-ai-memory` | basics | 1695 | Yes | 0 | No | Yes (6) | Yes / Yes | — | 2026-11-19 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `hugging-face-openrouter-llm-routing` | technical | 2226 | Yes | 0 | No | Yes (5) | Yes / Yes | Hugging Face, OpenRouter | 2026-11-17 | Person, Organization, WebSite, BreadcrumbList, BlogPosting, TechArticle |
| `code-with-claude-london-2026-routines-advisor` | talks | 1697 | Yes | 0 | No | Yes (6) | No / Yes | Claude, London | 2026-11-15 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `self-hosted-claude-managed-agents-enterprise` | business | 1989 | Yes | 0 | No | Yes (8) | Yes / Yes | — | 2026-11-13 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `enterprise-ai-bill-rising-token-price-falling` | business | 1846 | Yes | 0 | No | Yes (31) | Yes / Yes | — | 2026-11-11 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `dont-build-agents-build-skills` | talks | 1162 | Yes | 4 | No | Yes (3) | No / Yes | Anthropic | 2026-11-09 | Person, Organization, WebSite, BreadcrumbList, BlogPosting |
| `claude-model-tiers-opus-sonnet-haiku` | technical | 1229 | Yes | 2 | No | Yes (1) | No / Yes | Sonnet, Haiku | 2026-09-01 | Person, Organization, WebSite, BreadcrumbList, BlogPosting, TechArticle |
| `agent-framework-20-year-old-bugs` | technical | 2141 | Yes | 2 | Yes | Yes (11) | Yes / Yes | — | 2026-08-28 | Person, Organization, WebSite, BreadcrumbList, BlogPosting, TechArticle, FAQPage |

---

## 4. Repeatable Writing Recommendations (Max 6)

1. **Keep the `<div class="tldr">Executive TL;DR` in the first 60 words** — 100% of impression posts lead with a direct, entity-rich answer.
2. **Target 1,600–2,300 words for deep technical and case-study posts** — impression posts averaged 1,905 words, giving AI engines enough depth to extract specific claims.
3. **Include 1–2 question-phrased H2s per post** — impression posts averaged 0.8 question H2s vs 0.5 in the control sample; natural-language questions match AI Overviews queries.
4. **Anchor titles with specific named entities + concrete numbers** (e.g., `Morgan Stanley AI Autopsy: 16,000 Advisors`, `Musk Bets on Superintelligence by 2026`).
5. **Maintain 4–10 external citations in a dedicated `Sources` section** — 14/15 impression posts had a Sources section.
6. **Keep URL slugs concise and complete** — avoid mid-word truncation like `...-here-s-the-archit`.
