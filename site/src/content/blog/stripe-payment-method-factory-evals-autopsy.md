---
title: 'Stripe AI Autopsy: 78% Avg, 29% Strict, and a 6-Week Factory'
description: 'Stripe''s agent factory cut payment integrations from 6 months to 2-6 weeks, but its 14-model eval shows 78.1% average scores collapse to 29.4% strict pass.'
pubDate: 2026-12-02
publishedAt: '2026-12-02T20:36:42.480Z'
track: case-studies
question: 'Why did Stripe replace LLM orchestration with code, and why do coding agents fail 70% of strict payment checks?'
heroImage: '../../assets/art/stripe-payment-method-factory-evals-autopsy-light.webp'
heroImageDark: '../../assets/art/stripe-payment-method-factory-evals-autopsy-dark.webp'
heroAlt: 'Geometric diagram showing a vertical code spine dispatching four moss-highlighted blocks on the left, paired with a tall outer frame collapsing to a compact moss strict-pass core on the right and one stray self-loop at the top.'
readingTime: '7 min read'
notionId: '42aced67-050a-81a7-9f5c-d90e420846d3'
---
<div class="tldr">

## Executive TL;DR

- Stripe [built](https://stripe.dev/blog/stripes-payment-method-factory-orchestrating-agents-for-repeated-custom-integrations) a Payment Method Factory from over 100 reusable prompts, cutting new payment method integrations from up to six months to two to six weeks (3 new builds and 10 legacy migrations shipped).
- In an internal bake-off, equipping Claude Code with hardened reusable prompts cut a frontend API task from 20 engineering days to 4 days, while 5,000-line, 100-file scaffolding dropped from a week to one day.
- Stripe abandoned using a high-level LLM as its workflow orchestrator after the model repeatedly tried implementing steps itself and blew its context window, moving orchestration into deterministic code.
- Across 276 runs per agent in [Stripe Evals](https://stripe.dev/blog/stripe-integration-evals-methodology) (14 model-harness pairs on 69 payment, subscription, and Connect tasks), adding Stripe's MCP plugin lifted scores 3 to 8 points and cut web searches 96%, yet strict pass rates still plunged from 78.1% average to 29.4%.
- Extending the same agent infrastructure to builders, Stripe processed [$1.9 trillion](https://stripe.com/in/annual-updates/2025) in 2025 payment volume (up 34% year over year) and shipped [Claimable Sandboxes](https://docs.stripe.com/api/v2/core/claimable-sandboxes) with a 60-day claim window for AI app platforms.

</div>

## 1. The Deployment

Stripe supports over 125 global payment methods (cards, wallets, and Buy Now, Pay Later providers) that share one core lifecycle: make a payment, issue a refund, and handle a dispute. Because every provider exposes different API shapes, teams previously built integrations from scratch in Stripe's monorepo.

To turn custom integrations into a repeatable pipeline, Stripe built two complementary agentic systems: its internal **Payment Method Factory** (for Stripe engineers) and its external **Stripe Agent Plugin + Forge Eval Harness** (for developers integrating Stripe with Claude Code, Codex, or OpenCode).

Four architectural layers power the stack:

1. **Deterministic Code Orchestrator and 100+ Hardened Prompts**: Rather than stuffing all instructions into one mega-prompt or trusting an LLM orchestrator, Stripe maps each integration phase to an isolated PR backed by one hardened prompt and a shared requirements knowledge base.
1. **Parallel Observer and Continuous Knowledge Loop**: While an implementation agent writes code, a second observer agent reads its transcript in parallel, flagging wasted investigations, command timeouts, and red CI runs. After completion, a maintenance agent reads learning logs, decision logs, transcripts, and PR review comments to propose prompt patches via `minions` (Stripe's one-shot coding agents).
1. **Autonomous Sandbox Contract Testing**: For providers with sandboxes, the factory executes live test payments, verifies internal state transitions and emitted events, and snapshots responses into immutable contracts rather than hand-written mocks.
1. **Stripe Agent Plugin (MCP) and Forge Eval Harness**: Externally, the MCP plugin gives coding agents `stripe_implementation_planner` and `search_stripe_documentation`, evaluated across 69 public scenarios by a hidden-need roleplayer agent (tracking 2 to 6 latent developer requirements) and per-criterion RFC 2119 (`MUST`/`SHOULD`) LLM judges.

When Stripe's Payment Method Factory builds a new integration, execution runs in five steps:

1. An intake agent interviews the engineer for regional currencies, edge cases, and business rules, exporting a structured spec into the shared knowledge base.
1. A deterministic code orchestrator sequences discrete steps, assigning one isolated implementation subagent per pull request (starting with the 5,000-line, 15-command scaffolding PR).
1. An observer agent monitors the live transcript and flags friction points, while the implementation agent runs local checks and sandbox test payments.
1. Once sandbox flows pass, the factory freezes provider API responses into immutable test contracts and opens small, context-rich PRs for human review.
1. After merge, a post-run agent mines PR comments and decision logs to update the 100+ prompt library via one-click `minions` PRs.

## 2. The Balance Sheet

As a private company, Stripe does not publish quarterly GAAP income statements, though its [2025 Annual Letter](https://stripe.com/in/annual-updates/2025) reported $1.9 trillion in total payment volume across more than 5 million businesses (up 34% from $1.4 trillion in 2024, or roughly 1.6% of global GDP). Internally and externally, Stripe prices agent efficiency in engineering days, dollar-per-eval run, and strict production correctness rather than raw token volume.

In the [Payment Method Factory](https://stripe.dev/blog/stripes-payment-method-factory-orchestrating-agents-for-repeated-custom-integrations), hardened prompts compressed a 20-day vanilla Claude Code integration to 4 days (5x faster) and cut full end-to-end payment method timelines from up to six months to two to six weeks. On the external [Stripe Evals benchmark](https://stripe.dev/blog/stripe-integration-evals-methodology) (published November 19, 2026), adding the Stripe MCP plugin raised integration costs per run slightly on most models because agents invoked structured MCP tools, yet wiped out web-search noise and outdated API calls.

| Model / System Benchmark | Baseline (No Plugin / Vanilla) | Optimized (Plugin / Hardened) | Strict Pass Rate & Cost Impact |
| --- | --- | --- | --- |
| Payment Method Factory Integration | Up to 6 months end-to-end | 2 to 6 weeks (3 new, 10 migrated) | Scaffolding cut from 1 wk to 1 day |
| Frontend API Bake-Off (Claude Code) | ~20 engineering days (vanilla) | 4 engineering days (reusable prompts) | 5x faster engineer turnaround |
| All 14 Coding Agents (Pooled, 69 Cases) | 78.1% avg / 1.26 web searches | +3 to +8 pts / 0.05 web searches (-96%) | Strict pass rate only 29.4% overall |
| `GPT-6 Astra` (Codex) | 85.5% avg / 41.9% strict ($2.93) | 90.0% avg / 52.9% strict ($3.63) | Highest strict pass rate in suite |
| `GPT-6.1 Sol` (Codex) | 85.6% avg / 39.0% strict ($0.51) | 89.6% avg / 50.7% strict ($0.61) | 83% cheaper than Astra per run |
| `Opus 5.5` (Claude Code) | 83.5% avg / 35.3% strict ($2.77) | 86.2% avg / 36.0% strict ($3.15) | 12.4 min/eval; flat strict pass |
| `Fable 5.1` (Claude Code) | 79.5% avg / 25.4% strict ($5.02) | 84.6% avg / 36.4% strict ($6.13) | Tool calls jumped +53% (35.8 to 54.8) |
| `GPT-6 Luna` (Codex) | 72.0% avg / 17.3% strict ($0.05) | 79.1% avg / 29.1% strict ($0.07) | 98% cheaper than Astra, half strict rate |

The dispersion across models proves why unit-cost optimization requires per-task evals: `GPT-6.1 Sol` hit 50.7% strict pass at $0.61 per run, nearly matching `GPT-6 Astra` (52.9% at $3.63) for one-sixth the price, whereas `Fable 5.1` burned $6.13 per run and 19.6 minutes while trailing on strict compliance.

## 3. The Edge Cases and Breakages

Stripe's September and November 2026 engineering postmortems expose four concrete failure modes when coding agents touch real payment infrastructure:

1. **LLM orchestrators hijacking execution and blowing context**: In Stripe's initial Factory design, a high-level LLM orchestrator coordinated subagents. The model proved slow, expensive, and unreliable because it repeatedly abandoned delegation and tried writing implementation code itself, exhausting its context window. Stripe tore out LLM orchestration and replaced it with deterministic workflow code, reserving LLMs for planning intake and bounded subagent tasks.
1. **The 78.1% to 29.4% strict-pass cliff (shipping goods after refunds)**: Average criteria scores hide fatal last-mile payment bugs. When Stripe required *all* RFC 2119 `MUST` criteria to pass, the pooled average across 14 agents collapsed from 78.1% to 29.4%. In the `payments-radar-review-fulfillment` scenario, `Opus 5.5` checked only `PaymentIntent.status === 'succeeded'` and omitted refund and dispute eligibility checks, allowing an integration to ship physical orders after a refund or dispute. Without the MCP plugin, models also hallucinated removed parameters (`payment_method_types: ['card']`) on 7% of API parameter references (cut to 1.3% with the plugin).
1. **Monorepo PR bloat and prompt rot**: Packing all integration steps into a single monorepo prompt exceeded agent context limits and created unreviewable PRs plagued by merge conflicts. Splitting into one-step PRs solved PR size, yet created a 100+ prompt maintenance burden whenever database provisioning or internal pointers changed. Without the observer agent and post-run learning-log loop, prompts silently decayed until CI broke.
1. **Benchmarks that miss runtime execution and account friction**: Stripe openly noted that its Forge evals verify specification compliance in the workspace rather than live runtime execution, meaning well-structured code with a runtime bug can still pass. Meanwhile, to prevent coding agents from stalling on merchant onboarding when building apps for users, Stripe had to ship [Claimable Sandboxes v2](https://docs.stripe.com/api/v2/core/claimable-sandboxes) in November 2026, letting platforms mint preconfigured sandboxes that users claim within 60 days.

Human review remains the hard escalation gate: engineers supply regional requirements upfront, review every step-level PR alongside sandbox-recorded API contracts, and approve `minions` prompt updates before they alter future factory runs.

## 4. The Reusable Blueprint

1. **Orchestrate multi-step agents in deterministic code, not an LLM loop**: Let LLMs plan intake specs and execute isolated single-PR steps, while plain application code tracks state, dispatches subagents, and enforces step order so an orchestrator never eats its own context window.
1. **Pair every implementation agent with an observer and a learning-log loop**: Treat reusable prompts as production code that rots. Capture session transcripts, decision logs, and PR review comments after every run so an audit agent updates your prompt library continuously.
1. **Grade agents on strict `MUST`-criterion pass rates, not average scores**: A 78% average score hides missing refund checks and deprecated API flags that break production billing. Split grading into independent RFC 2119 `MUST` and `SHOULD` checks and track binary all-`MUST` pass rates.
1. **Give coding agents an authoritative MCP plugin and sandbox contract snapshots**: Exposing up-to-date docs and planners over MCP cut Stripe's outdated parameter references from 7% to 1.3% and web searches by 96%, while recording live sandbox responses eliminated hand-written mocks.

## Sources

- [Stripe's Payment Method Factory: Orchestrating agents for repeated, custom integrations](https://stripe.dev/blog/stripes-payment-method-factory-orchestrating-agents-for-repeated-custom-integrations)
- [Stripe evals: Measuring real-world coding agent performance](https://stripe.dev/blog/stripe-integration-evals-methodology)
- [Stripe's 2025 Annual Letter](https://stripe.com/in/annual-updates/2025)
- [Claimable Sandboxes v2 API Reference](https://docs.stripe.com/api/v2/core/claimable-sandboxes)

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: A deterministic code spine sequences isolated agent PRs into clean sandbox contracts, while the strict pass gate rejects 70% of almost-correct integrations at the final threshold.
- Geometry: On the left, a rigid vertical code spine dispatches four parallel moss-accented step blocks into immutable contract squares; on the right, a tall 78.1% outer frame drops sharply down to a compact 29.4% moss-filled strict-pass core, with one stray dashed arrow looping back into the spine.
- Accent: {{moss}}
- Deliberate imperfection: A stray dashed loop breaks out of the top orchestrator block and doubles back onto itself, representing the LLM orchestrator that tried to write code itself and exhausted its context window.
-->
