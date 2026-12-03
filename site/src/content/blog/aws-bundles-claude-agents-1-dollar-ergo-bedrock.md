---
title: 'AWS Bundles Claude Agents and USD 1 Ergo to Undercut Lab Contracts'
description: 'AWS launched zero-fee Claude Managed Agents on Bedrock and USD 1/USD 3 Amazon Ergo (65.4% vs. Opus 5.5''s 85.3%), but AgentCore and auto-checks still bill.'
pubDate: 2026-12-03
publishedAt: '2026-12-03T01:23:10.339Z'
track: business
question: 'Should enterprises buy Claude Managed Agents and Ergo through AWS Bedrock instead of signing direct lab deals?'
keywords:
  - AWS Bedrock Claude Agents
  - Amazon Ergo Pricing
  - Enterprise AI Build vs Buy
  - Hyperscaler Agent Bundling
heroImage: '../../assets/art/aws-bundles-claude-agents-1-dollar-ergo-bedrock-light.webp'
heroImageDark: '../../assets/art/aws-bundles-claude-agents-1-dollar-ergo-bedrock-dark.webp'
heroAlt: 'Geometric diagram of a hollow zero-fee orchestration bar above four metered AWS billing bars on the left, feeding a two-tier model router on the right where unresolved tasks escalate along an ochre path.'
readingTime: '6 min read'
notionId: '42bced67-050a-813e-9a9a-f35e743d5baa'
---
<div class="tldr">

## Executive TL;DR

