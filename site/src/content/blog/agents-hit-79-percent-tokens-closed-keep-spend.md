---
title: 'Agents Hit 79% of AI Tokens While Closed Models Keep 75% of Spend'
description: 'OpenRouter''s 3.13Q-token report shows agents hit 79% of volume at 86,200 tokens/call while prompt caching and routing cut blended prices 84%.'
pubDate: 2026-12-10
publishedAt: '2026-12-10T23:36:31.758Z'
track: technical
question: 'Why do autonomous agents burn 24x more tokens per call than humans, and how does caching cut that bill 84%?'
keywords:
  - agentic token economics
  - OpenRouter State of AI 2026
  - LLM prompt caching penalty
  - open-weight vs closed-weight spend
  - multi-model agent routing
heroImage: '../../assets/art/agents-hit-79-percent-tokens-closed-keep-spend-light.webp'
heroImageDark: '../../assets/art/agents-hit-79-percent-tokens-closed-keep-spend-dark.webp'
heroAlt: 'A geometric diagram of stacked horizontal context slabs representing cached agent history, where one shifted middle slab widens the cyan uncached tail on the right.'
readingTime: '7 min read'
notionId: '432ced67-050a-81eb-922f-de12f8503653'
---
<div class="tldr">

## Executive TL;DR

