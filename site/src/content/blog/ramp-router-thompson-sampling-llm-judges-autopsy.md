---
title: 'Ramp AI Autopsy: 26% Spend Cut via Bandits and Deliberating Judges'
description: 'Ramp routes trillions of tokens daily, cutting AI spend 26.3% via Thompson Sampling and lifting LLM judge agreement from 54.2% to 93.6%.'
pubDate: 2026-12-04
publishedAt: '2026-12-04T10:36:26.500Z'
track: case-studies
question: 'How did Ramp cut AI spend 26% across Flex tiers and raise coding judge agreement from 54% to 94%?'
heroImage: '../../assets/art/ramp-router-thompson-sampling-llm-judges-autopsy-light.webp'
heroImageDark: '../../assets/art/ramp-router-thompson-sampling-llm-judges-autopsy-dark.webp'
heroAlt: 'Geometric diagram showing two routing lanes on the left with a midday spike jumping from the lower moss lane to the upper lane, paired with two converging judge arcs meeting at a moss verdict circle on the right.'
readingTime: '6 min read'
notionId: '42bced67-050a-810c-a1ea-db4ec0bb8578'
---
<div class="tldr">

## Executive TL;DR

- Ramp routes [trillions of tokens per day](https://engineering.ramp.com/post/thompson-sampling-model-routing) through a single internal LLM gateway (commercialized as Ramp Router) serving both internal coding workflows and customer-facing products.
- Using Thompson Sampling with a Normal-Inverse-Gamma prior in Redis over provider service tiers (`Flex`, `Standard`, `Priority`), Ramp cut broad-traffic AI spend by 26.3% (-0.09 percentage points error difference) and cut spend by 30% on its dominant `Ramp Inspect` streaming workload.
- Spending [millions of dollars on coding and review tokens](https://engineering.ramp.com/post/building-llm-judges-to-judge-llms), Ramp replaced unit-test grading in `Ramp SWE-Bench V2` (500 tasks at `pass@1`) after discovering tests passed broken solutions that missed user requirements.
- One-shot LLM judges initially disagreed nearly half the time (54.2% agreement between `Sol` and `Opus` across 360 runs), until a 5-stage diff-extraction and deliberation pipeline lifted agreement to 93.6%.
- Rather than budgeting by raw token count (where [$100,000 buys 5 billion](https://engineering.ramp.com/post/ai-spend-value) frontier tokens or 210 billion open-weight tokens), Ramp prices AI by atomic business work completed.

</div>

## 1. The Deployment

Ramp's engineering organization runs a single centralized LLM gateway for both internal developer tooling and live customer products such as invoice coding, SMS card workflows, and `Ramp Inspect`. That choke point processes trillions of tokens daily, letting the infrastructure team observe real-time provider latency, rate limits, and error rates across every model and service tier.

Four architectural layers govern routing and evaluation:

1. **Centralized Gateway and Priority Lists**: Callers never hardcode a single endpoint. Instead, they pass an ordered model preference list (for example, `Gemini 3.1 Flash Lite` across `Flex`, `Standard`, and `Priority`, followed by `GPT 5.4 Nano` across `Flex` and `Standard`) alongside a caller-specific deadline (such as a tight 6-second timeout on an interactive reranker).
1. **Provider-Only EWMA Failure Tracker**: An exponentially-weighted moving average (EWMA) tracks real-time failure rates per model-tier option, explicitly excluding invalid caller requests (4xx validation bugs) so bad client payloads never demote a healthy provider.
1. **Thompson Sampling Latency Bandit in Redis**: To balance exploration and exploitation without static rules, Ramp places a conjugate Normal-Inverse-Gamma (`NIG`) prior on the unknown mean and variance of log-latency (`mu, sigma^2`) using pooled sufficient statistics (`kappa_n`, `mu_n`, `alpha_n`, `beta_n`) stored in Redis. Combining sampled latency against relative model cost scores and sorts the preference list dynamically.
1. **Five-Stage Deliberating LLM Judge (`Ramp SWE-Bench V2`)**: To decide which coding models earn Ramp's internal token budget, `Ramp SWE-Bench V2` (expanded 6x to 500 tasks across native and common harnesses) replaces brittle test suites with a structured pipeline: extract patch differences, deduplicate and consolidate them, judge each difference independently, resolve disagreements via deliberation, and issue a final verdict.

When an application sends a request through Ramp Router, execution runs in five steps:

1. The caller submits a prompt, a deadline budget (background batch vs. live UI spinner), and an ordered list of acceptable model-and-tier options.
1. The gateway checks Redis-backed EWMA failure rates and demotes any model-tier experiencing elevated provider outages or rate limits (such as Vertex AI throttling).
1. Thompson Sampling draws from each candidate's `NIG` log-latency posterior, combines the latency estimate with relative token price, and reorders the preference list so cheap `Flex` tiers promote automatically whenever their latency meets the caller's deadline.
1. The gateway invokes the top-ranked option, falling back down the sorted list if the primary attempt times out or errors.
1. Sufficient statistics (`n`, `meanLog`, `deviationSum`) update the Redis posterior online so routing adapts within minutes when business-hour traffic hits.

## 2. The Balance Sheet

As a private fintech company, Ramp does not file public SEC 10-Q statements, yet its 2026 engineering disclosures report concrete dollar-level token budgets and controlled experiment savings across trillions of daily tokens. In [Ramp's June 2026 spend analysis](https://engineering.ramp.com/post/ai-spend-value), management noted that $100,000 buys either 5 billion tokens of a frontier model or 210 billion tokens (42x more) of an open-weight model, making raw token counts useless without measuring atomic outputs like PRs reviewed, invoices coded, or emails sent.

Rather than forcing developers onto weaker models to save money, Ramp attacked provider-tier waste. In its [July 2026 routing post](https://engineering.ramp.com/post/thompson-sampling-model-routing), CTO Rahul's telemetry graphs showed that OpenAI's half-price `Flex` tier matched `Default` tier latency outside 9am-to-5pm business hours and stayed well inside a 6-second reranker timeout during large stretches of the day (`1.84s` vs `2.53s` vs `6.34s` P50 snapshots). Shipping online `NIG` Thompson Sampling across broad traffic cut AI spend by **26.3%** with a **-0.09 percentage point** error-rate difference, and extending a streaming-equivalent router to `Ramp Inspect` cut spend by **30%**.

| System / Experiment | Baseline Architecture | Optimized / Deliberating Setup | Measured Cost or Agreement Impact |
| --- | --- | --- | --- |
| Broad Gateway Traffic (Jul 2026) | Static preference order (`Standard` first) | Redis `NIG` Thompson Sampling + EWMA | -26.3% AI spend; -0.09pp error rate |
| `Ramp Inspect` (Streaming) | Fixed-tier streaming routing | Streaming-equivalent bandit router | -30% inference spend |
| Frontier vs Open-Weight Budget | $100,000 spend benchmark | 5B frontier vs 210B open-weight tokens | 42x token spread; priced per work unit |
| `Ramp SWE-Bench V2` Judge Panel | Original one-shot judge panel (360 pairs) | 5-stage diff extraction + deliberation | `Sol`/`Opus` agreement 54.2% to 93.6% |
| `Sol` vs `Opus` Pass Rate Calibration | 24.7% (`Sol`) / 66.7% (`Opus`) raw | 27.8% / 48.3% (vote 1) -> 32.2% / 37.5% | Collapsed 42-pt leniency gap to 5.3 pts |

Externally, Ramp packaged this internal router into [Ramp Router](https://ramp.com/blog/best-llm-gateways), offering free routing through 2026 at published provider token prices with zero gateway markup.

## 3. The Edge Cases and Breakages

Operating at trillions of tokens per day and grading millions of dollars of coding traffic exposed four sharp failure modes:

1. **Diurnal `Flex`-tier latency cliffs**: OpenAI's `Flex` tier is neither always slow nor always safe. Between July 13 and July 20, 2026, `Flex` P99 latency spiked past 100 to 150 seconds during 9am-to-5pm UTC business hours while matching `Default` off-hours. Static routing either overpaid 2x for `Standard`/`Priority` 24/7 or timed out user spinners every morning until online `NIG` posteriors learned time-of-day shifts automatically.
1. **Caller bugs poisoning provider health scores**: Early failure tracking risked penalizing healthy LLM endpoints whenever an internal caller sent malformed schemas or invalid parameters. Ramp had to filter out client-side 4xx errors before updating its EWMA failure scores so broken callers do not trigger unnecessary failovers across other teams.
1. **Unit-test saturation hiding broken features**: On `Ramp SWE-Bench V1` (72 tasks), seven LLM judges disagreed sharply with unit-test pass rates. Investigating bottom-right outliers showed models passing every predefined unit test while missing core task requirements, making V1 look saturated when real-world code failed.
1. **Severe one-shot judge bias (42-point leniency gap)**: Switching from tests to naive LLM judges created a 45.8% disagreement rate: across 360 paired runs, `Sol` passed only 24.7% (`89/360`) while `Opus` passed 66.7% (`240/360`), agreeing just 54.2% (`195/360`) of the time. Prompt tuning barely helped because judges either spotted different code diffs or argued silently over whether a diff mattered. For example, on an SMS card-activation task, `Opus 5.5` broke activation whenever a cardholder held two cards ending in the same four digits (`partial` + `active`). Only isolating difference extraction first and forcing structured deliberation lifted agreement to 76.4% pre-deliberation and 93.6% (`337/360`) post-deliberation.

Human escalation and oversight remain explicit: callers set hard deadline SLAs and fallback priority lists, and engineers inspect `Ramp SWE-Bench V2` leaderboards (`pass@1` across cost, elapsed time, turns, and output tokens) before reallocating model budgets.

## 4. The Reusable Blueprint

1. **Route across service tiers dynamically, not just across model families**: The biggest low-risk cost cut comes from shifting eligible traffic to half-price `Flex` tiers whenever real-time posteriors stay inside the caller's deadline, then falling back to `Standard` during 9am-to-5pm peaks.
1. **Filter client errors out of provider EWMA health scores**: Never let a single caller's malformed payload demote a shared LLM endpoint in your gateway; isolate provider-side 5xx and 429 failures before updating routing weights.
1. **Force LLM judges to extract and deduplicate diffs before voting**: Never ask two models to grade a whole patch in one shot. Split grading into diff extraction, deduplication, per-diff voting, and structured deliberation so judges argue over the same concrete changes.
1. **Budget AI in atomic work units, not raw tokens**: Because frontier and open-weight token prices span 42x per $100,000, measure cost per merged PR, coded invoice, or resolved ticket alongside `pass@1` accuracy.

## Sources

- [Online Learning for Cost-Efficient LLM Routing (Ramp Builders Blog)](https://engineering.ramp.com/post/thompson-sampling-model-routing)
- [Building LLM Judges to Judge LLMs (Ramp Builders Blog)](https://engineering.ramp.com/post/building-llm-judges-to-judge-llms)
- [You're Spending Too Much on AI. You're Also Using Too Little (Ramp Builders Blog)](https://engineering.ramp.com/post/ai-spend-value)
- [Best LLM Gateways for AI Cost Control (Ramp)](https://ramp.com/blog/best-llm-gateways)

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Online Thompson Sampling routes requests smoothly into cheaper Flex lanes until diurnal latency spikes push traffic back into Standard, while a deliberating judge narrows two divergent scores into one shared verdict.
- Geometry: On the left, two parallel horizontal routing lanes (`Flex` in moss, `Standard` in ink) carry traffic nodes across a timeline, with a tall daytime latency spike pushing one node upward; on the right, two separated judge arcs converge through a central moss-highlighted deliberation bar into one aligned verdict circle.
- Accent: {{moss}}
- Deliberate imperfection: A jagged midday spike breaks out of the lower moss `Flex` lane and crosses into the upper `Standard` lane, representing 9am-to-5pm business-hour latency cliffs forcing real-time bandit fallback.
-->
