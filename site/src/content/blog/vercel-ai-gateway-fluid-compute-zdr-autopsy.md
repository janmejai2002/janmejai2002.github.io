---
title: 'Vercel AI Autopsy: <8% CPU Compute, 71% Open Weight, and ZDR Leaks'
description: 'Vercel AI Gateway routes tens of trillions of tokens monthly at <8% CPU billing, as 71.5% open-weight traffic and ZDR failover risks reshape routing.'
pubDate: 2026-12-04
publishedAt: '2026-12-04T20:21:30.174Z'
track: case-studies
question: 'How does Vercel run an AI gateway at <8% CPU billing while preventing ZDR leaks, export bans, and failover drift?'
heroImage: '../../assets/art/vercel-ai-gateway-fluid-compute-zdr-autopsy-light.webp'
heroImageDark: '../../assets/art/vercel-ai-gateway-fluid-compute-zdr-autopsy-dark.webp'
heroAlt: 'Geometric diagram showing two token streams entering a thin moss-core Active CPU gate inside a tall wait frame on the left, and three provider lanes behind a ZDR audit wall on the right with one blocked dashed failover path.'
readingTime: '7 min read'
notionId: '42cced67-050a-8131-8d9c-c99c1390a4e5'
---
<div class="tldr">

## Executive TL;DR

