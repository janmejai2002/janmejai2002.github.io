---
title: 'FlashAttention: Why Moving Bytes Beats Doing Less Math'
description: 'FlashAttention speeds up Transformers by cutting GPU memory traffic 9x (40.3 GB to 4.4 GB), doing extra math in fast SRAM instead of shuttling huge tables.'
pubDate: 2026-12-20
publishedAt: '2026-12-20T23:42:08.464Z'
track: basics
question: 'How does FlashAttention speed up Transformers without reducing the total number of attention calculations?'
keywords:
  - FlashAttention explained
  - GPU SRAM vs HBM
  - attention tiling online softmax
  - IO-aware attention
  - why FlashAttention is fast
heroImage: '../../assets/art/flashattention-moving-bytes-beats-doing-less-math-light.webp'
heroImageDark: '../../assets/art/flashattention-moving-bytes-beats-doing-less-math-dark.webp'
heroAlt: 'A large dense grid on the left representing off-chip HBM connects via a narrow horizontal track to a compact chamber on the right representing on-chip SRAM filled with plum tiled blocks and tight loops, while an upper round-trip arc between them is snapped and offset mid-span.'
readingTime: '8 min read'
notionId: '43cced67-050a-816e-a6e5-daa30da5641b'
---
<div class="tldr">

## Executive TL;DR

