---
title: 'Etsy AI Autopsy: 3-Tier Distillation and 10ms Search'
description: 'Etsy distilled o3 into Qwen 3 VL 4B and a BERT student under 10ms, lifting relevant search results from 58% to 62% while cutting live-query LLM cost.'
pubDate: 2026-12-17
publishedAt: '2026-12-17T21:07:42.596Z'
track: case-studies
question: 'How do you run LLM-grade search relevance on 100M+ listings under 10ms without blowing up inference spend?'
heroImage: '../../assets/art/etsy-three-tier-distillation-search-autopsy-light.webp'
heroImageDark: '../../assets/art/etsy-three-tier-distillation-search-autopsy-dark.webp'
heroAlt: 'Three shrinking rectangular stages move left to right from a tall offline reasoning frame to a medium teacher grid to a compact moss-accented live search bar, beside a mismatched indicator bar marking lower engagement.'
readingTime: '8 min read'
notionId: '439ced67-050a-8117-997a-f8bd42e35d8e'
---
<div class="tldr">

## Executive TL;DR

- Etsy built a three-tier cascaded distillation pipeline that starts with an `o3` annotator in `LangGraph`, fine-tunes `Qwen 3 VL 4B` for daily offline batch scoring via `vLLM`, and distills down to a two-tower `BERT` student adding under 10 milliseconds to live search ([Etsy Search Relevance](https://www.etsy.com/codeascraft/how-etsy-uses-llms-to-improve-search-relevance)).
- Between August and October 2025, the framework lifted the share of fully relevant search listings from 58% to 62% across a marketplace of more than 100 million items, where 89% of sellers are businesses of one ([Etsy Search Relevance](https://www.etsy.com/codeascraft/how-etsy-uses-llms-to-improve-search-relevance)).
- A companion attribute-extraction pipeline routes JSON listing context across regions via `LiteLLM`, parses outputs through `Pydantic` dataclasses, and raised complete attribute coverage in target categories from 31% to 91% ([Etsy Vast Inventory](https://www.etsy.com/codeascraft/understanding-etsyas-vast-inventory-with-llms)).
- Live experiments exposed a counterintuitive failure mode: engagement metrics often decline even when semantic relevance improves, forcing Etsy to separate uniform relevance boosts from query-dependent ranking ([Etsy Search Relevance](https://www.etsy.com/codeascraft/how-etsy-uses-llms-to-improve-search-relevance)).
- Financially, Etsy paired those ranking and inventory investments with $692.5 million in Q3 2026 continuing-operations revenue (up 10.9% year over year), $2.6 billion in marketplace GMS (up 8.8% year over year), and $210 million in Adjusted EBITDA at a 30.4% margin ([Etsy Q3 2026 Release](https://investors.etsy.com/news-events/press-releases/detail/229/etsy-inc-reports-third-quarter-2026-results), [Etsy Q3 2026 Call](https://www.fool.com/earnings/call-transcripts/2026/10/28/etsy-etsy-q3-2026-earnings-call-transcript/)).

</div>

## 1. The Deployment

Standard e-commerce retailers map millions of products to global SKUs and manufacturer spec sheets. Etsy cannot. Its marketplace holds more than 100 million handmade, vintage, and customized items listed by more than 5 million sellers, many of which lack SKU numbers or structured attributes ([Etsy Vast Inventory](https://www.etsy.com/codeascraft/understanding-etsyas-vast-inventory-with-llms)). Most seller fields are optional to keep listing friction low, so critical facts like material, style, or exact dimensions sit buried in free-text descriptions or listing photos. In one published example, an item that looked like a t-shirt in a quick glance was actually a porcelain sculpture ([Etsy Vast Inventory](https://www.etsy.com/codeascraft/understanding-etsyas-vast-inventory-with-llms)).

Calling a frontier multimodal LLM inside the live search path for 100 million listings fails immediately on both latency and unit economics. Etsy solved the problem with two connected offline-to-online pipelines: one that extracts structured catalog attributes, and a three-tier distillation stack that turns expensive LLM relevance judgments into sub-10ms online scores.

The search relevance request and training path runs in five steps:

1. Two Etsy admins independently label a stratified and targeted sample of query-listing pairs from search logs into three classes: `Relevant`, `Partially relevant`, or `Irrelevant`. Ties and evolving definitions (such as how `"face masks"` shifted from costume masks pre-2020 to protective masks post-2020) are resolved through ongoing guideline review ([Etsy Search Relevance](https://www.etsy.com/codeascraft/how-etsy-uses-llms-to-improve-search-relevance)).
1. An offline LLM annotator runs few-shot chain-of-thought prompting on OpenAI's `o3` model orchestrated in `LangGraph`, consuming query text plus listing titles, images, descriptions, attributes, variations, and extracted entities. Etsy uses self-consistency sampling and validates the annotator against the human-labeled golden set ([Etsy Search Relevance](https://www.etsy.com/codeascraft/how-etsy-uses-llms-to-improve-search-relevance)).
1. Etsy uses supervised fine-tuning to distill those `o3` labels into a smaller teacher model, `Qwen 3 VL 4B`. Served via `vLLM`, the teacher evaluates millions of query-listing pairs offline every day for monitoring and A/B test readouts ([Etsy Search Relevance](https://www.etsy.com/codeascraft/how-etsy-uses-llms-to-improve-search-relevance)).
1. Because `Qwen 3 VL 4B` is still too slow for live search serving, Etsy distills the teacher into a lightweight, `BERT`-based two-tower student model that adds less than 10 milliseconds of latency to real-time search ([Etsy Search Relevance](https://www.etsy.com/codeascraft/how-etsy-uses-llms-to-improve-search-relevance)).
1. In production search, the student model feeds four integration points: post-retrieval filtering to drop irrelevant listings before ranking, feature enrichment for the downstream ranker, loss weighting during ranker training, and heuristic relevance boosting on final returned results ([Etsy Search Relevance](https://www.etsy.com/codeascraft/how-etsy-uses-llms-to-improve-search-relevance)).

Upstream of search, Etsy's inventory extraction pipeline runs in parallel: each listing is serialized into a JSON context string containing titles, descriptions, images, domain-expert few-shot examples, taxonomy rules, and category-specific instructions ([Etsy Vast Inventory](https://www.etsy.com/codeascraft/understanding-etsyas-vast-inventory-with-llms)). Requests fan out in parallel across regions through `LiteLLM` to eliminate single-region cloud bottlenecks. Responses are parsed into `Pydantic` dataclasses enforcing both type safety and custom business-logic checks before export to filestores, database tables, and the search index.

## 2. The Balance Sheet

Search relevance and attribute coverage show up directly in Etsy's take rate, buyer retention, and operating margins. Following the sale of Depop to eBay on July 30, 2026 (bringing in approximately $1.4 billion in cash consideration and $2.5 billion in quarter-end cash and investments), Etsy reports its core marketplace as continuing operations ([Etsy Q3 2026 Call](https://www.fool.com/earnings/call-transcripts/2026/10/28/etsy-etsy-q3-2026-earnings-call-transcript/), [Etsy Financial Information](https://investors.etsy.com/financial-information)).

| Metric (Continuing Operations: Etsy Marketplace) | Q3 2026 | YoY / Status |
| --- | --- | --- |
| Gross Merchandise Sales (GMS) | $2.6B | +8.8% YoY |
| Revenue | $692.5M | +10.9% YoY |
| Revenue take rate | 26.2% | +50 bps YoY |
| Net income | $114M | +$9M YoY |
| Non-GAAP Adjusted EBITDA | $210M | +14.6% YoY (30.4% margin) |
| Net cash from operating activities | $242.9M | Continuing operations |
| Cash and investments (Sep 30, 2026) | $2.5B | Includes Depop sale proceeds |
| Share repurchases (Q3 2026) | $394.6M | Capital return |

On the Q3 2026 earnings call, Etsy credited expanding buyer profiles (now powering personalized feeds, recommendations, and owned marketing for four out of five active buyers) and discovery improvements with helping push buyer growth positive for the first time in two years, lifting GMS per active buyer by 3.9% year over year ([Etsy Q3 2026 Call](https://www.fool.com/earnings/call-transcripts/2026/10/28/etsy-etsy-q3-2026-earnings-call-transcript/)).

Etsy did not disclose raw dollar bills for its `o3` annotator tokens or `vLLM` GPU clusters, nor did it publish a direct dollar-per-query comparison against manual labeling. Instead, the engineering posts report the operational substitution curve:

| Pipeline Layer | Model & Runtime | Production Role | Published Metric |
| --- | --- | --- | --- |
| Tier 1: Annotator | `o3` in `LangGraph` (few-shot CoT) | Golden-aligned offline label generation | Too costly for recurrent daily scale |
| Tier 2: Teacher | Fine-tuned `Qwen 3 VL 4B` via `vLLM` | Daily offline eval & A/B test scoring | Millions of query-listing pairs/day |
| Tier 3: Student | Two-tower `BERT` | Live search filtering, features & boosting | Under 10ms added latency; 58% to 62% relevant |
| Attribute Extraction | Parallel LLMs via `LiteLLM` + `Pydantic` | Structured attribute backfill | 31% to 91% coverage in target categories |

Keeping `o3` strictly out of the live serving path matters because Etsy's marketplace revenue per GMS dollar is bounded by its 26.2% take rate. Running frontier reasoning models at search-query frequency would eat into a 30.4% Adjusted EBITDA margin, whereas paying for `o3` once to train a 4B teacher and a sub-10ms `BERT` student turns variable per-query token burn into a fixed offline batch expense.

## 3. The Edge Cases and Breakages

Etsy's engineering posts are unusually candid about where LLM-driven search and attribute pipelines broke down or produced counterintuitive behavior.

- **The relevance-vs-engagement paradox:** In online A/B experiments, Etsy reported that engagement metrics often decline even as semantic relevance improves, a pattern also observed by other e-commerce platforms ([Etsy Search Relevance](https://www.etsy.com/codeascraft/how-etsy-uses-llms-to-improve-search-relevance)). Historically, click-heavy ranking rewards popular listings over exact matches. Applying a uniform relevance boost across all query types can penalize high-converting popular items on exploratory queries, pushing Etsy toward adaptive per-query-type strategies.
- **Human ground-truth errors:** Third-party human annotators made systematic mistakes when labeling thousands of listings at scale. In one documented light-fixture example, a human labeler recorded a width of `1/2 inch` when the listing actually specified `5.5 inches`, which the LLM extracted correctly ([Etsy Vast Inventory](https://www.etsy.com/codeascraft/understanding-etsyas-vast-inventory-with-llms)). Etsy shifted to LLM-generated "silver labels" reviewed by internal domain experts rather than trusting raw crowd labels as ground truth.
- **Silent drift and pipeline halts:** Third-party LLM endpoints fail from transient errors, quota exhaustion, safety filters, permissions issues, or quiet model degradation. Etsy logs sampled traces to `HoneyComb`, alerts on error-rate spikes, and runs a pre-production benchmark sample against ground truth before batch inference. If precision or recall deviates significantly from baseline, the pipeline terminates automatically ([Etsy Vast Inventory](https://www.etsy.com/codeascraft/understanding-etsyas-vast-inventory-with-llms)).
- **Operational complexity and retrieval blind spots:** Maintaining three separate models (`o3`, `Qwen 3 VL 4B`, and `BERT`) adds engineering overhead, and the team noted plans to simplify or merge tiers ([Etsy Search Relevance](https://www.etsy.com/codeascraft/how-etsy-uses-llms-to-improve-search-relevance)). In addition, the student model only enters at post-retrieval filtering; irrelevant items still compete for recall slots upstream in retrieval, and binary/three-class labels miss finer distinctions like complements versus substitutes.
- **Domain and temporal shift:** Off-the-shelf models misread Etsy-specific vocabulary and evolving buyer intent (`"face masks"` pre-2020 versus post-2020), requiring ongoing dual-admin human tie-breaking and guideline revisions to keep the `o3` judge anchored ([Etsy Search Relevance](https://www.etsy.com/codeascraft/how-etsy-uses-llms-to-improve-search-relevance)).

## 4. The Reusable Blueprint

Four patterns from Etsy's production stack transfer directly to engineering leaders operating large-scale search, recommendation, or catalog-enrichment systems.

1. **Put frontier reasoning models offline and distill into your latency budget.** Never pay frontier-LLM latency or token prices inside a hot request path when a three-tier cascade (`o3` annotator to `Qwen 3 VL 4B` teacher to `BERT` two-tower student) can deliver the same intent signal in under 10ms ([Etsy Search Relevance](https://www.etsy.com/codeascraft/how-etsy-uses-llms-to-improve-search-relevance)).
1. **Audit your human labelers before blaming the model.** At scale, vendor annotators misread dimensions and product details. Use domain-expert reviews over LLM-generated silver labels, track row-level annotator disagreement, and treat labeling guidelines as living documents ([Etsy Vast Inventory](https://www.etsy.com/codeascraft/understanding-etsyas-vast-inventory-with-llms), [Etsy Search Relevance](https://www.etsy.com/codeascraft/how-etsy-uses-llms-to-improve-search-relevance)).
1. **Gate batch inference on ground-truth canaries, not HTTP status codes.** An LLM API returning `200 OK` can still drift after a silent vendor update. Sample traces in observability tooling (`HoneyComb`), route across regions (`LiteLLM`), validate schemas (`Pydantic`), and auto-abort batch runs when precision or recall drops below baseline ([Etsy Vast Inventory](https://www.etsy.com/codeascraft/understanding-etsyas-vast-inventory-with-llms)).
1. **Watch engagement and relevance together in A/B tests.** Pure semantic relevance does not automatically maximize clicks or conversion, because exploratory buyers sometimes prefer popular adjacent items. Measure both metrics side by side before rolling out uniform relevance boosts ([Etsy Search Relevance](https://www.etsy.com/codeascraft/how-etsy-uses-llms-to-improve-search-relevance)).

## Sources

- [How Etsy Uses LLMs to Improve Search Relevance](https://www.etsy.com/codeascraft/how-etsy-uses-llms-to-improve-search-relevance): three-tier `o3` / `Qwen 3 VL 4B` / `BERT` distillation stack, `<10ms` added latency, `58% -> 62%` relevant listing lift, `face masks` domain shift, and engagement-vs-relevance drop observation.
- [Understanding Etsy's Vast Inventory with LLMs](https://www.etsy.com/codeascraft/understanding-etsyas-vast-inventory-with-llms): `LiteLLM` multi-region routing, `Pydantic` validation, `HoneyComb` tracing, silver labels, baseline-drift auto-abort gate, and `31% -> 91%` attribute coverage in target categories.
- [Etsy, Inc. Reports Third Quarter 2026 Results](https://investors.etsy.com/news-and-events/press-releases/detail/229/etsy-inc-reports-third-quarter-2026-results): official Q3 2026 earnings release referencing continuing operations post-Depop divestiture.
- [Financial Information - Etsy Investor Relations](https://investors.etsy.com/financial-information): Q3 2026 KPIs ($2.6B GMS +8.8% YoY, $692M revenue +10.9% YoY, 26.2% take rate, $114M net income, $210M Adjusted EBITDA at 30.4% margin).
- [Etsy (ETSY) Q3 2026 Earnings Call Transcript](https://www.fool.com/earnings/call-transcripts/2026/10/28/etsy-etsy-q3-2026-earnings-call-transcript/): $2.5B cash and investments, $242.9M operating cash flow, $394.6M Q3 share repurchases, buyer growth turning positive, and Depop sale context.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Etsy compresses expensive frontier reasoning down three tiers into a tiny live search gate under 10ms, while a small mismatched block marks the relevance-versus-engagement drop observed in live experiments.
- Geometry: Three aligned vertical stages step down in height from left to right: a tall outer `o3` frame feeding a medium `Qwen` grid served offline, which compresses into a compact low-height moss-accented two-tower student bar on the right connected by dashed routing hairlines.
- Accent: {{moss}}
- Deliberate imperfection: Beside the final aligned relevance bar on the right, a paired engagement indicator bar tilts slightly lower with an open gap, representing online experiments where clicks fell even as semantic relevance rose.
-->
