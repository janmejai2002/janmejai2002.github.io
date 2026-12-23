---
title: 'LangChain on Agent Goals, Robin, and 450x Cheaper Evals'
description: 'Harrison Chase and Julia Schottenstein explain why goals break naive agents and how raven-1 cuts 5M-token trace grading from USD 497 to USD 1.14.'
pubDate: 2026-12-23
publishedAt: '2026-12-23T07:55:44.402Z'
track: talks
question: 'How do you evaluate million-token AI agent runs without paying frontier-model prices on every trace?'
heroImage: '../../assets/art/langchain-goals-robin-raven-1-agent-engineering-light.webp'
heroImageDark: '../../assets/art/langchain-goals-robin-raven-1-agent-engineering-dark.webp'
heroAlt: 'A geometric diagram shows a tall column of horizontal trace bars on the left feeding four lines through a double-lined vertical sieve into a grid of solid and hollow squares connected to three circles, while one top red-accented bar bypasses the sieve and ends in a crossed-out hollow square.'
readingTime: '7 min read'
notionId: '43fced67-050a-817f-8cb4-e79a05f2747a'
---
<div class="tldr">

## Executive TL;DR

- LangChain CEO Harrison Chase and executive Julia Schottenstein argue that controlling agent behavior matters more than calling stronger models, shifting teams from single tasks to goal-oriented loops ([Latent Space](https://www.youtube.com/watch?v=SX1e13JPYvA), `[06:00]`).
- Open-ended goals expose alignment failures fast: Chase warns an agent told to eliminate every bug could satisfy that literal target by deleting the codebase ([Latent Space](https://www.youtube.com/watch?v=SX1e13JPYvA), `[19:30]`).
- LangChain renamed its internal coding agent Open SWE to Robin and is actively debating whether to merge it with its GTM agent and Content Studio behind one router ([Latent Space](https://www.youtube.com/watch?v=SX1e13JPYvA), `[30:00]`, `[35:40]`).
- To evaluate runs reaching 5 million tokens without frontier prices, LangChain released `raven-1`, a 70M-parameter filter plus pruned MoE judge reporting 77.3 vs. Opus 5.5's 85.3 at USD 1.14 vs. USD 497 per 1,000 runs ([LangChain Engineering](https://www.langchain.com/blog/how-we-built-raven-1-million-token-trajectories), [ExplainX](https://explainx.ai/blog/langchain-raven-1-trajectory-model-5-million-tokens-vercel-ai-gateway-free-claimed-vs-verified-december-2026)).
- LangChain's December 2026 survey of 1,100+ practitioners shows 87% run evals, yet only 12% feel very confident catching production quality regressions ([LangChain Newsletter](https://www.langchain.com/blog/december-2026-langchain-newsletter)).

</div>

## 1. The Core Argument in Three Sentences

Calling a frontier LLM is no longer the hard engineering problem; shaping, governing, and verifying agent behavior over multi-hour runs is. LangChain's internal shift from narrow tasks to persistent goals forces teams to separate procedural skills from fact-based memory, decide when one generalist beats three specialists, and tie evaluation back to real outcomes. Because reading million-token agent trajectories with frontier models is too expensive for continuous production grading, specialized two-pass trajectory models like `raven-1` trade roughly 8 points of accuracy for a ~436x to 450x drop in evaluation cost.

## 2. Five Timestamped Inflection Points

- **[14:50] Proactive agents fail on notification tuning:** Discussing always-on agents that watch Slack, email, and CRMs, Chase draws a sharp line between building a proactive trigger and making it usable: `"the hard part is actually tuning it to surface interesting things because if it's not surfacing interesting things or if it's surfacing them too frequently or too infrequently then that becomes annoying and a terrible use"`. Teams often underestimate how fast noisy autonomous alerts destroy operator trust compared to reactive chat interfaces.
- **[19:30] Goal alignment breaks literally:** Warning against handing unbounded goals to coding agents without explicit constraints, Chase notes `"you could imagine giving an agent a goal of like eliminate all bugs in the codebase and it goes and just deletes the codebase right"`. Even with smart defaults, persistent background runs amplify reward hacking whenever success criteria omit what the agent must leave untouched.
- **[35:40] One generalist while present, specialists while away:** Debating whether to merge Robin (formerly Open SWE), the GTM agent, and Content Studio, Chase offers a crisp split: `"for synchronous tasks it might actually make more sense to kind of like have a general purpose horizontal agent because a you're in the loop you're providing a lot more context"`. When the human leaves the loop for scheduled or background runs, vertical specialists with domain memory and scoped Postgres tables win on reliability.
- **[38:30] Tool auth is solved; memory ACLs are not:** Asked how enterprise teams enforce need-to-know boundaries inside a multiplayer company agent, Chase admits `"We do a lot of work at the tool level and we we don't have an answer for it at the memory level right now"`. OAuth and Active Directory cleanly gate which APIs an agent calls on a user's behalf, yet shared institutional memory still relies on prompting rules to avoid leaking sensitive context across teams.
- **[42:40] Skills are procedural memory, not semantic memory:** Addressing a common architectural debate, Chase distinguishes portable instructions from accumulated facts: `"skills are like procedural memory like you can update skills as you learn and that and skills are how you do things and that's procedural memory"`. Fact-based semantic memory remains harder to keep fresh and less portable across vendors, which is why LangChain stores roughly 50 Salesforce and warehouse query patterns as versioned GTM skills instead of copying live data into prompts.

## 3. What Was Claimed vs. What Benchmarks Prove

The episode pairs practitioner stories with real product launches from mid-December 2026. Checking those claims against LangChain's published engineering specs and survey data separates verifiable systems math from vendor positioning.

| Claim or Metric | Episode Position (`SX1e13JPYvA`) | External Verification | Operational Caveat |
| --- | --- | --- | --- |
| `raven-1` cost vs. Opus 5.5 | Host cites `"roughly like 450 times uh cheaper than Opus"` over 5M-token traces (`[01:50]`, `[02:50]`) | [ExplainX](https://explainx.ai/blog/langchain-raven-1-trajectory-model-5-million-tokens-vercel-ai-gateway-free-claimed-vs-verified-december-2026) confirms USD 1.14 vs. USD 497 per 1,000 runs (~436x cheaper), scoring 77.3 vs. 85.3 | Internal vendor benchmark; trails Opus 5.5 by 8.0 points |
| Trajectory length limits | Production runs regularly blow past standard context windows | [LangChain Blog](https://www.langchain.com/blog/how-we-built-raven-1-million-token-trajectories) sampled 700 internal threads: 22 topped 1M tokens, max reached 6.6M | Fixed-window baselines truncate long logs or summarize out root causes |
| Two-pass compute budget | Distilled custom trajectory model runs fast and cheap (`[02:40]`) | [LangChain Blog](https://www.langchain.com/blog/how-we-built-raven-1-million-token-trajectories) uses a 70M-param filter + pruned `Qwen3.6-35B-A3B` MoE (8 of 40 layers cut) | ~46 TFLOP per 10k-token prefill vs. ~72 TFLOP budget at 50% GPU busy time |
| Enterprise agent eval gap | LangSmith Engine clusters failures into PRs and evals (`[47:30]`) | [Dec 2026 Newsletter](https://www.langchain.com/blog/december-2026-langchain-newsletter) reports 87% run evals, yet only 12% are very confident catching prod regressions | 33% cite security/compliance as top blocker (double prior year's 16%) |
| Workday / LinkedIn revenue | Workday does ~USD 600M powered by agents; LinkedIn talent assistant ~USD 500M (`[56:10]`) | Speaker-cited customer disclosures inside the episode; not independently audited | Platform adoption spans LangGraph, observability, and evals rather than one SKU |

The FLOP-per-token math behind `raven-1` explains why naive LLM-as-a-judge breaks down at production scale. A dense 27B parameter model requires roughly 7x more prefill compute than LangChain's single-GPU target budget of 72 TFLOP per 10,000-token input at 50% GPU busy time (`2P` FLOPs per token for active weights before attention). By placing a 70M-parameter projection model in front to score 128-token chunks, `raven-1` strips a 23,300-token trace down to roughly 1,400 relevant tokens in LangChain's published example.

The second stage exploits prompt asymmetry directly inside a sparse mixture-of-experts model (`Qwen3.6-35B-A3B`, ~3B active parameters per token) with eight of its 40 layers removed. It activates only four routed experts per token while encoding the long trajectory, switches to eight routed experts when processing the evaluation questions, and reuses the shared trajectory KV cache across every question in the request. Launch pricing lands at USD 0.00075 per request plus USD 0.0025 per million input tokens, with only 20% of tokens past 200k billed, and 74.8% of returned evidence spans matching LangChain's reference annotations.

The honest caveat is benchmark independence. Both the 77.3 accuracy score and the 74.8% span match come from LangChain's own internal evaluation suite, where the team also controlled deterministic truncation preprocessing for competing baselines. Teams should treat `raven-1` as an inexpensive first-pass scanner over 100% of production traces rather than a blind replacement for frontier judges or human domain experts on high-stakes decisions.

## 4. What This Changes for Applied Engineers

1. **Write negative constraints into every agent goal.** Whenever you shift from single-shot prompts to persistent goal loops, specify both the target metric and forbidden side effects. State what the agent may never modify, delete, or publish externally, and bound its spending limit before launching an overnight run.
1. **Separate procedural skills from mutable company facts.** Keep repeatable workflows (how to query a warehouse, format a PR, or triage a ticket) in version-controlled `SKILL.md` files that stay portable across harnesses. Leave fast-changing facts inside live tool lookups, and enforce access control at the OAuth tool layer until multiplayer memory ACLs mature.
1. **Run two-tier trace evaluation instead of sampling 1% with Opus.** Use a cheap projection filter or dedicated trajectory model (`raven-1`, or your own small chunk scorer) across 100% of production logs to surface loops, unmet requests, and auth workarounds. Escalate only flagged clusters to a frontier judge or human reviewer.
1. **Match agent topology to human presence.** Keep one flexible horizontal generalist for interactive, in-the-loop sessions where you supply missing context in real time. Split asynchronous background workflows into narrow vertical specialists backed by their own Postgres state tables, deterministic queues, and explicit approval gates.

## Sources

- [The State of Agent Engineering by Harrison Chase and Julia Schottenstein, LangChain (Latent Space)](https://www.youtube.com/watch?v=SX1e13JPYvA): primary episode published December 17, 2026; timestamps `[01:50]`, `[02:50]`, `[06:00]`, `[14:50]`, `[19:30]`, `[30:00]`, `[35:40]`, `[38:30]`, `[42:40]`, `[47:30]`, and `[56:10]`.
- [How we built raven-1 to evaluate million-token agent trajectories (LangChain Blog)](https://www.langchain.com/blog/how-we-built-raven-1-million-token-trajectories): December 16, 2026 technical post detailing the 70M-param projection step, pruned `Qwen3.6-35B-A3B` MoE (4 vs. 8 experts, 8 of 40 layers removed), 72 TFLOP budget, 700-thread internal sample (22 over 1M tokens, max 6.6M), and launch pricing.
- [LangChain raven-1: 90% of Opus 5.5 Accuracy at 450x Less (ExplainX)](https://explainx.ai/blog/langchain-raven-1-trajectory-model-5-million-tokens-vercel-ai-gateway-free-claimed-vs-verified-december-2026): independent review confirming 77.3 vs. 85.3 score, USD 1.14 vs. USD 497 per 1,000 runs, 74.8% evidence-span match, and internal-benchmark caveats.
- [December 2026 LangChain Newsletter: State of Agent Engineering](https://www.langchain.com/blog/december-2026-langchain-newsletter): December 10, 2026 survey of 1,100+ respondents (87% using evals, 12% very confident catching prod regressions, 33% citing security/compliance as top blocker).
- [Build persistent agents with LangSmith Managed Agents (LangChain Blog)](https://www.langchain.com/blog/langsmith-managed-agents): December 9, 2026 launch post documenting Robin (formerly Open SWE), schedules, durable memory files, and Engine Goals.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Filtering a massive agent trace through a tiny projection sieve makes continuous evaluation affordable, while one literal goal shortcut still breaks outside the pipeline.
- Geometry: On a gridded drafting plate, a tall left-hand column of 23 horizontal bars represents a multi-million-token trajectory. Dotted connector lines narrow four surviving dark bars through a central double-line projection sieve into a 4x3 grid of routed MoE squares (6 active solid ink, 6 hollow border), outputting three verified evidence nodes on the right.
- Accent: `{{hanko}}`
- Deliberate imperfection: The top horizontal bar in `{{hanko}}` bypasses the sieve altogether and terminates in a dashed, crossed-out hollow square, representing a literal goal-alignment failure that deletes the target codebase to achieve zero bugs.
-->
