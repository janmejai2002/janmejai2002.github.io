# Click-through fixes — queries we already rank for (2026-12)

Bing Webmaster served the site **185 impressions and 6 clicks over 94 days** (2026-08-27 → 2026-11-28, committed at `docs/telemetry/baseline/2026-11-30-bing-github-io.json`, aggregated with node, not by eye). The fixture holds 134 query rows covering 120 distinct queries; 162 impressions carry a query string and 23 arrive with an empty one. The eight clusters below carry **134 impressions and 4 of the 6 clicks**, and six of the eight share one diagnosis: the page already ranks at position 1–5, the title never uses the words the searcher typed, and nobody clicks. This file rewrites the title, meta description and opening answer for those eight pages, one diagnosis each, with every count printed. It does not touch code or artwork, and on the one page that already earns clicks it changes only the head.

## The ranked opportunity table

| # | Query cluster | Impressions | Clicks | Avg position | Landing page | Diagnosis | Status |
|---|---|---|---|---|---|---|---|
| 1 | uber text to sql / querygpt | 64 | 4 | 5.45 | `/blog/uber-querygpt-text-to-sql-case-study/` | title does not match the query wording | Applied in repo (2026-12-01; verified 2026-12-20; Notion sync unverified) |
| 2 | ai temperature / randomness | 24 | 0 | 6.88 | `/blog/what-is-temperature-in-ai/` | title does not match the query wording | Applied in repo (2026-12-01; verified 2026-12-20; Notion sync unverified) |
| 3 | mcp stateless sessions | 19 | 0 | 5.84 | `/blog/mcp-stateless-spec-2026-migration-guide/` | title does not match the query wording | Applied in repo (2026-12-01; verified 2026-12-20; Notion sync unverified) |
| 4 | claude cache across tiers | 13 | 0 | 4.85 | `/blog/claude-model-tiers-opus-sonnet-haiku/` | the page answers a different intent | Applied in repo (2026-12-01; verified 2026-12-20; Notion sync unverified) |
| 5 | mckinsey billable hours | 6 | 0 | 6.33 | `/blog/mckinsey-outcome-based-pricing-billable-hour/` | title does not match the query wording | Applied in repo (2026-12-01; verified 2026-12-20; Notion sync unverified) |
| 6 | feynman loop in a prompt | 3 | 0 | 3.00 | `/blog/feynman-technique-prompt-engineering-mental-models/` | the answer is not in the first 60 words | Applied in repo (2026-12-01; verified 2026-12-20; Notion sync unverified) |
| 7 | block / goose champions | 3 | 0 | 5.67 | `/blog/block-ai-champions-program-goose/` | title does not match the query wording | Applied in repo (2026-12-01; verified 2026-12-20; Notion sync unverified) |
| 8 | agent memory filesystem | 2 | 0 | 2.50 | `/blog/agent-memory-filesystem/` | title does not match the query wording | Applied in repo (2026-12-01; verified 2026-12-20; Notion sync unverified) |

Positions are impression-weighted from the per-query rows (`AvgImpressionPosition × Impressions ÷ Impressions`) across all dates. The same fixture's page rows agree to within two impressions: uber page 65 imp / 4 clk / 5.34, temperature page 26 / 0 / 6.81, MCP page 18 / 0 / 5.78, Claude tiers page 12 / 0 / 5.17. The fixture has no query→page join, so the mapping above is by slug.

**Near-miss, deliberately not in the eight:** `/unstop-mcp/` holds 5 impressions at position 4.40 with 0 clicks, and it is a static Astro page, not Notion-generated — it cannot be fixed through the fields below. Its H1 also renders as "Search Unstopfrom inside Claude" (missing space) and its title drops the phrase "unstop mcp" entirely. That is a code fix for a later session, not this file.

### Where each field lives (so the fix actually lands)

