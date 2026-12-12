---
title: 'LLM Quantization Cuts 70B Memory From 140 GB to 35 GB'
description: 'Quantization shrinks a 70B LLM from 140 GB in FP16 to 70 GB (8-bit) or 35 GB (4-bit) while cutting memory bottlenecks, once block scaling handles outliers.'
pubDate: 2026-12-12
publishedAt: '2026-12-12T00:52:32.082Z'
track: basics
question: 'How does quantization shrink a 70B model from 140 GB to 35 GB, and why do FP8, INT4, and GGUF behave differently?'
keywords:
  - LLM quantization explained
  - FP8 vs INT4 quantization
  - GGUF Q4_K_M explained
  - AWQ vs GPTQ quantization
  - activation outliers LLM
heroImage: '../../assets/art/llm-quantization-70b-memory-140gb-to-35gb-light.webp'
heroImageDark: '../../assets/art/llm-quantization-70b-memory-140gb-to-35gb-dark.webp'
heroAlt: 'A geometric diagram contrasting a large 16-bit grid on the left with a quarter-sized 4-bit plum grid on the right, where one tall outlier bar extends above the compressed block.'
readingTime: '7 min read'
notionId: '434ced67-050a-81da-b155-db3452ca8e25'
---
<div class="tldr">

## Executive TL;DR

