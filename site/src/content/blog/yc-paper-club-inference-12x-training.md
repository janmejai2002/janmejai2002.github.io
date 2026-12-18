---
title: 'YC Paper Club on Why Inference Matters 12x More Than Training'
description: 'DeepSeek serves 5.6x its training H800 hours every year, yet open-model provider variance and 1% vs 5% cache misses dominate production costs.'
pubDate: 2026-12-18
publishedAt: '2026-12-18T08:53:52.152Z'
track: talks
question: 'Why does serving a model cost 12x more than training it, and where do open-weight inference stacks lose quality?'
heroImage: '../../assets/art/yc-paper-club-inference-12x-training-light.webp'
heroImageDark: '../../assets/art/yc-paper-club-inference-12x-training-dark.webp'
heroAlt: 'One ink training block sits beside twelve stacked hanko serving slices on the left, while a branching radix prefix tree with one detached rotated leaf sits above two bars comparing five-percent and one-percent cache miss bands on the right.'
readingTime: '7 min read'
notionId: '43aced67-050a-8160-9bb8-fe476e58f0db'
---
<div class="tldr">

## Executive TL;DR

- DeepSeek-V3 took `2.788M` H800 GPU hours to train, while the YC Paper Club host notes DeepSeek reported roughly `43,000` H800 hours per day in serving (`15.7M` hours per year, or `5.6x` training annually and `~11x–12x` over a two-year weight life) ([YC Paper Club](https://www.youtube.com/watch?v=mHNKuH-9OxU), [DeepSeek-V3](https://arxiv.org/abs/2412.19437)).
- On DeepSeek's disclosed serving numbers, cached prefill throughput hits `1.5 million tokens/sec` per GPU while decode sits at `14,000 tokens/sec`, a `107x` gap driven by HBM bandwidth limits ([YC Paper Club](https://www.youtube.com/watch?v=mHNKuH-9OxU)).
- Ollama's Jeff Morgan warns that a `10%` per-step deviation compounds into a `79%` failure rate across a 15-step coding loop (`1 - 0.9^15 = 79.4%`), though OpenRouter's November 2026 audit found `fp16`, `fp8`, and `fp4` precision tiers scoring within `98.3%–99.2%` on `Qwen3.8 27B` ([YC Paper Club](https://www.youtube.com/watch?v=mHNKuH-9OxU), [OpenRouter Quantization](https://openrouter.ai/blog/insights/llm-quantization/)).
- SGLang's Liangsheng Yin highlights a counterintuitive cache rule: raising prefix cache hit rate from `95%` to `99%` cuts recomputation by `5x` (`5%` miss rate down to `1%`), not by `4%` ([YC Paper Club](https://www.youtube.com/watch?v=mHNKuH-9OxU), [SGLang Paper](https://arxiv.org/html/2312.07104v2)).
- DeepSeek's published `545%` cost-profit ratio translates to an `84.5%` gross margin only at a theoretical `USD 2/hr` H800 rental assumption, making serving stack efficiency the real determinant of open-model unit economics ([DeepSeek Open Infra Index](https://github.com/deepseek-ai/open-infra-index/blob/main/README.md)).

</div>

## 1. The Core Argument in Three Sentences

Because a frontier weight file burns far more compute in serving than in training, total lifecycle economics hinge on the full inference stack: cache-aware routing, quantization fidelity, GPU kernels, and tiered KV-cache management. As open-weight models reach trillion-parameter scale and agentic workflows chain dozens of tool calls per task, the worst serving endpoint for a given model can underperform a weaker base model, while minor misses in prefix caching trigger nonlinear jumps in prefill compute. Teams deploying or buying open-weight inference need to treat serving stacks as first-class engineering systems, evaluating provider endpoints on task-specific drift and optimizing cache miss rates rather than raw training FLOPs.

## 2. Five Timestamped Inflection Points

- **[01:41] The 6x annual serving multiplier:** Opening the session, the YC host pulls from DeepSeek's public data: "Deepseek reports that it took about 2.8 8 uh million H1 H800 hours to train uh Deepseek V3 and they do about 43,000 H800 hours per day." Annualized, `43,000 × 365 = 15,695,000` H800 hours, which is `5.63x` the `2.788M` hours spent training. Across a two-year active life for a weight file, serving consumes roughly `11x–12x` more compute than training, flipping the research priority from iso-train-FLOPs to iso-inference-FLOPs.
- **[05:50] The 107x chasm between cached prefill and decode:** Citing DeepSeek's serving telemetry, the host points out that "throughput per GPU when there is cache hits is 1.5 million tokens a second" at a `96%` input cache hit rate, whereas decode runs at "14,000 tokens per second." Prefill saturates tensor cores because prompt tokens run in parallel, while autoregressive decode loads model weights from HBM repeatedly for each token. Retention policy drives the prefill win: retaining petabytes of KV cache for 72 hours keeps agent sessions hot in DRAM and SSD.
- **[22:30] Trillion-parameter weights force multi-GPU sharding:** Walking through the lifecycle of a request at Together AI, Dan Fu illustrates why parallelism is no longer optional at the frontier: "Kimmy K3 for example is a three trillion parameter model in FP4 at half a bite per parameter that's going to be one and a half terabytes." Even a single B200 or B300 GPU holds far less than `1.5 TB` of HBM, requiring tensor, pipeline, or expert parallelism across multiple accelerators. Every extra chip boundary adds collective communication latency on the critical decode path.
- **[48:10] Provider variance beats the open-to-closed gap:** Ollama cofounder Jeff Morgan frames the core risk of aggregating open-model endpoints: "the gap between the worst provider for a model and the best provider is actually bigger than the gap between closed and open models." He connects that drift directly to multi-step agents at `[50:00]`, noting that "a pretty like you know modest coding task for example that might take 15 steps could be up to you know 79% wrong if like 10% uh if you have a 10% chance uh a deviation." Silent differences in tokenizer tool parsing, KV precision, or custom kernels compound exponentially across long-horizon agent loops.
- **[01:42:10] Going from 95% to 99% cache hits cuts cost 5x:** Presenting SGLang's unified radix tree and memory pool for hybrid full-attention, sliding-window, and Mamba layers, Liangsheng Yin stresses the math of the miss rate: "when you do the cash sharing from uh 95% to 99% you reduce the uh the expense by by five times not by only 5%." Moving from `5%` recomputed tokens to `1%` slashes prefill compute fivefold. Earlier at `[01:39:40]`, Yin also reports that tiering the radix tree across GPU memory, host RAM, and storage (HiCache L1/L2/L3) cut time to first token by `56%` in SGLang's experiments.

## 3. What Was Claimed vs. What Benchmarks Prove

Three headline claims from the session hold up differently when checked against primary papers and independent live routing feeds.

| Claim from Talk | Source Figure / External Check | Verdict |
| --- | --- | --- |
| DeepSeek-V3 took `~2.8M` H800 hours to train | `2.788M H800 GPU hours` ([DeepSeek-V3](https://arxiv.org/abs/2412.19437)) | Confirmed exactly |
| Serving `43k` H800 hrs/day gives `~6x` train/year | `15.695M / 2.788M = 5.63x` per year | Confirmed (rounded up) |
| DeepSeek's implied serving margin is `~80%` | `545%` cost-profit ratio = `84.5%` gross margin at `USD 2/hr` ([Open Infra Index](https://github.com/deepseek-ai/open-infra-index/blob/main/README.md)) | Confirmed on theoretical rent |
| RadixAttention drives major agent speedups | Up to `6.4x` throughput, `<0.3%` tree overhead ([SGLang Paper](https://arxiv.org/html/2312.07104v2)) | Confirmed in paper |
| Quantization drives large provider quality gaps | `fp16`/`fp8`/`fp4` all `98.3%–99.2%` on `Qwen3.8 27B`; `1.72x` price spread within same precision ([OpenRouter](https://openrouter.ai/blog/insights/llm-quantization/)) | Nuanced: parsing beats bits |

Three specifics separate what holds universally from what depends on deployment details:

1. **Quantization alone rarely explains provider blowups; tool-calling stacks do.** Morgan rightly warns about "one bad apple" endpoints, yet OpenRouter's November 2026 quantization audit tested `Qwen3.8 27B` across `fp16`, `fp8`, and `fp4` on 240 scored tasks and found all six endpoints tightly clustered between `98.3%` and `99.2%`, with overlapping 95% confidence intervals ([OpenRouter Quantization](https://openrouter.ai/blog/insights/llm-quantization/)). Within the same precision, the most expensive provider still cost a median `1.72x` the cheapest. OpenRouter's companion Exacto announcement shows where real variance hides: tool-call JSON validity, schema adherence, and propensity to call tools differ significantly more across providers than headline eval scores reveal ([OpenRouter Exacto](https://openrouter.ai/blog/announcements/provider-variance-introducing-exacto/)).
1. **SGLang's cache math is exact, and overhead is negligible.** In the original SGLang evaluation across multi-call workloads, RadixAttention achieved up to `6.4x` higher throughput than Guidance, vLLM, and LMQL ([SGLang Paper](https://arxiv.org/html/2312.07104v2)). On ShareGPT with zero reuse, maintaining the CPU-side radix tree added just `0.2s` over `74.3s` (`<0.3%` overhead). Yin's `5x` prefill cost cut from `95%` to `99%` cache hits is pure arithmetic on the complement: `(1 - 0.95) / (1 - 0.99) = 5.0`.
1. **DeepSeek's `84.5%` margin is a theoretical ceiling, not a typical SaaS bill.** DeepSeek's GitHub Open Infra Index lists a `545%` cost-profit ratio (`(Revenue - Cost) / Cost = 5.45`), which equals `(6.45 - 1) / 6.45 = 84.5%` gross margin assuming `USD 2` per H800 GPU hour ([DeepSeek Open Infra Index](https://github.com/deepseek-ai/open-infra-index/blob/main/README.md)). Real cloud buyers paying higher on-demand GPU rates, running lower batch utilization, or serving uncached chat prompts will not replicate those margins automatically.

## 4. What This Changes for Applied Engineers

1. **Monitor provider drift with cheap logprob probes and live tool-call checks.** Do not wait for expensive quarterly evals to catch a degraded open-weight endpoint. Log JSON schema pass rates, tool-call invocation frequency, and output-length anomalies per provider in production, and route around endpoints that slip on your own prompt distribution.
1. **Pull tool parsing and reasoning extraction into your harness when feasible.** Morgan notes that delegating schema enforcement and thinking-tag extraction to dozens of heterogeneous providers multiplies silent failure modes. Standardizing strict parsing and retry logic inside your client harness insulates long-horizon agents from the `10%` per-step error compounding curve.
1. **Treat cache hit rate as a multiplier on prefill cost, not a linear discount.** When running coding agents or multi-branch workflows, track miss rate (`1 - hit_rate`) instead of hit rate alone. Use cache-aware sticky routing so follow-up turns land on the GPU or host RAM tier already holding the prefix, and consider tiered KV storage (GPU, host DRAM, NVMe) when sessions pause for minutes between user turns.
1. **Pin accepted quantizations and verify provider endpoints before optimizing price.** Use routing controls to declare acceptable precision levels explicitly (for example, `fp8` or `fp16` where long-context fidelity matters) and compare live endpoints at the same precision, since provider infrastructure swings price (`1.72x` median) and latency more reliably than bit width alone ([OpenRouter Quantization](https://openrouter.ai/blog/insights/llm-quantization/)).

## Sources

- [Why Inference Matters 12x More Than Training | YC Paper Club](https://www.youtube.com/watch?v=mHNKuH-9OxU): Primary talk (Y Combinator, October 24, 2026) featuring Dan Fu (Together AI), Jeff Morgan (Ollama), Joe Fioti (Luminal), and Liangsheng Yin (SGLang and RadixArk).
- [DeepSeek-V3 Technical Report (arXiv:2412.19437)](https://arxiv.org/abs/2412.19437): Official training cost (`2.788M H800 GPU hours`) for the `671B` total / `37B` active MoE model.
- [DeepSeek Open Infra Index (GitHub)](https://github.com/deepseek-ai/open-infra-index/blob/main/README.md): Disclosed `545%` theoretical cost-profit ratio underlying the implied serving margin.
- [SGLang: Efficient Execution of Structured Language Model Programs (arXiv:2312.07104)](https://arxiv.org/html/2312.07104v2): RadixAttention throughput gains (up to `6.4x`) and `<0.3%` management overhead benchmarks.
- [LLM Quantization: What fp8 and fp4 Do to Quality and Price (OpenRouter)](https://openrouter.ai/blog/insights/llm-quantization/): November 2026 endpoint audit across `fp16`, `fp8`, and `fp4` precision tiers and `1.72x` same-precision price spreads.
- [Provider Variance: Introducing Exacto (OpenRouter)](https://openrouter.ai/blog/announcements/provider-variance-introducing-exacto/): Production tool-calling accuracy and propensity variance across open-model inference providers.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Serving dominates lifecycle compute by an order of magnitude, while small shifts in prefix cache hit rates and silent branch evictions create disproportionate cost and reliability swings.
- Geometry: A single `ink` training block on the left sits beside a 12-unit stacked column of progressive `hanko` serving slices, paired on the right with a branching radix prefix tree leading into two horizontal bars comparing a `5%` miss band against a `1%` miss band.
- Accent: `{{hanko}}`
- Deliberate imperfection: One rotated outline leaf detaches from the dashed bottom branch of the radix tree, marking the cache eviction and silent provider drift that compounds across multi-step agent loops.
-->
