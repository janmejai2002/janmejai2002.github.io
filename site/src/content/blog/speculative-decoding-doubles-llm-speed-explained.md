---
title: 'Speculative Decoding Doubles LLM Speed With Zero Quality Loss'
description: 'Speculative decoding speeds up LLM replies 2x to 3x with zero quality loss by letting a tiny draft model guess tokens that the big model verifies in one pass.'
pubDate: 2026-12-09
publishedAt: '2026-12-09T23:21:49.378Z'
track: basics
question: 'How does speculative decoding speed up AI replies 2x to 3x without changing what the big model writes?'
keywords:
  - speculative decoding explained
  - draft model LLM inference
  - lossless LLM speedup
  - memory bandwidth bottleneck AI
  - EAGLE-3 multi-token prediction
heroImage: '../../assets/art/speculative-decoding-doubles-llm-speed-explained-light.webp'
heroImageDark: '../../assets/art/speculative-decoding-doubles-llm-speed-explained-dark.webp'
heroAlt: 'A geometric diagram contrasting four slow sequential token ticks on the left with a single wide plum verification bracket spanning four parallel ticks on the right, where the fourth tick is slightly offset and corrected.'
readingTime: '7 min read'
notionId: '431ced67-050a-81aa-8a64-de2398925c9d'
---
<div class="tldr">

## Executive TL;DR

