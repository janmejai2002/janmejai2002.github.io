---
title: '1-Bit Qwen4 Quants Collapse to 17.7% on Local Agents'
description: 'Hugging Face''s Local LLM Leaderboard shows Qwen4-35B-A3B holds near 50% down to 2-bit on DeepSWE, then collapses to 17.7% at 1-bit.'
pubDate: 2026-12-24
publishedAt: '2026-12-24T00:56:59.466Z'
track: technical
question: 'Which exact quantized model files actually hold up for local coding agents before accuracy collapses?'
keywords:
  - Hugging Face Local LLM Leaderboard
  - quantized LLM agent benchmarks
  - DeepSWE quant comparison
  - Qwen4 1-bit collapse
  - GGUF vs EXL3 vs NVFP4
heroImage: '../../assets/art/1-bit-qwen4-quants-collapse-local-agents-light.webp'
heroImageDark: '../../assets/art/1-bit-qwen4-quants-collapse-local-agents-dark.webp'
heroAlt: 'Five stepped precision columns with vertical confidence whiskers stay inside a horizontal overlap band across the first four tiers, then drop abruptly to a short fractured 1-bit column in accent blue on the right.'
readingTime: '8 min read'
notionId: '440ced67-050a-8153-a054-eb0028233394'
---
<div class="tldr">

## Executive TL;DR

