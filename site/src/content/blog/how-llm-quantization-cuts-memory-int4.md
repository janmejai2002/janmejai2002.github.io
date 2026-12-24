---
title: 'How LLM Quantization Cuts Memory by Mapping to INT4'
description: 'Quantization shrinks a 7B model''s raw weights from about 14 GB in FP16 to about 3.5 GB in INT4 by mapping floats onto 16 discrete integer levels.'
pubDate: 2026-12-24
publishedAt: '2026-12-24T00:56:57.078Z'
track: basics
question: 'How does quantization shrink an LLM from FP16 to INT8 or INT4 without breaking the model''s weights?'
keywords:
  - LLM quantization explained
  - FP16 to INT8 INT4
  - affine quantization scale zero point
  - weight-only quantization
  - KV cache quantization
heroImage: '../../assets/art/how-llm-quantization-cuts-memory-int4-light.webp'
heroImageDark: '../../assets/art/how-llm-quantization-cuts-memory-int4-dark.webp'
heroAlt: 'Three stacked horizontal rulers stepping down from fine continuous ticks to coarse 16-slot INT4 ticks, with vertical snapping lines and a single plum outlier on the far right stretching the scale bracket.'
readingTime: '8 min read'
notionId: '440ced67-050a-8110-97e8-d34ff5422f8f'
---
<div class="tldr">

## Executive TL;DR