- FlashAttention computes exact `softmax(QK^T)V` attention and runs more math (75.2 vs. 66.6 GFLOPs in the GPT-2 medium benchmark), yet finishes forward plus backward passes in 7.3 ms instead of 41.7 ms on an NVIDIA A100 ([Dao et al. / ResearchBites](https://www.researchbites.com/abs/2205.14135v2)).
- An A100 pairs ~20 MB of on-chip SRAM near 19 TB/s with 40 GB to 80 GB of off-chip HBM at 1.5 TB/s to 2.0 TB/s, making SRAM roughly 10x faster but thousands of times smaller ([Vibe Engines](https://vibeengines.com/paper/flash-attention)).
- At 128K tokens and head dimension 128 in FP16, a single input matrix is 32 MB, whereas the full `n x n` attention table hits 32 GB, forcing standard attention into three slow HBM round-trips ([Hugging Face](https://huggingface.co/blog/zhangchitc/why-flashattention-is-so-fast)).
- Tiling `Q`, `K`, and `V` into SRAM-sized chunks with online softmax cuts HBM reads and writes from 40.3 GB to 4.4 GB, about 9x less ([Hugging Face](https://huggingface.co/blog/garg-aayush/flash-attention)).
- During backpropagation, FlashAttention discards the huge attention matrix and recomputes tiles on the fly in SRAM; note that the 2022 speedups were measured against unfused baselines, and modern PyTorch and vLLM stacks now ship fused kernels by default ([Hugging Face](https://huggingface.co/blog/zhangchitc/why-flashattention-is-so-fast)).

Most engineers learn early that faster algorithms do less work. You swap an `O(n^2)` loop for `O(n log n)`, count fewer operations, and watch runtime fall. When people first hear about FlashAttention, they assume it approximates attention or skips multiplications inside a Transformer.

It does neither. FlashAttention returns the exact same output as standard self-attention, keeps `O(n^2 d)` arithmetic, and in the backward pass performs more floating-point math than the naive version. On a GPT-2 medium benchmark on an NVIDIA A100 (sequence length 1024, head dimension 64, 16 heads, batch size 64), Dao et al. measured standard attention at 66.6 GFLOPs and 41.7 ms, while FlashAttention ran 75.2 GFLOPs in 7.3 ms ([Dao et al. / ResearchBites](https://www.researchbites.com/abs/2205.14135v2)). Doing 13 percent more math made the layer over five times faster.

That only looks paradoxical if arithmetic is the bottleneck. On modern GPUs, math is cheap. Moving bytes is the bill.

</div>

## 1. The Warehouse vs. the Workbench: Why GPUs Wait on Memory

Picture a GPU as a workshop with two rooms: a massive warehouse and a tiny workbench ([Hugging Face](https://huggingface.co/blog/zhangchitc/why-flashattention-is-so-fast)).

The warehouse is High-Bandwidth Memory (HBM). On an NVIDIA A100, HBM holds 40 GB or 80 GB and streams data at 1.5 TB/s to 2.0 TB/s. Weights, activations, and KV caches live here. Compared to host CPU DRAM at 12.8 GB/s, HBM is fast. Compared to GPU compute cores, it is slow.

The workbench is on-chip SRAM. An A100 has ~20 MB of SRAM total (192 KB per streaming multiprocessor across 108 SMs) running near 19 TB/s ([Vibe Engines](https://vibeengines.com/paper/flash-attention)). Compute units cannot operate on numbers inside HBM; every value must be copied onto the workbench, processed, and written back.

| A100 Tier | Role | Capacity | Bandwidth | vs. HBM |
| --- | --- | --- | --- | --- |
| On-chip SRAM | Workbench | ~20 MB (192 KB x 108 SMs) | ~19 TB/s | ~10x-12x faster |
| Off-chip HBM | Warehouse | 40 GB to 80 GB | 1.5-2.0 TB/s | 1x baseline |
| CPU DRAM | Off-site | Hundreds of GB | ~12.8 GB/s | ~117x slower |

Compare memory bandwidth against raw compute. In 16-bit matrix multiply, an A100 peaks at 312 TFLOPs/s ([Safeguard](https://safeguard.sh/resources/blog/llm-attention-explained-multi-head-gqa-flashattention-kv-cache)). Dividing 312 trillion ops/s by 1.5 trillion bytes/s from HBM yields ~208 floating-point operations in the time it takes to read one byte from HBM.

That ratio splits workloads into two camps. Compute-bound work (large dense matrix multiplies) pulls a small batch onto the workbench and runs hundreds of ops before returning. Memory-bound work (masking, dropout, softmax) hauls a huge array from HBM, runs a few elementwise ops, and writes the entire array back. Standard attention lives in the second camp, leaving Tensor Cores idle while waiting on HBM.

## 2. Why a 128K-Token Attention Table Hits 32 GB

Standard attention takes Queries (`Q`), Keys (`K`), and Values (`V`), each shaped `n x d` (sequence length `n`, head dimension `d`), and computes `O = softmax(QK^T)V`.

At long contexts, quadratic growth turns the intermediate `n x n` score matrix into a monster. At `n = 128K` tokens (`131,072`) and `d = 128` in FP16 (2 bytes per value):

- A single `n x d` input matrix (`Q`, `K`, or `V`) takes **32 MB**.
- The intermediate `n x n` score table (`S = QK^T`) takes **32 GB** ([Hugging Face](https://huggingface.co/blog/zhangchitc/why-flashattention-is-so-fast)).

That 32 GB table is over 1,600 times larger than the A100's entire 20 MB of SRAM. Even one head never fits on the workbench.

Unfused frameworks run `softmax(QK^T)V` as separate kernels, forcing three HBM round-trips in the forward pass ([Dao et al. / alphaXiv](https://www.alphaxiv.org/abs/2205.14135)):

1. **Score pass:** Load `Q` and `K` from HBM, compute `S = QK^T`, and write `S` (`n x n`) back to HBM.
1. **Softmax pass:** Read `S` from HBM, compute row-wise `P = softmax(S)`, and write `P` (`n x n`) back to HBM.
1. **Output pass:** Read `P` and `V` from HBM, compute `O = PV`, and write `O` to HBM.

Before emitting one output token, the GPU writes `S`, reads `S`, writes `P`, and reads `P`, moving `O(n^2)` bytes across slow HBM.

| Step | Standard Attention | FlashAttention (Tiled SRAM) |
| --- | --- | --- |
| `S = QK^T` | Written to HBM (`O(n^2)`) | Computed in SRAM; never written |
| `P = softmax(S)` | Read `S`, write `P` in HBM | Rescaled on the fly in SRAM |
| `O = PV` | Read `P`, `V`, write `O` | Accumulated per tile; write `O` only |
| Extra HBM | `O(n^2)` | `O(n)` (row statistics only) |

## 3. Tiling and Online Softmax: Exact Answers in Tiny Chunks

Because a 32 GB table cannot fit on a 20 MB workbench, FlashAttention uses **tiling**: slice `Q`, `K`, and `V` into small blocks that fit inside SRAM, compute one tile pair at a time, and discard temporary scores before loading the next block.

One hurdle blocks naive tiling: **softmax**. For numerical stability, standard softmax takes three passes over a full row ([Hugging Face](https://huggingface.co/blog/garg-aayush/flash-attention)):

1. Find the full-row maximum `m`.
1. Compute the denominator `l = sum(exp(x_j - m))`.
1. Divide each shifted exponential by `l`.

With only 64 keys on the workbench, you do not know if token 50,000 holds a larger score in HBM.

FlashAttention solves this with **online softmax** (Milakov and Gimelshein, 2018) ([Hugging Face](https://huggingface.co/blog/garg-aayush/flash-attention)). Per query row, the kernel tracks two running scalars in SRAM: the running maximum `m` and the running denominator `l`.

When a new tile of `K` and `V` arrives, the kernel computes the tile maximum `m_block` and sets `m_new = max(m_old, m_block)`. Because `exp(x - m_new) = exp(x - m_old) * exp(m_old - m_new)`, a single multiplication rescales all prior exponentials and the partial output `O` to the new maximum without re-reading earlier tokens.

```python
import math

def online_softmax_update(m_old, l_old, o_old, block_scores, block_values):
    m_block = max(block_scores)
    m_new = max(m_old, m_block)
    scale_old = math.exp(m_old - m_new)
    block_exps = [math.exp(s - m_new) for s in block_scores]
    l_new = l_old * scale_old + sum(block_exps)
    o_block = sum(e * v for e, v in zip(block_exps, block_values))
    o_new = (o_old * l_old * scale_old + o_block) / l_new
    return m_new, l_new, o_new
```

After the final `K`/`V` tile, `o_new` matches exact `softmax(QK^T)V` down to floating-point rounding. Neither `S` nor `P` ever touches HBM; one fused kernel writes only the final `n x d` output `O`.

## 4. Why Doing Extra Math in the Backward Pass Cuts Memory Traffic 9x

Training also needs backpropagation. Standard attention keeps the full `n x n` matrix `P` in HBM so the backward pass can read it without recomputing `QK^T`.

Saving `P` would erase the memory win. FlashAttention chooses **recomputation**: the forward pass discards `S` and `P`, storing only `O` plus a compact `O(n)` vector of per-row logsumexp statistics ([Hugging Face](https://huggingface.co/blog/garg-aayush/flash-attention)).

In the backward pass, FlashAttention loads small tiles of `Q`, `K`, `V`, `O`, and the output gradient into SRAM, recomputes local `S` and `P` tiles on the fly using those statistics, and computes gradients on the workbench. That recomputation explains why FlashAttention executes 75.2 GFLOPs versus 66.6 GFLOPs on GPT-2 medium ([Dao et al. / ResearchBites](https://www.researchbites.com/abs/2205.14135v2)).

Because an A100 runs ~208 FLOPs per byte fetched from HBM, spending extra SRAM math to skip gigabytes of HBM traffic is a huge bargain. Total HBM reads and writes plunged from **40.3 GB to 4.4 GB** (~**9x less**), dropping runtime from 41.7 ms to 7.3 ms ([Hugging Face](https://huggingface.co/blog/zhangchitc/why-flashattention-is-so-fast)).

Full-model benchmarks in the 2022 paper confirmed the speedup ([Dao et al. / alphaXiv](https://www.alphaxiv.org/abs/2205.14135)):

- **GPT-2 small on OpenWebText (8 A100s):** Megatron-LM at 1K context took 4.7 days to reach 18.2 perplexity. FlashAttention hit 18.2 perplexity in **2.7 days**, and at 4K context reached **17.5 perplexity** (0.7 better) in 3.6 days.
- **BERT-large (seq 512):** Trained 15 percent faster than the standing MLPerf 1.1 record.
- **Long-Range Arena (1K to 4K):** Delivered a 2.4x end-to-end speedup.

One caveat matters in 2026: those 2022 numbers compared FlashAttention against unfused baselines. Modern PyTorch 2 (`scaled_dot_product_attention`), Hugging Face Transformers, and vLLM now ship FlashAttention-style fused kernels by default ([Hugging Face](https://huggingface.co/blog/zhangchitc/why-flashattention-is-so-fast)), so the gap over today's defaults is narrower because the workbench-first design is already standard.

The lesson outlives any single chip: whenever an algorithm writes huge temporary tables to off-chip memory just to read them back, fusing the steps and doing extra math inside fast SRAM beats a lower-FLOP algorithm every time.

## Sources

- [Why FlashAttention is So Fast](https://huggingface.co/blog/zhangchitc/why-flashattention-is-so-fast) - Warehouse vs. workbench analogy, A100 HBM bandwidth (40 GB at 1.5 TB/s), CPU DRAM comparison (12.8 GB/s), 128K FP16 matrix sizing (32 MB vs. 32 GB), 40.3 GB to 4.4 GB HBM traffic reduction, 2.7-day GPT-2 benchmark, and 2022 baseline caveat.
- [FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness (alphaXiv)](https://www.alphaxiv.org/abs/2205.14135) - Exact attention algorithm, three HBM round-trips of standard attention, GPT-2 OpenWebText 1K and 4K training times and perplexities, BERT-large 15 percent MLPerf speedup, and Long-Range Arena 2.4x speedup.
- [FlashAttention paper summary (ResearchBites)](https://www.researchbites.com/abs/2205.14135v2) - GPT-2 medium A100 microbenchmark comparing FLOPs (75.2 vs. 66.6 GFLOPs), HBM reads/writes (4.4 vs. 40.3 GB), and forward-plus-backward runtime (7.3 vs. 41.7 ms).
- [FlashAttention: Making Attention I/O-Aware](https://huggingface.co/blog/garg-aayush/flash-attention) - Standard three-pass softmax vs. online softmax running maximum and surrogate denominator rescaling, plus backward-pass recomputation using saved logsumexp statistics.
- [FlashAttention, Explained](https://vibeengines.com/paper/flash-attention) - NVIDIA A100 memory hierarchy breakdown (~20 MB on-chip SRAM across 108 SMs at ~19 TB/s vs. 40 GB to 80 GB HBM at 1.5 TB/s to 2.0 TB/s).
- [LLM Attention Explained: Multi-Head, GQA, FlashAttention, and KV Cache](https://safeguard.sh/resources/blog/llm-attention-explained-multi-head-gqa-flashattention-kv-cache) - A100 312 TFLOPs/s FP16 compute ceiling and ~208 FLOPs per byte HBM arithmetic intensity ratio.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Keeping tiled attention math inside a tiny fast SRAM workbench beats shuttling a giant intermediate table back and forth to the slow HBM warehouse.
- Geometry: On the left, a large dense 10x10 grid framed in border hairlines represents the massive slow HBM warehouse; on the right, a compact sharp-walled chamber in ink represents the tiny fast on-chip SRAM workbench filled with nested plum tiled compute blocks and tight circular loops; a single horizontal bus carries small input tiles across, while a wide arched round-trip track above represents the old `n x n` intermediate table shuttle.
- Accent: `{{plum}}`
- Deliberate imperfection: The wide upper round-trip arc that would write the giant intermediate attention table back to HBM is deliberately snapped and offset mid-span with a crisp plum fracture tick, showing that breaking the memory shuttle is what produces the speedup.
-->