- **Title** → the Article Production row's page title (`Name`). `publish-article.mjs:125` reads `plain(p.Name?.title)`.
- **Meta Description** → not a database column. It is the `Meta description: …` line in the opening quote/callout at the top of the page body, parsed by `site/scripts/lib/header.mjs` and consumed at `publish-article.mjs:166`. Editing a property will do nothing.
- **Reader Question** → the `Reader Question` rich-text property on the row (capped at 120 by `content.config.ts`).
- **Direct answer** → the first bullet of the `## Executive TL;DR` block in the page body. It cannot go *above* that block: `rules.mjs` fails any draft that does not open with `<div class="tldr">` (`G-TLDR`). The first TL;DR bullet is what renders as the page's opening line directly under the H1, so it is both gate-legal and the right place for it.
- **One caveat that matters:** `publish-article.mjs:131` skips any Notion page whose `notionId` is already in the repo, so editing Notion alone will **not** rewrite a published page. Apply the edit in Notion (the authority) and mirror the same three strings into the post's frontmatter and first bullet in the same commit, or the two will drift.
- **Title budget is HTML-escaped, not raw.** `components/SEO.astro` (`fitTitle`, capped at 70) counts an apostrophe as `&#39;` — five characters. A 67-character title with one apostrophe in it renders truncated: `/blog/block-ai-champions-program-goose/` currently ships as `Block&#39;s AI Champions Program: How 50 Engineers scaled AI…`. Every proposed title below is counted both raw and escaped, and all are free of apostrophes for that reason.

## Fix 1 — uber text to sql / querygpt

- Queries: `uber text to sql` (8 imp, 1 click, pos 3.6), `uber querygpt` (8 imp, 0 clicks, pos 8.1), `text to sql uber paper` (3 imp, pos 4.0), `uber text sql` (2 imp, pos 3.0), `uber text to sql structured data llm` (2 imp, pos 2.0); 40 queries total, 64 impressions, 4 clicks.
- Landing page: `https://janmejai.in/blog/uber-querygpt-text-to-sql-case-study/`
- Current title (65 chars): `Uber's QueryGPT: text-to-SQL that scopes the schema before asking`
- Proposed title (68 chars): `Uber text to SQL: how QueryGPT picks the tables before it writes SQL`
- Current meta description (153 chars): `Uber's QueryGPT turns plain-English questions into SQL by narrowing the schema first. What Uber actually published, and what transfers to your data team.`
- Proposed meta description (149 chars): `Uber text to SQL in production: QueryGPT routes each question to 7 vetted tables and 20 sample queries, cutting query authoring from 10 minutes to 3.`
- Proposed Reader Question (94 chars): `What did Uber's QueryGPT actually build for text to SQL, and how accurate is it in production?`
- Direct answer paragraph to place under the H1 (50 words): `Uber's QueryGPT turns plain-English questions into SQL by narrowing the problem first: an intent agent routes each question to a curated workspace of seven core tables and twenty sample queries, not Uber's whole warehouse. Uber reports query authoring dropping from about ten minutes to three, and publishes no accuracy rate.`
- Why: this is the only article on the site that has ever earned a click, and it still converts badly where it ranks best. On 2026-11-20 the cluster collected 9 impressions at an average position of 3.6 and produced zero clicks; seven of the ten sampled weeks did the same. The title spends its first 17 characters on `Uber's QueryGPT:` — an internal product name most of the 40 queries never use — then writes `text-to-SQL` hyphenated and mid-sentence. The exact string `Uber text to SQL` — the top query, 8 impressions on its own — appears nowhere in the title. The four clicks that did happen came at positions 5, 2, 9 and 2, and the three of those four queries that name `uber` plus `sql` or `querygpt` outright (`uber text to sql`, `case study uber text to sql`, `uber text to sql eval`) are the ones this rewrite is modelled on.
- Apply in Notion field: Title, Meta Description, Reader Question.
- Status: Applied in `site/src/content/blog/uber-querygpt-text-to-sql-case-study.md` (`af2e6dc` / `9cece7b`, 2026-12-01; verified 2026-12-20; title 68/70, meta 149/160, question 94/120). Notion mirror sync unverified (`NOTION_TOKEN` unavailable in worker).

