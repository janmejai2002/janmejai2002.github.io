---
title: 'Jeff Dean on Distillation, Picojoules, and 10,000 Tok/s Inference'
description: 'Jeff Dean explains why data motion burns 1,000x more energy than compute, how Flash beats prior Pro, and why 10,000 tok/s needs 78x gains over 128 tok/s.'
pubDate: 2026-12-12
publishedAt: '2026-12-12T10:20:27.653Z'
track: talks
question: 'What holds up in Jeff Dean''s Latent Space talk when audited against TPU7x bandwidth, energy physics, and Gemini 3?'
heroImage: '../../assets/art/jeff-dean-distillation-picojoules-10k-tok-s-inference-light.webp'
heroImageDark: '../../assets/art/jeff-dean-distillation-picojoules-10k-tok-s-inference-dark.webp'
heroAlt: 'A geometric diagram on paper comparing a single active cell in a left compute grid against a full lit column of hanko cells on the right with one offset hollow cell representing a rejected speculative token.'
readingTime: '6 min read'
notionId: '434ced67-050a-8178-9ee7-d31f0e3cf8d5'
---
<div class="tldr">

## Executive TL;DR

- In his [Latent Space interview](https://www.youtube.com/watch?v=F_1oDPWxpFQ), Google Chief AI Scientist Jeff Dean argues that energy per bit moved, not raw FLOPs, dictates AI serving economics.
- Published [ISSCC 2014 45 nm energy figures](https://mlq.ai/academy/custom-ai-silicon-asics-and-accelerators/gpu-vs-asic-the-flexibility-efficiency-tradeoff/) confirm a 64-bit DRAM read (1,300 to 2,600 pJ) burns over 1,000x the energy of a 16-bit floating-point multiply (1.1 pJ).
- Official [TPU7x (Ironwood) specs](https://docs.cloud.google.com/tpu/docs/tpu7x) show 4,614 FP8 TFLOPs against 7,380 GBps HBM bandwidth (625 ops/byte), leaving batch-1 decode over 99% memory-bound without batching or speculative decoding.
- Independent tracking in [nexos.ai's Gemini 3 review](https://nexos.ai/blog/gemini-3-benchmarks/) confirms Gemini 3 Flash beat Gemini 2.5 Pro on GPQA Diamond (90.4% vs. 86.4%) and SWE-bench Verified (78.0% vs. 59.6%), while Gemini 3 Pro ran at 128 output tokens/sec.
- Reaching Dean's 10,000 tokens/sec target for chain-of-thought reasoning requires a 78x jump from that 128 tokens/sec baseline, exceeding his own 20x to 50x latency forecast.

In an 83-minute [Latent Space conversation](https://www.youtube.com/watch?v=F_1oDPWxpFQ), Google Chief AI Scientist Jeff Dean walks hosts swyx and Alessio through the stack behind Gemini 3, Flash distillation, and seventh-generation TPUs. He focuses on physical limits: how many picojoules a chip spends moving weights, why quadratic attention fails at web scale, and why 10,000 tokens per second changes coding agents.

</div>

## 1. The Core Argument in Three Sentences

Jeff Dean argues that frontier AI progress depends on co-designing sparse models, logit distillation, and accelerator memory hierarchies around energy per bit moved. Frontier models discover capabilities and supervise smaller Flash models that surpass the prior generation's flagship at lower latency and cost. Reaching 10,000 tokens per second for chain-of-thought reasoning requires amortizing memory fetches through batching, speculative decoding, and multi-chip SRAM striping while keeping retrieval separate from attention.

## 2. Five Timestamped Inflection Points

### [06:05] Logit distillation lets Flash beat prior-generation Pro

Dean explains why Google trains both frontier models and compact Flash variants: "you're now getting the logits from the much larger model in order to sort of sort of coax the right behavior out of the smaller model" ([06:05](https://www.youtube.com/watch?v=F_1oDPWxpFQ)). At [06:40](https://www.youtube.com/watch?v=F_1oDPWxpFQ), he states the payoff: "we've been able to make the sort of flash version of the next generation as good or even substantially better than the previous generations pro."

### [15:10] Quadratic attention cannot scale to trillions of tokens

Asked whether 1M-token or 2M-token windows suffice, Dean pushes back: "can I attend to the internet while I answer my question right but that's not going to be solved by purely scaling the existing solutions which are quadratic" ([15:10](https://www.youtube.com/watch?v=F_1oDPWxpFQ)). At [21:25](https://www.youtube.com/watch?v=F_1oDPWxpFQ), he outlines a search-style funnel: narrow trillions of tokens to "30,000ish documents" (around 30M tokens), then down to "117 documents" for the frontier model.

### [32:30] Data movement burns 1,000x more picojoules than arithmetic

Updating his classic latency numbers, Dean reframes serving around energy: "depending on your precision I think it's like sub pico one picole" for a multiply ([32:30](https://www.youtube.com/watch?v=F_1oDPWxpFQ)). He contrasts arithmetic with data motion: "moving data from the SRAMM on the other side of the chip... can be you know a thousand pajles" ([33:00](https://www.youtube.com/watch?v=F_1oDPWxpFQ)), warning that at batch size one "you paid a thousand podles in order to do your one pico multiply" ([33:40](https://www.youtube.com/watch?v=F_1oDPWxpFQ)).

### [34:40] SRAM striping and speculative decoding amortize weight fetches

Because off-chip HBM is slower than on-chip SRAM, Dean highlights two remedies. First, model parallelism across fast interconnects: "striping your smalish scale model over say 16 or 64 chips" ([34:40](https://www.youtube.com/watch?v=F_1oDPWxpFQ)) so weights fit in SRAM. Second, speculative decoding ([39:55](https://www.youtube.com/watch?v=F_1oDPWxpFQ)): "you predict eight tokens out... and then you maybe accept five or six of those tokens so you get five a 5x improvement in the amortization of moving weights."

### [82:15] 10,000 tokens per second turns reasoning into a silent backend

Looking ahead at coding agents, Dean endorses a 100x jump in decode speed: "we're at let's say 100 now yeah we can go to the thousands is it meaningful to go 10 thousands yes really okay absolutely right" ([82:15](https://www.youtube.com/watch?v=F_1oDPWxpFQ)). At 10,000 tokens per second, a developer waits one second for "a thousand tokens of code that with 9,000 tokens of reasoning behind it" ([82:55](https://www.youtube.com/watch?v=F_1oDPWxpFQ)).

## 3. What Was Claimed vs. What Benchmarks Prove

Auditing Dean's figures against semiconductor physics, Google Cloud's TPU7x specs, and Gemini 3 evaluations confirms his bottlenecks while showing how steep the 10,000 tok/s climb remains.

| Claim | Talk figure | Published evidence | Verdict |
| --- | --- | --- | --- |
| Data motion vs. multiply | ~1,000 pJ vs. ~1 pJ | 45 nm: 1,300 to 2,600 pJ DRAM, 100 pJ 1 MB SRAM vs. 1.1 pJ FP16 mul | Verified order |
| Flash beats prior Pro | Next Flash >= prior Pro | Gemini 3 Flash beats 2.5 Pro: 90.4% vs. 86.4% GPQA; 78.0% vs. 59.6% SWE | Verified |
| Batch-1 starves TPUs | Needs batch ~256 or spec decode | TPU7x (Ironwood): 4,614 FP8 TFLOPs / 7.38 TBps = 625 ops/byte | Verified limit |
| Speculative decode reuse | 8 draft tokens, 5x–6x reuse | Amortizes HBM/SRAM fetch across 5–6 accepted tokens per step | Verified |
| 10,000 tokens/sec decode | Up from ~100 tok/s today | Gemini 3 Pro measured at 128 tok/s; 10,000 tok/s needs 78x speedup | Unproven at scale |

Dean's energy ratio matches Mark Horowitz's ISSCC 2014 figures summarized by [MLQ.ai](https://mlq.ai/academy/custom-ai-silicon-asics-and-accelerators/gpu-vs-asic-the-flexibility-efficiency-tradeoff/). On a 45 nm process, a 16-bit floating-point multiply takes 1.1 pJ (1.5 pJ for fused multiply-add), a 64-bit read from 1 MB SRAM takes 100 pJ, and a 64-bit DRAM read burns 1,300 to 2,600 pJ. Newer nodes cut logic energy faster than wire and off-chip access energy, keeping the data-motion penalty near 1,000x.

Google's [TPU7x (Ironwood) documentation](https://docs.cloud.google.com/tpu/docs/tpu7x) shows why batch size 1 stalls compute. Each Ironwood chip delivers 4,614 TFLOPs of FP8 compute (2,307 TFLOPs BF16) against 7,380 GBps (7.37 TB/s) of HBM bandwidth across 192 GiB of HBM, plus 1,200 GBps bidirectional inter-chip interconnect (ICI) across 64-chip `4x4x4` cubes (up to 9,216 chips per pod). Peak FP8 compute divided by HBM bandwidth yields a roofline ridge point of 625 ops/byte (313 ops/byte in BF16). Batch-1 decode executes roughly 2 FLOPs per weight byte transferred, leaving over 99% of peak TensorCore compute idle. Striping a smaller model across 16 or 64 chips to fit in on-chip VMEM SRAM bypasses the 7.38 TB/s HBM wall, at the cost of reserving 16 to 64 chips per replica.

On quality, [nexos.ai's Gemini 3 review](https://nexos.ai/blog/gemini-3-benchmarks/) confirms the distillation trend. Gemini 3 Flash scored 90.4% on GPQA Diamond (versus 86.4% for Gemini 2.5 Pro) and 78.0% on SWE-bench Verified (versus 59.6% for 2.5 Pro and 76.2% for 3 Pro), launching at USD 0.50 input and USD 3.00 output per million tokens compared with USD 2.00 and USD 12.00 for Gemini 3 Pro.

Where Dean's forecast outruns current evidence is decode throughput. Artificial Analysis measured Gemini 3 Pro Preview at 128 output tokens per second at launch ([nexos.ai](https://nexos.ai/blog/gemini-3-benchmarks/)). Reaching 10,000 tokens per second requires a 78x speedup over 128 tok/s, exceeding Dean's own 20x to 50x hardware-software latency estimate ([80:05](https://www.youtube.com/watch?v=F_1oDPWxpFQ)). Without tiny active parameter counts or multi-token drafting, HBM bandwidth blocks 10,000 tok/s on frontier weights.

## 4. What This Changes for Applied Engineers

1. **Re-benchmark next-generation Flash models against current flagship routes.** Logit distillation pushed Gemini 3 Flash past Gemini 2.5 Pro on SWE-bench Verified (78.0% vs. 59.6%) at a fraction of the price, so run quarterly evals to downgrade stable workloads.
1. **Build long-context pipelines as two-stage retrieval funnels.** Even Google narrows trillions of tokens to ~30,000 candidates and then ~117 documents; filter corpora with BM25, embeddings, or Flash before paying frontier attention costs.
1. **Avoid batch-1 self-hosting for large dense models.** On Ironwood-class silicon (625 FP8 ops/byte ridge point), single-stream decode leaves over 99% of arithmetic idle. Use continuous batching, speculative decoding, or Flex/Batch APIs.
1. **Budget for 90% hidden reasoning overhead.** At high decode speeds, agents may burn 9,000 reasoning tokens to emit 1,000 code tokens, so track thinking-token spend separately from visible output.

## Sources

- [The AI Frontier: from Gemini 3 Deep Think distilling to Flash - Jeff Dean (Latent Space)](https://www.youtube.com/watch?v=F_1oDPWxpFQ) - Full 83-minute transcript and timestamps `[06:05]` to `[82:55]`
- [GPU vs ASIC: The Flexibility and Efficiency Trade-off (MLQ.ai)](https://mlq.ai/academy/custom-ai-silicon-asics-and-accelerators/gpu-vs-asic-the-flexibility-efficiency-tradeoff/) - Mark Horowitz ISSCC 2014 45 nm energy figures for FP16 multiply, SRAM, and DRAM reads
- [TPU7x (Ironwood) Architecture Documentation (Google Cloud)](https://docs.cloud.google.com/tpu/docs/tpu7x) - Official FP8/BF16 TFLOPs, HBM bandwidth (7,380 GBps), VMEM SRAM, and ICI specs
- [Gemini 3 benchmarks: Pro, Flash, Deep Think launch scores (nexos.ai)](https://nexos.ai/blog/gemini-3-benchmarks/) - Gemini 3 Flash vs. 2.5 Pro scores, token pricing, and Artificial Analysis 128 tok/s speed data

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Moving one weight from memory burns ~1,000x more energy than one multiply, so batch size 1 starves the compute grid until batching or speculative decoding amortizes that fetch.
- Geometry: On the left, a single heavy memory-bus channel (`{{ink}}`) delivers one `{{hanko}}` weight packet to a 4x8 compute grid (`{{border}}`) where only one cell activates (`batch = 1`); on the right, an identical fetch fans out to light an entire 8-cell column (`{{hanko}}`), showing amortized reuse.
- Accent: {{hanko}}
- Deliberate imperfection: In the right-hand amortized column, one cell is shifted slightly right and left hollow in `{{ink}}` instead of solid `{{hanko}}`, marking a rejected draft token in speculative decoding.
-->
