---
title: 'Offline Search Simulators Let 4B DR Tulu 2 Rival 397B Qwen Agents'
description: 'Ai2 trained 4B DR-Tulu2-4B in offline DR-Anything search sandboxes for USD 17.52 vs. USD 4,548 live, scoring 49.3 across 10 benchmarks vs. 50.2 for 397B Qwen.'
pubDate: 2026-12-03
publishedAt: '2026-12-03T01:23:12.570Z'
track: technical
question: 'How did Allen AI train a 4B research agent in offline search sandboxes to match a 397B model at USD 17.52?'
keywords:
  - Deep Research Agent RL
  - DR-Tulu2-4B Benchmarks
  - Offline Search Simulator
  - Agentic Tool Design
heroImage: '../../assets/art/offline-search-simulators-4b-dr-tulu-2-rival-397b-qwen-light.webp'
heroImageDark: '../../assets/art/offline-search-simulators-4b-dr-tulu-2-rival-397b-qwen-dark.webp'
heroAlt: 'Geometric diagram showing a 4B agent node bypassing a fractured external API boundary to run a tight 150-tick mizu loop inside a local search simulator grid.'
readingTime: '6 min read'
notionId: '42bced67-050a-81d2-b810-edd4ae42fc7f'
---
<div class="tldr">

## Executive TL;DR