- Large language models stream text slowly because each generated token forces the GPU to load tens of gigabytes of model weights from memory while leaving its math units mostly idle ([Redis](https://redis.io/blog/speculative-decoding-llm/)).
- Speculative decoding pairs a fast draft mechanism that guesses several upcoming tokens with the large target model, which checks all guesses in one parallel pass; NVIDIA illustrates turning three 200 ms steps (600 ms total) into a single 250 ms verification pass for 3 tokens ([NVIDIA Developer Blog](https://developer.nvidia.com/blog/an-introduction-to-speculative-decoding-for-reducing-latency-in-ai-inference/)).
- A mathematical rejection-sampling check guarantees the final output matches what the large model would have written on its own, preserving answer quality ([PyTorch](https://pytorch.org/blog/hitchhikers-guide-speculative-decoding/)).
- In production deployments with thousands of daily users, PyTorch measured a 2x speedup on general language models and a 3x speedup on code models, though gains shrink on unpredictable prose or high-batch compute-bound servers ([PyTorch](https://pytorch.org/blog/hitchhikers-guide-speculative-decoding/)).

Watch a large language model answer a coding question and you see words appear one beat at a time. Most people assume the chip is struggling with hard math. In reality, the GPU finishes the arithmetic for each word in a fraction of the step time and spends the rest of its cycle waiting for model weights to travel across memory wires. Speculative decoding breaks that traffic jam by letting a lightweight guesser propose several words ahead so the big model can grade them all on a single trip, delivering 2x to 3x faster replies with identical output ([PyTorch](https://pytorch.org/blog/hitchhikers-guide-speculative-decoding/)).

</div>

## Why AI models write one slow word at a time

Autoregressive language models generate text sequentially: to pick word number ten, the model must first finish picking word number nine. Under the hood, generating a single token (roughly three-quarters of an English word) requires loading the entire set of model weights from GPU memory, performing a modest amount of matrix multiplication, and emitting one next-token probability ([Redis](https://redis.io/blog/speculative-decoding-llm/)). For a large model, those weights span tens of gigabytes.

Because the arithmetic units on modern GPUs are vastly faster than the memory bus feeding them, the chip sits partially idle between every single word ([Redis](https://redis.io/blog/speculative-decoding-llm/)). That is why streaming feels sluggish even when your prompt is short. Note that this bottleneck belongs to the token-by-token generation phase (decode), not the initial prompt-reading phase (prefill): speculative decoding cuts the gap between streamed tokens, though it does not reduce the time to first token ([Redis](https://redis.io/blog/streaming-llm-responses/)).

## The library-cart trick: why checking 5 guesses costs the same as 1

Imagine a librarian who has to push a heavy, 500-book cart across a warehouse every time you ask to stamp a single letter on a page. Pushing the cart takes two minutes; stamping the letter takes two seconds. If you ask for three letters one by one, the librarian makes three round trips and spends six minutes pushing the cart.

Now suppose an assistant runs ahead with a small notebook and pencils in two guessed letters before the librarian starts walking. When the librarian arrives with the heavy cart, checking three letters (your two guesses plus the next letter) takes almost the exact same effort as stamping one, because the expensive part was moving the cart across the floor.

That is the physics of speculative decoding. On a GPU, reading the model weights once for a single token costs nearly the same memory bandwidth as reading those same weights once to score four or five candidate tokens in parallel. As [NVIDIA](https://developer.nvidia.com/blog/an-introduction-to-speculative-decoding-for-reducing-latency-in-ai-inference/) illustrates, if a single forward pass takes `200 ms`, generating three tokens sequentially always takes `600 ms` (`3 x 200 ms`). By using a fast draft mechanism to speculate two candidate tokens and verifying them together in a single `250 ms` forward pass, the system produces three tokens (two accepted guesses plus one base-model token) in `250 ms` instead of `600 ms`.

| Decoding mode | Steps to produce 3 tokens | Time per pass | Total latency | Output equivalence |
| --- | --- | --- | --- | --- |
| Standard sequential decoding | 3 sequential forward passes | 200 ms | 600 ms | Baseline target distribution ([NVIDIA](https://developer.nvidia.com/blog/an-introduction-to-speculative-decoding-for-reducing-latency-in-ai-inference/)) |
| Speculative decoding (2 guesses accepted) | 1 parallel verification pass | 250 ms | 250 ms | Identical target distribution ([NVIDIA](https://developer.nvidia.com/blog/an-introduction-to-speculative-decoding-for-reducing-latency-in-ai-inference/)) |

A worked timing example from [Outcome School](https://outcomeschool.com/blog/speculative-decoding) shows the same pattern on shorter steps: at `50 ms` per standard token, four sequential tokens take `200 ms`, whereas verifying three accepted draft tokens plus one target token in a single `70 ms` pass yields a `2.86x` speedup (`200 / 70`).

## What happens when the draft model guesses wrong

The natural worry is quality: if a tiny, cheaper model is guessing most of the words, won't the answers get dumber? They do not, because the large target model never blindly trusts a guess. Instead, it grades every proposed token against its own probability distribution using a strict verification step called rejection sampling ([PyTorch](https://pytorch.org/blog/hitchhikers-guide-speculative-decoding/)).

1. **Drafting:** A tiny draft model (or an attached prediction head) quickly generates a short sequence of `k` candidate tokens, such as `4` tokens ahead.
1. **Parallel verification:** The large target model processes the prompt plus all `k` candidate tokens in one parallel forward pass, computing its own exact probabilities at every position simultaneously.
1. **Accept or reject at the first mismatch:** Starting from the first guessed token, the system compares the draft choice against the target model's probabilities. Every matching token is kept. The moment a guess diverges, that token and everything after it are discarded, and the target model samples a replacement token from its corrected distribution ([Outcome School](https://outcomeschool.com/blog/speculative-decoding)).
1. **Bonus token:** If all `k` guesses pass, the target model also emits one extra token of its own (`k + 1` tokens total in one trip). Even in the worst case where zero draft tokens are accepted, the target model still produces one valid token at the first position, so progress never stalls ([Outcome School](https://outcomeschool.com/blog/speculative-decoding)).

Because every kept token passes the target model's exact probability check and every rejected token is replaced directly from the target distribution, the final text is mathematically equivalent to running the large model alone ([PyTorch](https://pytorch.org/blog/hitchhikers-guide-speculative-decoding/)).

Early implementations required loading a separate, smaller companion model (such as pairing an 8B model with a 1B model from the same family). Newer architectures eliminate that second model entirely by attaching lightweight multi-token prediction heads directly to the target model's hidden state. Methods like `EAGLE-3`, supported in [NVIDIA TensorRT-Model Optimizer](https://developer.nvidia.com/blog/an-introduction-to-speculative-decoding-for-reducing-latency-in-ai-inference/), generate candidate tokens from the main model's own internal representations, making deployment simpler and keeping acceptance rates higher.

## Where speculative decoding shines and where it stalls

Speedups depend directly on how predictable the next few tokens are and how busy the GPU already is.

- **Structured code and boilerplate (best case):** Code syntax, JSON keys, closing brackets, and repetitive variable names are easy for a small drafter to predict. In a production deployment serving thousands of daily users, [PyTorch](https://pytorch.org/blog/hitchhikers-guide-speculative-decoding/) measured a `2x` speedup on general language models (`Llama3 8B`, `Llama2 13B`, `IBM Granite 7B`) and a `3x` speedup on `IBM Granite 20B` code models.
- **Unpredictable creative writing (moderate or flat):** When a model is brainstorming metaphors or jumping between surprising ideas, the small drafter guesses wrong more often. When acceptance drops too low, the time spent running the draft model eats into the savings ([Redis](https://redis.io/blog/speculative-decoding-llm/)).
- **High-batch servers (can slow down):** Speculative decoding assumes the GPU has spare math capacity while waiting on memory. If a server is already packing dozens of concurrent user requests into one giant batch, the GPU's math units are saturated, and verifying extra draft tokens competes for compute.
- **High-latency edge-cloud links (needs pipelining):** Splitting a tiny draft model onto a local device and the verifier in the cloud adds network round-trip delays on every verification step unless requests are pipelined asynchronously ([SpecRelay](https://openreview.net/pdf?id=QSXyR3A1OU)).

For everyday users and product teams, the takeaway is straightforward: speculative decoding is one of the rare inference optimizations that trades spare memory-idle cycles for real speed without touching answer quality.

## Sources

- [Speculative decoding: How it works, when it helps & where it fits in your inference stack](https://redis.io/blog/speculative-decoding-llm/): Redis explanation of the GPU memory-bandwidth bottleneck, 2 to 2.5x distributed speedups, and draft-divergence trade-offs.
- [Streaming LLM Responses: Make Your AI App Feel Fast](https://redis.io/blog/streaming-llm-responses/): Redis note confirming speculative decoding cuts inter-token decode latency rather than time to first token (TTFT).
- [An Introduction to Speculative Decoding for Reducing Latency in AI Inference](https://developer.nvidia.com/blog/an-introduction-to-speculative-decoding-for-reducing-latency-in-ai-inference/): NVIDIA's 200 ms vs. 250 ms worked latency example and EAGLE-3 TensorRT-Model Optimizer overview.
- [A Hitchhiker's Guide to Speculative Decoding](https://pytorch.org/blog/hitchhikers-guide-speculative-decoding/): PyTorch production benchmarks showing 2x speedup on language models and 3x on Granite 20B code models with identical output guarantees.
- [What is Speculative Decoding and How Does It Make LLMs Faster?](https://outcomeschool.com/blog/speculative-decoding): Outcome School's 4-token (200 ms to 70 ms, 2.86x) walkthrough and zero-acceptance fallback explanation.
- [SpecRelay: Amortize or Avoid the Round Trip in Edge-Cloud Speculative Decoding](https://openreview.net/pdf?id=QSXyR3A1OU): OpenReview paper on network round-trip latency constraints in split edge-cloud speculative decoding.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: A single heavy memory trip carries a cluster of draft guesses across the gap at once, instead of crawling one token at a time.
- Geometry: Left side shows four small spaced vertical ticks along a horizontal track representing slow one-by-one token steps; right side shows one wide verification bracket in `{{plum}}` spanning four aligned ticks in a single sweep.
- Accent: {{plum}}
- Deliberate imperfection: The fourth guessed tick inside the `{{plum}}` bracket is slightly offset vertically and crossed by a small correction mark, showing rejection sampling fixing a single wrong draft guess without slowing the pass.
-->
