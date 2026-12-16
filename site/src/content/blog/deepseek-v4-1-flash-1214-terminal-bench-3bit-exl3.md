---
title: 'DeepSeek-V4.1-Flash-1214 Doubles Terminal-Bench to 61.1 at 3-Bit'
description: 'DeepSeek-V4.1-Flash-1214 jumped to 61.1 on Terminal-Bench 4.1 and 83.3 on OSWorld V2.1, while a 3.07 bpw EXL3 quant fits on 2x DGX Sparks at 207.68 GiB.'
pubDate: 2026-12-16
publishedAt: '2026-12-16T03:15:11.604Z'
track: technical
question: 'How did DeepSeek-V4.1-Flash-1214 jump to 61.1 on Terminal-Bench, and how does 3-bit EXL3 hold up in 256 GB serving?'
keywords:
  - DeepSeek-V4.1-Flash-1214 benchmarks
  - EXL3 3.07 bpw quantization
  - MoE NVMe offloading
  - Terminal-Bench 4.1 DeepSeek
  - DGX Spark local serving
heroImage: '../../assets/art/deepseek-v4-1-flash-1214-terminal-bench-3bit-exl3-light.webp'
heroImageDark: '../../assets/art/deepseek-v4-1-flash-1214-terminal-bench-3bit-exl3-dark.webp'
heroAlt: 'A ten-by-ten MoE expert grid with nine rows inside unified memory and the bottom tenth row in mizu-accented NVMe space, showing a narrow decode ray versus a wide prefill fan hitting a shifted cold tile.'
readingTime: '6 min read'
notionId: '438ced67-050a-8135-8804-d6e61b0bc1cc'
---
<div class="tldr">

## Executive TL;DR

