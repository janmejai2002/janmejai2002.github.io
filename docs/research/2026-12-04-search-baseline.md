# Search baseline, 4 Dec 2026

First Google Search Console and Bing Webmaster read for janmejai.in after the custom-domain move. Data is only a few days old, so this is a starting line, not a verdict.

## What the numbers say

**Google Search Console**, export of 4 Dec, covering 28 Nov to 2 Dec (data starts 29 Nov).

| Metric | Value |
|---|---|
| Clicks | 5 |
| Impressions | 2,985 |
| CTR | 0.17% |
| Daily impressions | 613, 1,579, 348, 445 |
| URLs with impressions | 114 |

| Split | Clicks | Impressions | Avg. position |
|---|---|---|---|
| Desktop | 3 | 2,302 | 7.6 |
| Mobile | 2 | 680 | 14.9 |

Countries: US 1,865 impressions, Brazil 188, India 187.

**Pages.** `/news/` took 2,365 impressions (79% of all), 1 click, position 6.4. The other clicks:

| Page | Impressions | Position |
|---|---|---|
| pinterest-4b-journey-llm-gpu-cost-autopsy | 33 | 54 |
| salesforce-token-caps-enterprise-ai-budgets | 15 | 7.5 |
| morgan-stanley-debrief-ai-autopsy | 12 | 6 |
| mixture-of-experts-explained-simple | 6 | 8 |

**Queries.** Google lists 159, but they cover only about 211 impressions; the rest is anonymised. 97 of the 159 are boolean-operator strings (`intitle:`, `site:.in`, `-"stock price"`). These look like automated news-monitoring or lead-gen tools matching `/news/` items, not human readers. Treat the `/news/` impressions with caution.

Real human queries rank far back:

| Query | Position |
|---|---|
| what is temperature in ai | 74 |
| system prompt vs user prompt | 75 |
| mcp prompt injection | 87 |
| the model gpt-4 has been deprecated | 35.5 |
| cloud jacking | 46 |

Close to page one:

| Query | Position | Note |
|---|---|---|
| atlas provider canary liveness probe | 5.2 | 10 impressions |
| uber text to sql | 10 | |
| glowc airbnb | 6 | |

## Why Bing is near zero

Bing Webmaster, 30 Nov to 2 Dec: 1 impression, 0 clicks. That is expected for a new domain with a few days of data. To speed it up:

- Confirm the sitemap is submitted and accepted in Bing Webmaster.
- Use URL Inspection on a few key pages and request indexing.
- IndexNow is already wired on every deploy, so changes are pushed automatically.

Bing matters beyond its own traffic: ChatGPT search leans on Bing's index, so being indexed there is part of the AI-citation path.

## SEO, AEO, GEO: what each means here

| Term | Meaning | What the site does |
|---|---|---|
| SEO | Rank in classic search results | Sitemap with lastmod, canonical, OG and Twitter tags, Google and Bing verification, IndexNow. `/news/` HTML cut from 5.7 MB to about 1.1 MB (last 30 days only; Googlebot reads only the first 2 MB). Oversized month archives paginated. |
| AEO | Be the direct answer to a question | Articles carry a Reader Question, TL;DR, and FAQ JSON-LD. The synthetic-question FAQPage on news pages was replaced by an ItemList. News JSON-LD fixed (a whole @graph had been nested inside the CollectionPage; month archives had the @id `https://janmejai.in/news//`). |
| GEO | Be retrieved and cited by AI assistants | `llms.txt`, `llms-full.txt`, a per-post `.md`, and now a `text/markdown` alternate link on blog posts. BlogPosting/TechArticle, Person and BreadcrumbList JSON-LD. robots.txt refreshed. |

**robots.txt posture** (see `ai-citability.md`): retrieval and search crawlers are welcome, pure training crawlers are not. This refresh allows DuckAssistBot, MistralAI-User and Applebot, and blocks Meta-ExternalAgent, cohere-training-data-crawler and Diffbot. News card markup was also slimmed by about 7%.

## Next moves, ranked

1. **Match the exact question** in the H1 and first paragraph of explainers, starting with the "what is temperature in ai" and "system prompt vs user prompt" pages.
2. **Link from topic hubs** to pages already ranking 7 to 20 (salesforce token caps, mixture-of-experts, morgan-stanley, uber text-to-sql) to push them onto page one.
3. **Earn mentions and backlinks** for the technical autopsies, which are the closest to page one.
4. **Finish the Bing setup**: sitemap, URL Inspection, then watch for the first real impressions.
5. **Fix the weak mobile position** (14.9 against 7.6 on desktop) by checking mobile rendering and page weight on top pages.
6. **Filter operator queries out** when reading GSC (drop anything with `intitle:`, `site:` or `-"`), so tool noise does not hide human demand.
7. **Re-check in 4 weeks** with a full 28-day window, and compare against this baseline.
