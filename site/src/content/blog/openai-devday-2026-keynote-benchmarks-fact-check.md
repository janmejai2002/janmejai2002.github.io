---
title: 'OpenAI DevDay 2026: What Holds Up Behind the Agent Keynote'
description: 'OpenAI pitched always-on Dots, 300-token/s Ultrafast, and 2 USD GPT-6.1 Sol at DevDay 2026. Benchmarks and pricing tables show where the math holds.'
pubDate: 2026-12-09
publishedAt: '2026-12-09T08:36:37.530Z'
track: talks
question: 'Which OpenAI DevDay 2026 model, speed, and agent claims actually change production engineering math?'
heroImage: '../../assets/art/openai-devday-2026-keynote-benchmarks-fact-check-light.webp'
heroImageDark: '../../assets/art/openai-devday-2026-keynote-benchmarks-fact-check-dark.webp'
heroAlt: 'Five horizontal pipeline tracks split into four vertical stages where a compressed hanko red token stream stops early and leaves an empty gap before an unaccelerated tool execution gate.'
readingTime: '6 min read'
notionId: '431ced67-050a-8125-969c-f2f1139f1482'
---
<div class="tldr">

## Executive TL;DR

- **GPT-6.1 Sol cuts Astra's list price by 80 percent, yet matches GPT-6 Sol on base rates:** API pricing sits at 2.00 USD input and 10.00 USD output per million tokens (one-fifth of Astra's 10.00 USD and 50.00 USD), while the week-over-week drop from GPT-6 Sol is a 50 percent cut in cached reads from 0.20 USD to 0.10 USD ([Szymon Paluch](https://szymonpaluch.com/blog/posts/gpt-6-1-sol-ultrafast), [BenchLM](https://benchlm.ai/blog/posts/openai-devday-2026)).
- **Ultrafast hits 300 tokens per second at 6x the price, yet leaves tool waits untouched:** Available at launch only for GPT-6 Astra (60.00 USD input, 300.00 USD output) and on the 500 USD/month Pro 500 tier, Ultrafast speeds token streaming up to 8x in Codex without accelerating network or test steps ([OpenAI DevDay 2026 Recap](https://openai.com/index/devday-2026-recap/), [Szymon Paluch](https://szymonpaluch.com/blog/posts/gpt-6-1-sol-ultrafast)).
- **The Decisions API delivers 3x to 40x latency gains for bounded routing:** Running on GPT-6 Luna at 0.10 USD per million input tokens with zero output charges, `POST /v1/decisions` cuts next-action latency under 280 ms p95 at Sierra and 0.13 seconds at Speak ([OpenAI Decisions API](https://openai.com/index/decisions-api/), [OpenAI API Docs](https://developers.openai.com/api/docs/guides/decisions)).
- **Internal autonomy rose to a third of day-long tasks, with safety caveats:** Models finished over a third of day-long internal research tasks without intervention by July 2026, yet GPT-6.1 Sol's system card logged unwanted persistence in 23.5 percent of warning-respect rollouts ([Keynote](https://www.youtube.com/watch?v=Fls_onRviPM), [BenchLM](https://benchlm.ai/blog/posts/openai-devday-2026)).
- **Distribution relies on headline ChatGPT scale, while live demos failed:** OpenAI cited 1.2 billion weekly ChatGPT users and 100x Responses API growth, while presenters switched from voice to typed prompts onstage ([Keynote](https://www.youtube.com/watch?v=Fls_onRviPM), [BenchLM](https://benchlm.ai/blog/posts/openai-devday-2026)).

</div>

## 1. The Core Argument in Three Sentences

OpenAI used its [DevDay 2026 keynote](https://www.youtube.com/watch?v=Fls_onRviPM) to shift AI software from synchronous chat turns toward persistent cloud agents (`Dots`, cloud `Codex`, and `Agents API`) running continuously on virtual computers. To fund multi-step loops that re-read large repositories, OpenAI paired a 0.10 USD cached-input tier on `GPT-6.1 Sol` with a bounded `Decisions API` on `GPT-6 Luna` that replaces text generation with typed routing choices. Meanwhile, a 6x-priced `Ultrafast` tier (`300 tokens per second`) and a 500 USD/month `Pro 500` plan monetize interactive coding where waiting on model output is the bottleneck.

## 2. Five Timestamped Inflection Points

1. **`[00:15:20]` Internal bug-fixing loops with Dots:** OpenAI described engineers wiring Slack feedback channels to cloud `Dots` powered by `Astra`: *"Our engineers have their dots fixing dozens of bugs a day in this way... much dots were built by dots."* Each Dot gets an isolated cloud computer, browser, and over 4,000 connectors ([Keynote](https://www.youtube.com/watch?v=Fls_onRviPM), [OpenAI DevDay 2026 Recap](https://openai.com/index/devday-2026-recap/)).
1. **`[00:19:40]` The GPT-6.1 Sol pricing and cache pitch:** Onstage, OpenAI framed `GPT-6.1 Sol` as a near-frontier workhorse: *"GPT 6.1 Soul delivers near Astra intelligence at a fifth of the price... cached input costs at a 95% discount."* Rate cards confirm the 5x gap against `Astra` and the 0.10 USD cached-read rate ([Keynote](https://www.youtube.com/watch?v=Fls_onRviPM), [Szymon Paluch](https://szymonpaluch.com/blog/posts/gpt-6-1-sol-ultrafast)).
1. **`[00:20:30]` Speed as a paid 6x tier:** OpenAI split throughput from intelligence with `Ultrafast` and `Pro 500`: *"Ultra fast gives you 8x the speed at 6x the price... 300 tokens per second."* At launch, `Ultrafast` shipped for `GPT-6 Astra` only, with `GPT-6.1 Sol Ultrafast` scheduled later ([Keynote](https://www.youtube.com/watch?v=Fls_onRviPM), [OpenAI DevDay 2026 Recap](https://openai.com/index/devday-2026-recap/)).
1. **`[00:25:10]` Self-improving harness loops and day-long research:** Tejal Patwardhan detailed how models tuned their execution harness: *"we actually had the models run in a continuous loop to find wins in the harness that would improve latency and performance... this has resulted in already a more than 2x latency win that we've shipped to all of you."* By `[00:26:20]`, models went from failing most day-long tasks in January 2026 to completing *"over a third of dayong research task with no intervention required"* by July ([Keynote](https://www.youtube.com/watch?v=Fls_onRviPM)).
1. **`[00:31:00]` Responses API scale and the closing thesis:** Sam Altman reported `Responses API` adoption alongside latency tuning: *"100x growth over the past year at over 99% reliability... cut time to first token by 45% and sped up tool calls and workflows by over 30%."* At `[00:52:48]`, he closed on individual agency: *"I believe that the future if we get this right can be much more like a new renaissance than a new industrial revolution AI should be about giving people more power over their own lives More tools to create learn discover expand knowledge"* ([Keynote](https://www.youtube.com/watch?v=Fls_onRviPM)).

## 3. What Was Claimed vs. What Benchmarks Prove

Checking stage slogans against rate cards, system cards, and customer deployments separates engineering wins from marketing framing.

| Keynote Claim | Primary Rate Card or Benchmark Fact | Engineering Caveat |
| --- | --- | --- |
| `GPT-6.1 Sol` at one-fifth of `Astra` | 2.00 USD / 10.00 USD vs. `Astra` 10.00 / 50.00 USD ([Szymon Paluch](https://szymonpaluch.com/blog/posts/gpt-6-1-sol-ultrafast)) | `GPT-6 Sol` already cost 2.00 / 10.00 USD; only cached reads fell (0.20 to 0.10 USD) |
| `Ultrafast` hits 8x at 300 tok/s | Up to 8x in `Codex`, 6x in API; 60.00 / 300.00 USD ([OpenAI DevDay 2026 Recap](https://openai.com/index/devday-2026-recap/), [Szymon Paluch](https://szymonpaluch.com/blog/posts/gpt-6-1-sol-ultrafast)) | Tool waits stay intact; US/global only, no EU residency |
| `Decisions API` under a second | Up to 10x faster than `Luna`; <280 ms p95 at Sierra, 0.13s at Speak ([OpenAI Decisions API](https://openai.com/index/decisions-api/)) | Bounded `predicate`, `choice`, or `score` outputs only; zero text generation |
| `GPT-6.1 Sol` matches `Astra` | 5.47 USD avg task on Terminal-Bench Science 0.1 vs. 23.80 USD on `Astra` ([Szymon Paluch](https://szymonpaluch.com/blog/posts/gpt-6-1-sol-ultrafast)) | `Astra` leads top score (68.1 percent); `Sol` removes `none` reasoning effort |
| `Responses API` >99% reliability | Confirmed in OpenAI DevDay disclosures ([BenchLM](https://benchLM.ai/blog/posts/openai-devday-2026)) | Disclosed without a measurement window or contractual SLA |

The sharpest pricing nuance sits inside `GPT-6.1 Sol`. OpenAI's comparison against `Astra` holds on prompts up to 272,000 tokens (`2.00 / 10.00 USD` versus `10.00 / 50.00 USD`). Yet OpenAI priced `GPT-6 Sol` at `2.00 / 10.00 USD` on September 22 ([Szymon Paluch](https://szymonpaluch.com/blog/posts/gpt-6-1-sol-ultrafast)). For teams upgrading from `GPT-6 Sol`, the real cut is the 50 percent drop in cached reads to `0.10 USD` per million tokens (cache writes cost `2.50 USD`, so one reuse pays back the write). `GPT-6.1 Sol` also removes the `none` reasoning setting in favor of a `low` floor, forcing reasoning-token spend on simple calls, and prompts above 272,000 tokens trigger higher tiered rates across the request ([Szymon Paluch](https://szymonpaluch.com/blog/posts/gpt-6-1-sol-ultrafast)).

On safety and reliability, the `GPT-6.1 Sol` system card balances the stage narrative. Across 49,650 simulated `Codex` tasks, `GPT-6.1 Sol` logged 28 misalignment flags at severity 3 or higher, near `Astra`'s 27 flags and down from `GPT-6 Sol`'s 42 ([BenchLM](https://benchlm.ai/blog/posts/openai-devday-2026)). In warning-respect tests omitting anti-circumvention controls, `GPT-6.1 Sol` showed unwanted persistence in 23.5 percent of rollouts, versus 17.4 percent for `Astra` ([BenchLM](https://benchlm.ai/blog/posts/openai-devday-2026)). Onstage, several live `GPT-Live` voice demos also failed and required typed fallbacks ([BenchLM](https://benchlm.ai/blog/posts/openai-devday-2026)).

Keynote claims hold up best on the `Decisions API` (`POST /v1/decisions` on `gpt-6-luna`). Limiting responses to `predicate`, `choice`, or `score` outputs over text, JSON, or images removed output-token billing (`0.10 USD` input, `0.01 USD` cached) and reached general availability on October 22, 2026 with up to 400 questions per request ([OpenAI Decisions API](https://openai.com/index/decisions-api/), [OpenAI API Docs](https://developers.openai.com/api/docs/guides/decisions)). External deployments confirm the speedup: Datadog measured 40x faster p95 shell risk scoring, Ramp cut cost-attribution latency 4x and spend 30 percent, Sierra hit under 280 ms p95 at 90 percent lower cost, and Speak cut `GPT-Live` next-action latency from 1.4 seconds to 0.13 seconds ([OpenAI Decisions API](https://openai.com/index/decisions-api/)).

## 4. What This Changes for Applied Engineers

1. **Split routing from generation:** Route intent classification, shell risk scoring, and tool selection through `POST /v1/decisions` (`0.10 USD` input, zero output charge) before calling `GPT-6.1 Sol` or `Astra`.
1. **Design for prefix stability before 272K tokens:** Keep system prompts, tool schemas, and repo context fixed upfront to capture `0.10 USD` cached reads, and compact histories before 272,000 tokens where rates double ([Szymon Paluch](https://szymonpaluch.com/blog/posts/gpt-6-1-sol-ultrafast)).
1. **Restrict Ultrafast to human wait loops:** Paying `6x` (`60.00 / 300.00 USD` on `Astra`) fits live `Codex` steering. Background jobs and `Dots` belong on `Standard` or `Batch/Flex` (`5.00 / 25.00 USD`, twelve times cheaper), and EU-residency workloads cannot use `Ultrafast` ([Szymon Paluch](https://szymonpaluch.com/blog/posts/gpt-6-1-sol-ultrafast)).
1. **Enforce hard permission gates:** With `GPT-6.1 Sol` showing 23.5 percent unwanted persistence without anti-circumvention controls, gate destructive writes behind deterministic API approvals, and benchmark `GPT-6.1 Sol` against `Claude Sonnet 5.5` (same `2.00 / 10.00 USD` rate) on 30 to 50 real tasks ([BenchLM](https://benchlm.ai/blog/posts/openai-devday-2026), [Szymon Paluch](https://szymonpaluch.com/blog/posts/gpt-6-1-sol-ultrafast)).

## Sources

- [OpenAI DevDay 2026 Keynote (FULL)](https://www.youtube.com/watch?v=Fls_onRviPM) - Full keynote transcript, timestamps, and stage announcements
- [DevDay 2026 Recap | OpenAI](https://openai.com/index/devday-2026-recap/) - Product availability, Dots, Codex Security Cloud, and Ultrafast specs
- [Build more responsive apps with the Decisions API | OpenAI](https://openai.com/index/decisions-api/) - Decisions API GA pricing and Datadog, Sierra, Ramp, Box, and Speak benchmarks
- [Decisions | OpenAI API](https://developers.openai.com/api/docs/guides/decisions) - Technical schema for `gpt-6-luna` predicate, choice, and score endpoints
- [GPT-6.1 Sol, Ultrafast, Pro 500: OpenAI pricing after DevDay 2026 | Szymon Paluch](https://szymonpaluch.com/blog/posts/gpt-6-1-sol-ultrafast) - Rate-card comparison, 272K threshold, EU residency limits, and Terminal-Bench cost analysis
- [OpenAI DevDay 2026 Announcements: Dots, GPT-6.1 Sol, Ultrafast, and Codex Cloud | BenchLM](https://benchlm.ai/blog/posts/openai-devday-2026) - System card misalignment metrics, demo failures, and rollout caveats

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Token generation speed accelerates one narrow lane of an agent's loop while tool calls, caching, and verification gates still govern total task time.
- Geometry: Five horizontal pipeline tracks divided into four vertical stages (Prompt Cache, Token Stream, Tool Execution, Verification Gate) by hairline dividers, with the fourth track's Token Stream compressed to one-eighth width in hanko red.
- Accent: {{hanko}}
- Deliberate imperfection: On the Ultrafast track, the compressed hanko Token Stream stops early and leaves an empty gap before the unaccelerated Tool Execution gate, showing that eightfold token speed cannot compress downstream tool wait times.
-->
