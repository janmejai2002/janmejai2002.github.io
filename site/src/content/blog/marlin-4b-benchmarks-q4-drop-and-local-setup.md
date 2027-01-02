---
title: 'Marlin-4B Beats Gemma 3 12B, Not Gemma 4; Q4 Drops GPQA to 43.3%'
description: 'Marlin-4B hits 66.0% average in 7.9 GB BF16—beating Gemma 3 12B, not Gemma 4 12B (78.0%)—and drops to 43.3% GPQA at 2.6 GB Q4_K_M. Exact setup fixes inside.'
pubDate: 2027-01-02
publishedAt: '2027-01-02T14:31:17.073Z'
track: technical
question: 'Should I run 2.6 GB Marlin-4B locally instead of Qwen3.5 or Gemma, and what breaks at Q4_K_M?'
keywords:
  - 'Marlin-4B benchmarks'
  - 'Marlin-4B Q4_K_M GPQA'
  - 'Marlin-4B vs Gemma 4 12B'
  - 'run Marlin-4B Ollama llama.cpp'
  - 'SimeronAI Marlin-4B review'
heroImage: '../../assets/art/marlin-4b-benchmarks-q4-drop-and-local-setup-light.webp'
heroImageDark: '../../assets/art/marlin-4b-benchmarks-q4-drop-and-local-setup-dark.webp'
heroAlt: 'Four vertical benchmark bars stand above a dark baseline from left to right: a pale bar, a slightly taller dark bar, a shorter amber bar topped by a detached hollow outline showing lost height, and a much taller dark bar on the far right.'
readingTime: '9 min read'
notionId: '447ced67-050a-8174-ac48-e4b06589ee99'
---
<div class="tldr">

## Executive TL;DR

