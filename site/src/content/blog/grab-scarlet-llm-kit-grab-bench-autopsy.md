---
title: 'Grab AI Autopsy: 25x Prompt Cut, >80% Merge Rate, and Grab Bench'
description: 'Grab shrank Scarlet''s system prompt 25x, lifted data-pipeline MR merge rates from 50% to >80%, and grew Q3 2026 revenue 27% YoY to $1.11B across 900+ cities.'
pubDate: 2026-12-06
publishedAt: '2026-12-06T20:06:34.321Z'
track: case-studies
question: 'How did Grab lift data-agent merge rates past 80% while stopping plausible-but-wrong SQL and tool-call drift?'
heroImage: '../../assets/art/grab-scarlet-llm-kit-grab-bench-autopsy-light.webp'
heroImageDark: '../../assets/art/grab-scarlet-llm-kit-grab-bench-autopsy-dark.webp'
heroAlt: 'Geometric diagram showing a compact moss core wired to four skill cards feeding a central verification gate and a tall moss merge column on the right, with a misaligned dashed SQL block below.'
readingTime: '6 min read'
notionId: '42eced67-050a-8174-a049-d0fbc803adff'
---
<div class="tldr">

## Executive TL;DR

- Southeast Asian superapp Grab [rebuilt](https://engineering.grab.com/how-grab-built-scarlet-blog) `Scarlet`, its Analytics Data Warehouse coding agent, around a short core prompt and an on-demand Markdown skills library in May 2026, shrinking the system prompt roughly 25x.
- After adding automated data-output verification and per-requester permission scoping, Scarlet's target repositories grew 4x, weekly usage tripled, and human merge rates climbed from roughly 50% to over 80%, cutting routine pipeline changes from a full day to 1 or 2 hours.
- Across broader agent teams, Grab replaced ad-hoc bots with [LLM-Kit and GrabGPT Gateway](https://engineering.grab.com/how-grab-builds-and-runs-ai-agents-at-scale) (one endpoint across five model providers, remote MCP servers, and correlated OpenTelemetry logs) to eliminate a two-week wrapper tax per agent.
- To catch silent failures before production, [Grab Bench](https://engineering.grab.com/grab-bench-evaluating-ai) scores deterministic contracts rather than confidence, exposing SQL metric rewrites, MCP parameter drift, and coding patches that pass visible tests while breaking hidden invariants.
- Financially, Grab [reported](https://www.sec.gov/Archives/edgar/data/1855612/000185561226000150/a2026q3-earningspressrelea.htm) $1,112 million in Q3 2026 revenue (up 27% year over year), record Adjusted EBITDA of $237 million (up 73% year over year), and $533 million in trailing 12-month Adjusted Free Cash Flow.

</div>

## 1. The Deployment

Grab serves 57 million monthly transacting users across more than 900 cities in eight Southeast Asian countries. Early internal AI bots started as isolated Slack experiments where an afternoon's reasoning loop required two weeks of surrounding plumbing: OIDC authentication, HashiCorp Vault secrets, PGVector setup, tracing, and health probes.

Rather than forcing teams into a rigid centralized platform, Grab standardized on a scaffolded FastAPI framework (`LLM-Kit`), a multi-provider gateway (`GrabGPT Gateway`), remote Model Context Protocol (MCP) servers, an internal production-shaped benchmark (`Grab Bench`), and specialized teammates led by `Scarlet` in the Analytics Data Warehouse (ADW) team.

Four architectural layers govern the production stack:

1. **LLM-Kit Scaffold and GrabGPT Gateway**: Engineers fill out a short UI form and receive a GitLab repository pre-wired with FastAPI, Terraform, Vault INI secret interpolation, PGVector storage, and an OpenAI-compatible `GrabGPT Gateway` resolver spanning five model providers across environments and data tiers.
1. **Dynamic Markdown Skills Library (`Scarlet`)**: Instead of packing every team's repository conventions into a bloated static prompt, `Scarlet` runs on a tiny core prompt and loads team-specific or capability-specific Markdown skill files on demand, reviewed and versioned like code.
1. **Runtime-Discovered MCP Tools and Unified Tracing**: Rather than hardcoding tool functions inside agent processes, services discover capabilities over remote MCP servers, while a single auto-instrumentor stamps FastAPI, outbound HTTP, LangChain, and MCP spans with Kubernetes metadata and injects trace IDs into Grafana and Kibana logs.
1. **Contract-Based Evaluation (`Grab Bench`)**: A configurable harness runs model providers through task plugins on synthetic or redacted Grab-shaped cases, scoring SQL metric faithfulness, tool-parameter contracts, and hidden repository invariants via deterministic scorers or LLM judges.

When an engineer or upstream agent triggers `Scarlet` on a data-warehouse change, execution follows five steps:

1. A Slack thread, Jira ticket, or calling agent submits the enhancement request under the requester's own identity and permissions.
1. `Scarlet` matches the target repository and loads only the relevant Markdown skill documents for that team's conventions, keeping prompt size 25x smaller than v1.
1. The agent edits the pipeline code, invokes remote MCP tools as needed, and executes the change in a test environment.
1. Before opening a merge request, `Scarlet` runs automated validation checks against the actual output data produced by the modified pipeline rather than trusting syntax or unit tests alone.
1. An engineer reviews the verified diff and output proof in GitLab, retaining final merge authority.

## 2. The Balance Sheet

Grab's [Q3 2026 SEC Form 6-K filing](https://www.sec.gov/Archives/edgar/data/1855612/000185561226000150/a2026q3-earningspressrelea.htm) (quarter ended September 30, 2026) shows operating efficiency across all three segments. Total revenue rose 27% year over year (30% constant currency) to $1,112 million, Deliveries segment Adjusted EBITDA margin expanded 65 basis points year over year to 2.7%, Mobility margin held at 8.9%, and Financial Services ($201 million revenue, up 124% year over year) swung to its first positive Adjusted EBITDA of $12 million. Consolidated Adjusted EBITDA jumped 73% year over year to a record $237 million, GAAP profit reached $18 million, and trailing 12-month Adjusted Free Cash Flow nearly doubled to $533 million.

Internally, Grab avoided multi-week engineering overhead and silent rework by measuring platform efficiency in cycle time, merge acceptance, and evaluation pass rates rather than raw prompt counts:

| System / Financial Metric | V1 / Prior Baseline | V2 / Q3 2026 Production State | Measured Impact |
| --- | --- | --- | --- |
| Q3 2026 Revenue & Adj. EBITDA | $137M Adj. EBITDA (Q3 2025) | $1,112M rev (+27%), $237M Adj. EBITDA (+73%) | $533M TTM Adj. FCF (nearly 2x YoY) |
| `Scarlet` ADW System Prompt | Single bloated prompt (1 team) | Short core + Markdown skills | Prompt shrank ~25x; 4x more repos |
| `Scarlet` Engineering Throughput | ~1 day per enhancement; ~50% merge | 1 to 2 hrs/task; >80% MR merge rate | 3x weekly usage since May 2026 |
| Agent Infrastructure Setup | ~2 weeks wrapper plumbing vs 1 afternoon loop | `LLM-Kit` FastAPI/Terraform scaffold | Swapping 5 providers is config-only |
| `GrabGPT` / `Scarlet` Validation | ~1 hr manual data check (often skipped) | Automated output-data verification | Closed unverified-MR bottleneck |

The `Scarlet` economics highlight why validation drives real ROI. Cutting a data pipeline change from one day to one or two hours yielded zero net savings in v1 when engineers still had to spend an hour validating output data manually, or worse, skipped validation and merged broken pipelines, dragging acceptance down to roughly 50%. Automating data verification lifted the merge rate past 80% while tripling weekly adoption.

## 3. The Edge Cases and Breakages

Grab's July, August, and November 2026 engineering postmortems document four concrete ways production agents failed once they moved beyond single-team demos:

1. **Plausible-but-wrong outputs beating naive checks**: In [Grab Bench](https://engineering.grab.com/grab-bench-evaluating-ai), Grab's engineers found that overt hallucinations were rare compared to subtle plausibility errors that human reviewers routinely skimmed past. Row-level failure audits exposed four exact patterns: SQL generation preserved query structure while silently altering the underlying business metric; tool calling chose the right tool family while drifting on parameters; profile updates cited every user event instead of only supporting evidence; and coding agents passed visible unit tests while breaking hidden stateful invariants.
1. **Single-prompt lock-in and skipped validation in `Scarlet` v1**: Because v1 stored one team's repository conventions inside a monolithic system prompt, onboarding a second team meant forking the entire bot. Worse, v1 tested only whether code ran in staging without verifying output data correctness, dumping an hour of manual QA onto engineers who frequently skipped it, and executing actions under a shared service identity rather than the requester's permissions.
1. **"Vibe check" rollouts and three-system log grepping**: Grab's earliest Slack support bot shipped with per-channel prompts and zero automated evaluations ("configure it, ship it, and hope"). Whenever an answer failed, engineers had to grep logs across three disconnected systems (the agent workflow, tool calls, and model calls) because no shared trace ID linked them.
1. **Rigid platform lock-in risk**: When centralizing `LLM-Kit`, Grab explicitly avoided building a heavy proprietary DSL or closed agent runtime after realizing fast-moving model and SDK shifts would turn a rigid platform into technical debt within months.

Human escalation and final merge gates stay strictly enforced: `Scarlet` runs strictly under the requesting engineer's own permissions, never auto-merges code, and treats every Markdown skill update through standard code review.

## 4. The Reusable Blueprint

1. **Replace monolithic system prompts with on-demand Markdown skills**: Keep a tiny core instruction set and load team- or repo-specific conventions only when needed, cutting prompt size (25x at Grab) and letting teams maintain agent knowledge via pull requests.
1. **Verify output data, not just execution exit codes**: Coding and data agents gain adoption only when they automate the tedious QA step; test transformed tables and contract invariants before opening a human review PR.
1. **Score contracts on production-shaped benchmarks, never confidence**: Build internal evals (`Grab Bench`) around metric faithfulness, parameter accuracy, and hidden stateful invariants using synthetic or redacted cases that preserve production difficulty without leaking user records.
1. **Ship a thin scaffolded gateway (`LLM-Kit`) instead of a heavy DSL**: Solve OIDC auth, Vault secrets, OpenTelemetry trace correlation, MCP discovery, and five-provider failover once in a FastAPI template so swapping models is a config change rather than an incident.

## Sources

- [How Grab built Scarlet: the AI teammate that turns a Slack message into a production data pipeline](https://engineering.grab.com/how-grab-built-scarlet-blog)
- [Agent platform (Part 1): How we help Grab build and run AI agents at scale](https://engineering.grab.com/how-grab-builds-and-runs-ai-agents-at-scale)
- [Grab Bench: Evaluating AI on Grab-shaped production work](https://engineering.grab.com/grab-bench-evaluating-ai)
- [Grab Reports Third Quarter 2026 Results (SEC Form 6-K Exhibit 99.1)](https://www.sec.gov/Archives/edgar/data/1855612/000185561226000150/a2026q3-earningspressrelea.htm)

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Replacing a bloated monolithic prompt with modular Markdown skill files and an automated data-verification gate lifts valid pipeline merges past 80% while catching subtle SQL and parameter drift.
- Geometry: On the left, a thick dense block representing the old single-team prompt sits beside a compact moss-highlighted core circle wired to four discrete Markdown skill cards; in the center, a data-verification gate filters requests into a tall 80%+ moss merge column on the right, while one subtle dashed SQL block drifts off-metric below.
- Accent: {{moss}}
- Deliberate imperfection: A dashed rectangle below the right-hand gate mirrors the clean SQL shape yet shifts its internal metric bar off-center, representing plausible-but-wrong SQL and tool-parameter drift caught by Grab Bench.
-->
