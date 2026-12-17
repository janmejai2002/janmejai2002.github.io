---
title: 'Voyage AI ilogs Compresses Agent Logs 26x Faster'
description: 'Voyage AI''s 368M-parameter ilogs hits 12.7x compression on mixed agent logs (26x faster than paq8px -8), using integer-only math for bit-exact archives.'
pubDate: 2026-12-17
publishedAt: '2026-12-17T22:56:16.129Z'
track: technical
question: 'Can a pruned 368M LLM compress coding-agent logs losslessly faster than paq8px without losing bit-exactness?'
keywords:
  - LLM lossless compression
  - ilogs Voyage AI
  - coding agent log storage
  - integer arithmetic inference
  - speculative unzipping
heroImage: '../../assets/art/voyage-ai-ilogs-compresses-agent-logs-26x-faster-light.webp'
heroImageDark: '../../assets/art/voyage-ai-ilogs-compresses-agent-logs-26x-faster-dark.webp'
heroAlt: 'A 28-layer stack on the left pruned to 13 active layers, feeding four parallel horizontal lanes into a compact mizu compressed block with a separate detached square below representing the fixed model weights.'
readingTime: '7 min read'
notionId: '439ced67-050a-8151-b92d-dc7a68b0c587'
---
<div class="tldr">

## Executive TL;DR