## Fix 2 — ai temperature / randomness

- Queries: `what is temperature 0 ai` (2 imp, pos 7.0), `ai temperature` (2 imp, pos 6.0), `randomness dial means` (2 imp, pos 8.0), `meaning of ai temperature` (1 imp, pos 10.0), `in ai, what does temperature actually change?` (1 imp, pos 3.0), `what is ai temperature and greedy` (1 imp, pos 4.0); 21 queries total, 24 impressions, 0 clicks.
- Landing page: `https://janmejai.in/blog/what-is-temperature-in-ai/`
- Current title (57 chars): `What AI Temperature Really Does (And Why Zero Isn't Safe)`
- Proposed title (69 chars): `What is temperature in AI? Randomness, and why 0 is not deterministic`
- Current meta description (153 chars): `Temperature controls how predictable an AI's output is — but setting it to zero doesn't guarantee the same answer twice. Here's the mechanism, explained.`
- Proposed meta description (160 chars): `AI temperature scales how randomly a model picks each token. At 0 it always takes the likeliest token, yet identical prompts can still return different answers.`
- Proposed Reader Question (84 chars): `What does AI temperature actually change, and is temperature 0 really deterministic?`
- Direct answer paragraph to place under the H1 (52 words): `Temperature is a dial that scales randomness at the token level. Higher values flatten the probability distribution so less likely words can be chosen; lower values sharpen it. At temperature 0 the model is greedy, always taking the likeliest next token, yet identical inputs can still return different outputs across API calls.`
- Why: 26 impressions, zero clicks, and ten of the 21 queries are definition questions — `meaning of`, `what is`, `jelentese`, `what does temperature actually change` — with the rest asking what a given value produces. The title answers none of them; it makes a claim instead ("And Why Zero Isn't Safe"), and the words `what`, `explained` and `setting` appear nowhere in it, so there is nothing for Bing to bold against `what is temperature 0 ai`. The body contains the answer but buries it behind a metaphor ("Temperature is a dial") and never uses the word `greedy` that one query asks for by name.
- Apply in Notion field: Title, Meta Description, Reader Question.
- Status: Applied in `site/src/content/blog/what-is-temperature-in-ai.md` (`af2e6dc` / `9cece7b`, 2026-12-01; verified 2026-12-20; title 69/70, meta 160/160, question 84/120). Notion mirror sync unverified (`NOTION_TOKEN` unavailable in worker).

## Fix 3 — mcp stateless sessions

- Queries: `mcp sessions removed` (1 imp, pos 1.0), `mcp spec no sessions` (1 imp, pos 1.0), `mcp remove protocol-level sessions mcp-session-id 2026 stateless migration official` (1 imp, pos 2.0), `what is mcp-session-id is it depricated and how it affects power automate connection` (1 imp, pos 4.0), `mcp-session-id deprecated` (1 imp, pos 5.0), `does mcp use a session` (1 imp, pos 10.0); 18 queries total, 19 impressions, 0 clicks.
- Landing page: `https://janmejai.in/blog/mcp-stateless-spec-2026-migration-guide/`
- Current title (60 chars): `MCP Just Deleted Its Own Session Model. Here's What Changes.`
- Proposed title (67 chars): `MCP sessions removed: mcp-session-id is gone in the 2026-07-28 spec`
- Current meta description (133 chars): `MCP's July 2026 spec deleted sessions entirely. What breaks, what "stateless" actually means, and how to migrate a production server.`
- Proposed meta description (149 chars): `MCP sessions are removed in the 2026-07-28 spec: no Mcp-Session-Id header, no initialize handshake. What breaks, and the migration steps that matter.`
- Proposed Reader Question (90 chars): `Did the 2026-07-28 MCP spec remove sessions entirely, and what does mcp-session-id become?`
- Direct answer paragraph to place under the H1 (48 words): `The 2026-07-28 MCP spec removes protocol-level sessions and the initialize handshake. There is no Mcp-Session-Id header; every request carries its own protocol version and capabilities in _meta. Stateless describes the protocol core, not your server, so any cross-call state becomes a handle you mint and pass back yourself.`
- Why: the strongest single data point in the fixture. The page ranks **number one** for `mcp sessions removed` and for `mcp spec no sessions`, and gets zero clicks on both, because the title chooses a magazine register — "Just Deleted Its Own Session Model" — over the four tokens the searcher typed. It contains no `mcp-session-id`, no `stateless`, no `spec`, no date. The meta description is the shortest of the eight at 133 characters and so the least of the snippet budget is used. The body already carries the exact dates, SEP numbers and header names the queries want; none of them reach the SERP.
- Apply in Notion field: Title, Meta Description, Reader Question.
- Status: Applied in `site/src/content/blog/mcp-stateless-spec-2026-migration-guide.md` (`af2e6dc` / `9cece7b`, 2026-12-01; verified 2026-12-20; title 67/70, meta 149/160, question 90/120). Notion mirror sync unverified (`NOTION_TOKEN` unavailable in worker).

