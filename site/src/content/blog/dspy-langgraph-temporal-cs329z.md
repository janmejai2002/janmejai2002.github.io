---
title: 'DSPy vs. LangGraph vs. Temporal: When Agent Frameworks Help or Hurt'
description: 'Stanford CS329Z Lecture 5 compares DSPy, LangGraph, Temporal, and open harnesses, showing when compiled prompts hit 100% and why 11 coding CLIs skip frameworks.'
pubDate: 2026-12-06
publishedAt: '2026-12-06T08:21:41.844Z'
track: talks
question: 'When should teams compose DSPy, LangGraph, and Temporal, and why do production coding agents skip frameworks?'
heroImage: '../../assets/art/dspy-langgraph-temporal-cs329z-light.webp'
heroImageDark: '../../assets/art/dspy-langgraph-temporal-cs329z-dark.webp'
heroAlt: 'Minimal geometric schematic showing a dashed outer durable-execution perimeter enclosing a three-node directed state graph where the entry node holds a vermilion hanko compiled-signature core.'
readingTime: '5 min read'
notionId: '42eced67-050a-8112-9490-db32d5f11b6c'
---
<div class="tldr">

## Executive TL;DR

- Stanford lecturer Michael Ryan maps the agent framework stack across four layers: model APIs, workflow programs (`DSPy`, `LangGraph`), pre-built harnesses (`mini-swe-agent`, `OpenHands`, `Pi`), and durable execution or telemetry (`Temporal`, `Langfuse`, `MLflow`) ([Stanford CS329Z Lecture 5](http://www.youtube.com/watch?v=q0Q-Hy8TTps)).
- Compiling a `DSPy` signature with the `GEPA` optimizer lifted `Gemma 3 12B` from 55 percent to 100 percent accuracy on a held-out email extraction test set, though optimization burns roughly a million tokens upfront.
- `DSPy` and `LangGraph` are composable: teams can place `DSPy`-optimized extraction nodes inside a `LangGraph` state machine with conditional Python routing edges.
- `Temporal` adds worker/activity crash recovery across multi-hour runs, filling a gap where `LangGraph` checkpointers only save state between graph nodes ([Data Science Collective](https://medium.com/data-science-collective/langgraph-vs-temporal-for-ai-agents-durable-execution-architecture-beyond-for-loops-a1f640d35f02)).
- A 2026 source-code audit of 11 production coding harnesses (`Claude Code`, `Codex CLI`, `Gemini CLI`, `OpenHands`, `Pi`) found zero imports of `LangChain` or `LangGraph`, showing why teams must weigh framework lock-in against raw async loops ([arXiv 2609.00006](https://arxiv.org/html/2609.00006v1)).

</div>

## 1. The Core Argument in Three Sentences

Agent frameworks speed up prototyping by abstracting prompt formatting, state transitions, and crash recovery, much like PyTorch abstracts manual backpropagation derivatives. However, each framework solves a different slice of the stack: `DSPy` compiles typed signatures and optimizes prompts against evaluation metrics, `LangGraph` orchestrates branching state machines, and `Temporal` guarantees durable execution across flaky workers. Because abstractions hide raw prompts and add multi-year maintenance dependencies, engineers should start simple, compose only the layers justified by their domain evals, and verify every framework choice against bare-metal baselines.

## 2. Five Timestamped Inflection Points

### [00:08:20] Observability Surfaces Errors; Reliability Heals Automatically

Teams often conflate tracing dashboards like `Langfuse` or `MLflow` with durable execution engines like `Temporal`. Ryan draws an operational boundary between passive debugging and automated crash recovery:

> "the observability is meant to be about looking at what is happening and traces and um if there's errors and stuff like that like it's surfacing it to you to go and fix it Whereas the reliability tools they do all of those things but on top of that it's like I need to make sure that if this crashes it comes back online and like it's automatically healing the system"

### [00:31:50] Compiling Prompts Lets a Small 12B Model Hit 100% Accuracy

In a live notebook demo extracting calendar events from emails, `GPT-5.4-nano` hits 100 percent accuracy out of the box while `Gemma 3 12B` scores 55 percent (`11/20`). Running `DSPy`'s `GEPA` prompt optimizer over 30 training examples flips the small open-weight model to perfection without changing weights:

> "it rewrote the prompt And so I run this and you can see our small model now is getting 100% accuracy So and what changed It's just the instruction"

### [00:50:35] Composing `DSPy` Nodes Inside `LangGraph` State Machines

Developers frequently frame `DSPy` and `LangGraph` as mutually exclusive rivals. Ryan shows they target complementary layers (prompt optimization versus distributed graph state) and compose cleanly inside one pipeline:

> "the interesting thing is you could actually compose them like you could actually have DSPI calls be a node in your langraph graph"

### [01:00:30] Why `Meta-Harness` Benchmarks Skew Against General Harnesses

Research papers like `Meta-Harness` let LLMs rewrite their own tool wrappers to climb `Terminal-Bench 2` leaderboards. Ryan cautions practitioners against reading those scores as proof that self-modifying harnesses beat general tools like `Claude Code`:

> "comparisons between like a meta harness and like cloud code and stuff is a little unfair because the way they do this is like they look at tasks from terminal bench and optimize it to be good at terminal bench whereas cloud code is supposed to be good at everything"

### [01:14:50] Framework Abstractions Hide Prompts and Add 10-Year Dependency Risk

Closing the lecture with a nod to the "show me the prompt" critique, Ryan warns that every external orchestration dependency introduces long-term maintenance risk if the underlying ecosystem shifts:

> "building on top of frameworks adds dependencies and reliance on external libraries to be maintained Uh so the three libraries I showed you today are very actively maintained Um and they can be good picks But maybe some some library comes along that does something in a really elegant way that you really like Another consideration is just like you know if I'm building this system that I want to last for 5 years 10 years more um is this library going to always be around"

## 3. What Was Claimed vs. What Benchmarks Prove

Recent 2026 empirical studies back up both the upside of Ryan's framework stack and his closing skepticism. On prompt optimization cost (`[00:32:30]`), where Ryan notes `GEPA` can burn roughly 1 million tokens per compile, cross-tier optimization research (`arXiv 2608.10694`) shows that routing over 96 percent of search tokens onto a cheap model tier cuts search cost by 5.6x to 14x while transferring cleanly to stronger deployment models ([arXiv 2608.10694](https://arxiv.org/html/2608.10694v1)). Yet a November 2026 audit (*Simplicity Goes Far*, `arXiv 2611.22605`) found that simple Demonstration-Conditioned Prompt Search (`DCPS`) matched `GEPA`'s macro accuracy on `GPT-4.1-mini` using 55 percent fewer rollouts and 32 percent lower API cost on structured tasks, proving Ryan's rule that teams must justify optimizer token spend ([arXiv 2611.22605](https://arxiv.org/html/2611.22605v1)).

On orchestration (`[00:50:35]` and `[01:03:20]`), production architecture comparisons confirm why teams pair `LangGraph` with `Temporal`. `LangGraph` Postgres checkpointers only persist state between graph nodes, leaving long internal loops vulnerable to process crashes; delegating multi-hour API retries and fan-out batches to `Temporal` activities fixes crash recovery while leaving `LangGraph` to handle branching decisions ([Data Science Collective](https://medium.com/data-science-collective/langgraph-vs-temporal-for-ai-agents-durable-execution-architecture-beyond-for-loops-a1f640d35f02); [LangChain](https://www.langchain.com/resources/langgraph-vs-temporal)).

Finally, a July 2026 source-code anatomy of 11 production coding harnesses (`Claude Code`, `Codex CLI`, `Gemini CLI`, `OpenHands`, `mini-swe-agent`, `Pi`, `OpenCode`, `OpenClaw`, `Aider`, `Hermes`, and `Mistral Vibe`) spanning four million lines of code found zero imports of `LangChain`, `LangGraph`, or `AutoGen` ([arXiv 2609.00006](https://arxiv.org/html/2609.00006v1)). Production coding agents overwhelmingly rely on hand-rolled async loops and deterministic search (`ripgrep`, `glob`), underscoring Ryan's point that bare-metal loops often outlast heavy orchestration libraries.

## 4. What This Changes for Applied Engineers

1. **Match the layer to your bottleneck before importing a framework.** Use a plain async loop for linear coding agents, `DSPy` when small open-weight models need prompt compilation against a clean metric, `LangGraph` for multi-branch state machines, and `Temporal` for multi-hour retry-heavy jobs.
1. **Keep `LangGraph` nodes short and offload batch loops to `Temporal`.** Never run hundreds of sequential API calls inside a single graph node; dispatch long-running I/O to durable `Temporal` activities and wake the graph via webhook.
1. **Cache optimizer runs on disk and benchmark against few-shot baselines.** Lock train/dev/test splits before running `GEPA`, store disk caches for reproducibility, and test a cheap generate-and-select baseline (`DCPS`) before spending a million tokens on evolutionary search.
1. **Build custom domain evals instead of chasing `SWE-bench` scores.** Measure your actual workflow (calendar extraction, invoice routing, ticket triage) across accuracy, latency, and token cost, and keep raw prompts inspectable in logs.

## Sources

- [DSPy vs. LangGraph: AI Agent Frameworks Explained | Stanford CS329Z Lecture 5 with Michael Ryan](http://www.youtube.com/watch?v=q0Q-Hy8TTps)
- [Harness Engineering: A Source-Code Study of Eleven Production Coding Agents (arXiv 2609.00006)](https://arxiv.org/html/2609.00006v1)
- [Simplicity Goes Far: Auditing Prompt Optimizers with DCPS (arXiv 2611.22605)](https://arxiv.org/html/2611.22605v1)
- [Optimize Cheap, Deploy Strong: Cost-Aware Cross-Tier GEPA Optimization (arXiv 2608.10694)](https://arxiv.org/html/2608.10694v1)
- [LangGraph vs Temporal for AI Agents: Durable Execution Architecture - Data Science Collective](https://medium.com/data-science-collective/langgraph-vs-temporal-for-ai-agents-durable-execution-architecture-beyond-for-loops-a1f640d35f02)
- [LangGraph vs Temporal: AI Agent Orchestration Compared - LangChain](https://www.langchain.com/resources/langgraph-vs-temporal)

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

Minimal geometric diagram on warm paper showing the composable agent framework stack: an outer dashed durable-execution perimeter (`Temporal`) encloses a three-node directed state graph (`LangGraph`) connected by solid and dashed conditional edges, with the primary extraction node holding a vermilion hanko compiled-signature core (`DSPy`). No text, no labels, strict paper, ink, border, and hanko palette.
-->