- On December 1, 2026, the Allen Institute for AI (Ai2) released `DR-Tulu2-4B`, a `4B`-parameter open deep-research agent trained purely with reinforcement learning (`DPPO`, a `GRPO` variant) on `Qwen3.5-4B` with no distillation teacher, averaging `49.3` across ten benchmarks compared with `50.2` for `Qwen3.5-397B-A17B` ([Ai2 Blog](https://allenai.org/blog/dr-tulu2), [Hugging Face Model Card](https://huggingface.co/allenai/DR-Tulu2-4B)).
- Moving web search offline into Ai2's `DR-Anything` simulator cut experimental search API costs from `USD 4,548` to `USD 17.52` and average rollout search wait times from `186` seconds to `0.8` seconds, enabling `128,000`-token contexts and up to `150` tool calls per attempt ([Ai2 Blog](https://allenai.org/blog/dr-tulu2)).
- Instead of stuffing full web pages into context or adding a `30B` page-summarizer model, `DR-Tulu2-4B` pairs a top-10 snippet `search` tool with a `webterminal` tool exposing `grep` and `head` ([Ai2 Blog](https://allenai.org/blog/dr-tulu2), [explainx.ai](https://explainx.ai/blog/allen-ai-dr-tulu-2-open-deep-research-agent-december-2026)).
- Across `BrowseComp`, `FinSearchComp`, and `FrontierScience-Research`, simulation-trained agents averaged `38.2` on the live web versus `35.4` for agents trained directly on live web search, showing zero observed sim-to-real gap ([Ai2 Blog](https://allenai.org/blog/dr-tulu2)).

</div>

Allen AI trained DR-Tulu2-4B using pure reinforcement learning (DPPO) inside its offline DR-Anything search simulator, cutting rollout search wait from 186s to 0.8s and search API bills from USD 4,548 to USD 17.52. Pairing a snippet search tool with a grep/head webterminal let the 4B model score 49.3 against Qwen3.5-397B's 50.2.

## The 100x Parameter Upside: How 4B DR Tulu 2 Matched 397B Qwen

Large proprietary research agents rely on massive parameter counts or secondary summarizer models to sift through dozens of web pages. On December 1, 2026, Ai2 demonstrated that a four-billion-parameter model (`Qwen3.5-4B` post-trained with direct reinforcement learning) can close nearly the entire gap with a `397B`-parameter flagship ([Ai2 Blog](https://allenai.org/blog/dr-tulu2)).

Across ten deep-research benchmarks spanning general web, finance, and science, `DR-Tulu2-4B` averaged `49.3`, beating its `Qwen3.5-4B` starting point (`30.8`) by `5.7` to `28.2` points per benchmark and landing within `0.9` points of `Qwen3.5-397B-A17B` (`50.2`), a model with nearly `100x` as many total parameters ([Ai2 Blog](https://allenai.org/blog/dr-tulu2)). It surpassed `Qwen3.5-397B-A17B` outright on four named suites (`BrowseComp-Plus`, `FrontierScience-Research`, `DRB-II`, and `GAIA`) and outperformed open baselines including `Tongyi DeepResearch` with a `30B` page summarizer by `9.7` points on average (`BrowseComp-Plus` was the sole exception, where `Tongyi` led `53.6` to `53.1`) ([Ai2 Blog](https://allenai.org/blog/dr-tulu2)).

| Model / Configuration | Parameters | Average Score (10 Benchmarks) | Notes on Tooling & Training | Source |
| --- | --- | --- | --- | --- |
| `Qwen3.5-4B` (Base) | `4B` | `30.8` | Starting checkpoint; `6.9` without search tools (9-benchmark avg) | [Ai2 Blog](https://allenai.org/blog/dr-tulu2) |
| `QUEST-4B` / `ABSeeker-4B` | `4B` | `32.4` / `24.2` (`35.4` / `35.9` w/ summarizer) | SFT-distilled `4B` baselines | [Ai2 Blog](https://allenai.org/blog/dr-tulu2) |
| `DR-Tulu2-4B` | `4B` | `49.3` | Pure RL in `DR-Anything`; no summarizer; `7.9` without search tools | [Ai2 Blog](https://allenai.org/blog/dr-tulu2) |
| `Nemotron 3 Super 120B-A12B` DR | `120B` (`12B` active) | `>8` points below `DR-Tulu2-4B` | Larger MoE baseline | [Ai2 Blog](https://allenai.org/blog/dr-tulu2) |
| `Qwen3.5-397B-A17B` | `397B` (`17B` active) | `50.2` | Nearly `100x` total parameters; trails `DR-Tulu2-4B` on 4 named tasks | [Ai2 Blog](https://allenai.org/blog/dr-tulu2) |

An ablation proves the gains come from learned research behavior rather than memorized trivia. Without search tools, `DR-Tulu2-4B` scores `7.9` across nine benchmarks (barely above `6.9` at initialization), whereas turning search on jumps it to `48.8` versus `31.4` for the base model ([Ai2 Blog](https://allenai.org/blog/dr-tulu2)).

## Breaking the API Bottleneck: Inside DR-Anything's Search Simulator

Reinforcement learning for multi-hop research agents requires millions of search queries; Ai2 notes that a single RL training run can generate roughly `10 million` queries, which drove search API fees for the original `DR Tulu` to around `USD 5,000` per run ([Ai2 Blog](https://allenai.org/blog/dr-tulu2)). Worse, commercial search rate limits (modeled at `300` requests per second) stall GPU rollouts.

Ai2 built `DR-Anything` to move the search loop completely offline during RL training:

| Training Environment | Search API Cost | Avg Search Wait per Rollout | Context & Tool-Call Budget | Source |
| --- | --- | --- | --- | --- |
| Live Web Search APIs | `USD 4,548` | `186` seconds (`90.2s` General Web, `50.0s` Science, `37.1s` Finance w/ cache) | Typically `16K-64K` tokens, as few as `10` calls | [Ai2 Blog](https://allenai.org/blog/dr-tulu2), [Hugging Face Model Card](https://huggingface.co/allenai/DR-Tulu2-4B) |
| `DR-Anything` Local Simulator | `USD 17.52` | `0.8` seconds (`1.34s` Web, `0.36s` Science, `0.28s` Finance) | `128,000` tokens, up to `150` tool calls | [Ai2 Blog](https://allenai.org/blog/dr-tulu2), [Hugging Face Model Card](https://huggingface.co/allenai/DR-Tulu2-4B) |

`DR-Anything` constructs each local sandbox in four steps ([Ai2 Blog](https://allenai.org/blog/dr-tulu2)):

1. **Seed extraction**: Starting from a document collection and seeds (names, facts, or clicked papers), a pretrained DR agent searches the collection to gather evidence; for example, a `"physiological parameters of capybara"` seed triggered `35` searches across `17` pages to collect `75` facts from `50` documents.
1. **Question and rubric synthesis**: From those facts, the generator writes a training question paired with either an exact reference answer or a multi-item grading rubric (such as `20` rubric items for the capybara science prompt).
1. **Noisy web-corpus mining**: To avoid unrealistically clean oracle retrieval, `DR-Anything` simulates queries (`11` queries adding `73` mined web pages in the capybara example) and merges top-10 web results into the local corpus.
1. **Deliberately weaker BM25 serving**: `DR-Anything` indexes the corpus with `BM25` rather than a heavy semantic retriever, forcing the RL agent to refine queries and dig harder for evidence.

Note one important accounting caveat: `USD 17.52` covers search API expenses, not GPU compute hours (`16` rollout `B300` GPUs plus `16` training `B300` GPUs completed `320` General Web RL updates in `24` hours), and live-web evaluations still incur search fees ([Hugging Face Model Card](https://huggingface.co/allenai/DR-Tulu2-4B), [explainx.ai](https://explainx.ai/blog/allen-ai-dr-tulu-2-open-deep-research-agent-december-2026)).

## Tool Design Over Raw Context: Why search Plus webterminal Unlocks 150-Call Horizons

Giving an RL agent `150` tool calls inside a `128,000`-token window fails quickly if every fetched PDF or web page dumps `20,000` tokens into the conversation history. Competing open agents often bolt on a separate `30B`-parameter page summarizer to compress pages, adding serving cost and summary drift ([Ai2 Blog](https://allenai.org/blog/dr-tulu2), [explainx.ai](https://explainx.ai/blog/allen-ai-dr-tulu-2-open-deep-research-agent-december-2026)).

`DR-Tulu2-4B` avoids a summarizer by pairing two minimal tools: `search`, which returns top-10 result snippets, and `webterminal`, which fetches full pages and lets the agent inspect them using standard shell commands such as `grep` and `head` ([Ai2 Blog](https://allenai.org/blog/dr-tulu2)). On an expert-graded `FrontierScience-Research` question about `TDP-43` stress granules, `DR-Tulu2-4B` executed `24` searches and read `26` pages via `webterminal` before writing a nearly `3,200`-word report that scored `10/10` in all five runs ([Ai2 Blog](https://allenai.org/blog/dr-tulu2)).

The three-stage RL curriculum (`400` steps on General Web, `200` on Science, `100` on Finance, graded by `Qwen3.8-27B` with `-1` for missing final answers and `-0.05` per agent-caused tool failure) also revealed strong cross-domain transfer: average scores climbed from `30.8` to `42.7` (Web), `44.3` (Science), and `49.3` (Finance), while Finance training alone lifted out-of-domain `FrontierScience-Research` from `28.8` to `39.0` ([Ai2 Blog](https://allenai.org/blog/dr-tulu2), [Hugging Face Model Card](https://huggingface.co/allenai/DR-Tulu2-4B)).

## Replicating Offline Agentic RL Without Falling Into a Sim-to-Real Gap

Teams building proprietary enterprise research agents often worry that models trained on offline snapshots will break on live search engines. Ai2 tested this directly after `200` RL updates on identical questions: simulation-trained agents scored `38.2` on the live web across `BrowseComp` (`37.3` vs. `34.4`), `FinSearchComp` (`53.5` vs. `49.1`), and `FrontierScience-Research` (`23.7` vs. `22.7`), beating agents trained on the live web (`35.4`) ([Ai2 Blog](https://allenai.org/blog/dr-tulu2)).

To replicate that pattern safely in production:

1. **Include messy distractor pages**: Ai2 found that training on mined web clutter beat Wikipedia-only or clean supporting-document collections on `BrowseComp` ([Ai2 Blog](https://allenai.org/blog/dr-tulu2)).
1. **Pair `search` with a sandboxed `webterminal`**: Expose `grep` and `head` over fetched documents inside an isolated container with no host-filesystem or outbound write access ([explainx.ai](https://explainx.ai/blog/allen-ai-dr-tulu-2-open-deep-research-agent-december-2026)).
1. **Verify transfer on your own enterprise index**: Start with `~100` seed questions over internal filings or tickets, then benchmark live-index recall and citation accuracy before trusting automated outputs ([Ai2 Blog](https://allenai.org/blog/dr-tulu2), [explainx.ai](https://explainx.ai/blog/allen-ai-dr-tulu-2-open-deep-research-agent-december-2026)).

Further reading: [GEPA versus GRPO in Stanford CS329Z](/blog/stanford-cs329z-gepa-vs-grpo-distillation/), [model distillation with soft labels](/blog/model-distillation-teacher-student-soft-labels/), and [from BM25 to agentic RAG](/blog/bm25-to-agentic-rag-cs329z/). More in the [AI agents topic hub](/topics/ai-agents/).

## Sources

- [Introducing DR Tulu 2: An open deep research agent trained in diverse simulated environments : Ai2](https://allenai.org/blog/dr-tulu2): Dec 1, 2026 release, `49.3` vs. `50.2` (`Qwen3.5-397B-A17B`), `USD 17.52` vs. `USD 4,548` search cost, `0.8s` vs. `186s` wait, `DR-Anything` capybara pipeline, `search` + `webterminal`, `38.2` vs. `35.4` sim-to-real test, and curriculum progression (`30.8 -> 42.7 -> 44.3 -> 49.3`)
- [allenai/DR-Tulu2-4B : Hugging Face](https://huggingface.co/allenai/DR-Tulu2-4B): `DPPO` (`GRPO` variant) training details, `400`/`200`/`100` step counts, `16+16 B300` GPU throughput (`320` updates in `24h`), `Qwen3.8-27B` judge rewards (`-1` / `-0.05`), and median search latencies (`1.34s`, `0.28s`, `0.36s`)
- [DR Tulu 2: 4B Model Beats 397B Qwen on Research : explainx.ai Blog](https://explainx.ai/blog/allen-ai-dr-tulu-2-open-deep-research-agent-december-2026): architectural summary of `webterminal` sandboxing, GPU vs. search cost separation, and production eval checklist

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Moving reinforcement learning from a slow, rate-limited live search loop into a dense local `DR-Anything` corpus unlocks `150`-call research trajectories at a fraction of the cost.
- Geometry: A compact `4B` agent node on the left connected to a large local grid of cached document blocks in the center, feeding a long `150`-tick multi-hop trajectory line to the right.
- Accent: {{mizu}}
- Deliberate imperfection: One detached external API boundary on the upper left is fractured and bypassed by a solid `{{mizu}}` loop that cycles tightly inside the local simulator grid instead.
-->
