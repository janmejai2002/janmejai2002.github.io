---
slug: jeff-dean-distillation-picojoules-10k-tok-s-inference
url: https://janmejai.in/blog/jeff-dean-distillation-picojoules-10k-tok-s-inference/
title: Jeff Dean on Distillation, Picojoules, and 10,000 Tok/s Inference
pillar: production
created: "2026-12-12"
status: sent
lint: []
typefully: {"x":12648056,"threads":12648056,"substack":12648057}
---

## linkedin

Moving one piece of data across a chip costs about 1,000 times the energy of the multiply it feeds.

That is Jeff Dean's frame for AI serving costs in his 83-minute Latent Space interview, and the published physics backs it. On a 45 nm process, a 16-bit multiply takes 1.1 picojoules. A 64-bit DRAM read takes 1,300 to 2,600.

The consequence is easy to miss. Google's TPU7x (Ironwood) does 625 FP8 operations for every byte its memory can deliver. Serve one user at a time and the chip sits more than 99% idle, paying for weight fetches it never amortises. Batching and speculative decoding exist to fix exactly that.

The second claim that checks out: distillation lets the small model beat last year's big one. Gemini 3 Flash scored 78.0% on SWE-bench Verified against 59.6% for Gemini 2.5 Pro, at $0.50 per million input tokens.

Where I would discount him is his 10,000 tokens per second target. Gemini 3 Pro launched at 128. That is a 78x gap, wider than his own 20x to 50x forecast.

The practical move: re-run your evals against each new Flash-tier model every quarter. Some of your flagship spend is probably paying for last year's gap.

https://janmejai.in/blog/jeff-dean-distillation-picojoules-10k-tok-s-inference/

## x

A 64-bit DRAM read burns 1,300-2,600 picojoules. A 16-bit multiply: 1.1. Jeff Dean's point on Latent Space is that AI serving cost is about moving weights, not doing maths.

+++

Google's TPU7x does 625 FP8 ops per byte of memory bandwidth. Decode one request at a time and over 99% of that compute sits idle. Batching and speculative decoding are how you pay the fetch once and use it many times.

+++

Distillation checks out too. Gemini 3 Flash beat Gemini 2.5 Pro on SWE-bench Verified, 78.0% vs 59.6%, at $0.50 per 1M input tokens.

+++

The stretch: Dean wants 10,000 tok/s for reasoning. Gemini 3 Pro launched at 128. That is 78x, beyond his own 20-50x latency forecast.

+++

Each claim checked against TPU specs, ISSCC energy figures and Gemini 3 benchmarks: https://janmejai.in/blog/jeff-dean-distillation-picojoules-10k-tok-s-inference/

## threads

Jeff Dean's best line on Latent Space, paraphrased: at batch size one you pay a thousand picojoules to move data for a one-picojoule multiply. That ratio is why serving one user at a time on big hardware is so wasteful.

+++

He also wants 10,000 tokens per second, so an agent can think through 9,000 tokens and hand you 1,000 tokens of code in a second. Today's baseline is 128. Would that speed change how you use coding agents? https://janmejai.in/blog/jeff-dean-distillation-picojoules-10k-tok-s-inference/

## bluesky

Roofline maths on TPU7x (Ironwood): 4,614 FP8 TFLOPs over 7.38 TB/s HBM is 625 ops/byte. Batch-1 decode does about 2 FLOPs per weight byte. Jeff Dean's picojoule argument, checked: https://janmejai.in/blog/jeff-dean-distillation-picojoules-10k-tok-s-inference/

+++

Dean's fix for context at web scale is not bigger windows. It is a funnel: trillions of tokens down to about 30,000 documents, then about 117 for the frontier model. Quadratic attention will not get there alone.

## substack

Jeff Dean's quietest claim is the one most teams should act on: distillation now makes the next Flash model beat the previous Pro. Gemini 3 Flash scored 78.0% on SWE-bench Verified against 59.6% for Gemini 2.5 Pro, at a quarter of Gemini 3 Pro's input price. If your routing table has not changed since last year, you may be overpaying for a gap that closed. https://janmejai.in/blog/jeff-dean-distillation-picojoules-10k-tok-s-inference/