- Raw model weight memory scales linearly with bit width: a 7-billion-parameter model needs roughly 28 GB in FP32 (4 bytes per parameter), 14 GB in FP16 or BF16 (2 bytes), 7 GB in INT8 or FP8 (1 byte), and 3.5 GB in INT4 (0.5 bytes, packing two weights per byte), before adding scales, buffers, and KV cache.
- [Affine quantization](https://huggingface.co/docs/transformers/v5.0.0rc2/quantization/concept_guide) maps a continuous floating-point range onto discrete integers using two stored parameters: a scale `S` (step size) and a zero-point `Z` (where `0.0` lands), via `q = clip(round(x / S) + Z, q_min, q_max)`.
- Going from INT8 (256 discrete levels, `-128` to `127`) to INT4 (16 discrete levels, `-8` to `7`) cuts raw weight size in half again, which is why per-group scaling is required to keep rounding error small.
- During single-user text generation, GPUs are bottlenecked by memory bandwidth rather than arithmetic speed; weight-only INT4 methods (`bitsandbytes`, AWQ, GPTQ) dequantize weights back to FP16 on the fly and still accelerate generation because they move one quarter as many bytes from VRAM.
- Weight quantization does not shrink the per-token KV cache on its own, and a single extreme outlier weight can ruin a whole block's precision unless isolated by per-group scaling or mixed-precision decomposition.

</div>

## The Memory Math Behind FP32, FP16, INT8, and INT4

A large language model is, at rest, a stack of giant grids filled with decimal numbers called weights. Every time the model predicts the next word, the GPU must read billions of those weights out of memory and multiply them against your prompt's activations.

When a model is trained or stored in standard 32-bit floating point (`FP32`), every single weight takes 4 bytes (32 bits) of memory. Most modern open models ship in 16-bit floating point (`FP16` or `BF16`), which uses 2 bytes per parameter. As [Hugging Face's Transformers quantization overview](https://huggingface.co/docs/transformers/quantization/overview) notes, an 8B model needs about 16 GB for its weights in `BF16`, about 8 GB at 8 bits, and about 4 to 5 GB at 4 bits (the extra overhead above 4 GB comes from scaling factors and unquantized layers).

Applying the same `bytes = parameters * (bits / 8)` formula across common model sizes shows why quantization turns datacenter-only checkpoints into laptop models:

| Precision Format | Bits per Weight | Bytes per Weight | Raw Weight Size (7B Model) | Raw Weight Size (70B Model) | Discrete Levels per Weight |
| --- | --- | --- | --- | --- | --- |
| FP32 | 32 | 4.0 | ~28 GB | ~280 GB | Continuous float range |
| FP16 / BF16 | 16 | 2.0 | ~14 GB | ~140 GB | High-precision float range |
| INT8 / FP8 | 8 | 1.0 | ~7 GB | ~70 GB | 256 values (`-128` to `127`) |
| INT4 | 4 | 0.5 | ~3.5 GB | ~35 GB | 16 values (`-8` to `7`) |

Those raw 70B milestones (140 GB in FP16, 70 GB in INT8, and 35 GB in INT4, as worked out in [Prismberry's quantization walkthrough](https://huggingface.co/blog/prismberry-technologies/how-fp16-models-become-int8-and-int4)) explain an immediate hardware threshold. On an [80 GB NVIDIA H100 SXM5](https://www.morphllm.com/nvidia-h100), a 70B model in FP16 requires two GPUs because 140 GB will not fit on one card. In FP8 or INT8, its roughly 70 GB of weights fit on a single H100 with about 10 GB left over for the KV cache and runtime buffers.

For INT4, modern CPUs and GPUs do not address half-bytes individually. Instead, loaders pack two 4-bit integers side by side inside a single 8-bit byte, cutting raw weight storage to one quarter of FP16.

Real VRAM usage always sits slightly above those raw numbers. First, quantizers store extra metadata (scales and zero-points) for every block of weights. Second, sensitive layers such as the output vocabulary projection (`lm_head`) or layer norms are often left in FP16 or BF16 to protect accuracy.

## Mapping Floats to Fewer Bits With Scale and Zero Point

Shrinking a weight from `0.428` (stored in 16 bits) into an integer between `-128` and `127` is like measuring a room with a ruler that only has 256 tick marks instead of millions. You cannot keep every decimal place, so you stretch the ruler across the exact span of numbers you need to represent, then round each weight to the nearest tick.

[Hugging Face's Quantization Concepts guide](https://huggingface.co/docs/transformers/v5.0.0rc2/quantization/concept_guide) divides uniform quantization into two core schemes:

- **Symmetric quantization** assumes the floating-point weights sit symmetrically around zero (from `-a` to `+a`). It maps `0.0` directly to integer `0` and needs only one parameter: the scale `S = max(|W|) / 127` for signed INT8. That keeps arithmetic fast, though it wastes integer slots if the weights skew heavily positive or negative.
- **Asymmetric (affine) quantization** maps any lopsided floating-point range `[val_min, val_max]` tightly across the full integer range `[q_min, q_max]`, such as `[-128, 127]` for INT8. It stores two parameters: the scale `S = (val_max - val_min) / (q_max - q_min)` and an integer zero-point `Z` that tells the dequantizer which integer tick represents `0.0`.

Walk through a concrete affine INT8 example. Suppose a weight block spans from `val_min = -1.8` to `val_max = 2.4`. We want to map it onto signed INT8 (`q_min = -128`, `q_max = 127`, which is 255 intervals):

1. Compute the scale (step size): `S = (2.4 - (-1.8)) / (127 - (-128)) = 4.2 / 255 = 0.01647`.
1. Compute the zero-point so `0.0` lands cleanly on an integer tick: `Z = round(-128 - (-1.8 / 0.01647)) = round(-128 + 109.29) = -19`.
1. Quantize any float `x` with `q = clip(round(x / S) + Z, -128, 127)`. A weight of `0.428` becomes `round(0.428 / 0.01647) + (-19) = 26 - 19 = 7`.
1. Dequantize later with `x_approx = S * (q - Z)`. Plugging in `q = 7` gives `0.01647 * (7 - (-19)) = 0.4282`, an error of just `0.0002`.

You can verify that exact affine mapping in ten lines of Python:

```python
val_min, val_max = -1.8, 2.4
q_min, q_max = -128, 127
scale = (val_max - val_min) / (q_max - q_min)
zero_point = round(q_min - val_min / scale)

for x in [-1.8, 0.0, 0.428, 2.4]:
    q = max(q_min, min(q_max, round(x / scale) + zero_point))
    x_hat = scale * (q - zero_point)
    print(f"x={x:6.3f}  q={q:4d}  reconstructed={x_hat:6.4f}  err={abs(x - x_hat):.4f}")
```

Now notice what happens when you shrink that exact same range `[-1.8, 2.4]` into signed INT4 (`-8` to `7`, only 15 intervals). The step size jumps 17-fold from `0.01647` to `S = 4.2 / 15 = 0.28`. Every weight rounds to a multiple of `0.28`, introducing errors up to `0.14`.

That is why modern 4-bit formats never use one scale for an entire matrix. Instead, they use **per-group (or blockwise) quantization**: slicing each row into tiny groups of 32, 64, or 128 weights and storing a separate scale `S` and zero-point `Z` for every group. Smaller groups tighten `[val_min, val_max]`, shrinking the step size `S` while adding only a few percent of metadata overhead.

## Weight-Only vs. Low-Precision Compute (and Why Bandwidth Wins)

Once weights are stored in INT4 or FP8, inference engines run them in one of two distinct ways. Confusing the two is the main reason engineers mispredict latency.

- **Weight-only quantization (for example, W4A16).** Methods like `bitsandbytes` 4-bit, AWQ, and GPTQ keep the model's weights compressed in VRAM, while activations stay in 16-bit floating point (`FP16` or `BF16`). During a forward pass, the GPU fetches a tile of 4-bit weights from high-bandwidth memory (HBM), unpacks and dequantizes them into FP16 inside fast on-chip SRAM, and runs standard FP16 matrix multiplication.
- **Weight-and-activation quantization (for example, W8A8 or FP8).** Both weights and live activations are quantized to 8-bit (`INT8` or `FP8` E4M3, which uses 1 sign bit, 4 exponent bits, and 3 mantissa bits). Compatible GPUs execute the matrix multiply directly on low-precision Tensor Cores without converting back to FP16 first.

Why does weight-only INT4 still speed up text generation even though it does extra dequantization work and computes in FP16? Because autoregressive decoding (generating one token at a time for a single user) is memory-bandwidth bound, not compute bound.

Look at the hardware numbers on an [NVIDIA H100 SXM5](https://www.spheron.network/blog/nvidia-h100-specs/): it delivers 3,350 GB/s of HBM3 memory bandwidth, 989 TFLOPS dense (1,979 TFLOPS with 2:4 sparsity) on FP16/BF16 Tensor Cores, and 1,979 TFLOPS dense (3,958 TFLOPS with 2:4 sparsity) on FP8 Tensor Cores (matching 1,979 / 3,958 TOPS for INT8). Moving 70 GB of FP8 weights across a 3,350 GB/s bus takes at least `70 / 3,350 = 20.9 ms` per token before a single math unit breaks a sweat. Cutting weight traffic from 140 GB (FP16) to 35 GB (INT4) cuts the memory-transfer floor by 4x, even when the final multiplication still runs in FP16.

Low-precision compute (`FP8` or `INT8` Tensor Cores) pays off most during long-prompt prefill and large-batch serving, where the GPU processes hundreds of tokens simultaneously and actually saturates its math units.

## Three Quantization Myths: Compute Speed, Outliers, and KV Cache

Three recurring misconceptions trip up teams moving their first quantized model into production.

1. **Myth 1: "INT4 automatically multiplies compute speed on every GPU."** Older and mid-range GPUs (including the H100) do not have native FP4 Tensor Cores; hardware FP4 acceleration arrived on Blackwell B200 GPUs. On Hopper or consumer GPUs, weight-only INT4 accelerates single-stream generation by saving memory bandwidth, whereas at high batch sizes the extra dequantization overhead can actually make W4A16 slower than native FP8 (`W8A8`).
1. **Myth 2: "All weights round equally cleanly."** Large transformers develop extreme outlier values. As [Prismberry's analysis](https://huggingface.co/blog/prismberry-technologies/how-fp16-models-become-int8-and-int4) illustrates, if most values in a vector sit near `0.3` or `0.5` while one outlier spikes to `45`, a single shared scale must stretch all the way to `45`, crushing every normal weight into a handful of integer slots near zero. Algorithms like `LLM.int8()` solve this with mixed-precision decomposition (`Y = Y_INT8 + Y_FP16`, keeping outlier dimensions in FP16), while AWQ protects the small fraction of weights linked to large activation channels.
1. **Myth 3: "Quantizing weights to INT4 shrinks my long-context memory usage by 4x."** Weight quantization only shrinks the static model weights. As a conversation or coding agent session grows to 64K or 128K tokens, the **KV cache** (stored key and value tensors from every prior token) expands linearly with sequence length and batch size, staying in FP16/BF16 by default. Unless you explicitly enable a separate quantized KV cache (such as FP8 or INT8 KV cache), long contexts will still trigger out-of-memory crashes on a 4-bit model.

Quantization is not magic compression. It is a controlled trade between bit width, step size, and memory traffic: shrink the weights with fine-grained scales to beat the bandwidth wall, protect the outliers, and budget separately for the KV cache.

## Sources

- [Quantization concepts - Hugging Face Transformers](https://huggingface.co/docs/transformers/v5.0.0rc2/quantization/concept_guide) - Official documentation defining symmetric versus asymmetric (affine) quantization, scale `S` and zero-point `Z` equations, INT8 ranges (`-128` to `127`), FP8 E4M3 and E5M2 bit layouts, per-tensor versus per-channel/per-group granularity, and PTQ versus QAT.
- [Quantization Overview - Hugging Face Transformers](https://huggingface.co/docs/transformers/quantization/overview) - Official overview citing `bf16` (2 bytes/param) memory sizing for an 8B model (~16 GB BF16, ~8 GB 8-bit, ~4 to 5 GB 4-bit), bitsandbytes/AWQ/GPTQ/GGUF loading workflows, and separate KV cache quantization.
- [Inside LLM Quantization: How FP16 Models Become INT8 and INT4](https://huggingface.co/blog/prismberry-technologies/how-fp16-models-become-int8-and-int4) - Technical walkthrough covering 70B theoretical weight footprints (140 GB FP16, 70 GB INT8, 35 GB INT4), signed INT8 (256 levels) versus INT4 (16 levels), the affine quantization formula, outlier range distortion (e.g., 45 vs. 0.3 to 0.5), and `LLM.int8()` mixed-precision decomposition.
- [NVIDIA H100 Specs: FP32 TFLOPS, 80GB HBM3, Memory Bandwidth - Spheron](https://www.spheron.network/blog/nvidia-h100-specs/) - Hardware reference detailing H100 SXM5 80 GB HBM3 capacity, 3,350 GB/s bandwidth, FP16/BF16 Tensor Core throughput (989 dense / 1,979 sparse TFLOPS), FP8/INT8 throughput (1,979 dense / 3,958 sparse), and Llama 3 70B FP8 bandwidth floor (~21 ms/token).
- [NVIDIA H100 Price and Specs - MorphLLM](https://www.morphllm.com/nvidia-h100) - Reference on Hopper FP8 E4M3/E5M2 hardware support, Blackwell hardware FP4 distinction, memory-movement bottleneck, and weight-plus-KV-cache VRAM budgeting.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Quantization snaps continuous floating-point weights onto progressively coarser integer grids, where a single far outlier stretches the ruler and crowds normal weights together.
- Geometry: Three stacked horizontal number-line rulers spanning the frame (fine continuous FP16 ticks at top, medium INT8 ticks in the middle, coarse 16-tick INT4 grid at the bottom) linked by vertical projection lines showing weights snapping to discrete ticks, with a right-side expansion bracket pulled outward by a single outlier point.
- Accent: {{plum}}
- Deliberate imperfection: One isolated outlier dot sits far to the right in plum, pulling the quantization range bracket outward and forcing the normal weights on the left into crowded integer buckets.
-->