- [Hugging Face OpenEvals](https://huggingface.co/spaces/OpenEvals/local-llm-leaderboard) launched a preview Local LLM Leaderboard scoring exact quantized files (GGUF, EXL3, FP8, NVFP4) on agentic coding tasks instead of full-precision base weights.
- On the earlier `terminus-2` DeepSWE harness, [Qwen4-35B-A3B stays within overlapping 95% confidence intervals](https://explainx.ai/blog/hugging-face-local-llm-leaderboard-quantized-models-agentic-benchmarks-deepseek-v4-1-flash-muse-glimmer-december-2026) from FP8 API (54.9%) through Q8_0 (51.3%), UD-Q4_K_XL (53.1%), and UD-Q2_K_XL (49.6%), then drops to 17.7% on 1-bit `UD-IQ1_S` (21.3 GB).
- Compression tolerance varies sharply by architecture: [DeepSeek-V4.1-Flash UD-Q2_K_XL](https://explainx.ai/blog/hugging-face-local-llm-leaderboard-quantized-models-agentic-benchmarks-deepseek-v4-1-flash-muse-glimmer-december-2026) scores 82.65 on the Local AI Intelligence Index versus 83.4 for the FP8 API reference, while [Meta's Muse-Glimmer-1.5-30B Q8_0](https://explainx.ai/blog/hugging-face-local-llm-leaderboard-quantized-models-agentic-benchmarks-deepseek-v4-1-flash-muse-glimmer-december-2026) reaches 77.1 in a 29.6 GB file.
- Single-attempt DeepSWE scores across 113 tasks carry roughly 18-point 95% confidence intervals, so differences of 2 to 4 points between quants are statistical noise rather than a usable ranking.
- Treat the preview board as a coarse filter for your VRAM or unified-memory ceiling, then test the smallest non-collapsed quant on your own repository tasks before committing to an engine.

</div>

## Why Model-Name Benchmarks Mislead Local Agent Builders

Every major model release publishes headline scores measured on full-precision or FP8 weights served across datacenter GPUs. Almost nobody running a local coding agent deploys those weights. Engineers download a 4-bit GGUF for `llama.cpp`, an EXL3 build for `TabbyAPI`, or an NVFP4 checkpoint for `vLLM`, then wonder why their agent loops on simple shell commands or corrupts tool-call JSON.

Quantization damage does not show up evenly across tasks. A heavily compressed model can still write fluent chat replies while failing multi-step repository edits, where one malformed diff or hallucinated flag breaks a 30-turn trajectory. Until late December 2026, local builders had to guess whether a 2-bit or 3-bit quant stayed close to the upstream checkpoint or fell off a cliff.

On December 14, 2026 (with data updated December 22, 2026), [Hugging Face's OpenEvals team](https://huggingface.co/spaces/OpenEvals/local-llm-leaderboard) published the preview Local LLM Leaderboard to measure exact quantized artifacts under identical agentic conditions. According to [Niels Rogge's launch post](https://www.reddit.com/r/LocalLLM/comments/1yr7voj/hugging_face_introduces_the_local_llm_leaderboard/), the team burned 12,000 GPU hours on Hugging Face Jobs to assemble the initial Local AI Intelligence Index v0.1 preview.

The index splits evenly: `index = 0.5 * DeepSWE_pass_rate + 0.5 * Terminal_Bench_2_1_score`, combining 113 real-repository software engineering tasks from DeepSWE with 88 Linux terminal tasks from Terminal-Bench 2.1. Every unified run executes inside a fresh CPU sandbox via the open-source [harbor-hf-jobs runner](https://github.com/NielsRogge/harbor-hf-jobs), using Landlock kernel confinement for network isolation and automated test grading with no LLM judge. Self-served models run on H200 (141 GB) or RTX PRO 6000 (96 GB) GPUs, while the Pi 1.10.0 harness fixes the context window at 262,144 tokens and allows one attempt per task.

Because the harness, grading tests, and context budget stay constant across Pi runs, the spread between rows isolates the actual file: base model, quant, and engine.

## Where the Quantization Cliff Hits: Inside the Qwen4 Numbers

The clearest demonstration of quantization failure on the board sits in the `Qwen4-35B-A3B` series evaluated on the earlier `terminus-2` DeepSWE harness. At 35 billion total parameters with 3 billion active per token, `Qwen4-35B-A3B` is a popular Mixture-of-Experts choice for workstations. Its pass rates stay surprisingly flat across three precision tiers before collapsing at 1-bit.

| Qwen4-35B-A3B Quant | File Size | DeepSWE Pass Rate (`terminus-2`) | Gap vs. FP8 API | Practical Verdict |
| --- | --- | --- | --- | --- |
| FP8 via API (default effort) | n/a | 54.9% | Baseline | Cloud reference |
| Q8_0 (8-bit GGUF) | 60.0 GB | 51.3% | -3.6 pts | Within 95% CI |
| UD-Q4_K_XL (4-bit GGUF) | 36.2 GB | 53.1% | -1.8 pts | Sweet spot (~44% to 62% CI) |
| UD-Q2_K_XL (2-bit GGUF) | 27.7 GB | 49.6% | -5.3 pts | Usable if memory-bound |
| UD-IQ1_S (1-bit GGUF) | 21.3 GB | 17.7% | -37.2 pts | Broken for agent loops |

All figures above come from [ExplainX's December 23 breakdown of the OpenEvals Space](https://explainx.ai/blog/hugging-face-local-llm-leaderboard-quantized-models-agentic-benchmarks-deepseek-v4-1-flash-muse-glimmer-december-2026). Notice two counterintuitive facts in that table.

First, `UD-Q4_K_XL` at 36.2 GB scored 53.1%, edging out the 60.0 GB `Q8_0` file at 51.3%. That 1.8-point inversion does not mean 4-bit is smarter than 8-bit. With 113 tasks and a single attempt per task, `UD-Q4_K_XL` carries a 95% confidence interval spanning roughly 44% to 62%. From FP8 API down to 2-bit `UD-Q2_K_XL` (49.6%), every row sits inside the confidence intervals of its neighbors.

Second, the cliff is not gradual. Dropping from 4-bit (36.2 GB) to 2-bit (27.7 GB) saves 8.5 GB of disk footprint and costs 3.5 percentage points of pass rate. Dropping another 6.4 GB to 1-bit `UD-IQ1_S` (21.3 GB) destroys 31.9 percentage points in one step, pulling the model down to 17.7%. For multi-turn coding agents, 1-bit quantization on a 35B MoE model is a false economy: you still need more than 21 GB just for weights plus KV cache, yet the agent fails four out of five tasks.

Crucially, the cliff location is model-specific. A massive model with heavy parameter redundancy absorbs aggressive quantization far better than a compact sparse model. On the full Local AI Intelligence Index, [DeepSeek-V4.1-Flash UD-Q2_K_XL](https://explainx.ai/blog/hugging-face-local-llm-leaderboard-quantized-models-agentic-benchmarks-deepseek-v4-1-flash-muse-glimmer-december-2026) scores 82.65 on `llama.cpp`, trailing the FP8 API reference (83.4) by just 0.75 points. Even its 1-bit `UD-IQ1_S` build hits 73.5% on DeepSWE Pi. You cannot transfer a bit-width rule of thumb from one model family to another without checking the file's actual agent pass rate.

## Choosing the Right Quant for 16 GB to 250 GB+ Memory Tiers

Most teams pick models in the wrong order: they choose a famous model name, then crush its bit width until it fits their GPU. The leaderboard supports the opposite workflow. Start from your real memory ceiling (leaving headroom for a growing KV cache over long coding sessions), filter for files that fit without spilling onto slow storage, and pick the highest-scoring non-collapsed quant inside that tier.

| Memory Tier (VRAM / Unified) | Leading Leaderboard Candidates | File Size | Reported DeepSWE Pi or Index Score | Selection Note |
| --- | --- | --- | --- | --- |
| About 16 GB | Muse-Glimmer-1.5-30B IQ3_XXS / IQ2_XXS (Magnitude QAD) | 11.3 GB / 8.6 GB | 61.9% / 53.1% (DeepSWE Pi) | 8.6 GB file shows an 8.8-point drop |
| About 24 GB to 48 GB | Muse-Glimmer-1.5-30B Q8_0 or NVFP4; Qwen4 UD-Q4_K_XL | 29.6 GB (Q8_0); 36.2 GB (Qwen4 Q4) | 77.1 / 70.25 (Index); ~55% DeepSWE Pi (Qwen4 Q4) | NVFP4 fits a 24 GB GPU at ~21 GB |
| About 64 GB to 128 GB | NemoChonk-Nano-95B-A7B UD-Q4_K_XL; Qwen3.8-Flash-Next UD-Q4_K_XL | Tier-fit 4-bit | 66.0 / 65.5 (Index); 59.3% DeepSWE Pi (NemoChonk) | Beaten on Index by smaller Muse Q8_0 |
| 250 GB and up | DeepSeek-V4.1-Flash UD-Q2_K_XL / IQ2_XXS / UD-IQ1_S | 250 GB+ class | 82.3% / 77.0% / 73.5% (DeepSWE Pi) | Q2_K_XL hits 82.65 Index vs. 83.4 API |

Two operational lessons stand out from [the December 22 leaderboard snapshot](https://explainx.ai/blog/hugging-face-local-llm-leaderboard-quantized-models-agentic-benchmarks-deepseek-v4-1-flash-muse-glimmer-december-2026) and [Niels Rogge's summary](https://www.reddit.com/r/LocalLLM/comments/1yr7voj/hugging_face_introduces_the_local_llm_leaderboard/).

First, smaller dense or well-quantized checkpoints now beat much larger 4-bit models. Meta's `Muse-Glimmer-1.5-30B` in `Q8_0` (29.6 GB file, listed minimum about 35 GB of memory) reaches an Index score of 77.1 and solves 73.5% of DeepSWE Pi tasks. Its `NVFP4` build scores 70.25 and fits inside a 24 GB GPU at roughly 21 GB. Both outscore `NemoChonk-Nano-95B-A7B UD-Q4_K_XL` (66.0 Index) and `Qwen3.8-Flash-Next UD-Q4_K_XL` (65.5 Index), which demand 64 GB to 128 GB setups.

Second, engine choice and KV-cache headroom matter as much as weight file size. The leaderboard computes minimum VRAM or unified memory for a single request at the full 262,144-token context (weights plus KV cache plus roughly 1.5 GB of buffers). A typical 32K-token local coding session uses less memory than the 262K ceiling, yet a runaway agent loop that dumps full test logs into context will hit an out-of-memory crash if you size strictly to the weight file.

Read the cost-per-task column carefully. OpenEvals prices self-served cloud rentals at USD 5 per hour for an H200 and USD 2.75 per hour for an RTX PRO 6000 across a few parallel slots, leaving Mac Studio runs unpriced. Use it to spot verbose local quants that burn extra wall-clock minutes, not to compare rented H200s against API routers.

## How to Read Single-Attempt Scores Without Chasing Noise

Preview leaderboards tempt engineers into micro-optimizing 1-point gaps. On OpenEvals v0.1, chasing small score differences wastes time because of six explicit methodological limits documented in [the ExplainX review](https://explainx.ai/blog/hugging-face-local-llm-leaderboard-quantized-models-agentic-benchmarks-deepseek-v4-1-flash-muse-glimmer-december-2026) and [the Hugging Face Space](https://huggingface.co/spaces/OpenEvals/local-llm-leaderboard):

1. **Wide single-attempt intervals.** With `n = 113` DeepSWE tasks and one attempt per task, a 53% pass rate carries a 95% Wilson confidence interval of roughly 18 percentage points from lower to upper bound. Any 2-point to 5-point gap sits inside sampling noise.
1. **Mixed harnesses during the transition.** Some provisional rows still display earlier `terminus-2` results while OpenEvals reruns every quant on Pi 1.10.0. Never compare a `terminus-2` row directly against a Pi row.
1. **Two coding-only benchmarks.** DeepSWE and Terminal-Bench 2.1 test shell debugging and repository edits. They say nothing about prose quality, RAG citation accuracy, or multimodal inputs.
1. **Private traces.** The [harbor-hf-jobs code](https://github.com/NielsRogge/harbor-hf-jobs) is open, while full agent traces sit in private datasets, blocking outside audits of failure modes.
1. **No throughput or power data.** The board omits tokens per second and watts per task, even though interactive agents depend heavily on speed.
1. **Preview churn.** OpenEvals plans more attempts per task and a move to Terminal-Bench 4.1, which will shift v0.1 rankings.

Before standardizing on a local quant for your team, check whether an observed pass-rate difference is larger than the binomial uncertainty on 113 tasks. A quick check in Python prevents over-interpreting noisy single-attempt rows:

```python
import math

def wilson_95_interval(passed, total):
    z = 1.96
    p = passed / total
    denom = 1.0 + (z * z) / total
    center = (p + (z * z) / (2.0 * total)) / denom
    margin = (z * math.sqrt((p * (1.0 - p) + (z * z) / (4.0 * total)) / total)) / denom
    return round((center - margin) * 100, 1), round((center + margin) * 100, 1)

for label, passed in [("Q8_0", 58), ("UD-Q4_K_XL", 60), ("UD-Q2_K_XL", 56), ("UD-IQ1_S", 20)]:
    low, high = wilson_95_interval(passed, 113)
    print(f"{label:12s} {passed/113*100:5.1f}%  95% CI: [{low}%, {high}%]")
```

That calculation shows why `UD-Q4_K_XL` (60/113, 95% CI 43.9% to 62.1%) and `UD-Q2_K_XL` (56/113, 95% CI 40.5% to 58.6%) are statistically indistinguishable on a single pass, while `UD-IQ1_S` (20/113, 95% CI 11.8% to 25.8%) falls cleanly outside every higher-precision band.

Filter by memory budget with KV-cache margin, drop any quant whose 95% interval falls below the family's 8-bit or FP8 baseline, and test the top two survivors on 20 tasks from your own repository.

## Sources

- [Local LLM Leaderboard - a Hugging Face Space by OpenEvals](https://huggingface.co/spaces/OpenEvals/local-llm-leaderboard) - Official Space hosting the Local AI Intelligence Index v0.1 preview, Qwen4 and Inkling 2 Mini quants, DeepSWE 113-task protocol, 95% interval whiskers, and Hugging Face Jobs H200/CPU sandbox compute details.
- [Hugging Face Local LLM Leaderboard: Best Local Quants](https://explainx.ai/blog/hugging-face-local-llm-leaderboard-quantized-models-agentic-benchmarks-deepseek-v4-1-flash-muse-glimmer-december-2026) - December 23, 2026 analysis of the December 22 snapshot, including Qwen4-35B-A3B terminus-2 DeepSWE quant pass rates (54.9% FP8 to 17.7% UD-IQ1_S), DeepSeek-V4.1-Flash and Muse-Glimmer-1.5-30B index scores, memory tiers, H200/RTX PRO 6000 pricing rates, and methodological cautions.
- [Hugging Face introduces the Local LLM Leaderboard - Reddit](https://www.reddit.com/r/LocalLLM/comments/1yr7voj/hugging_face_introduces_the_local_llm_leaderboard/) - Niels Rogge's launch post documenting the 12,000 GPU hours used for v0.1, Pareto frontier models (Inkling 2 Mini, Muse Glimmer 1.5 NVFP4 in 21 GB, DeepSeek-V4.1-Flash), and planned roadmap items.
- [HF Jobs sandbox backend for Harbor, PLE runner and trace export](https://github.com/NielsRogge/harbor-hf-jobs) - Open-source evaluation harness repository documenting Hugging Face Jobs CPU sandboxes, Landlock network confinement, scoring scripts, and private trace dataset handling.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Local agent accuracy holds steady across 8-bit, 4-bit, and 2-bit quants within overlapping uncertainty bands, then collapses abruptly at 1-bit.
- Geometry: Five horizontal precision columns stepped from left to right (FP8, 8-bit, 4-bit, 2-bit, 1-bit) anchored to a baseline rule, each with a vertical 95% confidence whisker intersecting a horizontal stability band across the first four columns, followed by a sudden vertical drop to a short broken 1-bit column on the far right.
- Accent: {{mizu}}
- Deliberate imperfection: The rightmost 1-bit column fractures off the stability band and sits far below the overlap corridor with a snapped vertical whisker, marking the quantization cliff.
-->
