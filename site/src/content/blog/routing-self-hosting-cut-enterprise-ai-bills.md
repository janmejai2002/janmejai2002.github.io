---
title: 'Routing and Self-Hosting Cut Enterprise AI Bills 50% to 98%'
description: 'Coinbase, DoorDash, DocuSign, and Revolut cut 2026 AI bills 50% to 98% via routing, caching, decoupled search, and self-hosted GPUs.'
pubDate: 2026-12-09
publishedAt: '2026-12-09T23:21:50.004Z'
track: business
question: 'How did Coinbase, DoorDash, and Revolut cut AI inference bills by 50% to 98% without hurting output quality?'
keywords:
  - enterprise AI cost reduction
  - LLM inference arbitrage
  - AI model routing ROI
  - self-hosted open-weight models
  - decoupled search grounding
heroImage: '../../assets/art/routing-self-hosting-cut-enterprise-ai-bills-light.webp'
heroImageDark: '../../assets/art/routing-self-hosting-cut-enterprise-ai-bills-dark.webp'
heroAlt: 'A geometric diagram of four descending cost bars connected by a stepped routing spine, with an oversized cracked top bar and the lowest routed bar highlighted in ochre.'
readingTime: '7 min read'
notionId: '431ced67-050a-81f2-92d1-ed96a55e2115'
---
<div class="tldr">

## Executive TL;DR