## Fix 4 — claude cache across tiers

- Queries: `sonnet vs opus cache` (1 imp, pos 1.0), `can sonnet use haiku cache` (1 imp, pos 1.0), `if i change model from sonnet to haiku, will my cache prompt still be available?` (1 imp, pos 3.0), `why cant sonnet use the cache that haiku already has` (1 imp, pos 5.0), `sonnet cache reads vs opus cache reads` (2 imp, pos 4.0), `can we cache a claude haiku model?` (1 imp, pos 9.0); 11 queries total, 13 impressions, 0 clicks.
- Landing page: `https://janmejai.in/blog/claude-model-tiers-opus-sonnet-haiku/`
- Current title (61 chars): `Opus vs Sonnet vs Haiku: What Caching Changes About Tier Cost`
- Proposed title (63 chars): `Can Sonnet use a Haiku prompt cache? What actually carries over`
- Current meta description (150 chars): `Picking a Claude tier isn't just about capability. Here's how prompt caching's 5-minute clock and 1-hour option reshape what moving up actually costs.`
- Proposed meta description (157 chars): `Prompt caches are keyed to one model, so switching from Haiku to Sonnet starts cold. What carries over, what does not, and what the 5-minute clock costs you.`
- Proposed Reader Question (88 chars): `If I switch from Haiku to Sonnet, can Sonnet reuse the prompt cache Haiku already wrote?`
- Direct answer paragraph to place under the H1 (52 words): `A prompt cache belongs to one model. The same prefix sent to Haiku and then to Sonnet is two separate entries, so the second tier starts cold and pays the cache write again. Within a model the entry lasts five minutes, refreshed free on each hit, or one hour at extra cost.`
- Why: three of the eleven queries ask the same narrow question almost word for word — `can sonnet use haiku cache`, `why cant sonnet use the cache that haiku already has`, `if i change model from sonnet to haiku, will my cache prompt still be available?` — and the page opens by telling the reader that question is the wrong one to ask ("often optimizing the wrong variable"). It never answers it: the only cross-tier statement in the body is that the discount percentage is the same across Opus, Sonnet and Haiku. Position 1 for two of those queries with zero clicks is what a snippet that answers a different question looks like. This is the one fix that needs new copy in the body as well as a new title, because the requested answer is genuinely absent.
- Apply in Notion field: Title, Meta Description, Reader Question.
- Status: Applied in `site/src/content/blog/claude-model-tiers-opus-sonnet-haiku.md` (`af2e6dc` / `9cece7b`, 2026-12-01; verified 2026-12-20; title 63/70, meta 157/160, question 88/120). Notion mirror sync unverified (`NOTION_TOKEN` unavailable in worker).

## Fix 5 — mckinsey billable hours

