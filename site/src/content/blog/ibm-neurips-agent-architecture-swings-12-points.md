---
title: 'IBM NeurIPS Study: Agent Architecture Swings Scores 12 Points'
description: 'IBM''s NeurIPS 2026 General Agent Evaluation tests 5 architectures x 5 LLMs x 6 benchmarks, showing 12-point swings and open-weight generality sinks.'
pubDate: 2026-12-06
publishedAt: '2026-12-06T23:21:44.251Z'
track: technical
question: 'How much does agent harness architecture matter versus the LLM, and why do open-weight models hit generality sinks?'
keywords:
  - Agent Architecture Evaluation
  - IBM Exgentic NeurIPS
  - Open-Weight Generality Sinks
  - Harness vs Backbone LLM
heroImage: '../../assets/art/ibm-neurips-agent-architecture-swings-12-points-light.webp'
heroImageDark: '../../assets/art/ibm-neurips-agent-architecture-swings-12-points-dark.webp'
heroAlt: 'Geometric matrix diagram showing 12-point performance variance across agent architectures and an open-weight generality sink.'
readingTime: '6 min read'
notionId: '42eced67-050a-812e-89c5-ecc258a0b7f8'
---
<div class="tldr">

## Executive TL;DR

- **12-point architecture swing:** Released at NeurIPS on December 6, 2026, IBM Research's [General Agent Evaluation](https://research.ibm.com/publications/general-agent-evaluation) (`arXiv:2602.22953`) ran a controlled factorial grid across 5 agent architectures, 5 backbone LLMs, and 6 benchmarks, finding that swapping the agent scaffold around a fixed LLM shifts accuracy by up to 12 percentage points.
- **Backbone still dominates:** Although harness choice drives meaningful variance, the underlying LLM backbone remains the primary determinant of overall task success ([Emergent](https://emergent.sh/news/ibm-general-agent-evaluation-finds-12-point)).
- **Generalists match specialists on 4 of 6 benchmarks:** Without per-domain prompt engineering or custom glue code, leading general-purpose agent architectures performed on par with heavily customized domain-specific systems on four of the six tested benchmarks ([arXiv:2602.22953](https://arxiv.org/abs/2602.22953)).
- **Open-weight generality sinks:** Tested open-weight models collapsed unpredictably under specific architecture-benchmark pairings, a failure mode absent from frontier closed-source models, prompting IBM to release Exgentic (`www.exgentic.ai`), code, leaderboard results, and raw agent traces.

</div>

## The 12-Point Harness Swing: Inside IBM's Controlled NeurIPS Agent Study

Agent benchmarks usually bundle three variables into one opaque score: the underlying language model, the prompting and tool-calling scaffold wrapped around it, and benchmark-specific integration glue. When one system beats another on SWE-bench or Tau-Bench, engineering teams rarely know whether the gain came from smarter weights or a clever retry loop.

IBM Research tackled that blind spot in its NeurIPS 2026 study, [General Agent Evaluation](https://research.ibm.com/publications/general-agent-evaluation) (`arXiv:2602.22953`), officially released with its open-source harness and traces on December 6, 2026 ([Emergent](https://emergent.sh/news/ibm-general-agent-evaluation-finds-12-point)). Instead of testing one fixed harness per model, the authors constructed a full factorial evaluation grid:

- **5 agent architectures:** Comparing tool-calling, Model Context Protocol (MCP), code-generation, and CLI-based general agent scaffolds under identical conditions ([arXiv:2602.22953](https://arxiv.org/abs/2602.22953)).
- **5 backbone LLMs:** Three frontier closed-source models and two open-weight models.
- **6 heterogeneous benchmarks:** Spanning software engineering, customer service, deep research, and personal assistance.

Holding the backbone model constant and swapping only the surrounding agent architecture swung benchmark accuracy by **up to 12 percentage points**. At the same time, IBM's researchers emphasize that backbone model choice still dominates overall performance across the matrix: a weaker model paired with the best scaffold rarely overtakes a stronger frontier model.

The release lands in a crowded field: AI Weekly tracked 675 agent-related stories in the preceding 90 days alone, yet results across labs were rarely comparable because each team benchmarked its own custom harness ([Emergent](https://emergent.sh/news/ibm-general-agent-evaluation-finds-12-point)). For engineering leads, both findings carry immediate weight. Upgrading the foundation model remains the highest-impact move for raw capability, yet leaving a 12-point gap on the table because of mismatched scaffolding is equivalent to throwing away a full generation of model improvements.

## Generalists Match Specialists on 4 of 6 Benchmarks Without Custom Glue

Before this study, two structural gaps prevented systematic cross-protocol comparisons. Existing evaluation harnesses either locked teams into fixed protocol classes (such as web-only BrowserGym or CLI-only Harbor) or required benchmark-specific wiring, human-authored domain prompts, and custom integration glue ([arXiv:2602.22953](https://arxiv.org/abs/2602.22953)).

To break that coupling, IBM introduced **Exgentic** (`www.exgentic.ai`), built around a unifying protocol that decouples any general-purpose agent scaffold from any benchmark environment:

1. **Environment normalization:** The benchmark exposes its task state, observation format, and action space through Exgentic's unified interface rather than custom per-agent prompt templates.
1. **Protocol translation:** Exgentic bridges heterogeneous agent styles (standard JSON tool-calling, MCP tool servers, code-execution loops, and CLI shells) onto that common task contract.
1. **Zero domain adaptation:** General-purpose agents run across all six benchmarks without hand-tuned system prompts or benchmark-specific heuristics.
1. **Trace capture:** Every reasoning step, tool invocation, retry, and error signature is logged into the Open General Agent Leaderboard dataset.

| Agent Approach | Engineering & Maintenance Cost | Cross-Task Parity (IBM Study) | Sensitivity to Backbone Swaps |
| --- | --- | --- | --- |
| **Domain-Specific Custom Agent** | High (bespoke prompts, glued schemas per workflow) | Baseline reference across specialized domains | Tuned to one model; brittle outside target task |
| **General-Purpose Agent Harness** | Low (single unified scaffold across tasks) | Matched custom systems on **4 of 6 benchmarks** | Up to **12pp swing** across scaffolds; open-weight sinks |

The headline engineering result is clear: on **four of the six benchmarks**, leading general-purpose agents performed statistically indistinguishably from heavily customized domain-specific systems ([arXiv:2602.22953](https://arxiv.org/abs/2602.22953)). Teams building internal developer assistants, research copilots, or support triage loops no longer need to maintain six separate bespoke orchestrators when one well-tested general harness covers most workloads.

## Generality Sinks: Why Open-Weight Models Collapse Under Mismatched Scaffolds

The sharpest warning in IBM's paper targets teams planning to swap closed frontier APIs for self-hosted open-weight models to save inference costs. Across the 25 architecture-by-model cells, **the tested open-weight models exhibited "generality sinks"**: systematic performance collapses under particular combinations of agent architecture and benchmark environment ([research.ibm.com](https://research.ibm.com/publications/general-agent-evaluation)). Frontier closed-source models did not show those sudden collapses.

Because aggregate leaderboard scores average across tasks or lock a model to one friendly scaffold, generality sinks stay invisible until production deployment. IBM's behavioral failure analysis shows that different architectures trigger architecture-distinctive error signatures that top-line pass rates cannot separate ([arXiv:2602.22953](https://arxiv.org/abs/2602.22953)). When an open-weight model hits a mismatched scaffold, failures typically cluster into three trace patterns:

- **Malformed tool schemas:** A model trained primarily on flat JSON function calls breaks when dropped into a code-generation or CLI-heavy scaffold, emitting syntax errors or invalid parameter types.
- **Infinite retry loops:** Without strong self-correction under unfamiliar environment errors, the open-weight loop repeats the exact same failing tool call until hitting step limits.
- **Premature termination:** The agent misreads an intermediate environment message as task completion and exits early with partial state.

In short, an open-weight model that looks competitive on a single public coding leaderboard can drop off a cliff if you plug it into a different agent loop without re-evaluating the pair. Because Exgentic releases full execution traces alongside aggregate scores, teams can separate true reasoning failures from brittle tool-schema formatting mismatches before committing to a self-hosted deployment ([arXiv:2602.22953](https://arxiv.org/abs/2602.22953)).

## Running Your Own Architecture-by-Model Matrix With Exgentic Traces

IBM open-sourced the Exgentic evaluation harness, code, leaderboard results, and full raw agent traces so practitioners can test model-scaffold pairings before shipping ([research.ibm.com](https://research.ibm.com/publications/general-agent-evaluation)). Adopt three evaluation rules in your internal CI pipeline:

1. **Test at least two distinct scaffolds before approving or rejecting an open-weight model:** Never benchmark an open-weight model inside a single hard-coded loop. Run it across at least two architectural styles (for example, a structured JSON tool-caller and a code-execution or CLI loop) to verify whether a failure reflects weak model weights or a scaffold-induced generality sink.
1. **Audit raw execution traces, not just pass/fail percentages:** Inspect failed runs from Exgentic-style trace logs to classify errors into schema formatting bugs, retry loops, or premature exits. Fixing a prompt-to-protocol mismatch is far cheaper than retraining or abandoning a model. When an open-weight model fails only inside a CLI scaffold while passing structured JSON tool-calling tasks, the fix sits in the adapter layer rather than the weights.
1. **Standardize on a single general harness first:** Because general-purpose agents matched custom systems on 4 of 6 benchmarks, start new workflows on a unified protocol like MCP or Exgentic's interface and reserve bespoke domain glue strictly for the remaining high-value edge cases where generalist accuracy falls short. Treating the agent harness as a first-class, versioned engineering artifact alongside the model weights keeps those 12 percentage points working in your favor.

## Sources

- [General Agent Evaluation for NeurIPS 2026](https://research.ibm.com/publications/general-agent-evaluation) - IBM Research (Dec 5, 2026)
- [General Agent Evaluation (arXiv:2602.22953)](https://arxiv.org/abs/2602.22953) - arXiv Preprint & Exgentic (`www.exgentic.ai`)
- [IBM General Agent Evaluation Finds 12-Point Swing](https://emergent.sh/news/ibm-general-agent-evaluation-finds-12-point) - Emergent (Dec 6, 2026)

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

A geometric technical matrix on warm washi paper showing five backbone nodes crossed with five architecture lanes, where closed-source nodes stay steady across mizu-blue bars while open-weight nodes drop into a sharp generality sink on one lane.
-->
