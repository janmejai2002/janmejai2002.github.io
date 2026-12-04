# Search Console: indexing, product snippets and AI features (2026-12-04)

Three Search Console exports for `janmejai.in`, read together with a live crawl of the sitemap on 2026-12-04. Companion doc: `2026-12-04-genai-features-pages.md` (which pages show up in Google's AI features, and why). The baseline doc and SEO/GEO plan from the other SEO thread are not repeated here.

## The short version

| Report | What it says | Is it a problem? | Fix |
|---|---|---|---|
| Page indexing | 158 indexed, 25 not indexed (16 "Page with redirect", 9 "Crawled - currently not indexed") | Redirects: no. Crawled-not-indexed: yes, small | Leave redirects alone. Thicken the thinnest pages, starting with `/tracker/claim/*` |
| Product snippets | 1 valid item, 0 invalid. Warnings: missing `aggregateRating`, missing `review` | No | None. Do not add ratings or reviews unless they are real |
| AI features | 21 impressions, 0 clicks, 16 pages, 3 days of data | Too early to judge | Keep publishing; see the companion doc |

## 1. Page indexing (Coverage export)

The export only gives counts, not URLs, and only has data from 2026-11-30 (when the domain property started collecting). Google knows 183 pages (158 + 25). The live sitemap lists **253** URLs, so about 70 sitemap pages are not yet known to Google at all. That is the bigger gap, and time plus a submitted sitemap closes it.

### "Page with redirect" (16): expected, no action

Every non-canonical variant of the site redirects correctly with a single 301 (checked by hand):

| Variant | Result |
|---|---|
| `http://janmejai.in/`, `http://www.janmejai.in/`, `https://www.janmejai.in/` | 301 to `https://janmejai.in/` |
| Any article without trailing slash, e.g. `/blog/mixture-of-experts-explained-simple` | 301 to the trailing-slash URL |
| `https://janmejai2002.github.io/...` (old host) | 301 to the same path on `janmejai.in` |
| Astro stubs `/topics/`, `/unstop-mcp/`, `/blog/klarna-ai-customer-service-case-study/` | 200 with instant meta refresh and canonical to the target (Google treats it as a redirect) |

The crawl found **no internal link** that points at a redirecting URL, and **all 253 sitemap URLs** return 200 with a self-referencing canonical and no `noindex`. So Google found these 16 from outside links, old `github.io` URLs and the trailing-slash variants. That is exactly what this status is for. Do not press "Validate fix"; nothing is broken.

### "Crawled - currently not indexed" (9): thin pages are the likely cause

The export does not name the 9 pages, so open the report in Search Console and click the row to see them. The live crawl points at one clear cluster:

| Page group | Count | Visible main-text words | Why Google may skip it |
|---|---|---|---|
| `/tracker/claim/<id>/` claim permalinks | 46 | 61 to 113 | Very short; each repeats the tracker template with one claim |
| `/topics/<topic>/` hubs | 8 | listing pages | Lists of links that overlap `/blog/` and the track pages |
| `/news/` month and category pages | 11 | very large (5.6 MB for `/news/`, 3.1 MB for `/news/2026-08/`) | Heavy and repetitive; the other SEO thread is already cutting these down |

The 20 thinnest pages on the whole site are all tracker claim pages. No two pages share a title or meta description, so duplication is not the issue; thinness is.

**Fix (proposed, not yet built):** make each claim page worth indexing on its own, using data the repo already has: show the linked article's TL;DR, a short "what this status means" note, and 3 to 4 related claims. Also replace the build-time `accessedDate = new Date()` in `site/src/pages/tracker/claim/[id].astro` with the claim's `reviewed` date, so the 46 pages stop changing on every build. Target 250+ words per page. This touches only the claim template, which the other SEO thread is not editing. Do **not** noindex these pages: claim permalinks are exactly what AI assistants like to cite.

### Side finding: Cloudflare is rewriting email links

The site runs behind Cloudflare, and its Email Address Obfuscation feature rewrites `mailto:` links on 21 pages (for example `/advisory/`) into `/cdn-cgi/l/email-protection#...`, which returns **404** to crawlers. It is not in this report yet, but it can show up as 404s and it breaks the link for anyone without JavaScript. Fix: Cloudflare dashboard, Scrape Shield, turn off Email Address Obfuscation (owner-only setting).

## 2. Product snippets

| Item | Detail |
|---|---|
| Valid items | 1 (stable 2026-11-29 to 2026-12-03) |
| Page | `/inference/` (Product with real `offers` built from `INFERENCE_SKUS`) |
| Warnings | Missing `aggregateRating`, missing `review` (non-critical) |
| Other Product markup | `/products/` emits an `ItemList` of 5 Product/Service items with name, description and url but no `offers` (deliberately, until there is a payment flow). Google does not count these, which is fine |

Both warnings only mean the page is not eligible for star ratings in results. Google's rules forbid self-written or made-up ratings, so the correct action is **nothing** until there are genuine customer reviews shown on the page. If real reviews arrive later, add them to the visible page and the JSON-LD together. Optional polish for the one valid item: add `brand` (wAIbi-sabi) and an `image` if they are missing; both are recommended fields.

## 3. AI features (Generative AI features performance export)

| Metric | Value |
|---|---|
| Impressions | 21 (7, 8, 6 on 30 Nov, 1 Dec, 2 Dec) |
| Clicks | 0 |
| Pages | 16 (15 articles plus `/news/2026-08/`) |
| Top page | `/blog/musk-yc-ai-startup-school-talk/` (4) |
| Countries | India 8, US 3, Japan 2, 8 others 1 each |
| Devices | Desktop 14, mobile 6, tablet 1 |

This is three days of data, so treat it as a signal that the site is eligible, not as a trend. The companion doc compares these 16 pages with 16 posts that got no impressions. The main difference is **age**: every article with impressions was published on or before 17 Nov; posts from 19 Nov onward have not had time. Article structure (TL;DR first, Sources section, lists) is already the same across both groups. Smaller differences worth repeating: named companies or people in the title, 1 to 2 question-style H2s, and 1,600 to 2,300 words for technical and case-study posts.

Zero clicks at 21 impressions is normal; AI Overviews cite many sources and few get clicked. Re-check this report in four weeks with the date range set to 28 days.

## What to do, in order

1. **Owner:** open "Crawled - currently not indexed" in Search Console and note the 9 URLs (2 minutes). If they are mostly `/tracker/claim/` pages, the fix below is confirmed.
2. **Build:** enrich the tracker claim template (scope above). Needs the owner's go-ahead.
3. **Owner:** turn off Cloudflare Email Address Obfuscation.
4. **Owner:** confirm `https://janmejai.in/sitemap-index.xml` is submitted for the domain property, since Google knows only 183 of 253 sitemap URLs.
5. **Nothing to do:** the 16 redirects and the two Product snippet warnings.
6. **In four weeks:** re-export the AI features report and compare against this one.

## Update, same day: what Search Console listed, and what was done

**The 16 "Page with redirect" URLs.** 15 are `https://janmejai.in/?piece=<slug>` and one is `http://janmejai.in/`. The `?piece=` URLs came from the "find it in the bowl" link at the end of every article (`Post.astro`), so the section above was wrong to call them all harmless variants. Fixed: the link is now `/#bowl`, and the homepage still handles old `?piece=` links.

**The 9 "Crawled - currently not indexed" URLs.** 4 tracker claim pages (`agent-memory-filesystem`, `gartner-agentic-ai-cancellations-2027`, `nvidia-speculative-decoding-agents`, `handshake-ai-2000-per-rl-task`), `/inference/read/`, 3 recent posts (`agent-benchmark-design-cs329z`, `bm25-to-agentic-rag-cs329z`, `code-with-claude-london-2026-routines-advisor`) and `/rss.xml`. The feed is expected not to be indexed. The recent posts are probably just new. Fixed: the claim template now renders 300+ words per page.

**Sitemap.** `sitemap-index.xml` was submitted on 29 Nov and last read on 3 Dec, with 247 pages discovered. The gap between the 183 pages Google knows and the sitemap is crawl pace, not a missing submission.

**Cloudflare.** Email Address Obfuscation was turned off for janmejai.in, and live pages no longer contain `/cdn-cgi/l/email-protection` links.

**Next:** after this deploys, press "Validate fix" on both reasons in Search Console.