- Released December 14, 2026 under an MIT license, [DeepSeek-V4.1-Flash-1214](https://www.orcarouter.ai/blog/deepseek-v4-1-flash-1214-vs-deepseek-v4-1-pro) keeps the same 763B-parameter architecture (552B MoE backbone plus 196.6B Engram memory, 8B active in prefill and 16B in decode) while lifting Terminal-Bench 4.1 to 61.1, Terminal-Bench Science 0.1 to 46.5, and OSWorld V2.1 to 83.3.
- Hosted API rates stay at USD 0.60 per million output tokens off-peak and USD 1.20 during peak hours, compared with USD 20 per million output tokens for Anthropic's Opus 5.5 ([The Rundown](https://www.therundown.ai/news/deepseek-v4-1-flash-upgrade-trace-act)).
- Locally, [CG/lab's 3.07 bpw EXL3 quant](https://huggingface.co/cglab-org/DeepSeek-V4.1-Flash-1214-EXL3-3.07bpw) shrinks the checkpoint to 207.68 GiB across 41 shards (with 0.0409 KL divergence and 94.44% top-1 agreement against base FP8), fitting onto two 128 GB NVIDIA DGX Sparks (256 GiB unified memory) with 90% hot experts in RAM and 10% cold experts offloaded to NVMe.
- Offloading the coldest 10% of MoE experts to NVMe hits prefill far harder than decode: decode tokens rarely touch cold experts (reaching up to 618 tok/s with the built-in DSpark drafter), whereas large prefills activate nearly every expert across tokens.
- One critical upgrade warning: DeepSeek-V4.1-Flash-1214 updates both Engram N-gram shards (`model-00047` and `model-00048`), so reusing October `1017` Engram tables silently corrupts inference.

</div>

## How post-training doubled DeepSeek-V4.1-Flash on Terminal-Bench

DeepSeek-V4.1-Flash-1214, released on December 14, 2026 (with weights uploaded December 12), is the third checkpoint of DeepSeek's budget tier. As [OrcaRouter's analysis](https://www.orcarouter.ai/blog/deepseek-v4-1-flash-1214-vs-deepseek-v4-1-pro) details, the underlying shape did not change from the September and October (`1017`) builds: 763 billion total parameters (552B mixture-of-experts backbone plus 196.6B Engram memory, activating 8B parameters during prefill and 16B during decode), a 1M-token context window, 384K max output, and native image input.

What changed was post-training for long-horizon agentic execution and parallel tool calls. Across DeepSeek's model card benchmarks reported by [OrcaRouter](https://www.orcarouter.ai/blog/deepseek-v4-1-flash-1214-vs-deepseek-v4-1-pro) and [MyDrivers](https://news.mydrivers.com/1/1173/1173261.htm), long-horizon scores jumped sharply:

| Benchmark | Prior October build | DeepSeek-V4.1-Flash-1214 | Key test caveat |
| --- | --- | --- | --- |
| Terminal-Bench 4.1 | 39.2 (re-run on 4.1) | 61.1 | Dec build specifies Claude Code harness; Oct had no harness label |
| Terminal-Bench Science 0.1 | 11.3 | 46.5 | Company-reported run |
| OSWorld V2.1 (computer use) | 74.9 | 83.3 | [The Rundown](https://www.therundown.ai/news/deepseek-v4-1-flash-upgrade-trace-act) notes subset of 82 offline tasks |
| SWE-sweep | 4.9 | 13.1 | Coding-agent sweep |
| THU-ResearchMath (65 problems) | 42.7 | 65.7 | Private 65-question Tsinghua set |

Notice the methodological footnote flagged by [OrcaRouter](https://www.orcarouter.ai/blog/deepseek-v4-1-flash-1214-vs-deepseek-v4-1-pro) and [The Rundown](https://www.therundown.ai/news/deepseek-v4-1-flash-upgrade-trace-act): the October build's `39.2` baseline is a re-run on Terminal-Bench 4.1 (compared with `42.3` it originally posted on 4.0), and the December column explicitly specifies the Claude Code harness while the October column did not. Even accounting for harness alignment, moving from `11.3` to `46.5` on Terminal-Bench Science and `4.9` to `13.1` on SWE-sweep reflects genuine post-training gains in multi-step computer use and parallel tool calling, cutting round-trip wait times at similar output lengths.

For API users, those gains arrive with zero price hike: USD 0.60 per million output tokens off-peak and USD 1.20 during peak hours, far below Anthropic Opus 5.5's USD 20 per million output rate (where Opus 5.5 still leads at 66.4 on Terminal-Bench 4.1 and 87.2 on OSWorld V2.1).

## The 3-bit quantization shootout: EXL3 vs. UD-IQ3_XXS vs. Q2

Because DeepSeek-V4.1-Flash-1214 ships under an MIT license, local serving engineers immediately tested how aggressively its 763B footprint can be compressed. On December 15, 2026, CG/lab CTO Daniel (`u/Mithrandir_First_Age`) published [`cglab-org/DeepSeek-V4.1-Flash-1214-EXL3-3.07bpw`](https://huggingface.co/cglab-org/DeepSeek-V4.1-Flash-1214-EXL3-3.07bpw) alongside a head-to-head logit-fidelity benchmark on [r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1yl4v5w/deepseek_v41_flash_1214_at_307_bpw_exl3_20768_gib/) evaluated over 98,304 held-out tokens against the native BF16/FP8 reference (`base FP8 PPL = 2.4854`, Engram enabled):

| Quantization | Size on disk | KL divergence (vs. ref) | Perplexity (PPL) | Top-1 token agreement |
| --- | --- | --- | --- | --- |
| `cglab-org` EXL3 3.07 bpw | 207.7 GiB (207.68 GiB) | 0.0409 | 2.5232 | 94.44% |
| Unsloth `UD-IQ3_XXS` | 217.4 GiB | 0.0395 | 2.5264 | 94.48% |
| Unsloth `UD-Q2_K_XL` | 185.9 GiB | 0.0728 | 2.6020 | 92.53% |

Two engineering takeaways stand out from that shootout:

1. **3-bit holds the knee of the curve:** Dropping from `3.07 bpw` EXL3 (207.68 GiB) or `UD-IQ3_XXS` (217.4 GiB) down to 2-bit `UD-Q2_K_XL` (185.9 GiB) saves ~22 GiB of RAM, yet nearly doubles KL divergence (`0.0409` to `0.0728`) and drops top-1 agreement by nearly two percentage points (`94.44%` to `92.53%`).
1. **Watch the 1214 Engram shards:** As CG/lab warns on the [Hugging Face model card](https://huggingface.co/cglab-org/DeepSeek-V4.1-Flash-1214-EXL3-3.07bpw), DeepSeek-V4.1-Flash-1214 updates both external Engram N-gram table shards (`model-00047-of-00048.safetensors` and `model-00048-of-00048.safetensors`). Anyone upgrading from the October `1017` checkpoint must pull fresh `1214` Engram shards rather than reusing cached `1017` tables.

## Why 10% NVMe expert offloading stalls prefill more than decode

At 207.68 GiB across 41 shards (including a 4-bit 3-layer MTP/DSpark draft head and 6-bit vision encoder), the 3.07 bpw EXL3 quant fits onto two 128 GB NVIDIA DGX Sparks (256 GiB total unified memory connected over 200GbE RoCE with `TP=2`), running via WarpGrid with `8x 300K` context slots.

In CG/lab's telemetry on [r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1yl4v5w/deepseek_v41_flash_1214_at_307_bpw_exl3_20768_gib/), memory settles at roughly 100.5 GiB per Spark with ~11.7 GiB of CUDA headroom left, keeping 90% of hot MoE experts resident in RAM and offloading the coldest 10% to NVMe. That 90/10 split exposes a sharp asymmetry between decode and prefill:

1. **Keep 90% hot experts in unified RAM:** Routing weights skew heavily toward frequently selected experts.
1. **Spill the coldest 10% to NVMe:** Freeing ~20 GiB preserves KV cache headroom for long-context agent sessions.
1. **Decode barely notices NVMe:** Each generated token activates only 16B parameters across a small subset of experts, so cold NVMe experts are rarely touched; paired with the built-in DSpark speculative drafter, real development sessions burst up to `618 tok/s`.
1. **Large prefills hit every bottleneck at once:** A 100K-token prompt runs thousands of tokens simultaneously through the router, activating nearly every expert in the model. Every cold expert read forces NVMe I/O alongside EXL3 dequantization and 200GbE RoCE synchronization.

If you serve agent workloads with heavy repository prefill and short diffs, plan your KV budget around minimizing NVMe spills or expect prompt-processing latency spikes.

## Debunking consumer VRAM myths and testing tool-call grounding at 3 bits

Seeing `"Flash"` in the model name leads many developers to assume it belongs on a single 16 GB or 24 GB consumer GPU. In reality, DeepSeek-V4.1-Flash-1214 is a 763B-parameter MoE + Engram model; even at aggressive 3-bit quantization, the weights alone exceed 207 GiB before adding KV cache or Engram memory. Trying to run a 200+ GiB checkpoint over PCIe system-RAM swap turns interactive coding agents into a multi-second-per-token crawl.

When you *do* have a 256 GiB workstation cluster or cloud node, test 3-bit quants for structured-output stability, not just WikiText perplexity. In the [r/LocalLLaMA quant thread](https://www.reddit.com/r/LocalLLaMA/comments/1yl4v5w/deepseek_v41_flash_1214_at_307_bpw_exl3_20768_gib/), engineers noted that teacher-forced PPL can look flat while delimiter balance or parameter grounding drifts over long agent trajectories. CG/lab observed 139 consecutive tool calls across ~100K context with zero delimiter breaks on 3.07 bpw, which is encouraging, but production harnesses should still log both schema validity and argument accuracy:

```python
import json

def check_tool_call_eval(raw_payload: str, allowed_tools: set):
    parsed = json.loads(raw_payload)
    name_ok = parsed.get("name") in allowed_tools
    args_ok = isinstance(parsed.get("arguments"), dict) and all(
        v is not None for v in parsed["arguments"].values()
    )
    return {"schema_valid": True, "name_ok": name_ok, "args_non_null": args_ok}
```

Separating JSON syntax checks from tool-name and argument grounding ensures a 3-bit quant does not silently pass formatting tests while calling the wrong function at step 80.

## Sources

- [DeepSeek V4.1 Flash 1214 at 3.07 bpw EXL3: 207.68 GiB, fits on 2x DGX Spark | r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1yl4v5w/deepseek_v41_flash_1214_at_307_bpw_exl3_20768_gib/): CG/lab quant shootout (`EXL3 3.07 bpw` vs. `UD-IQ3_XXS` vs. `UD-Q2_K_XL` KL/PPL/top-1), 2x DGX Spark `200GbE RoCE TP=2` telemetry (`100.5 GiB` per Spark, `11.7 GiB` headroom, 90/10 NVMe split, `618 tok/s` burst), and `139` tool-call observation.
- [cglab-org/DeepSeek-V4.1-Flash-1214-EXL3-3.07bpw | Hugging Face](https://huggingface.co/cglab-org/DeepSeek-V4.1-Flash-1214-EXL3-3.07bpw): Exact `207.68 GiB` / `41`-shard layout, 4-bit MTP/DSpark head, 6-bit vision encoder, and `1214` Engram shard (`model-00047`, `model-00048`) compatibility warning.
- [DeepSeek V4.1 Flash 1214 vs V4.1 Pro: The Tier That Isn't | OrcaRouter](https://www.orcarouter.ai/blog/deepseek-v4-1-flash-1214-vs-deepseek-v4-1-pro): 763B architecture (`552B` MoE + `196.6B` Engram, `8B` prefill / `16B` decode), 1M context, and `1017` vs. `1214` benchmark table with harness caveats.
- [DeepSeek upgrades V4.1 Flash as Congress weighs model download checks | The Rundown](https://www.therundown.ai/news/deepseek-v4-1-flash-upgrade-trace-act): USD 0.60/USD 1.20 output pricing vs. Opus 5.5 (USD 20), 82-task OSWorld subset, and 65-problem private math note.
- [DeepSeek V4.1 Flash 1214发布 | MyDrivers](https://news.mydrivers.com/1/1173/1173261.htm): December 14, 2026 release announcement and parallel tool-calling latency improvements.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Keeping 90% of MoE experts in fast unified memory lets decode fly while offloading the coldest 10% to NVMe creates a prefill bottleneck.
- Geometry: A ten-by-ten grid of square MoE expert tiles divided by a horizontal memory boundary: nine rows sit inside a unified-memory frame in {{ink}} and {{border}}, while the bottom tenth row sits below the boundary in {{mizu}} NVMe space, with a single decode ray piercing one tile vs. a wide prefill fan hitting all ten rows.
- Accent: {{mizu}}
- Deliberate imperfection: One cold expert tile in the bottom {{mizu}} row is shifted slightly downward out of alignment where the wide prefill fan forces an NVMe stall.
-->