- At AWS re:Invent on December 1 and 2, 2026, Amazon launched `Claude Managed Agents` for Amazon Bedrock in preview across `14` regions with no extra orchestration fee, alongside `AWS AI Factories` bringing Claude on-premises with `Nitro v7` Zero Operator Access ([Amazon News](https://www.aboutamazon.com/news/aws/aws-anthropic-claude-on-premises-managed-agents), [dev.to](https://dev.to/damogallagher/claude-managed-agents-on-bedrock-preview-what-runs-where-whats-missing-ml4)).
- AWS documentation confirms "no extra charge in preview" still bills for `AgentCore Runtime` session duration, `S3` files, `ECR` image storage, `CloudWatch Logs`, and extra Claude tokens burned when the default `auto` permission policy checks tool calls ([AWS Docs](https://docs.aws.amazon.com/bedrock/latest/userguide/claude-managed-agents-bedrock.html), [dev.to](https://dev.to/damogallagher/claude-managed-agents-on-bedrock-preview-what-runs-where-whats-missing-ml4)).
- Amazon also released `Amazon Ergo`, a `1.1T`-total / `55B`-active open-weights MoE model priced at `USD 1` input, `USD 0.03` cached input, and `USD 3` output per million tokens on Bedrock (`>400` tok/s on `Trainium3`) ([DonvitoCodes](https://www.donvitocodes.com/ai-news), [THE D*AI*LY BRIEF](https://www.beri.net/article/amazon-ergo-open-weight-model-1-1t-moe-bedrock-pricing-license-20m-clause-cross-region-only-benchmarks-vs-kimi-k3-1-opus-5-5)).
- On Amazon's internal `FMR-Bench AI SWE` test, `Ergo` completed tasks in `14.3` minutes at `USD 1.41` (`3.5x` faster and `1/10th` the cost of `Opus 5.5`), yet scored `65.4%` versus `85.3%` for `Opus 5.5`, making hybrid two-tier routing essential ([36Kr](https://eu.36kr.com/en/p/4094427536065029), [DonvitoCodes](https://www.donvitocodes.com/ai-news)).

</div>

Buying through AWS Bedrock makes sense when you need existing AWS commit burn-down, Nitro v7 on-premises isolation, or two-tier routing with USD 1/USD 3 Amazon Ergo (65.4% vs. Opus 5.5's 85.3% on FMR-Bench). However, zero-fee Claude Managed Agents still bill for AgentCore Runtime, S3, CloudWatch, and auto permission-check tokens.

## The Zero-Fee Hook: Why AWS Bundled Claude Managed Agents Into Bedrock

Enterprise buyers who previously had to sign separate direct agreements with Anthropic to get Anthropic's agent harness now have a cloud-native alternative. Announced on December 1 and 2, 2026, `Claude Managed Agents for Amazon Bedrock` runs Anthropic's own agent loop inside Bedrock while executing tools (`bash`, file tools, and custom apps) inside a tool-runner container in the customer's AWS account ([Amazon News](https://www.aboutamazon.com/news/aws/aws-anthropic-claude-on-premises-managed-agents), [AWS Docs](https://docs.aws.amazon.com/bedrock/latest/userguide/claude-managed-agents-bedrock-account-setup.html)).

Amazon's pitch is straightforward: customers pay zero additional orchestration surcharge during the preview, keep session memory and IAM governance inside AWS, and avoid sending session data back to Anthropic ([Amazon News](https://www.aboutamazon.com/news/aws/aws-anthropic-claude-on-premises-managed-agents), [dev.to](https://dev.to/damogallagher/claude-managed-agents-on-bedrock-preview-what-runs-where-whats-missing-ml4)). For CFOs negotiating 2027 frontier-lab minimums, bundling agent orchestration into Bedrock lets engineering teams draw down existing AWS Enterprise Discount Program (EDP) commitments instead of opening a second high-floor contract.

| Procurement Option | Orchestration / License Fee | Where Tools & Data Run | Lock-In & Indemnity | Source |
| --- | --- | --- | --- | --- |
| Direct Anthropic Managed Agents | Direct Anthropic platform agreement | Anthropic-hosted harness | Tied to direct lab commit floor | [Amazon News](https://www.aboutamazon.com/news/aws/aws-anthropic-claude-on-premises-managed-agents) |
| Bedrock `Claude Managed Agents` (Preview) | Zero extra orchestration fee in preview; pays tokens + AWS infra | Loop in Bedrock; tools in customer AWS `AgentCore` container | Draws down AWS EDP; IAM/CloudTrail native | [AWS Docs](https://docs.aws.amazon.com/bedrock/latest/userguide/claude-managed-agents-bedrock.html) |
| Self-Hosted `Amazon Ergo` (`1.1T` MoE) | Free weights (`MXFP4` `626 GB` / `BF16` `2.22 TB`) | Customer `8x H200`/`B300` (`vLLM` / `SGLang`) | Zero API lock-in; self-hosted lacks Bedrock indemnity | [THE D*AI*LY BRIEF](https://www.beri.net/article/amazon-ergo-open-weight-model-1-1t-moe-bedrock-pricing-license-20m-clause-cross-region-only-benchmarks-vs-kimi-k3-1-opus-5-5) |

## Reading the Fine Print: AgentCore Runtime, S3, and Auto-Permission Token Bills

"No extra charge in preview" does not mean running an agent is free. AWS's own Bedrock documentation lists four separate meters that keep ticking beneath the zero-fee orchestration label, alongside setup requirements for three distinct IAM identities (`caller`, `session role`, and `tool runner role`) ([AWS Docs](https://docs.aws.amazon.com/bedrock/latest/userguide/claude-managed-agents-bedrock.html), [dev.to](https://dev.to/damogallagher/claude-managed-agents-on-bedrock-preview-what-runs-where-whats-missing-ml4)):

1. **`AgentCore Runtime` session duration**: Every stateful session spins up a `cma_tool_runner` container in `AgentCore` (capped at `8` hours per container, with a `2`-minute default bash timeout), billed for active runtime ([AWS Docs](https://docs.aws.amazon.com/bedrock/latest/userguide/claude-managed-agents-bedrock-account-setup.html), [dev.to](https://dev.to/damogallagher/claude-managed-agents-on-bedrock-preview-what-runs-where-whats-missing-ml4)).
1. **Always-on `ECR` and `CloudWatch Logs` storage**: Storing the tool-runner container image in Amazon `ECR` and retaining session logs in `CloudWatch` incur monthly charges even when zero agent sessions are running ([AWS Docs](https://docs.aws.amazon.com/bedrock/latest/userguide/claude-managed-agents-bedrock.html)).
1. **Extra Claude tokens for `auto` permission checks**: If you omit an explicit `permission_policy`, Bedrock defaults tools to `auto`, which invokes a Claude model on *every* tool call to inspect whether the call is safe, billing extra Bedrock tokens ([AWS Docs](https://docs.aws.amazon.com/bedrock/latest/userguide/claude-managed-agents-bedrock.html), [AWS API Reference](https://docs.aws.amazon.com/bedrock/latest/userguide/claude-managed-agents-bedrock-api-reference.html)).
1. **`S3` storage and preview gaps**: Files mounted via `S3` bill standard storage, and the preview currently lacks web search, web fetch, session budgets, and user-level isolation within a project, while pricing remains subject to change at general availability ([AWS Docs](https://docs.aws.amazon.com/bedrock/latest/userguide/claude-managed-agents-bedrock.html), [dev.to](https://dev.to/damogallagher/claude-managed-agents-on-bedrock-preview-what-runs-where-whats-missing-ml4)).

## The USD 1 Ergo Trade-Off: 3.5x Speed and 10x Savings vs. a 20-Point Pass-Rate Gap

Alongside Claude Managed Agents, AWS unveiled `Amazon Ergo` (`amazon.ergo-1.0`), a `1.1`-trillion-parameter mixture-of-experts model with `55` billion active parameters per token (`256` routed experts with `8` active plus `1` shared expert), a `1M`-token context window, and `128K` max output ([THE D*AI*LY BRIEF](https://www.beri.net/article/amazon-ergo-open-weight-model-1-1t-moe-bedrock-pricing-license-20m-clause-cross-region-only-benchmarks-vs-kimi-k3-1-opus-5-5), [DonvitoCodes](https://www.donvitocodes.com/ai-news)). Priced on Bedrock (`Trainium3`, `>400` tok/s) at `USD 1` per million input tokens, `USD 0.03` cached input, and `USD 3` per million output tokens, `Ergo` costs one-fourth of `Claude Opus 5.5` on input and less than one-sixth on output ([THE D*AI*LY BRIEF](https://www.beri.net/article/amazon-ergo-open-weight-model-1-1t-moe-bedrock-pricing-license-20m-clause-cross-region-only-benchmarks-vs-kimi-k3-1-opus-5-5), [DonvitoCodes](https://www.donvitocodes.com/ai-news)). (A `2,200` tok/s `Trainium3SR` turbo mode was previewed with pricing still unannounced.)

| Model | Pricing (Input / Output per 1M) | AI SWE Pass Rate | DeepSWE / Other Benchmarks | Source |
| --- | --- | --- | --- | --- |
| `Amazon Ergo` (`1.1T` / `55B` active) | `USD 1` / `USD 3` (`USD 0.03` cached) | `65.4%` (`14.3` min, `USD 1.41`/task) | `74.2%` DeepSWE; `70.0` AutomationBench; `46.2%` Terminal-Bench 4.0 | [36Kr](https://eu.36kr.com/en/p/4094427536065029), [daily.dev](https://daily.dev/posts/amazon-releases-ergo-an-open-weight-model-for-software-engineering-and-agentcore-supports-it-r0glmtaqi) |
| `Claude Opus 5.5` | `~4x` input, `>6x` output of Ergo | `85.3%` (`~3.5x` slower, `~10x` cost) | `71.3%` DeepSWE; `69.5` AutomationBench | [36Kr](https://eu.36kr.com/en/p/4094427536065029), [THE D*AI*LY BRIEF](https://www.beri.net/article/amazon-ergo-open-weight-model-1-1t-moe-bedrock-pricing-license-20m-clause-cross-region-only-benchmarks-vs-kimi-k3-1-opus-5-5) |
| `Kimi K3.1 Pro` | Commercial API | Not listed in FMR-Bench pair | `77.9%` DeepSWE; `63.3%` Terminal-Bench 4.0 | [daily.dev](https://daily.dev/posts/amazon-releases-ergo-an-open-weight-model-for-software-engineering-and-agentcore-supports-it-r0glmtaqi), [DonvitoCodes](https://www.donvitocodes.com/ai-news) |

That `19.9`-percentage-point gap on `FMR-Bench AI SWE` (`65.4%` vs. `85.3%`) is why `Ergo` is a routing tier, not a blanket replacement for frontier models. Consider a worked `1,000`-task engineering batch: running all `1,000` tasks on `Opus 5.5` at `~10x` `Ergo`'s `USD 1.41` task cost (`~USD 14.10`/task) runs `~USD 14,100`. Routing all `1,000` tasks to `Ergo` first (`USD 1,410`) and escalating only the `~35%` (`350` tasks) that fail `Ergo` to `Opus 5.5` (`350 x USD 14.10 = USD 4,935`) totals `USD 6,345`, cutting spend by more than half while preserving frontier resolution on hard tickets.

## On-Premises Nitro v7 and Hybrid Routing: A 2027 Procurement Playbook

For regulated banks, legal firms, and energy companies barred from public cloud regions, `AWS AI Factories` now deploys Claude (`Opus`, `Sonnet`, `Haiku`, and `Fable`) inside customer-owned data centers using `AWS Nitro v7` Zero Operator Access on `Trainium` and `NVIDIA` GPUs, where customers provide physical space and power while AWS manages the stack under SLAs, with Akbank, Forlex, and Petrobras listed as early adopters ([Amazon News](https://www.aboutamazon.com/news/aws/aws-anthropic-claude-on-premises-managed-agents)). Neither AWS nor model providers can access customer content during inference, and engineering teams can point `Claude Code` and `Claude Cowork` directly at their on-premises Bedrock endpoint while keeping sensitive data inside their own security perimeter ([Amazon News](https://www.aboutamazon.com/news/aws/aws-anthropic-claude-on-premises-managed-agents)).

Before choosing Bedrock over a direct Anthropic or OpenAI contract for 2027, apply three procurement rules:

1. **Count `AgentCore` and `auto` classifier tokens in TCO**: Explicitly set `always_allow` on safe read-only tools and `always_ask` on destructive writes instead of leaving `auto` enabled everywhere ([AWS API Reference](https://docs.aws.amazon.com/bedrock/latest/userguide/claude-managed-agents-bedrock-api-reference.html)).
1. **Use two-tier routing (`Ergo` first, `Opus 5.5` escalation) inside `AgentCore`**: Default routine coding and triage to `USD 1`/`USD 3` `Ergo` (note Bedrock serves `Ergo` via cross-region profiles `us.amazon.ergo-1.0` and `global.amazon.ergo-1.0`, and does not support Knowledge Bases or intelligent prompt routing yet) and escalate failed runs to `Opus 5.5` ([daily.dev](https://daily.dev/posts/amazon-releases-ergo-an-open-weight-model-for-software-engineering-and-agentcore-supports-it-r0glmtaqi), [THE D*AI*LY BRIEF](https://www.beri.net/article/amazon-ergo-open-weight-model-1-1t-moe-bedrock-pricing-license-20m-clause-cross-region-only-benchmarks-vs-kimi-k3-1-opus-5-5)).
1. **Use Bedrock EDP against direct lab floors**: Apply zero-fee Bedrock orchestration and `Nitro v7` on-premises options as negotiation counterweights against standalone frontier-lab minimum commitments, while waiting for GA before putting production workloads without session-budget caps on preview APIs ([dev.to](https://dev.to/damogallagher/claude-managed-agents-on-bedrock-preview-what-runs-where-whats-missing-ml4)).

Further reading: [why Anthropic takes 72% of dual-lab enterprise spend](/blog/anthropic-takes-72-percent-dual-lab-enterprise-spend/), [running Claude Managed Agents self-hosted](/blog/self-hosted-claude-managed-agents-enterprise/), and the [prompt caching calculator](/tools/prompt-caching-calculator/). More in the [LLM costs topic hub](/topics/llm-costs/).

## Sources

- [AWS and Anthropic bring Claude on-premises via AI Factories : Amazon News](https://www.aboutamazon.com/news/aws/aws-anthropic-claude-on-premises-managed-agents): Dec 2, 2026 announcement of `Claude Managed Agents for Amazon Bedrock`, `AWS AI Factories` with `Nitro v7` Zero Operator Access, and Akbank, Forlex, and Petrobras adoption
- [Claude Managed Agents for Amazon Bedrock (preview) : AWS Docs](https://docs.aws.amazon.com/bedrock/latest/userguide/claude-managed-agents-bedrock.html): `auto` permission policy token billing, `ECR` and `CloudWatch Logs` idle storage charges, and `AgentCore Runtime` billing
- [Claude Managed Agents for Amazon Bedrock REST API reference : AWS Docs](https://docs.aws.amazon.com/bedrock/latest/userguide/claude-managed-agents-bedrock-api-reference.html): `always_allow`, `always_ask`, and default `auto` permission policies
- [Claude Managed Agents on Bedrock (Preview): What Runs Where, What's Missing : dev.to](https://dev.to/damogallagher/claude-managed-agents-on-bedrock-preview-what-runs-where-whats-missing-ml4): `14`-region preview scope, `8`-hour container cap, and missing session budgets / web fetch tools
- [Amazon Prices Ergo at USD 1/USD 3 per Million Tokens on Bedrock : THE D*AI*LY BRIEF](https://www.beri.net/article/amazon-ergo-open-weight-model-1-1t-moe-bedrock-pricing-license-20m-clause-cross-region-only-benchmarks-vs-kimi-k3-1-opus-5-5): `1.1T`/`55B` MoE specs, `1M` context, `128K` output, `MXFP4` `626 GB` weights, cross-region requirement, and indemnity distinction
- [AWS has built a "new cloud" and also released the "US version of DeepSeek" : 36Kr](https://eu.36kr.com/en/p/4094427536065029): `Ergo` `65.4%` (`14.3` min, `USD 1.41`/task) vs. `Opus 5.5` `85.3%` (`3.5x` slower, `10x` cost)
- [AI News Today : DonvitoCodes](https://www.donvitocodes.com/ai-news): `74.2%` vs. `77.9%` (`Kimi K3.1 Pro`) DeepSWE, `USD 0.03` cached input, and `2,200` tok/s `Trainium3SR` turbo preview

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: A zero-fee cloud orchestration wrapper on the surface hides four metered infrastructure pipes underneath, while a fast two-tier model router balances `USD 1` speed against `85.3%` frontier accuracy.
- Geometry: A clean zero-fee orchestration frame at the top connected downward to four solid metered utility bars (`AgentCore`, `ECR`, `CloudWatch`, `auto` tokens) and a two-lane model router on the right (`65.4%` `Ergo` lane and `85.3%` `Opus` escalation lane).
- Accent: {{ochre}}
- Deliberate imperfection: The top orchestration bar is left hollow to represent "zero extra fee," while the `{{ochre}}` escalation path diverts the `35%` unresolved tasks upward to the higher-accuracy tier.
-->