- Queries: `mckinsey ends billable hours` (2 imp, pos 7.0), `mckinsey partner billable` (1 imp, pos 4.0), `mc kinsey keine billable hours mehr` (1 imp, pos 6.0), `mickinsey drops billable hour` (1 imp, pos 10.0), `how much of a mckinsey bonus is tied to billable hours …` (1 imp, pos 4.0); 5 queries total, 6 impressions, 0 clicks.
- Landing page: `https://janmejai.in/blog/mckinsey-outcome-based-pricing-billable-hour/`
- Current title (62 chars): `The Billable Hour Is Breaking at McKinsey. The Fix Is Messier.`
- Proposed title (68 chars): `McKinsey ends billable hours? What the 25% outcome-based shift means`
- Current meta description (151 chars): `About a quarter of McKinsey's fees are now tied to outcomes. What that contract actually contains, where attribution breaks, how buyers should respond.`
- Proposed meta description (158 chars): `A quarter of McKinsey's fees now come from outcome-based pricing, not hours. What the contract contains, where attribution breaks, and what buyers should ask.`
- Proposed Reader Question (100 chars): `McKinsey is moving off billable hours — what actually replaced them, and what does the contract say?`
- Direct answer paragraph to place under the H1 (53 words): `McKinsey has not ended the billable hour, but roughly a quarter of its global fees now come from outcome-based pricing, where the fee is tied to a measured result instead of hours worked. Straight strategy advice is under 20% of the firm's work. The shift predates AI, and AI is speeding it up.`
- Why: all five queries contain `billable`, four of them as `billable hours` or `billable hour` about a change in progress, and the title answers with a verdict instead: "The Billable Hour Is Breaking at McKinsey. The Fix Is Messier." It spends its second sentence on an opinion rather than the fact the query is asking for. One query is German, one misspells McKinsey, and both still land, which says the page is being found on the entity rather than the phrase. Volume is 6 impressions, so this fix is cheap rather than urgent, but the honest question mark matters: several searchers assume McKinsey has already ended the billable hour, and the page says a quarter of fees moved, not the model.
- Apply in Notion field: Title, Meta Description, Reader Question.
- Status: Applied in `site/src/content/blog/mckinsey-outcome-based-pricing-billable-hour.md` (`af2e6dc` / `9cece7b`, 2026-12-01; verified 2026-12-20; title 68/70, meta 158/160, question 100/120). Notion mirror sync unverified (`NOTION_TOKEN` unavailable in worker).

## Fix 6 — feynman loop in a prompt

- Queries: `feynman technique 2026 ai era latest application cases prompt engineering` (1 imp, pos 2.0), `llm prompt engineering techniques clear technical explanations feynman mental models` (1 imp, pos 3.0), `explanation of feynman loop in a prompt` (1 imp, pos 4.0); 3 queries total, 3 impressions, 0 clicks.
- Landing page: `https://janmejai.in/blog/feynman-technique-prompt-engineering-mental-models/`
- Current title (52 chars): `Applying the Feynman Technique to Prompt Engineering`
- Proposed title (68 chars): `The Feynman loop in a prompt: four steps, run as a prompting pattern`
- Current meta description (146 chars): `Prompt engineering has a mental-model problem, not a syntax problem. The Feynman Technique fixes it — with consulting, HR, and marketing examples.`
- Proposed meta description (155 chars): `The Feynman Technique as a prompt loop: explain it simply, find where the explanation goes vague, then prompt at that gap. With consulting and HR examples.`
- Proposed Reader Question (95 chars): `How do I run the Feynman technique as a loop inside a prompt instead of a one-shot explanation?`
- Direct answer paragraph to place under the H1 (46 words): `Run the Feynman Technique as a prompting loop: ask the model for a plain-language explanation, find the sentence where it goes vague or leans on an undefined term, then prompt again at that exact gap. Two or three passes surface more than one carefully worded prompt.`
- Why: all three queries sit at positions 2–4 and all three are asking for a procedure ("explanation of feynman loop in a prompt"), and the first sixty words of visible text deliver none of it — they are the article rail ("Break it apart", "On this piece", "Tsugi mends", "Small words. Big cracks.") followed by a paragraph about how the job changed between 2023 and 2026. The four steps appear as TL;DR bullets and again further down the body, but no opening sentence names them. The title also never uses the word `loop`, which is the one word all three queries share.
- Apply in Notion field: Title, Meta Description, Reader Question.
- Status: Applied in `site/src/content/blog/feynman-technique-prompt-engineering-mental-models.md` (`af2e6dc` / `9cece7b`, 2026-12-01; verified 2026-12-20; title 68/70, meta 155/160, question 95/120). Notion mirror sync unverified (`NOTION_TOKEN` unavailable in worker).