- On December 15, 2026, Voyage AI open-sourced `ilogs` (Apache-2.0), a lossless text compressor built on a pruned 13-layer, 368M-parameter `Qwen3-0.6B-Base` model ([Voyage AI blog](https://blog.voyageai.com/2026/12/15/way-faster-lossless-compression-with-llms/), [Hugging Face model card](https://huggingface.co/imodels/ilogs-lm)).
- On Voyage AI's benchmark mix (3/4 coding-agent logs from PairLogs, 1/4 `enwik8` Wikipedia), default `ilogs-lm` hits a 12.7x ratio in 8 min zip and 12 min unzip per GB on an H100: 26x faster and 1.4x tighter than `paq8px -8` ([Hugging Face model card](https://huggingface.co/imodels/ilogs-lm), [Voyage AI blog](https://blog.voyageai.com/2026/12/15/way-faster-lossless-compression-with-llms/)).
- The integer format `ilogs-int-v3` runs every operation, including softmax and the coding distribution, in integer arithmetic so archives decode byte-identically across Linux NVIDIA GPUs, Apple-silicon Macs, and CPUs ([Hugging Face model card](https://huggingface.co/imodels/ilogs-lm)).
- Classical tools still win on speed and active log grepping: `zstd -19 --long` compresses a GB of the same mix in 23 seconds at a 5.2x ratio, while `ilogs` took 9.3 minutes to zip and 15.4 minutes to unzip 1 GB of `enwik9` ([Hugging Face model card](https://huggingface.co/imodels/ilogs-lm), [explainx.ai](https://explainx.ai/blog/voyage-ai-ilogs-lossless-llm-compression-agent-logs-26x-faster-github-december-2026)).
- Headline compression ratios exclude the fixed 405 MB integer model file, and Voyage AI's repo marks screening and monitoring steps as coming soon ([Hugging Face model card](https://huggingface.co/imodels/ilogs-lm), [explainx.ai](https://explainx.ai/blog/voyage-ai-ilogs-lossless-llm-compression-agent-logs-26x-faster-github-december-2026)).

</div>

## Why Agent Logs Broke Classical Neural Compression

Autonomous coding agents generate massive, repetitive trace logs filled with JSON payloads, tool outputs, file diffs, and reasoning steps. As [Voyage AI](https://blog.voyageai.com/2026/12/15/way-faster-lossless-compression-with-llms/) notes in its December 15, 2026 release post, the agent logs OpenAI reported in the HuggingFace incident were roughly 10,000x the size of all Wikipedia text. Keeping those traces for security audits drives steep storage bills.

Using a language model as the probability engine inside an arithmetic coder is a well-known way to squeeze repetitive text far tighter than `gzip` or `zstd`. The historical blocker was compute time. Prior neural compressors such as `FineZip`, `cmix`, and `llama-zip` take hours to weeks per gigabyte on an H100 GPU, making them unusable for production log archival ([Voyage AI blog](https://blog.voyageai.com/2026/12/15/way-faster-lossless-compression-with-llms/), [explainx.ai](https://explainx.ai/blog/voyage-ai-ilogs-lossless-llm-compression-agent-logs-26x-faster-github-december-2026)). Before `ilogs`, beating the best classical compressor with a language model required more than a day of compute per GB; `ilogs` brings that down to minutes on a single GPU.

## Inside ilogs: 13 Layers, Integer Math, and Parallel Segment Unzipping

Instead of training a compressor from scratch, the Voyage AI team (led by Chandan Singh and Sahil Verma) pruned `Qwen3-0.6B-Base` and co-designed the engine and kernels across four changes documented on the [Hugging Face model card](https://huggingface.co/imodels/ilogs-lm):

1. **Prune 28 layers down to 13.** `ilogs-lm` keeps only layers `0, 1, 2, 6, 10, 11, 16, 19-22, 26, 27` (368M parameters, hidden size 1024, 16 query and 8 key-value heads, MLP 3072, tied embeddings). Every layer uses sliding-window attention (53 to 1,024 tokens, plus 4 sink tokens) so per-token cost stays flat as context grows.
1. **Double-step token pairs and copy long repeats.** A learned pair embedding treats 4,096 frequent token pairs as single input positions, letting one forward pass code two tokens. One input-only special token (id `151669`) marks long repeated spans so the engine copies them verbatim instead of running them through the neural model.
1. **Quantize to integer-only arithmetic (`ilogs-int-v3`).** Every operation, including softmax and the arithmetic coding distribution, uses integer math: `int8` weights and activations on static power-of-two scales, `int8` keys and values, and a `Q16` residual stream. Trained with matching quantization-aware training on 11.9B tokens (16 H100s, 39 H100-hours), the resulting 405 MB weight file cannot load in `transformers` and is not meant for text generation.
1. **Decode 16K-token segments in parallel.** Naive autoregressive unzipping decodes one token at a time. `ilogs` splits inputs above 4 MiB into independent segments of up to 16K tokens and decodes thousands of segments concurrently on the GPU ([explainx.ai](https://explainx.ai/blog/voyage-ai-ilogs-lossless-llm-compression-agent-logs-26x-faster-github-december-2026)).

Integer-only math is what makes `ilogs` safe for long-term archives. Arithmetic coding is hypersensitive to tiny rounding discrepancies: a single floating-point difference between GPU models, batch sizes, or kernel tilings breaks decompression completely. By removing floats entirely from the coding path, `ilogs` produces byte-identical archives across NVIDIA GPUs (~12 GB free VRAM), Apple-silicon Mac GPUs, and CPUs ([Hugging Face model card](https://huggingface.co/imodels/ilogs-lm)).

## Where the 26x Speedup Holds Up (And Where Prose Flattens It)

Voyage AI evaluated `ilogs` on a 14 MB headline mix weighted three-quarters toward coding-agent logs (the two longest sessions each from OpenCode, Claude Code, and Codex in `zanwenfu/PairLogs`, first 1 MB each) and one-quarter toward Wikipedia (eight 1 MB slices of `enwik8`), calibrating per-GB timings on 136 MB runs using one H100 and 8 CPU cores ([Hugging Face model card](https://huggingface.co/imodels/ilogs-lm)).

| Compressor | Ratio (higher = tighter) | Zip time / GB | Unzip time / GB | Primary trade-off |
| --- | --- | --- | --- | --- |
| `ilogs-lm` (16K segments, default) | 12.7x | 8 min | 12 min | Best balance for write-once GPU archival ([Hugging Face model card](https://huggingface.co/imodels/ilogs-lm)) |
| `ilogs-lm-long` (20 layers, 16K) | 14.6x | 27 min | 1.7 h | Tighter ratio, ~7x slower end-to-end ([Hugging Face model card](https://huggingface.co/imodels/ilogs-lm), [explainx.ai](https://explainx.ai/blog/voyage-ai-ilogs-lossless-llm-compression-agent-logs-26x-faster-github-december-2026)) |
| `paq8px -8` | 8.7x | 4.1 h | 3.9 h | CPU-only baseline; 26x slower combined than `ilogs` ([Onlinedown / model card summary](https://m.onlinedown.net/article/10051120.htm)) |
| `cmix v21` | 9.4x | 18.6 h | 17.6 h | Extreme CPU runtime for sub-10x ratio ([Onlinedown / model card summary](https://m.onlinedown.net/article/10051120.htm)) |
| `zstd -19 --long` | 5.2x | 23 s | Near-instant | Fast classical default for hot logs ([Hugging Face model card](https://huggingface.co/imodels/ilogs-lm)) |

Two nuances matter when reading the 12.7x headline. First, the model's training mix is 50% agent logs (101 datasets) and 20% system logs (20 datasets), with smaller shares of structured data, code, and prose ([Hugging Face model card](https://huggingface.co/imodels/ilogs-lm)). On held-out files matching that distribution, compression ratios soar to **20.3x on logs**, **15.5x on code**, **14.3x on JSON**, and **13.8x on chat transcripts**. On text outside its sweet spot, ratios fall sharply: **9.9x on CSV**, **8.2x on Wikipedia-style prose**, and **7.7x on multilingual prose** ([Hugging Face model card](https://huggingface.co/imodels/ilogs-lm)).

Second, Voyage AI ran a full 1 GB check on `enwik9`. While every byte restored losslessly, zipping took 9.3 minutes and unzipping took 15.4 minutes on an H100 ([explainx.ai](https://explainx.ai/blog/voyage-ai-ilogs-lossless-llm-compression-agent-logs-26x-faster-github-december-2026)). If your security team greps logs interactively during an incident, a 15-minute decompress step per gigabyte will stall triage.

## Storage Break-Even: When to Choose ilogs Over zstd or xz

Every published `ilogs` ratio compares raw input bytes against archive bytes while **excluding** the 405 MB `ilogs-lm` weight file and its token-pair table ([Hugging Face model card](https://huggingface.co/imodels/ilogs-lm), [explainx.ai](https://explainx.ai/blog/voyage-ai-ilogs-lossless-llm-compression-agent-logs-26x-faster-github-december-2026)). That fixed footprint determines whether `ilogs` actually saves disk space at your scale:

| Raw archive size | `zstd -19 --long` (5.2x) | `ilogs-lm` (12.7x) archive | `ilogs-lm` + 405 MB model | Effective ratio (incl. model) |
| --- | --- | --- | --- | --- |
| 100 MB | 19.2 MB | 7.9 MB | 412.9 MB | 0.24x (larger than raw) |
| 1 GB (1,024 MB) | 196.9 MB | 80.6 MB | 485.6 MB | 2.1x (loses to `zstd`) |
| 10 GB (10,240 MB) | 1,969.2 MB | 806.3 MB | 1,211.3 MB | 8.5x (beats `zstd` by 758 MB) |
| 100 GB (102,400 MB) | 19,692.3 MB | 8,063.0 MB | 8,468.0 MB | 12.1x (saves 11.2 GB vs `zstd`) |

The math is clear: you need roughly **3.5 GB** of compressed data (at the 12.7x mixed ratio) before `ilogs-lm` plus its 405 MB model weights beat `zstd -19 --long` on a single self-contained machine. Beyond 10 GB, the model weight overhead shrinks into noise and the storage savings compound rapidly, especially on pure agent logs where the model reaches 20.3x.

### Training data hygiene and audit caveats

Before placing any neural compressor in front of sensitive engineering logs, teams care about license contamination and memorization. On the [Hugging Face model card](https://huggingface.co/imodels/ilogs-lm), Voyage AI states that all 131 public sources in `Mix v7` (11.7B tokens) carry permissive licenses (`Apache-2.0`, `MIT`, `CC-BY-4.0`, `CC0`, or `ODC-By`), excluding copyleft, non-commercial, and canary-marked data. Documents matching credential patterns were stripped, and any document sharing a 32-token window with an evaluation file was dropped.

Still, `ilogs` is young infrastructure. It has been tested primarily on H100 (`sm90`) with Python 3.11 to 3.13, `torch 2.15`, and `triton 3.9` ([Hugging Face model card](https://huggingface.co/imodels/ilogs-lm)). Its repository lists screening and monitoring features (steps two and three of its planned workflow) as coming soon ([explainx.ai](https://explainx.ai/blog/voyage-ai-ilogs-lossless-llm-compression-agent-logs-26x-faster-github-december-2026)).

```bash
pip install ilogs
ilogs --doctor                 # verify bit-exact reproducibility on your hardware
ilogs app.log                  # writes app.log.ilog, keeps app.log
ilogs --verify app.log         # decodes before writing to confirm lossless round-trip
ilogs --decompress app.log.ilog
```

Use a simple operational split ([explainx.ai](https://explainx.ai/blog/voyage-ai-ilogs-lossless-llm-compression-agent-logs-26x-faster-github-december-2026)):

- **Keep `zstd` or `xz`** for hot operational logs, files under a few hundred MB, non-GPU hosts, and any archive analysts need to grep daily.
- **Pilot `ilogs-lm`** for multi-gigabyte, write-once cold archives of coding-agent traces, JSON logs, and tool transcripts where you have spare GPU time and infrequent compliance reads.

## Sources

- [26x Faster Lossless Compression with LLMs - ilogs](https://blog.voyageai.com/2026/12/15/way-faster-lossless-compression-with-llms/) - Voyage AI blog (Dec 15, 2026): 26x speedup and 1.4x tighter ratio vs `paq8px -8`, PairLogs + `enwik8` eval set, and 10,000x Wikipedia scale context
- [imodels/ilogs-lm](https://huggingface.co/imodels/ilogs-lm) - Hugging Face model card: 13/28 pruned layers, 368M params, 405 MB `ilogs-int-v3` format, 12.7x / 14.6x benchmark ratios, held-out ratios (20.3x logs to 7.7x multilingual), and H100 timing calibration
- [ilogs: LLM Log Compression 26x Faster](https://explainx.ai/blog/voyage-ai-ilogs-lossless-llm-compression-agent-logs-26x-faster-github-december-2026) - explainx.ai (Dec 16, 2026): `enwik9` 1 GB timing (9.3 min zip / 15.4 min unzip), CLI usage, and write-once operational limits
- [Voyage AI ilogs benchmark table recap](https://m.onlinedown.net/article/10051120.htm) - Onlinedown (Dec 17, 2026): model card baseline comparison (`paq8px -8` 8.7x at 4.1 h / 3.9 h, `cmix v21` 9.4x at 18.6 h / 17.6 h, `zstd -19 --long` 5.2x at 23 s)

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Pruning 28 transformer layers to 13 and splitting logs into parallel integer segments collapses massive raw agent traces into a tight, bit-exact archive block.
- Geometry: Left side shows a tall 28-layer vertical stack with 15 layers struck faintly in border ink and 13 active layers highlighted in solid ink; center funnel routes four parallel 16K-token horizontal lanes through a quantized integer grid; right side holds a compact mizu compressed block plus a separate detached 405 MB model-weight square below it.
- Accent: `{{mizu}}`
- Deliberate imperfection: The detached 405 MB model-weight square sits cleanly outside the compressed archive block in mizu, reminding readers that headline ratios exclude the fixed model footprint.
-->