- Across 3.13 quadrillion tokens and 209 billion requests, autonomous agentic API keys overtook human traffic on February 6, 2026 and reached 79% of all token volume by November 2026 ([Stripe](https://stripe.com/blog/analyzing-quadrillions-of-tokens-processed-on-openrouter-2026)).
- Agentic requests averaged 86,200 tokens in October versus 3,500 for human keys (a 24x gap), driven by 112-turn tool loops that re-read growing context at 8.5-second intervals ([OpenRouter](https://openrouter.ai/state-of-ai/2026)).
- Blended paid token prices fell 84% from USD 0.88 to USD 0.14 per million tokens, driven primarily by prompt caching (33 percentage points) and open-weight shifts (28 points) against an 8x uncached input penalty ([CodeSource](https://codesource.io/blog/openrouter-state-of-ai-2026-agents-token-economics)).
- Open-weight models climbed from 31% to 78% of token volume while closed frontier models retained nearly 75% of developer spend, making multi-model routing and cache-safe harnesses essential ([CodeSource](https://codesource.io/blog/openrouter-state-of-ai-2026-agents-token-economics)).

For the first three years of commercial LLM APIs, engineers tuned prompts for single-turn chat: short system instructions, one user question, one streamed reply. On February 6, 2026, that workload ceased to be the main consumer of inference compute. According to [OpenRouter's State of AI 2026 report](https://openrouter.ai/state-of-ai/2026), which analyzed 3.13 quadrillion tokens and 209 billion requests from December 2025 through November 2026, autonomous agentic keys jumped from 19% of token volume to 79% ([Stripe](https://stripe.com/blog/analyzing-quadrillions-of-tokens-processed-on-openrouter-2026)). Weekly throughput surged from 5.4 trillion tokens in early December 2025 to 250 trillion in late November 2026, and with that shift came a completely different cost structure.

</div>

## Inside the 86,200-token agentic request

To separate automated pipelines from interactive chat without guessing user identity, OpenRouter scored API keys across seven behavioral signals including tool-call rate, request interval, turns per conversation, and input tool count ([Stripe](https://stripe.com/blog/analyzing-quadrillions-of-tokens-processed-on-openrouter-2026)). Keys scoring `0.5` or higher are classified as agentic, while keys below `0.25` are human.

In October 2026, those agentic requests averaged `86,200` tokens per call compared with `3,500` tokens for human keys, roughly a 24x gap ([OpenRouter](https://openrouter.ai/state-of-ai/2026)). That inflation comes from replay mechanics across multi-step tool loops:

1. **Frozen system and tool prefix:** The harness sends the full system prompt and every tool schema on every single turn.
1. **Accumulating turn history:** Agentic conversations averaged `112` turns compared with `6` turns for human chats, firing every `8.5` seconds rather than `47` seconds, with `80%` of agentic calls invoking external tools versus `1%` for humans ([Tencent News](https://news.qq.com/rain/a/20261209A08K2U00)).
1. **Replay bloat:** Each step appends raw file reads, terminal logs, and tool errors back into the input array, pushing the agentic input-to-output token ratio from `61:1` early in the year to `94:1` by November, while human traffic held steady around `8:1` ([einkCN](https://www.einkcn.com/html/product_6b1945294450c8927.html)).

| Traffic metric | Human API keys (<0.25) | Agentic API keys (>=0.5) | Operational implication |
| --- | --- | --- | --- |
| Share of token volume (Nov 2026) | Minority share (fell from 81% combined) | 79% of all tokens ([Stripe](https://stripe.com/blog/analyzing-quadrillions-of-tokens-processed-on-openrouter-2026)) | Automated loops dictate infrastructure sizing |
| Average request size (Oct 2026) | 3,500 tokens | 86,200 tokens (24x larger) ([OpenRouter](https://openrouter.ai/state-of-ai/2026)) | Input prefill dominates per-call latency and cost |
| Conversation depth and pace | ~6 turns, ~47s median gap | ~112 turns, ~8.5s gap, 80% tool calls ([Tencent News](https://news.qq.com/rain/a/20261209A08K2U00)) | Short TTL caches stay warm across turns |
| Input-to-output ratio | ~8:1 | 94:1 by Nov 2026 ([einkCN](https://www.einkcn.com/html/product_6b1945294450c8927.html)) | Uncached prefix misses explode session budgets |

Keep one telemetry boundary in mind before extrapolating to every enterprise workload: OpenRouter measures multi-model gateway traffic skewed toward developer tools, coding agents, and startups comparing endpoints, excluding direct single-vendor contracts on AWS Bedrock, Azure, or private enterprise agreements ([CodeSource](https://codesource.io/blog/openrouter-state-of-ai-2026-agents-token-economics)).

## The 8x caching cliff that dropped prices 84%

At `86,200` tokens per call across `112` turns, naive per-token billing would bankrupt most coding agents. Yet blended paid token prices across OpenRouter fell `84%` between January and November 2026, dropping from `USD 0.88` to `USD 0.14` per million tokens ([CodeSource](https://codesource.io/blog/openrouter-state-of-ai-2026-agents-token-economics)).

Contrary to popular belief, vendor list-price cuts were the smallest factor. Decomposing the `84%` decline shows where the savings actually came from:

- **Prompt caching (33 percentage points):** Cached input reads rose from `28%` to `85%` of paid inputs, avoiding an `8x` cost penalty on uncached input tokens ([CodeSource](https://codesource.io/blog/openrouter-state-of-ai-2026-agents-token-economics)).
- **Shift to open-weight models (28 percentage points):** Routing high-frequency loops onto cheaper open-weight endpoints lowered the blended floor ([Tencent News](https://news.qq.com/rain/a/20261209A08K2U00)).
- **Higher input share (16 percentage points):** Because input tokens cost a fraction of output tokens, a `94:1` input-heavy mix naturally lowers blended cost per million total tokens ([einkCN](https://www.einkcn.com/html/product_6b1945294450c8927.html)).
- **Direct list-price cuts (~3 percentage points):** Same-model provider discounts contributed the least ([Tencent News](https://news.qq.com/rain/a/20261209A08K2U00)).

That `8x` uncached input penalty creates a counterintuitive trap for harness engineers: **the compaction paradox**. If your agent framework summarizes or mutates early conversation turns mid-loop to trim raw token counts, it invalidates the exact KV prefix hash held by the inference provider. On the very next turn, you pay the `8x` uncached prefill rate on the rewritten history, often wiping out the savings from fewer tokens. Keeping the prefix byte-identical across turns matters more than aggressive early trimming.

## Why open weights won 78% of tokens while closed models kept 75% of spend

The 2026 market split into a sharp barbell. Open-weight models surged from `31%` to `78%` of total token volume on OpenRouter, yet closed-weight frontier models still captured nearly `75%` of total developer spend ([CodeSource](https://codesource.io/blog/openrouter-state-of-ai-2026-agents-token-economics)).

Swapping the underlying model alters multi-turn coding session costs by more than `50x` ([CodeSource](https://codesource.io/blog/openrouter-state-of-ai-2026-agents-token-economics)). High-volume agent loops gravitated toward sparse open-weight architectures built specifically for cheap long-context replay. For example, [DeepSeek V4.1 Flash](https://openrouter.ai/deepseek/deepseek-v4.1-flash) (`deepseek/deepseek-v4.1-flash`) uses an asymmetric Causal Encoder-Decoder sparse Mixture-of-Experts design that activates only `8B` parameters on input and `16B` on output from a `552B` backbone, paired with compressed KV caching that cuts cache memory to roughly a quarter of the prior Flash generation across a `1.0M` token window.

At the same time, teams still pay closed-model premiums for hard planning, architecture, and final verification steps where a stronger model solves a task in 10 turns instead of spinning through 100 failed retries on a cheap endpoint. Volume belongs to open weights; margin still belongs to frontier reasoning.

| Routing tier | Example model | List / effective pricing (per 1M tokens) | Best fit in agent loop |
| --- | --- | --- | --- |
| Bulk executor (open-weight MoE) | DeepSeek V4.1 Flash (`8B` in / `16B` out) | USD 0.0498 input / USD 0.1992 output ([OpenRouter](https://openrouter.ai/deepseek/deepseek-v4.1-flash)) | High-turn log reading, linting, and file search |
| Mid-tier open-weight | GLM-5.3 / open-weight tier | USD 4.40 official output ([Regolo.AI](https://regolo.ai/deepseek-v4-1-flash-benchmarks-api-pricing-enterprise/)) | Multi-file code edits and test generation |
| Closed frontier planner | Sonnet 5.5 / frontier tier | USD 10.00+ official output ([Regolo.AI](https://regolo.ai/deepseek-v4-1-flash-benchmarks-api-pricing-enterprise/)) | Architectural planning and hard debugging |

One operational caveat for European and regulated teams: [Regolo.AI](https://regolo.ai/deepseek-v4-1-flash-benchmarks-api-pricing-enterprise/) notes that as of November 2026, OpenRouter's `DeepSeek V4.1 Flash 1017` route was not available through EU in-region routing, meaning regulated banks or healthcare teams must pin an EU-hosted inference provider rather than relying on global fallback routing.

## Designing a 44-model routing and cache-safe harness

Because model capabilities and pricing shift monthly, hardcoding a single model ID into an agent loop is an operational liability. Build your agent harness around three concrete rules:

1. **Freeze the prefix and append volatile state at the tail:** Keep system instructions, sorted tool schemas, and prior turn messages byte-identical so provider prefix caches stay above `85%`. Never inject timestamps, current working directories, or changing git hashes at the top of the system prompt; append mutable runtime state strictly at the tail of the latest user or tool message:

```python
def build_cache_safe_messages(system_prompt: str, tools_json: str, history: list, tail_state: dict):
    frozen_prefix = [{"role": "system", "content": system_prompt + "\n" + tools_json}]
    volatile_tail = {
        "role": "user",
        "content": f"Runtime state: branch={tail_state['branch']} cwd={tail_state['cwd']}"
    }
    return frozen_prefix + history + [volatile_tail]
```

1. **Separate planner routing from executor loops:** Route high-fan-out file searches, lint-fix retries, and `94:1` log-reading turns to low-cost open-weight models with native KV compression, and escalate only ambiguous planning or multi-file architecture decisions to closed frontier models.
1. **Decouple model selection from application code:** Maintain an abstract capability tier (`planner`, `coder`, `fast_tool`) behind a gateway or router configuration rather than pinning model snapshots in application logic, so you can swap endpoints without redeploying agent services.

## Sources

- [State of AI 2026](https://openrouter.ai/state-of-ai/2026): OpenRouter's December 8, 2026 report covering 3.13 quadrillion tokens, 209 billion requests, and the 86,200 vs. 3,500 token request gap.
- [What 3.13 quadrillion tokens processed on OpenRouter show about the AI economy in 2026](https://stripe.com/blog/analyzing-quadrillions-of-tokens-processed-on-openrouter-2026): Stripe's breakdown of the 5.4T to 250T weekly surge, the February 6, 2026 crossover, 79% agentic share, and the seven-signal key classifier.
- [Openrouter State of AI 2026: How Agents Took 79% of All Tokens](https://codesource.io/blog/openrouter-state-of-ai-2026-agents-token-economics): CodeSource analysis of the 84% price drop (USD 0.88 to USD 0.14/M), 8x uncached input penalty, 78% open-weight vs. ~75% closed spend split, 50x session cost spread, and telemetry boundaries.
- [DeepSeek V4.1 Flash: API Pricing & Benchmarks](https://openrouter.ai/deepseek/deepseek-v4.1-flash): OpenRouter model card detailing the 552B sparse MoE (8B input / 16B output) architecture, 1.0M context, and compressed KV caching.
- [313 Trillion Tokens: AI Agents Take Over 80% of Usage](https://www.einkcn.com/html/product_6b1945294450c8927.html): Breakdown of the 61:1 to 94:1 agentic input-to-output token ratio shift versus 8:1 for human traffic.
- [DeepSeek V4.1 Flash Benchmarks & API Pricing for Teams](https://regolo.ai/deepseek-v4-1-flash-benchmarks-api-pricing-enterprise/): EU regional routing limits and official list output pricing comparisons (DeepSeek, GLM-5.3, Sonnet 5.5).
- [OpenRouter Annual Report: 3.13 Quadrillion Tokens](https://news.qq.com/rain/a/20261209A08K2U00): Reporting on the 112 vs. 6 turn count, 80% vs. 1% tool-call rate, and the 33pp cache / 28pp open-weight / 16pp input-mix / 3pp list-price decomposition.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Repeating agent turns stack into a tall, cache-protected prefix column while only the tiny uncached tail pays full price.
- Geometry: A horizontal stack of 12 wide, tightly packed memory slabs on the left representing repeated cached context layers in `{{ink}}` and `{{border}}`, capped on the right by a thin, glowing `{{mizu}}` uncached tail slice and a small output needle.
- Accent: {{mizu}}
- Deliberate imperfection: One middle slab in the cached prefix stack is slightly shifted left, breaking the alignment and forcing the `{{mizu}}` uncached band to widen abruptly: illustrating how a single prefix mutation triggers the 8x uncached prefill penalty.
-->