- Pull `SimeronAI/Marlin-4B` only if your hard memory ceiling is under 3 GB (such as a phone or 4 GB laptop), where its 2.6 GB `Q4_K_M` file beats its `Qwen3.5-4B` base by 2.6 percentage points; if you have 5.3 GB to 8 GB free, stock `Qwen3.5-9B` (68.8% average), `Gemma 4 E4B` (69.2%), or `Gemma 4 12B` (78.0%) beat it outright. At `Q4_K_M`, Marlin-4B's GPQA Diamond score drops from 54.0% (measured in 7.9 GB BF16) to 43.3% on the authors' 30-problem quantized slice.
- The December 29, 2026 Hacker News headline ("beats Mistral 24B and Gemma 12B at 115 tok/s") holds strictly against older baselines: [Simeron's Hugging Face model card](https://huggingface.co/SimeronAI/Marlin-4B) and [Alan West's benchmark audit](https://dev.to/alanwest/marlin-4b-beats-gemma-12b-only-gemma-3-not-4-how-to-run-it-in-ollama-5a9l) show `Marlin-4B` (66.0% six-exam average) edges out `Gemma 3 12B` (63.9%) and deprecated `Mistral Small 3.2 24B` (63.4%), while `Gemma 4 12B` wins all six exams.
- Simeron's "3.6x faster than Qwen3.5-9B" claim is a hypothetical 100 GB/s memory-bandwidth decode estimate (`11.2 s` vs. `40.8 s`) driven mainly by shorter replies (`149.5` mean visible tokens under a `B=512` thinking cap versus `770.5` for `Qwen3.5-9B`), not just raw throughput, as detailed by [MLQ.ai](https://mlq.ai/news/marlin-4b-26-gb-model-beats-gemma-3-12b-at-1149-toks-on-m4-max/).
- Despite blog posts inventing "surgical pruning" claims, the model card lists `Extra Marlin Parameters: 0` on an unmodified 32-layer `Qwen/Qwen3.5-4B` hybrid linear-attention/GQA backbone—meaning it is non-looped, whereas the linked paper (`arXiv:2612.39723`) proves its looped KV-memory gains on looped models like `Ouro`, `Huginn`, and `Dory`.
- Running Marlin-4B locally requires `llama.cpp >= 1.2.0` (build `13368+`) for Qwen3.5 fused `ssm_beta_alpha` tensors, `--hidethinking` in Ollama, and switching Speculative Decoding from `MTP` to `Off` in LM Studio to avoid `llama-server exited before becoming healthy`.

</div>

## What "Beats Gemma 12B" Actually Measures

On December 29, 2026, Simeron Technologies posted `SimeronAI/Marlin-4B` to [Hacker News](https://news.ycombinator.com/item?id=51105330), where it climbed to 595 points on a striking pitch: a 2.6 GB Apache-2.0 model beating Mistral 24B and Gemma 12B at 114.9 tokens per second on an Apple M4 Max.

The fine print lives inside the model card's evaluation table. All headline accuracy figures are author-reported (not independently re-run) using zero-shot greedy decoding (`temperature=0.0`, `max_tokens=2048`), with thinking disabled on baselines and capped at `B=512` internal tokens for Marlin. Putting the older launch foils next to current-generation local models changes the picture immediately:

| Model | 4-Bit File Size (GB) | Six-Exam Average (%) | GPQA Diamond (%) | Math / Coding Note |
| --- | --- | --- | --- | --- |
| `Gemma 4 12B` | 7.5 | 78.0 | Wins all 6 | 43.4% LiveCodeBench v6 (vs. 27.4% Marlin-4B) |
| `Gemma 4 E4B` | 5.3 | 69.2 | 44.4 | Ties or leads Marlin-4B in independent 4-bit game tests |
| `Qwen3.5-9B` (base) | 5.3 | 68.8 | 49.5 | 78.4% MATH-500, 88.4% HumanEval |
| `Marlin-9B` (sibling) | 5.3 | 68.3 | 62.1 | 90.8% HumanEval, 93.2% GSM8K; matches uncapped 9B GPQA faster |
| `Marlin-4B` (BF16 headline) | 2.6 (Q4) / 7.9 (BF16) | 66.0 | 54.0 | 71.8% MATH-500, 86.6% HumanEval; Q4_K_M GPQA drops to 43.3% |
| `Devstral Small 2 24B` | 14.3 | 65.1 | Below Marlin | 5.5x larger 4-bit footprint than Marlin-4B |
| `Gemma 3 12B` | 7.5 | 63.9 | 35.4 | Prior-generation Gemma foil (+2.1 pp Marlin edge) |
| `Qwen3.5-4B` (base) | 2.6 | 63.4 | Below Marlin | Shows true +2.6 pp post-training lift from Marlin recipe |
| `Mistral Small 3.2 24B` | ~14+ | 63.4 | Below Marlin | Deprecated 24B baseline used in launch headline |

Two takeaways jump off that table. First, Marlin-4B genuinely improves on its `Qwen3.5-4B` base by **2.6 percentage points** overall while keeping the exact same 2.6 GB `Q4_K_M` footprint and 262,144-token context window. Second, the headline compares a late-December 2026 fine-tune against prior-generation `Gemma 3 12B` and deprecated `Mistral Small 3.2 24B`. Against `Gemma 4 12B`, Marlin-4B trails by **12.0 percentage points** on average and loses every single benchmark row.

Also clear up one recurring blog rumor: `SimeronAI/Marlin-4B` has nothing to do with "surgical pruning" of attention heads—and nothing to do with the unrelated Marlin FP16/INT4 GPU matrix kernel. As [Alan West documented from the model card](https://dev.to/alanwest/marlin-4b-beats-gemma-12b-only-gemma-3-not-4-how-to-run-it-in-ollama-5a9l), `Marlin-4B` lists `Extra Marlin Parameters: 0` on the standard 32-layer `Qwen3.5-4B` hybrid linear-attention/GQA architecture with its original 248K vocabulary.

## The 2.6 GB Q4_K_M Trade-Off and Why It Feels 3.6x Faster

The biggest trap in the launch coverage is mixing two different model weights into one sentence: the **66.0% average and 54.0% GPQA Diamond** come from **7.9 GB BF16** weights evaluated on H100 GPUs (and fall to `64.8%` in drop-in `k=1` BF16 mode), whereas the **2.6 GB file size and 114.9 tok/s** come from the **4-bit `Q4_K_M` GGUF** running on an Apple M4 Max.

When Simeron evaluated `Q4_K_M` directly on a 30-problem slice, [Techno Particles](https://technoparticles.com/marlin-4b-on-mac-speed) and [Alan West](https://dev.to/alanwest/marlin-4b-beats-gemma-12b-only-gemma-3-not-4-how-to-run-it-in-ollama-5a9l) both flagged the precision hit: **GPQA Diamond fell 10.7 percentage points, from 54.0% to 43.3%** (`HumanEval` held at `93.3%` and `MATH-500` at `70.0%` on that same 30-problem slice). Take `n=30` with proper statistical caution—a single problem swings the score by 3.3 points—but do not assume you get 54.0% PhD-level science accuracy inside a 2.6 GB download.

Next, unpack the **"3.6x faster than Qwen3.5-9B"** figure. As [MLQ.ai reported](https://mlq.ai/news/marlin-4b-26-gb-model-beats-gemma-3-12b-at-1149-toks-on-m4-max/), that multiplier is not a measured tok/s ratio on identical hardware; it is an analytical decode-time estimate at a hypothetical **100 GB/s** memory bandwidth:

- `Marlin-4B`: **11.2 seconds** mean decode per question, outputting **149.5** mean visible tokens under its `B=512` silent-thinking budget.
- `Gemma 3 12B`: **37.9 seconds** mean decode per question.
- `Qwen3.5-9B`: **40.8 seconds** mean decode per question, outputting **770.5** mean visible tokens (`5.1x` longer visible answers; `Gemma 4 12B` averages `610.4` tokens).

Because Marlin-4B keeps replies tight, it feels noticeably snappier in interactive chat—until you compare it against a non-thinking small model on short structured outputs. In [Ivan Murzak's December 30 local 4-bit test](https://ai-game.dev/blog/marlin-4b-local-llm-for-games) (`llama.cpp`), Marlin-4B nailed 20/20 player-command parses where base `Qwen3.5-4B` missed implicit directions ("walk towards the sunrise" -> east), yet generated **146 tokens per command** (including hidden thinking) versus **13 tokens** for the non-thinking baselines. On NPC prompt-secret tests, Marlin-4B also leaked a hidden key 3 out of 6 times versus 0 out of 6 for `Gemma 4 E4B`.

Finally, note the scope boundary between the paper and the checkpoint. Simeron's paper (`arXiv:2612.39723`, *"Marlin: Recurrent KV Memory for Looped Language Models"*) proves its dramatic two-hop reasoning jump (`0.0%` to `95.5–99.6%`) on **looped** architectures (`Ouro`, `Huginn`, `Dory 1.0`). `Marlin-4B` itself is non-looped `Qwen3.5-4B` trained with bounded-scratchpad distillation (`B=512`) and outcome-verified RL; the actual looped release is `Marlin-4B-Dory` (trained from NVIDIA `Dory 2.0-4B` via pure self-distillation, lifting its six-exam average from `51.8%` to `61.1%` under the `OpenMDW-1.1` license, with no published GGUF yet).

## Running Marlin-4B Without Crashes (Ollama, llama.cpp, vLLM, LM Studio)

Most launch-day failure reports came from runtime mismatches with Qwen3.5's fused `ssm_beta_alpha` tensors rather than broken weights. Follow this exact sequence to avoid startup crashes:

1. **Upgrade `llama.cpp` first:** Make sure your build is **`llama.cpp >= 1.2.0` (build `13368` or newer)**. Older builds fail to load Qwen3.5 fused tensors. Note also that the `114.9 tok/s` (`Q4_K_M`, 2.6 GB) and `106.2 tok/s` (`IQ3_M`, 2.05 GiB) M4 Max speeds reported on the card do not specify the tested context length; longer contexts will slow decode.
1. **Run in Ollama (desktop or 4–6 GB mobile-class RAM):** Pass `--hidethinking` so the internal `B=512` scratchpad stays out of stdout:

```bash
   ollama run hf.co/SimeronAI/Marlin-4B --hidethinking
```

For tighter memory budgets or mobile apps like PocketPal AI, pull the smaller 3-bit quant (`:IQ3_M`, ~2.05 GiB).

1. **Run in `llama-cli` with quantized KV cache:** Cap the reasoning budget at the trained 512-token slot and keep KV cache in `q8_0`:

```bash
   llama-cli -hf SimeronAI/Marlin-4B:Q4_K_M -ngl 99 -c 16384 -fa --reasoning-budget 512 -ctk q8_0 -ctv q8_0
```

1. **Fix LM Studio's `llama-server exited before becoming healthy` crash:** Open the model's load settings in LM Studio and switch **Speculative Decoding** from `MTP` to **`Off`**, then reload.
1. **Serve BF16 weights on a GPU with vLLM:**

```bash
   vllm serve SimeronAI/Marlin-4B --dtype bfloat16 --max-model-len 32768 --reasoning-parser deepseek_r1
```

## Which Local Model to Pull by Memory Budget (3 GB, 5.3 GB, 8 GB)

Stop picking local models by launch-day headlines and pick strictly by the RAM or VRAM budget you can spare after OS and KV cache overhead:

| Available Model RAM (GB) | Recommended Local Pull | 4-Bit Footprint (GB) | Six-Exam Avg (%) | Best Fit / Watch-Out |
| --- | --- | --- | --- | --- |
| Under 3.0 | `SimeronAI/Marlin-4B` (`Q4_K_M` or `IQ3_M`) | 2.6 / 2.05 | 66.0 (BF16) | Best sub-3 GB one-shot Q&A and phone/laptop speed; expect lower GPQA at Q4 |
| 5.3 – 6.0 | `Gemma 4 E4B` or `Qwen3.5-9B` (or `Marlin-9B`) | 5.3 | 69.2 / 68.8 / 68.3 | Pick `Gemma 4 E4B` for prompt adherence; pick `Marlin-9B` for 62.1% GPQA in short replies |
| 7.5 – 8.0+ | `Gemma 4 12B` | 7.5 | 78.0 | Clear accuracy winner across all 6 exams and 43.4% LiveCodeBench v6 |

One practical boundary came straight from Hacker News testers running Marlin-4B inside multi-file coding agents (`AGENT.md` workflows): at `27.4%` LiveCodeBench v6 and 4B parameters, Marlin-4B handles single-function generation and fast local Q&A well, but struggles on multi-file agentic refactors where `Gemma 4 12B` (`43.4%` LiveCodeBench v6) or cloud models remain far more reliable. If you want higher reasoning accuracy at 5.3 GB without verbose 2,400-token monologues, check Simeron's Apache-2.0 sibling `Marlin-9B` (`ollama run hf.co/SimeronAI/Marlin-9B --hidethinking`), which matches uncapped `Qwen3.5-9B`'s `62.1%` GPQA score in a fraction of the output tokens.

## Try this in five minutes

You can test whether `Marlin-4B`'s 2.6 GB `Q4_K_M` build actually beats your current local model on your own hardware right now (zero cost):

1. Check your local runtime version (`llama-cli --version` or Ollama version) and confirm you are on `llama.cpp >= 1.2.0` (build `13368+`), or open the free browser demo at [SimeronAI/Marlin-4B-Demo](https://huggingface.co/spaces/SimeronAI/Marlin-4B-Demo) if you do not want to download 2.6 GB yet.
1. Pull and run `ollama run hf.co/SimeronAI/Marlin-4B --hidethinking` (or `llama-cli -hf SimeronAI/Marlin-4B:Q4_K_M -ngl 99 -c 16384 -fa --reasoning-budget 512 -ctk q8_0 -ctv q8_0`).
1. Give it three real prompts from your own week: one single-file utility function, one hard domain reasoning question (GPQA-style), and one multi-constraint instruction with a strict rule it must not break.
1. Time the wall-clock response and compare the exact same three prompts against your current 5.3 GB (`Qwen3.5-9B` / `Gemma 4 E4B`) or 7.5 GB (`Gemma 4 12B`) local model.
1. **How to read the result:** If `Marlin-4B` passes all three prompts in roughly one-third the time (mirroring the `11.2 s` vs. `40.8 s` brevity advantage) and you are constrained to under 3 GB of RAM, keep it as your fast local default. If it drops the hard reasoning question or breaks your strict instruction rule—echoing the `54.0%` to `43.3%` Q4 GPQA dip and 3/6 secret-leak rate—step up to `Gemma 4 E4B` (5.3 GB) or `Gemma 4 12B` (7.5 GB).

## Sources

- [SimeronAI/Marlin-4B Model Card - Hugging Face](https://huggingface.co/SimeronAI/Marlin-4B) - Official repository for Marlin-4B BF16, Q4_K_M (2.6 GB), and IQ3_M weights, Apache-2.0 license, Qwen3.5-4B base, and sibling Marlin-4B-Dory reference.
- [Marlin-4B Beats Gemma 12B? Only Gemma 3, Not 4. How to Run It - DEV Community (Alan West)](https://dev.to/alanwest/marlin-4b-beats-gemma-12b-only-gemma-3-not-4-how-to-run-it-in-ollama-5a9l) - December 30, 2026 audit comparing Marlin-4B (66.0% BF16) against Gemma 3 12B (63.9%), Mistral Small 3.2 24B (63.4%), Gemma 4 12B (78.0%), Qwen3.5-9B (68.8%), Marlin-9B (62.1% GPQA / 68.3% avg), `Extra Marlin Parameters: 0`, and Ollama/llama.cpp commands.
- [Marlin-4B 2.6 GB model beats Gemma 3 12B at 114.9 tok/s on M4 Max - MLQ.ai](https://mlq.ai/news/marlin-4b-26-gb-model-beats-gemma-3-12b-at-1149-toks-on-m4-max/) - December 30, 2026 analysis breaking down the 100 GB/s decode-time estimate (11.2 s vs. 37.9 s Gemma 3 12B and 40.8 s Qwen3.5-9B), `arXiv:2612.39723`, Marlin-9B scores, and Marlin-4B-Dory (+48.6 pp K=2 MATH-500, 51.8% to 61.1% avg).
- [Marlin-4B for Games: What a 2.6 GB Local LLM Can Do - ai-game.dev (Ivan Murzak)](https://ai-game.dev/blog/marlin-4b-local-llm-for-games) - December 30, 2026 independent 4-bit `llama.cpp` evaluation comparing Marlin-4B against base Qwen3.5-4B and Gemma 4 E4B on player commands (146 vs. 13 tokens) and prompt-secret leakage (3/6 vs. 0/6).
- [Marlin-4B on Mac: 2.6 GB Model Speed and Limits Tested - Techno Particles](https://technoparticles.com/marlin-4b-on-mac-speed) - December 31, 2026 review confirming 114.9 tok/s (`Q4_K_M`) vs. 106.2 tok/s (`IQ3_M`) on Apple M4 Max using `llama.cpp 1.2.0` build `13368`, and documenting the 54.0% BF16 to 43.3% Q4_K_M 30-problem GPQA drop.
- [Marlin-4B Launch Thread - Hacker News](https://news.ycombinator.com/item?id=51105330) - December 29, 2026 community launch thread featuring Gemma 4 comparison checks and `llama-cli` configuration flags.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Marlin-4B edges past older Gemma 3 12B in full BF16 precision, loses a visible chunk of GPQA accuracy when compressed to 2.6 GB Q4_K_M, and still sits well below Gemma 4 12B.
- Geometry: Above a heavy horizontal baseline, four tall vertical bars compare the baselines from left to right: a pale Gemma 3 12B bar, a slightly taller dark Marlin-4B BF16 bar, a visibly shorter solid mizu Marlin-4B Q4_K_M bar capped by an empty outlined box showing the lost precision, and a towering dark Gemma 4 12B bar on the right.
- Accent: {{mizu}}
- Deliberate imperfection: The top section of the amber Q4_K_M bar is hollowed out into an empty outline separated by a clean gap, marking the 10.7-point GPQA accuracy drop from 7.9 GB BF16 to 2.6 GB 4-bit weights.
-->
