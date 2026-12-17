---
title: 'Google DeepMind on Text Diffusion and Why Batching Still Beats It'
description: 'DeepMind''s Brendan O''Donoghue shows text diffusion cuts memory transfers 10x for 256-token bursts, yet loses to batched autoregressive serving at scale.'
pubDate: 2026-12-17
publishedAt: '2026-12-17T10:28:08.884Z'
track: talks
question: 'When does text diffusion beat autoregressive decoding, and why do frontier APIs still serve one token at a time?'
heroImage: '../../assets/art/google-deepmind-text-diffusion-batching-tradeoff-light.webp'
heroImageDark: '../../assets/art/google-deepmind-text-diffusion-batching-tradeoff-dark.webp'
heroAlt: 'A narrow vertical column of single-pass ticks sits beside a wide 8x6 parallel denoising grid with progressive hanko fills and one rotated cracked cell, above a chart where a dashed hanko curve drops below a solid ink curve.'
readingTime: '7 min read'
notionId: '439ced67-050a-8142-b74d-cb3bd2c4b39f'
---
<div class="tldr">

## Executive TL;DR

- Refining 256 tokens across 24 denoising passes needs roughly 10 times fewer HBM memory transfers than autoregressive decoding, pushing the Gemini Diffusion preview to around 2,000 tokens per second ([AI Engineer talk](https://www.youtube.com/watch?v=r305-aQTaU0)).
- Multi-pass denoising hits the compute roof earlier than autoregressive batching, giving lower throughput and higher serving cost under large concurrent load ([AI Engineer talk](https://www.youtube.com/watch?v=r305-aQTaU0)).
- Google DeepMind's official benchmark table shows Gemini Diffusion matching Gemini 2.0 Flash-Lite on coding (LiveCodeBench v6 `30.9%` vs `28.5%`) while trailing by 9.9 points on Global MMLU Lite (`69.1%` vs `79.0%`) and 5.6 points on single-turn SWE-Bench Verified (`22.9%` vs `28.5%`) ([Google DeepMind](https://deepmind.google/models/gemini-diffusion/)).
- Independent runtime tracking on BenchLM finds two hosted diffusion APIs differing by more than 5x in first-answer latency (Celeris-1 at `0.64s` and `2,086 t/s` versus Mercury 2 at `3.53s` and `802 t/s`), showing serving policy matters as much as decoder math ([BenchLM](https://benchlm.ai/blog/posts/diffusion-vs-autoregressive-llm)).
- On an NVIDIA H100 SXM (`3.35 TB/s` HBM3, `1,979 TFLOPS` dense FP8), batch-1 autoregressive decode sits far below the `591 FLOP/byte` ridge point, whereas DiffusionGemma (`26B` total MoE, `3.8B` active) pushes single-user output past `1,000 tokens/s` ([GPU Smith](https://gpusmith.com/hardware/gpus/nvidia-h100-sxm), [DiffusionGemma](https://deepmind.google/models/gemma/diffusiongemma/)).

</div>

## 1. The Core Argument in Three Sentences

Text diffusion replaces left-to-right token generation with iterative parallel denoising over a fixed canvas of discrete tokens, cutting memory-bandwidth transfers by roughly 10x for single-user bursts and enabling bidirectional self-correction, adaptive step counts, and in-place editing. Because every denoising step runs a full forward pass over the entire token block, diffusion models saturate chip compute much earlier than batched autoregressive models, resulting in lower total throughput and higher serving costs in multi-tenant cloud APIs. As a result, autoregressive decoding remains the right default for heavily batched cloud endpoints, while text diffusion fits low-batch, latency-sensitive targets such as on-device phones, robotics, and live interactive code generation.

## 2. Five Timestamped Inflection Points

- **[05:10] The throughput penalty that keeps diffusion out of flagship APIs:** O'Donoghue concedes directly that the "main disadvantage it has and the reason why it's not kind of used everywhere right now is lower throughput for large batches." Cloud providers pack dozens or hundreds of user prompts into a single batch so one weight load serves many customers at once. Because diffusion runs multiple forward passes over the same token block, it hits the compute ceiling earlier and becomes "lower throughput overall so higher cost to serve."
- **[07:50] The hardware math behind 10x lower latency:** GPUs and TPUs pack far more matrix compute than HBM bandwidth, forcing batch-1 autoregressive inference to stream the entire model and KV cache for a single output token. O'Donoghue gives the parallel alternative cleanly: "if you can do say 24 passes to generate 256 tokens you'll be doing 10 times fewer memory transfers than an auto aggressive model and if you are truly memory bound then you'll be 10 times faster something like that." That ratio (`256 / 24 = 10.7x`) converts idle tensor cores into wall-clock speed.
- **[08:10] What 2,000 tokens per second actually includes:** Discussing the Gemini Diffusion preview opened to roughly 100,000 users, O'Donoghue reports it "was able to hit you know something like 2,000 tokens a second" and clarifies that the figure counted "genuine raw tokens that you would receive in your web browser." He attaches an important limit: short replies stay dominated by prompt prefill, so the speed multiplier appears cleanly only on longer generated blocks.
- **[10:10] Bidirectional self-correction versus causal lock-in:** Walking through an arithmetic prompt whose answer is 39, O'Donoghue shows the model guessing 60 on pass one and 49 on pass two before solving the derivation: "it gets and it gets the answer correct at the end 36 + 3 is equal to 39 and it's gone back and fixed the original response to say 39." By contrast, GPT-4o guessed 40 and had to apologize mid-stream, while Gemini 2.5 Flash guessed 42 and forced its later arithmetic to match the wrong prefix. Bidirectional attention turns the early answer token into a revisable draft.
- **[13:00] Adaptive step counts and on-device fit:** O'Donoghue shows the model halting itself once a block stabilizes: reciting 100 digits of pi "only takes four steps to do that," writing FizzBuzz took "18 forward passes," and explaining quantum mechanics took 31. Harder evaluations like GPQA Diamond drew more iterations than MBPP. Asked in Q&A where diffusion ships first, he points to edge hardware ("we are in a couple of ondevice applications already within like the alphabet ecosystem") and sums up the split at [25:51]: "quality isn't the concern it's the throughput for serving in a big batch setting."

## 3. What Was Claimed vs. What Benchmarks Prove

The hardware math holds up against public accelerator specs. An NVIDIA H100 SXM pairs `3.35 TB/s` of HBM3 bandwidth with `1,979 TFLOPS` of dense FP8 compute (`3,958 TFLOPS` with sparsity) and `989 TFLOPS` of dense BF16/FP16 compute ([GPU Smith](https://gpusmith.com/hardware/gpus/nvidia-h100-sxm)). Peak dense compute divided by bandwidth gives a roofline ridge point of `591 FLOP/byte` in FP8 and `295 FLOP/byte` in BF16. Batch-1 autoregressive decoding executes roughly `2 FLOP` per parameter per token, putting it near `1 FLOP/byte` in BF16 or `2 FLOP/byte` in FP8, leaving more than 99% of Tensor Core capacity waiting on memory transfers. Updating 256 tokens in parallel lifts arithmetic intensity by `256x` per pass, moving single-user inference toward the ridge point while cutting HBM weight reads by `256 / 24 = 10.67x`.

Where reality diverges from the stage demo is the gap between peak sampling speed, end-to-end API latency, and non-code quality. DeepMind's official Gemini Diffusion page reports `1,479 tokens / sec` excluding a `0.84 sec` overhead ([Google DeepMind](https://deepmind.google/models/gemini-diffusion/)), below the "something like 2,000 tokens a second" recalled on stage. Independent serving tests on BenchLM show how sharply deployment policy shifts what users experience.

| Model | Architecture | First-Answer Latency | Output Speed | Key Benchmark / Score |
| --- | --- | --- | --- | --- |
| Gemini Diffusion | Discrete diffusion | `0.84s` overhead | `1,479 t/s` (vendor) | MMLU Lite `69.1%` vs `79.0%` Flash-Lite |
| DiffusionGemma | MoE diffusion (`26B`/`3.8B`) | Not reported | `>1,000 t/s` (H100) | `256`-token parallel blocks |
| Celeris-1 | Hosted diffusion | `0.64s` | `2,086 t/s` | BenchLM score in forties |
| Mercury 2 | Hosted diffusion | `3.53s` | `802 t/s` | `USD 0.25 / USD 0.75` per MTok |
| Gemini 2.5 Flash | Autoregressive | `0.48s` | `206 t/s` | BenchLM score `45` |
| Gemini 3 Flash | Autoregressive | `0.91s` | `198 t/s` | BenchLM score `53` |
| Claude Sonnet 4.6 | Autoregressive | `1.15s` | `47 t/s` | BenchLM score `54` |

Three checks narrow the talk's headline takeaways:

1. **Serving stack swings latency more than decoder family.** On BenchLM's runtime feed, two hosted diffusion endpoints differ by `5.5x` in first-answer latency: Celeris-1 starts in `0.64s` at `2,086 t/s`, whereas Mercury 2 takes `3.53s` at `802 t/s` ([BenchLM](https://benchlm.ai/blog/posts/diffusion-vs-autoregressive-llm)). For short replies under 150 tokens, Gemini 2.5 Flash (`0.48s` first answer) still beats both diffusion APIs in perceived responsiveness.
1. **Quality parity holds mostly for code, not broad knowledge.** On Google DeepMind's evaluation table, Gemini Diffusion edges Gemini 2.0 Flash-Lite on LiveCodeBench v6 (`30.9%` vs `28.5%`), LBPP v2 (`56.8%` vs `56.0%`), and AIME 2025 (`23.3%` vs `20.0%`), and nearly ties BigCodeBench (`45.4%` vs `45.8%`). It drops 9.9 points on Global MMLU Lite (`69.1%` vs `79.0%`), 6.0 points on BIG-Bench Extra Hard (`15.0%` vs `21.0%`), and 5.6 points on single-turn SWE-Bench Verified (`22.9%` vs `28.5%`) ([Google DeepMind](https://deepmind.google/models/gemini-diffusion/)). The claim that "quality isn't the concern" holds only inside coding and editing regimes.
1. **Independent papers confirm H100 speed, not batch economics.** Inception Labs' Mercury paper reports `1,109 tokens/sec` for Mercury Coder Mini and `737 tokens/sec` for Mercury Coder Small on H100 GPUs via Artificial Analysis, with `25 ms` average latency on Copilot Arena ([arXiv:2506.17298](https://arxiv.org/html/2506.17298v1)). Those numbers verify latency-optimized serving, leaving high-concurrency cost per million tokens unproven against batched autoregressive fleets.

## 4. What This Changes for Applied Engineers

1. **Route short interactive turns and bulk edits to different decoders.** When generation stays under 150 tokens, prefill and commit delay dominate, favoring fast autoregressive endpoints like Gemini 2.5 Flash (`0.48s`). Reserve diffusion endpoints for longer single-user bursts such as inline refactoring, UI regeneration, or fill-in-the-middle code completion where 256-token parallel blocks pay off.
1. **Enforce commit policies before streaming diffusion output to tools or voice.** Autoregressive streams are append-only; diffusion decoders rewrite earlier tokens across passes. Never feed unstabilized chunks into JSON parsers, tool calls, or speech synthesis. Buffer each block until the provider marks tokens final, or diff intermediate chunks against completed payloads during testing.
1. **Benchmark on-device and robotics workloads with DiffusionGemma-class MoEs.** When batch size is strictly `1` (phones, laptops, robots, or local workstations), batching cannot rescue idle tensor cores. Sparse MoE diffusion models like DiffusionGemma (`3.8B` active parameters, fitting quantized inside `24 GB` VRAM) capture the `10x` memory-transfer cut without a multi-tenant throughput penalty ([DiffusionGemma](https://deepmind.google/models/gemma/diffusiongemma/)).
1. **Measure cost per completed task, including overhead and retries.** Avoid dividing vendor sampling speed by an autoregressive API's end-to-end throughput. Log time to first stable answer, wall-clock latency with prefill and commit overhead, and downstream task pass rate on your own prompts before migrating traffic.

## Sources

- [Text Diffusion, Brendan O'Donoghue, Google DeepMind](https://www.youtube.com/watch?v=r305-aQTaU0): Primary talk (AI Engineer, June 4, 2026) providing all timestamps, architecture claims, and verbatim quotes.
- [Gemini Diffusion, Google DeepMind](https://deepmind.google/models/gemini-diffusion/): Official benchmark table and `1,479 tokens / sec` sampling speed with `0.84 sec` overhead.
- [DiffusionGemma, Google DeepMind](https://deepmind.google/models/gemma/diffusiongemma/): Open-weight MoE diffusion specs (`26B` total, `3.8B` active, `256` tokens parallel, `>1,000 tokens/s` on H100).
- [Diffusion vs Autoregressive Language Models | BenchLM.ai](https://benchlm.ai/blog/posts/diffusion-vs-autoregressive-llm): Independent August 2026 runtime comparison and commit-policy analysis.
- [Mercury: Ultra-Fast Language Models Based on Diffusion (arXiv:2506.17298)](https://arxiv.org/html/2506.17298v1): Inception Labs report verifying `1,109 t/s` (Mini) and `737 t/s` (Small) H100 throughput.
- [NVIDIA H100 SXM Specs & Procurement | GPU Smith](https://gpusmith.com/hardware/gpus/nvidia-h100-sxm): H100 SXM HBM3 bandwidth (`3.35 TB/s`) and FP8/BF16 Tensor Core specs for roofline math.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Parallel block denoising cuts memory transfers at batch size one, yet loses its speed lead to batched autoregressive serving as concurrency rises.
- Geometry: A narrow sequential stack of horizontal ticks on the left contrasts with an 8x6 discrete parallel denoising grid tinted in progressive `hanko` fills on the right, sitting above a batch-size crossover chart comparing a rising `ink` autoregressive curve against a flattening `hanko` diffusion curve.
- Accent: `{{hanko}}`
- Deliberate imperfection: One rotated outline cell breaks free at the lower-right corner of the denoising grid and the `hanko` curve fractures into dashes after crossing below the `ink` curve, marking the exact regime where multi-pass compute surrenders its advantage to large batches.
-->