- Vercel AI Gateway routes [tens of trillions of tokens per month](https://vercel.com/blog/ai-gateway-production-index-october-2026) with zero inference markup, running as a standard Node.js/Next.js app on [Fluid Compute](https://vercel.com/blog/how-ai-gateway-runs-on-fluid-compute) where Active CPU Pricing bills CPU rates for less than 8% of runtime.
- Open-weight models surged from 11% of gateway tokens in April 2026 to 29% in June (on under 4% of spend) and 71.5% of tokens (23% of spend) in September 2026, pulling average token price down 47% from December while spend jumped 13x.
- Tool-calling agents now dominate gateway traffic: [58.9% of tokens](https://vercel.com/i/best-ai-gateways) in April 2026 ended in a tool call (up from 31.6% in October 2025), and teams processing over 1 billion tokens averaged 42 distinct models.
- Production breakages forced major control-plane upgrades: a US export-control directive abruptly suspended `Claude Fable 5` in June 2026, rate-limit failovers risked leaking Zero Data Retention (ZDR) prompts to non-ZDR hosts, and an [April 2026 security incident](https://vercel.com/kb/bulletin/vercel-april-2026-security-incident) required rotating exposed environment variables.
- Vercel responded with [Audited ZDR](https://vercel.com/blog/introducing-audited-zdr-on-ai-gateway) (independent audits plus live canary checks), strict regional and headquarters pinning, and stateful `Hive` + `Vercel Drives` sandboxes.

</div>

## 1. The Deployment

Most AI gateways run on dedicated proxy fleets separate from application compute. Vercel built AI Gateway as a standard Next.js and Node.js service deployed on its own `Fluid Compute` platform (which runs over [15 million builds a day](https://vercel.com/blog/fluid-compute-takes-any-shape), 25 million sandboxes a week, and one trillion requests a month). Because `v0` and external agent apps share the exact same substrate, improvements to sandbox boot time and streaming stability flow across every product.

Four architectural layers govern the production stack:

1. **Fluid Compute, Hive VMs, and Vercel Drives**: `Hive` provisions isolated micro-VMs in milliseconds for untrusted agent code, `Fluid images` mount custom container environments, and `Vercel Drives` decouple persistent filesystems from ephemeral compute so agents resume state across restarts.
1. **In-Region Redis Quota and Routing Plane**: Every Vercel region runs an isolated Redis cluster for local quota checks and batched post-response usage writes, avoiding cross-region round trips on the streaming hot path.
1. **Virtual Models, Routing Rules, and Decision Fallbacks**: Teams configure ordered failover lists (`providerOptions.gateway.order` or `models`), CLI `rewrite` and `deny` rules, and [Decision Fallbacks](https://vercel.com/docs/ai-gateway/models-and-providers/decision-fallbacks) that automatically rerun a primary classification on a stronger model when confidence drops below a threshold (such as `0.6`).
1. **Compliance Pinning and Audited ZDR**: Launched in [November 2026](https://vercel.com/blog/introducing-audited-zdr-on-ai-gateway) alongside ISO/IEC 42001:2023 certification, AI Gateway enforces per-request region pinning (US, EU, Australia, or Japan), provider-headquarters filtering, and third-party verified Zero Data Retention with live canary probes.

When an application or coding agent calls AI Gateway, the request executes in five steps:

1. The caller authenticates via `AI_GATEWAY_API_KEY` or `VERCEL_OIDC_TOKEN` and passes a model slug (or `private/<slug>` for self-hosted endpoints) to `https://ai-gateway.vercel.sh/v1`.
1. The regional Node.js Fluid function checks Redis quotas, applies team-wide `deny` or `rewrite` rules (returning HTTP 403 if all candidates are denied), and verifies regional, headquarters, and Audited ZDR constraints.
1. The gateway forwards the request to the highest-priority allowed provider (`vertex`, `bedrock`, `anthropic`, or US-hosted open-weight hosts) and enters a low-cost memory-only wait state while streaming tokens back.
1. If the primary provider errors or returns a low-confidence decision matching a conditional fallback rule, AI Gateway transparently retries the next compliant candidate without crossing ZDR boundaries.
1. After stream completion, the function batches token counts and spend increments back to the regional Redis cluster and emits telemetry to Vercel Observability.

## 2. The Balance Sheet

As a private platform, Vercel does not disclose quarterly GAAP revenue, yet its published gateway telemetry exposes the exact unit economics driving enterprise inference budgets in 2026. Because an AI gateway spends milliseconds verifying quotas and seconds waiting on upstream labs (in its first month of general availability, [14,800 hours](https://vercel.com/blog/how-ai-gateway-runs-on-fluid-compute) went to waiting on provider responses), traditional wall-clock serverless billing wastes over 90% of compute spend. With Active CPU Pricing on Fluid Compute, AI Gateway pays CPU rates for **less than 8%** of total runtime and pays a lower memory-only rate while streaming.

Externally, Vercel charges zero platform fee and zero token markup (even for Bring Your Own Key traffic), monetizing the surrounding compute, `v0`, and enterprise compliance tiers. Meanwhile, its [October 2026 Production Index](https://vercel.com/blog/ai-gateway-production-index-october-2026) documents a dramatic price-and-mix shift across tens of trillions of monthly tokens:

| Gateway Metric / Workload Slice | Prior / Early 2026 Baseline | Late 2026 Production State | Measured Cost & Mix Impact |
| --- | --- | --- | --- |
| Gateway Compute Billing (Fluid) | 100% wall-clock serverless | Active CPU Pricing | CPU billed <8% of runtime |
| Open-Weight Token & Spend Share | 11% tokens (Apr) / 29% (Jun) | 71.5% tokens / 23% spend (Sep) | Quadrupled spend share since June |
| Gateway Spend vs Token Price | Dec 2025 baseline | Sep 2026 index | Spend 13x; avg token price -47% |
| Tool-Call Token Share | 31.6% of tokens (Oct 2025) | 58.9% of tokens (Apr 2026) | Requests with tools: 11.4% to 22.2% |
| Multi-Model Diversity (1B+ teams) | Single-provider lock-in | Avg 42 models (15 at 10M+) | ~50% switched top model in Oct |
| US-Hosted Chinese Model Routing | <10% via US providers (Dec) | ~70% via US hosts (Sep 2026) | 90% of Kimi / 70% of GLM tokens |

Model switching is now routine rather than exceptional. Among paid teams routing at least 10 million tokens across September and October 2026, roughly half changed their most-used model in October alone, and six in ten of those switches crossed lab boundaries. Even Chinese open-weight models (`Kimi` at 3.6% of tokens and 13.2% of spend; `GLM` at 7.2% of tokens and 4.5% of spend) increasingly run on US-based inference providers for compliance and latency.

## 3. The Edge Cases and Breakages

Operating a multi-lab control plane across tens of trillions of monthly tokens exposed four concrete production failure modes:

1. **Abrupt export-control and provider blackouts**: In its [July 2026 Production Index](https://vercel.com/blog/ai-gateway-production-index-july-2026), Vercel documented `Claude Fable 5` launching on June 9 and capturing 22% of `Opus 4.8` request volume in just four days, before a US export-control directive suspended access for the rest of the month. Teams hardcoded to one lab or model slug faced immediate downtime unless they maintained multi-provider fallback orders.
1. **Stateless gateway retries vs. stateful agent failures**: As [Vercel noted in December 2026](https://vercel.com/i/best-ai-gateways), 58.9% of gateway tokens now belong to tool-calling agent loops. While AI Gateway transparently retries single-request HTTP failures, it cannot recover multi-step agent state after a mid-loop crash or timeout, forcing application code to own durable checkpointing (`Workflow SDK`, `Queues`, and `Vercel Drives`) or replay expensive tool histories from scratch.
1. **Silent ZDR leaks during failover and debugging**: Self-reported Zero Data Retention contracts routinely fail under edge conditions: a rate limit pushing a ZDR-tagged prompt onto a non-ZDR fallback endpoint, prompts leaking into crash dumps or tracing pipelines, or support engineers inspecting debug logs. Vercel had to introduce [Audited ZDR](https://vercel.com/blog/introducing-audited-zdr-on-ai-gateway) with independent code-and-infra audits (reports published by December 8, 2026 for Baseten, Modal, and Wafer), hard-fail regional pinning, and continuous canary probes.
1. **Control-plane credential exposure (April 2026 security incident)**: On [April 19, 2026](https://vercel.com/kb/bulletin/vercel-april-2026-security-incident), Vercel disclosed unauthorized access to internal systems (investigation and remediation closed October 16, 2026). Although collaborative checks with GitHub, Microsoft, and npm confirmed zero tampered npm packages, Vercel had to issue IOCs and instruct affected teams to rotate potentially exposed environment variables, audit deployment logs, and enforce Deployment Protection, highlighting the blast radius when gateway API keys live in shared project environments.

Human escalation and hard fail-closed gates sit at the policy layer: if a team's `deny` rule blocks every candidate or a provider cannot satisfy regional pinning, AI Gateway returns HTTP 403 or fails closed rather than silently routing regulated data elsewhere.

## 4. The Reusable Blueprint

1. **Bill waiting-bound AI proxies on active CPU, not wall-clock time**: Because LLM gateways spend over 90% of their lifetime waiting on streaming tokens, isolating network wait states from CPU billing (Fluid's <8% active CPU ratio) cuts proxy infrastructure costs by an order of magnitude.
1. **Treat model slugs and labs as hot-swappable routes**: With half of active teams swapping top models monthly and export controls able to pull a model offline overnight, decouple application code behind ordered multi-provider fallbacks and conditional decision fallbacks.
1. **Enforce ZDR and data residency at the gateway with hard-fail gates**: Never trust a provider's marketing ZDR checkbox if your fallback chain can spill over to non-ZDR endpoints or non-US hosts; verify retention with canary probes and fail closed when regional constraints cannot be met.
1. **Separate single-call gateway retries from durable agent checkpoints**: Let your gateway handle transient 429s and 5xx retries, while persisting multi-step tool outputs in durable storage (`Drives` or workflow queues) and scoping `OIDC` or sensitive environment variables tightly.

## Sources

- [Open weight takes 71.5% of tokens and 23% of spend (Vercel AI Gateway Index, Oct 2026)](https://vercel.com/blog/ai-gateway-production-index-october-2026)
- [How AI Gateway runs on Fluid compute (Vercel)](https://vercel.com/blog/how-ai-gateway-runs-on-fluid-compute)
- [Introducing Audited ZDR on AI Gateway (Vercel)](https://vercel.com/blog/introducing-audited-zdr-on-ai-gateway)
- [Compute that takes any shape (Vercel Fluid Compute)](https://vercel.com/blog/fluid-compute-takes-any-shape)
- [Open-weight models surge to 29% of volume (Vercel AI Gateway Index, Jul 2026)](https://vercel.com/blog/ai-gateway-production-index-july-2026)
- [Vercel April 2026 security incident (Vercel Knowledge Base)](https://vercel.com/kb/bulletin/vercel-april-2026-security-incident)
- [9 best AI gateways in 2026 (Vercel)](https://vercel.com/i/best-ai-gateways)

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: A thin Fluid Compute gate routes heavy open-weight token streams across multi-lab lanes at under 8% active CPU, while hard-fail ZDR walls block non-compliant failover paths.
- Geometry: On the left, a tall open-weight token stream (71.5%) and a narrower frontier stream enter a thin moss-accented Active CPU gate (`<8%` solid core inside a tall hollow wait frame); on the right, three horizontal provider lanes run behind a vertical ZDR audit bar, with one blocked dashed failover path stopping short at the wall.
- Accent: {{moss}}
- Deliberate imperfection: A dashed failover arrow on the lower right hits a solid vertical ZDR barrier and stops dead, representing hard-fail regional and retention pinning blocking non-compliant spillovers.
-->