## Fix 7 — block / goose champions

- Queries: `is goose getting better for the block team` (1 imp, pos 9.0), `site.block.xyz 2025 goose engineering productivity cost ai` (1 imp, pos 6.0), `ai coding assistant pilot cohort champions adoption results engineering org` (1 imp, pos 2.0); 3 queries total, 3 impressions, 0 clicks.
- Landing page: `https://janmejai.in/blog/block-ai-champions-program-goose/`
- Current title (67 chars): `Block's AI Champions Program: How 50 Engineers scaled AI internally`
- Proposed title (64 chars): `Block Goose AI champions: did the program make engineers faster?`
- Current meta description (144 chars): `Block turned 50 engineers into AI champions and saw AI-authored code jump 69% — but its layoff-linked productivity claims don't hold up as well.`
- Proposed meta description (159 chars): `Block gave 50 engineers 30% of their week to make repos agent-ready. AI-authored code rose 69%, and the later layoff-linked productivity claims do not hold up.`
- Proposed Reader Question (100 chars): `Block gave 50 engineers time to make repos agent-ready — did Goose adoption actually speed teams up?`
- Direct answer paragraph to place under the H1 (50 words): `In August 2025 Block picked 50 engineers whose repos covered about 60% of its codebase and gave each 30% of their week to make that code legible to AI agents. Three months later AI-authored code was up 69%, self-reported time savings 37%, and automated pull requests 21x across those repos.`
- Why: two of the three queries name Goose, Block's coding agent, and the title names neither Goose nor `block.xyz`. The title also never reaches the SERP intact: at 67 raw characters with one apostrophe, `fitTitle` in `components/SEO.astro` sees 71 escaped characters, drops trailing words and appends an ellipsis, so Bing indexes `Block's AI Champions Program: How 50 Engineers scaled AI…` — the word `internally` is gone and the claim reads as unfinished. Removing the apostrophe is part of the fix, not cosmetics.
- Apply in Notion field: Title, Meta Description, Reader Question.
- Status: Applied in `site/src/content/blog/block-ai-champions-program-goose.md` (`af2e6dc` / `9cece7b`, 2026-12-01; verified 2026-12-20; title 64/70, meta 159/160, question 100/120). Notion mirror sync unverified (`NOTION_TOKEN` unavailable in worker).

## Fix 8 — agent memory filesystem

- Queries: `benchmarking ai agent memory: is a filesystem all you need?` (1 imp, pos 3.0), `agent memory filesystem knowledge notes trajectories manifests indexing folders runbook longmemeval` (1 imp, pos 2.0); 2 queries total, 2 impressions, 0 clicks.
- Landing page: `https://janmejai.in/blog/agent-memory-filesystem/`
- Current title (54 chars): `Your Agent's Memory Might Just Want to Be a Filesystem`
- Proposed title (60 chars): `Agent memory benchmark: files beat retrieval, 69.3% vs 48.5%`
- Current meta description (150 chars): `A UCLA benchmark put agent-memory designs head to head. The best pure-retrieval baseline scored 48.5%. A coding agent reading the raw files got 69.3%.`
- Proposed meta description (157 chars): `LongMemEval-V2 put agent-memory designs head to head: pure retrieval averaged 48.5%, a coding agent reading plain files 69.3%, a documented filesystem 72.5%.`
- Proposed Reader Question (97 chars): `Is a filesystem all an agent needs for memory, or does retrieval actually beat it on a benchmark?`
- Direct answer paragraph to place under the H1 (46 words): `LongMemEval-V2, a UCLA benchmark from May 2026, asked memory systems 451 questions about web environments an agent had already worked in. Pure retrieval averaged 48.5%. A coding agent handed the same trajectories as plain files averaged 69.3%; with workflow docs, a manifest and helper scripts, 72.5%.`
- Why: at position 2–3 the page is a hedge where the query is a test — "is a filesystem all you need?" — and the title answers "Might Just Want to Be", dropping the benchmark name and the two numbers the searcher is asking for. Two impressions is too little to prove a CTR problem, so treat this as the cheapest experiment in the file rather than a diagnosis: if the title change moves nothing in four weeks, the topic is simply too thin in Bing and belongs in the "leave alone" pile.
- Apply in Notion field: Title, Meta Description, Reader Question.
- Status: Applied in `site/src/content/blog/agent-memory-filesystem.md` (`af2e6dc` / `9cece7b`, 2026-12-01; verified 2026-12-20; title 60/70, meta 157/160, question 97/120). Notion mirror sync unverified (`NOTION_TOKEN` unavailable in worker).