- Coinbase cut internal AI spending by nearly 50% while total token volume kept growing, defaulting execution tasks to open-weight GLM 5.2 and Kimi 2.7 and raising prompt cache hit rates from 5% to 60% ([ChainCatcher](https://www.chaincatcher.com/en/article/2273951)).
- DoorDash slashed search-provider grounding fees by over 98%, from USD 7.90 to USD 0.11 per 1,000 retail queries, by moving web retrieval out of model APIs into an MCP-compatible gateway ([AI Weekly](https://aiweekly.co/alerts/doordashs-dsg-gateway-cuts-llm-grounding-costs-by-98)).
- DocuSign processed over 1 million agreements daily while cutting AI processing costs 90% and lifting throughput 8x using specialized Azure models ([Analytics India Magazine](https://analyticsindiamag.com/ai-features/enterprises-got-serious-about-putting-ai-to-work-in-2026-14-deployments-that-prove-it)).
- Revolut moved roughly 2,000 engineers onto self-hosted GLM 5.3 across 56 Nvidia B200 GPUs at a blended cost near USD 0.30 per million tokens, roughly one-tenth of prior Anthropic and OpenAI spend ([i10X](https://i10x.ai/news/revolut-glm-self-hosted-2000-engineers)).

Enterprise AI budgets hit a predictable wall in 2026: teams that rolled out flagship coding and research models across every employee watched per-token invoices climb faster than measurable output. When finance teams responded with hard monthly spending caps, engineers simply stopped using the tools on complex work. Production disclosures from Coinbase, DoorDash, DocuSign, and Revolut show a different path: instead of rationing tokens, buyers cut unit costs 50% to 98% by treating inference as a multi-tier supply chain rather than a single vendor contract.

</div>

## The token rationing trap in 2026 AI budgets

When Revolut rolled out commercial coding agents at scale, heavy users were spending thousands of dollars a month without clear return metrics, prompting strict internal budgets ([daily.dev](https://daily.dev/posts/revolut-moves-about-2-000-engineers-to-self-hosted-glm-for-coding-xv3uxpqtr)). Caps control the invoice, but they also suppress adoption. Coinbase saw the same dynamic from the opposite side: 91% of its employees never hit their AI usage quota, yet overall spend was rising because every routine task defaulted to flagship commercial models ([ChainCatcher](https://www.chaincatcher.com/en/article/2273951)).

Tightening quotas penalizes the power users most likely to automate real workflows. The alternative is lowering the cost per million tokens and per search call so usage can expand without blowing up the P&L. After Revolut replaced metered commercial APIs with flat-capacity internal hosting, its internal charts showed roughly 60% faster coding time and 70% shorter lead time, though Revolut's AI operations lead David Abitbol noted at AI Engineer NYC that those figures coincide with the rollout and do not isolate the model swap from other engineering changes ([i10X](https://i10x.ai/news/revolut-glm-self-hosted-2000-engineers)).

## Four production levers that cut inference bills 50% to 98%

Across these four deployments, savings came from four distinct architectural moves rather than negotiating a slightly lower enterprise discount with a single frontier lab.

| Company | Primary lever | Measured cost impact | Operational or quality trade-off |
| --- | --- | --- | --- |
| Coinbase | Gateway routing, 60% prompt cache, GLM 5.2 / Kimi 2.7 defaults | Nearly 50% total AI spend cut while token volume grew ([ChainCatcher](https://www.chaincatcher.com/en/article/2273951)) | Frontier models kept for planning; Snowflake tests show GLM-5.2 can loop on edge cases ([KuCoin](https://www.kucoin.com/news/flash/coinbase-switches-to-chinese-ai-models-cuts-costs-by-half)) |
| DoorDash | Decoupled Search Grounding (DSG) MCP gateway + warm cache | Over 98% search fee cut, from USD 7.90 to USD 0.11 per 1K retail queries ([MarkTechPost](https://www.marktechpost.com/2026/11/30/doordash-decoupled-search-grounding-mcp-gateway/)) | Covers search fees only, not base inference; native search still beats DSG on FreshQA ([Netpy](https://blog.netpy.in/doordash-decoupled-search-grounding/)) |
| DocuSign | Specialized Azure models for agreement extraction | 90% cost cut and 8x throughput on 1M+ agreements/day ([Analytics India Magazine](https://analyticsindiamag.com/ai-features/enterprises-got-serious-about-putting-ai-to-work-in-2026-14-deployments-that-prove-it)) | Narrowly scoped to structured contract fields rather than open-ended reasoning ([Analytics India Magazine](https://analyticsindiamag.com/ai-features/enterprises-got-serious-about-putting-ai-to-work-in-2026-14-deployments-that-prove-it)) |
| Revolut | Self-hosted GLM 5.3 on 56 Nvidia B200 GPUs | ~90% cut (~USD 0.30/M blended vs. prior Anthropic/OpenAI bills) ([i10X](https://i10x.ai/news/revolut-glm-self-hosted-2000-engineers)) | Required heavy latency tuning; Claude and Codex kept for exceptions ([i10X](https://i10x.ai/news/revolut-glm-self-hosted-2000-engineers)) |

**1. Prompt caching and context hygiene.** Coinbase's fastest win required zero hardware purchases. By restructuring how its internal LibreChat client reuses conversation prefixes and instructing engineers to open fresh sessions per task, narrow file scope, and disable unused tools, Coinbase raised its prompt cache hit rate from 5% to 60% ([ChainCatcher](https://www.chaincatcher.com/en/article/2273951)). Reusing cached prefixes cuts redundant input-token billing immediately.

**2. Automated model routing.** Most enterprise tasks do not need a frontier reasoning model. Coinbase built a gateway that preprocesses incoming prompts and routes execution work to lower-cost open-weight defaults (`GLM 5.2` and `Kimi 2.7`) while keeping frontier models available for planning ([ChainCatcher](https://www.chaincatcher.com/en/article/2273951)). The price spread explains why: `GLM-5.2` prices at roughly USD 1.40 input and USD 4.40 output per million tokens, compared with USD 5 input and USD 25 output for `Claude Opus 4.7` or USD 5 and USD 30 for `GPT-5.5` ([KuCoin](https://www.kucoin.com/news/flash/coinbase-switches-to-chinese-ai-models-cuts-costs-by-half)). In Snowflake CEO Sridhar Ramaswamy's 103-task coding benchmark, `GLM-5.2` solved 66% versus `Claude Opus 4.7`'s 67%, though `GLM-5.2` had a lower first-attempt pass rate (47.6% versus 53.7%) and once burned 411 tool calls over 24 minutes before failing on a task Opus finished in 9 minutes with 49 calls ([KuCoin](https://www.kucoin.com/news/flash/coinbase-switches-to-chinese-ai-models-cuts-costs-by-half)).

**3. Decoupling search grounding from model APIs.** Bundled web search inside commercial LLM APIs carries steep markups, such as USD 35 per 1,000 grounded prompts on Gemini 2.5 or USD 14 per 1,000 search queries on Gemini 3.x after the free tier ([MarkTechPost](https://www.marktechpost.com/2026/11/30/doordash-decoupled-search-grounding-mcp-gateway/)). DoorDash pulled retrieval out into an MCP-compatible gateway supporting Serper, Bright Data, Firecrawl, Exa, and Tavily ([InfoQ](https://www.infoq.com/news/2026/11/doordash-decoupled-search/)). Across 7,988 retail queries, DoorDash hit 93.90% accuracy versus 93.40% for native Google search while dropping search fees from USD 7.90 to USD 0.11 per 1,000 queries ([MarkTechPost](https://www.marktechpost.com/2026/11/30/doordash-decoupled-search-grounding-mcp-gateway/)). A warm shared cache pushed reuse from 6.2% to 99.4%, cut latency 68% from 4,570 ms to 1,465 ms, and brought cached search cost down to USD 0.0045 per 1,000 queries ([InfoQ](https://www.infoq.com/news/2026/11/doordash-decoupled-search/)). DoorDash also turned retrieval depth into a tunable knob: lifting search results from two to six raised SimpleQA accuracy from 78.7% to 84.9%, while pushing to ten added only 0.6 points, making six results the practical cost-accuracy ceiling ([Netpy](https://blog.netpy.in/doordash-decoupled-search-grounding/)). The catch: native search still beat DoorDash's gateway on recency-sensitive `FreshQA` questions (72.6% versus 68.0% across five tested models) ([Netpy](https://blog.netpy.in/doordash-decoupled-search-grounding/)).

**4. Specialized models and self-hosting.** For high-volume structured extraction, DocuSign worked with Microsoft Azure to replace general-purpose calls with specialized agreement models, handling over 1 million documents a day at 90% lower cost and 8x throughput ([Analytics India Magazine](https://analyticsindiamag.com/ai-features/enterprises-got-serious-about-putting-ai-to-work-in-2026-14-deployments-that-prove-it)). At coding scale, Revolut went further by hosting `GLM 5.3` on 56 Nvidia B200 GPUs for ~2,000 engineers at ~USD 0.30 per million tokens ([i10X](https://i10x.ai/news/revolut-glm-self-hosted-2000-engineers)).

## The hidden operational bill behind self-hosting GPUs

Self-hosting looks irresistible on a per-token spreadsheet, yet Revolut's own disclosure shows why most buyers should treat it as the final rung rather than step one.

First, raw GPU allocation does not guarantee usable developer latency. Revolut had to tune its inference stack aggressively to hit sub-3-second time-to-first-token (because engineers complain around 5 seconds) and sustain roughly 200 tokens per second across 2,000 developers without buying more GPUs ([i10X](https://i10x.ai/news/revolut-glm-self-hosted-2000-engineers)). That requires dedicated ML systems talent that most mid-market IT teams do not have on payroll.

Second, self-hosting does not eliminate commercial API contracts. Revolut kept `Claude` and `Codex` available for hard edge cases and routed vision workloads elsewhere ([i10X](https://i10x.ai/news/revolut-glm-self-hosted-2000-engineers)). Meanwhile, committing to 56 B200 GPUs locks in fixed depreciation and power bills over a multi-year hardware cycle while open-weight model sizes and memory footprints shift every few quarters.

Third, adopting open-weight models originating from Chinese labs (`GLM` from Z.ai, `Kimi` from Moonshot AI) introduces procurement and compliance review. Enterprises in regulated finance or defense typically require hosting those weights strictly on Western cloud or on-premises infrastructure with zero external telemetry before security teams sign off.

## A procurement ladder for 2027 AI infrastructure

Treat inference cost optimization as a four-step sequence, stopping at the lowest rung that meets your unit-economics target:

1. **Enforce prompt caching and session hygiene first:** Audit cache hit rates across internal chat and coding clients, aiming for Coinbase's 60% benchmark before changing models.
1. **Deploy an internal routing gateway:** Separate planning calls from routine execution, defaulting routine traffic to lower-cost open-weight endpoints while preserving frontier models as an escalation path.
1. **Decouple retrieval from model billing:** If agents run heavy web or catalog lookups, move search behind a shared caching gateway rather than paying per-call native grounding markups, keeping native search only for strict real-time freshness queries.
1. **Self-host only above sustained cluster utilization:** Reserve dedicated GPU fleets like Revolut's 56-B200 setup for predictable, thousand-seat workloads with in-house inference engineers. Below that scale, a routed API stack pairing prompt caching with open-weight endpoints captures most of the 50% to 90% savings without hardware depreciation, idle-capacity waste, or latency firefighting.

## Sources

- [Coinbase: Has reduced AI spending by nearly 50% and is trying to default to adopting open weight models](https://www.chaincatcher.com/en/article/2273951): Brian Armstrong's disclosure on 50% spend reduction, 91% quota headroom, 5% to 60% cache hit rate, and GLM 5.2 / Kimi 2.7 routing.
- [Coinbase Switches to Chinese AI Models, Reduces Costs by 50%](https://www.kucoin.com/news/flash/coinbase-switches-to-chinese-ai-models-cuts-costs-by-half): Token pricing comparisons (GLM-5.2 vs. Claude Opus 4.7 and GPT-5.5) and Snowflake's 103-task coding benchmark.
- [DoorDash Cuts LLM Search Costs by 98% by Decoupling Retrieval from Reasoning](https://www.infoq.com/news/2026/11/doordash-decoupled-search/): InfoQ summary of DoorDash DSG warm-cache metrics (99.4% hit rate, 4,570 ms to 1,465 ms, USD 0.0045/1K).
- [DoorDash AI Team Cuts LLM Search Costs 98% With an MCP Search Gateway](https://www.marktechpost.com/2026/11/30/doordash-decoupled-search-grounding-mcp-gateway/): Retail query accuracy (93.90% vs. 93.40%), USD 7.90 to USD 0.11 per 1K cost, and native grounding fee benchmarks.
- [DoorDash cut search costs 98% by moving grounding out of the model](https://blog.netpy.in/doordash-decoupled-search-grounding/): FreshQA counter-evidence (72.6% native vs. 68.0% DSG) and HotpotQA multi-hop limits.
- [Enterprises Got Serious About Putting AI to Work in 2026: 14 Deployments That Prove It](https://analyticsindiamag.com/ai-features/enterprises-got-serious-about-putting-ai-to-work-in-2026-14-deployments-that-prove-it): DocuSign's 1M+ daily agreements, 90% cost cut, and 8x throughput on specialized Azure models.
- [Revolut Self-Hosts GLM 5.3 for 2,000 Engineers: Cost & Latency](https://i10x.ai/news/revolut-glm-self-hosted-2000-engineers): David Abitbol's AI Engineer NYC figures (56 Nvidia B200 GPUs, USD 0.30/M tokens, sub-3s TTFT, caveats on coding/lead-time charts).
- [Revolut moves about 2000 engineers to self-hosted GLM for coding](https://daily.dev/posts/revolut-moves-about-2-000-engineers-to-self-hosted-glm-for-coding-xv3uxpqtr): Prior token-rationing context and 60% coding-time / 70% lead-time figures.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Routing and caching strip a bloated single-tier AI bill down to four leaner, stepped cost bars.
- Geometry: Four descending horizontal bar tiers arranged from top-left to bottom-right against a subtle ledger grid, with a thin vertical routing spine splitting incoming load into cached and routed lanes; the lowest bar and routing split carry `{{ochre}}`.
- Accent: {{ochre}}
- Deliberate imperfection: The top flagship bar is oversized and cracked at its right edge, representing the token-rationing ceiling that breaks once traffic moves to lower-cost routed tiers.
-->