- Standard 16-bit (`FP16`/`BF16`) weights consume 2 bytes per parameter, requiring roughly 140 GB of VRAM for a 70B model; compressing to 8-bit drops that to ~70 GB, and 4-bit shrinks weights to ~35 GB ([Vertex Frontier](https://vertexfrontier.com/llm-quantization-explained/)).
- Quantization is a speed optimization as well as a memory fix: because an RTX 4090 offers 165 TFLOPS of compute against just 1 TB/s of memory bandwidth, streaming smaller weights directly lifts token throughput ([Vertex Frontier](https://vertexfrontier.com/llm-quantization-explained/)).
- Naive rounding fails because rare outlier values amplify errors; methods like `LLM.int8()` isolate ~0.1% outlier channels in 16-bit ([Petals / arXiv](https://arxiv.org/html/2209.01188v2)), while `AWQ` protects under 1% salient weights ([PremAI](https://www.premai.io/blog/llm-quantization-guide-gguf-vs-awq-vs-gptq-vs-bitsandbytes-compared-2026/)).
- `GGUF` is a portable file container for local `llama.cpp` inference (`Q4_K_M` compresses 140 GB to ~42.5 GB), whereas `AWQ` and `GPTQ` are quantization algorithms built for GPU serving engines like `vLLM` ([Jarvislabs](https://jarvislabs.ai/blog/vllm-quantization-complete-guide-benchmarks)).

Download an open-weight model from Hugging Face and you rarely grab the raw training weights. Instead, you pick between suffixes like `FP8`, `AWQ`, `GPTQ`, or `GGUF Q4_K_M`. Those tags decide whether a 70-billion-parameter model fits on a single workstation or demands a multi-GPU server rack. Quantization shrinks the number of bits used to store each weight, cutting memory footprints by 2x to 4x while speeding up text generation, provided the compression respects a few mathematical traps ([Vertex Frontier](https://vertexfrontier.com/llm-quantization-explained/)).

</div>

## The 140 GB problem: why model precision eats GPU memory

Every parameter in a neural network is just a floating-point number. In standard 16-bit training precision (`FP16` or `BF16`), each number occupies `2` bytes. Multiply `70 billion` parameters by `2` bytes and you get roughly `140 GB` just to hold the static weights, before reserving a single megabyte for your prompt's KV cache or runtime buffers ([Vertex Frontier](https://vertexfrontier.com/llm-quantization-explained/)). At larger scales, a `175B` model in `FP16` eats `~350 GB` of VRAM, requiring five `80 GB` Nvidia A100 GPUs simply to load ([MaximoFN](https://www.maximofn.com/en/gptq/), [arXiv](https://arxiv.org/html/2505.13840v1)).

Quantization cuts that footprint by storing each weight in `8` bits (`1` byte) or `4` bits (`0.5` bytes):

| Precision / format | Bits per weight | 70B weight footprint | Best hardware & serving fit |
| --- | --- | --- | --- |
| `FP16` / `BF16` | 16 bits | ~140 GB | Multi-GPU clusters; reference baseline ([Vertex Frontier](https://vertexfrontier.com/llm-quantization-explained/)) |
| `FP8` / `INT8` | 8 bits | ~70 GB | Native Hopper/Blackwell GPUs (`H100`/`H200`); near-lossless ([Vertex Frontier](https://vertexfrontier.com/llm-quantization-explained/)) |
| `GGUF Q4_K_M` | ~4.85 bits avg | ~42.5 GB | Local CPU, Apple Silicon, and `llama.cpp` ([Michael Hannecke](https://medium.com/@michael.hannecke/model-quantization-as-a-governance-concern-79447fde9cbd)) |
| `INT4` (`AWQ` / `GPTQ` / `NVFP4`) | 4 bits (+ scales) | ~35 GB (+ scales) | `vLLM` with Marlin kernels or Blackwell `NVFP4` ([Jarvislabs](https://jarvislabs.ai/blog/vllm-quantization-complete-guide-benchmarks)) |

Crucially, shrinking weights also accelerates generation speed. As [Vertex Frontier](https://vertexfrontier.com/llm-quantization-explained/) notes citing the AWQ authors, an Nvidia RTX 4090 packs `165 TFLOPS` of compute but only `1 TB/s` of memory bandwidth, while `FP16` token decoding performs near `1` operation per byte moved. The chip spends most of its time waiting on memory wires, so cutting weight size in half or quarters lets the GPU stream weights 2x to 4x faster.

## Why naive rounding breaks: the 100x outlier trap

If shrinking numbers from 16 bits to 4 bits were just rounding `0.12345` to `0.12`, every model could be compressed in seconds. Imagine measuring a room with a ruler that only has `16` tick marks (`4` bits = `16` possible integer values). If every object in the room is between 1 and 16 centimeters, a 16-tick ruler is fairly accurate. Now put one 10-meter flagpole in the dataset. Stretching your 16-tick ruler from zero to 10 meters forces every small centimeter measurement into the same bottom tick, erasing all detail.

LLMs suffer from that exact flagpole problem: rare **activation outliers** appear with magnitudes orders of magnitude larger than normal values. Naive global rounding crushes the 99% of ordinary weights into a handful of buckets, destroying reasoning.

Modern quantizers solve this using **block-wise scaling** in four steps:

1. **Group weights into small blocks:** Instead of sharing one scale across an entire matrix row, split weights into small groups (such as `128` consecutive weights in `GPTQ` or `16` values in `NVFP4`) ([Jarvislabs](https://jarvislabs.ai/blog/vllm-quantization-complete-guide-benchmarks), [Michael Hannecke](https://medium.com/@michael.hannecke/model-quantization-as-a-governance-concern-79447fde9cbd)).
1. **Store a high-precision scale factor per block:** Save one shared scaling number (plus a zero-point if asymmetric) for that tiny group so local outliers do not distort distant weights.
1. **Map each weight to an integer or low-bit float bin:** Round each weight inside the block to its nearest 4-bit or 8-bit slot.
1. **Dequantize on the fly during matrix math:** When a token arrives, specialized GPU kernels unpack the 4-bit integers using the block's scale factor right inside fast SRAM before multiplying.

For 8-bit inference, `LLM.int8()` takes a direct mixed-precision shortcut: it splits off the `~0.1%` outlier channels into `16-bit` math while keeping `99.9%` of values in `8-bit`, halving memory from `FP16` without hurting benchmark quality ([Petals / arXiv](https://arxiv.org/html/2209.01188v2)).

## Containers vs. algorithms: GGUF, AWQ, GPTQ, and FP8 decoded

Beginners often compare `GGUF` against `AWQ` as if they are rival compression math. In reality, they sit on different layers of the stack ([Jarvislabs](https://jarvislabs.ai/blog/vllm-quantization-complete-guide-benchmarks)):

- **`GGUF` is a file container (for local & mixed hardware):** Successor to `GGML`, `GGUF` is a single memory-mappable binary file packing quantized weights, tokenizer, and config metadata together for `llama.cpp`, CPUs, and Apple Silicon ([Jarvislabs](https://jarvislabs.ai/blog/vllm-quantization-complete-guide-benchmarks)). Its mixed-bit k-quants like `Q4_K_M` average `~4.85` bits per weight, shrinking a `140 GB` model to `~42.5 GB` ([Michael Hannecke](https://medium.com/@michael.hannecke/model-quantization-as-a-governance-concern-79447fde9cbd)). However, `GGUF` carries runtime overhead inside GPU servers like `vLLM`, running at `~93 tok/s` compared with `741 tok/s` for `AWQ` with Marlin kernels ([PremAI](https://www.premai.io/blog/llm-quantization-guide-gguf-vs-awq-vs-gptq-vs-bitsandbytes-compared-2026/)).
- **`AWQ` (Activation-aware Weight Quantization) is an algorithm:** Developed by MIT and NVIDIA researchers, `AWQ` observes which `<1%` of weights are "salient" because they multiply large activations, and scales them up before 4-bit quantization so rounding error stays tiny ([Jarvislabs](https://jarvislabs.ai/blog/vllm-quantization-complete-guide-benchmarks), [PremAI](https://www.premai.io/blog/llm-quantization-guide-gguf-vs-awq-vs-gptq-vs-bitsandbytes-compared-2026/)). Paired with `vLLM`'s fused Marlin kernels on an H200 (`Qwen2.5-32B-Instruct`), `Marlin-AWQ` jumped from `68 tok/s` to `741 tok/s` (`10.9x` faster) ([Jarvislabs](https://jarvislabs.ai/blog/vllm-quantization-complete-guide-benchmarks)).
- **`GPTQ` is an error-compensating algorithm:** `GPTQ` quantizes weights column by column in `128`-column lazy batches and uses second-order Hessian sensitivity (`4096 x 4096` matrices) to adjust remaining unquantized weights so layer outputs stay close to `FP16`; `Marlin-GPTQ` hit `712 tok/s` on the same H200 benchmark ([Jarvislabs](https://jarvislabs.ai/blog/vllm-quantization-complete-guide-benchmarks)). In 70B community benchmarks comparing the two 4-bit methods, `AWQ` reached `51.8%` on HumanEval while `GPTQ` dropped to `46%` ([Michael Hannecke](https://medium.com/@michael.hannecke/model-quantization-as-a-governance-concern-79447fde9cbd)).
- **`FP8` and `NVFP4` are hardware-native floating-point formats:** Modern Hopper (`H100`), Ada, and Blackwell GPUs execute `FP8` natively in Tensor Cores ([Vertex Frontier](https://vertexfrontier.com/llm-quantization-explained/)). On Blackwell, `NVFP4` uses tighter `16`-value blocks with `E4M3` scales, keeping `MMLU-PRO` and `LiveCodeBench` accuracy losses under `1%` ([Michael Hannecke](https://medium.com/@michael.hannecke/model-quantization-as-a-governance-concern-79447fde9cbd)). Quantization also applies separately to the **KV cache** (the memory holding your conversation history): on `Qwen3.8-27B` and `Gemma 4 31B` on an H200, `FP8` KV cache quantization gave `~1.9x` more context capacity with zero measurable quality drop, while `NVFP4` gave `3.3x` to `3.4x` ([Jarvislabs KV Cache](https://jarvislabs.ai/blog/kv-cache-quantization-fp8-nvfp4)).

## Picking the right bit width for your hardware and accuracy bar

You cannot convert cleanly between `GGUF`, `AWQ`, and `GPTQ` because each packs weights differently; always quantize from the original `FP16`/`BF16` weights or download the exact format for your runtime ([PremAI](https://www.premai.io/blog/llm-quantization-guide-gguf-vs-awq-vs-gptq-vs-bitsandbytes-compared-2026/)). Follow this four-rule selector:

1. **Default to `FP8` on Hopper/Blackwell GPUs:** If a 70B model fits across two 80 GB GPUs at `~70 GB`, `FP8` preserves near-baseline accuracy with native Tensor Core speed.
1. **Pick `AWQ` (with Marlin) for 4-bit GPU serving:** If you serve multiple concurrent users via `vLLM` on Turing (`RTX 2000`/`T4`) or newer GPUs, `AWQ` delivers higher coding accuracy (`51.8%` vs. `46%` HumanEval on 70B) and `741 tok/s` throughput ([PremAI](https://www.premai.io/blog/llm-quantization-guide-gguf-vs-awq-vs-gptq-vs-bitsandbytes-compared-2026/), [Michael Hannecke](https://medium.com/@michael.hannecke/model-quantization-as-a-governance-concern-79447fde9cbd)).
1. **Pick `GGUF Q4_K_M` for laptops and Mac Studios:** When running locally via `llama.cpp` or offloading layers between CPU RAM and GPU VRAM, `Q4_K_M` balances `~42.5 GB` footprint against minimal perplexity loss (`6.74` vs. `6.84` for `AWQ`) ([PremAI](https://www.premai.io/blog/llm-quantization-guide-gguf-vs-awq-vs-gptq-vs-bitsandbytes-compared-2026/)).
1. **Watch coding and long-context degradation below 4 bits:** Standard 4-bit quants typically lose `1%` to `5%` on benchmarks, and dropping to 3-bit or pushing `NVFP4` KV caches past `32K` tokens on sensitive models can degrade reasoning noticeably ([Michael Hannecke](https://medium.com/@michael.hannecke/model-quantization-as-a-governance-concern-79447fde9cbd), [Jarvislabs KV Cache](https://jarvislabs.ai/blog/kv-cache-quantization-fp8-nvfp4)).

## Sources

- [LLM Quantization 2026: FP8 Vs INT4, GPTQ, AWQ, GGUF](https://vertexfrontier.com/llm-quantization-explained/): Vertex Frontier breakdown of 70B memory math (140 GB / 70 GB / 35 GB), RTX 4090 bandwidth limits (165 TFLOPS vs. 1 TB/s), and native FP8 hardware support.
- [The Complete Guide to LLM Quantization with vLLM: Benchmarks & Best Practices](https://jarvislabs.ai/blog/vllm-quantization-complete-guide-benchmarks): Jarvislabs explanation of GGUF as a file container vs. AWQ/GPTQ algorithms, 128-column Hessian batching, and H200 Marlin benchmarks (741 tok/s AWQ, 712 tok/s GPTQ).
- [KV Cache Quantization, Measured: What FP8 and NVFP4 Cost in Accuracy](https://jarvislabs.ai/blog/kv-cache-quantization-fp8-nvfp4): Jarvislabs December 2026 measurements on `Qwen3.8-27B` and `Gemma 4 31B` (`~1.9x` FP8 and `3.3-3.4x` NVFP4 capacity).
- [LLM Quantization Guide: GGUF vs AWQ vs GPTQ vs bitsandbytes Compared](https://www.premai.io/blog/llm-quantization-guide-gguf-vs-awq-vs-gptq-vs-bitsandbytes-compared-2026/): PremAI comparison of GGUF (`~93 tok/s`) vs. AWQ Marlin (`741 tok/s`), <1% salient weights, and perplexity scores (`6.74` vs. `6.84`).
- [Model Quantization as a Governance Concern](https://medium.com/@michael.hannecke/model-quantization-as-a-governance-concern-79447fde9cbd): Michael Hannecke summary of `Q4_K_M` (`~4.85` bits/weight, `42.5 GB`), `NVFP4` (`<1%` loss), and 70B HumanEval (`51.8%` AWQ vs. `46%` GPTQ).
- [Petals: Collaborative Inference and Fine-tuning of Large Models](https://arxiv.org/html/2209.01188v2): arXiv paper detailing `LLM.int8()` mixed-matrix decomposition (`~0.1%` 16-bit outliers vs. `99.9%` 8-bit weights).
- [GPTQ Quantization Explained](https://www.maximofn.com/en/gptq/): MaximoFN hardware sizing example for 175B `FP16` (`~350 GB`, five 80 GB A100s vs. three in `8-bit`).

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Quantization packs a wide, heavy 16-bit weight grid into a quarter-sized 4-bit block while isolating one towering outlier channel in full precision.
- Geometry: Left side shows a tall, wide 16-bit matrix grid (`{{ink}}` and `{{border}}`); right side shows a compact quarter-area 4-bit block (`{{plum}}`) divided into neat sub-blocks, with one tall `{{plum}}` outlier spike standing outside the compressed block.
- Accent: {{plum}}
- Deliberate imperfection: One tall vertical spike breaks out above the compact 4-bit grid on the right, showing why rare 100x outlier channels must be scaled or kept separate so they do not crush the rest of the weights.
-->