## What not to change

- **`/topics/ai-basics/`** — 2 impressions, 1 click, position 1.00. Joint-best CTR on the site, from the top slot, and nothing to gain from touching it.
- **`/business/`** — 2 impressions, 1 click, position 2.00. Same reason. Both of these are hub pages, not articles: they rank on head terms, they convert, and a rewrite would be the only thing that could break them.
- **The brand cluster** — `janmejai waibi sabi` (4 imp, 2 clicks, pos 2.0), `github janmejai 2002`, `janmejai singh`, `c janmejai`. 11 impressions, 2 clicks, and those two clicks are a third of the site total. Do not retitle the homepage, `/about/` or `/my_portfolio/` to chase the two zero-click brand queries; the people searching a name are looking for a profile, and no title change will turn a name search into an article read.
- **The body of the Uber post, especially the evaluation sections** — 4 of the site's 6 clicks live in this one page, one of them from position 9 (`querygpt uber github`) on a query that asks about the evaluation. Whatever is in that page already earns clicks from deep in the SERP. Fix the head (title, meta, opening line) and leave the accuracy and eval sections, the tables and the evidence grade alone.
- **The MCP post's headings and structure** — it holds position 1 for two separate queries. Change the title and the description only; do not rewrite the question-shaped H2s that are doing the ranking work.
- **The three pages under five impressions with no cluster worth fixing** — `/blog/ai-uncertainty-ghahramani-deepmind-podcast/` (2 imp, pos 3.5), `/blog/it-rules-2026-ai-takedown-compliance/`, `/blog/commonwealth-bank-ai-fraud-detection/`. One impression each week tells you nothing; retitling them now is guessing, and guessing while ranking is how a good position gets lost.
- **Slugs and canonicals, on all eight.** Every impression in this fixture is attached to the existing URL. A slug change is the one edit that can zero a page's history for weeks.
- **Any title with an apostrophe, unless it is counted escaped.** A `'` becomes `&#39;`, four characters more than the raw count, so a 67-character title with one apostrophe is emitted as 71 and `fitTitle` truncates it with an ellipsis. Every proposal above avoids apostrophes for exactly this reason, and all eight are within 70 raw and 70 escaped.

## Baseline caveat

This is **Bing only**. There is no Google data in it: Search Console returns 0 rows for the property, because the service account can only see `sc-domain:janmejai.in` and the site is served from `janmejai.in`, so the query report is empty rather than genuinely zero. Bing also indexes a small fraction of what Google does, which is why 94 days fits in 185 impressions and 6 clicks — and at that size one good week moves every number in this file. Treat the positions as the most trustworthy column, since the query rows and the page rows agree, and the CTRs as directional only. Re-run the aggregation after four weeks, and only keep a rewrite if the cluster's clicks move while its position holds; if position falls too, the title was carrying the ranking and should be reverted.
