---
title: 'Mixture of Experts Runs 671B Models at 37B Speed Per Token'
description: 'Mixture of Experts lets a 671B model run at 37B compute per token by routing each word to a few specialist FFNs, though all 671B weights still sit in VRAM.'
pubDate: 2026-12-10
publishedAt: '2026-12-10T23:36:30.450Z'
track: basics
question: 'How does Mixture of Experts activate only a fraction of an LLM''s weights without making answers dumber?'
keywords:
  - mixture of experts explained
  - sparse MoE LLM architecture
  - active vs total parameters
  - MoE router gating network
  - MoE VRAM requirements
heroImage: '../../assets/art/mixture-of-experts-671b-at-37b-speed-explained-light.webp'
heroImageDark: '../../assets/art/mixture-of-experts-671b-at-37b-speed-explained-dark.webp'
heroAlt: 'A geometric diagram of a router on the left sending two plum lines into a 4x4 grid of 16 stored expert blocks, activating only two weighted blocks inside a full memory frame.'
readingTime: '6 min read'
notionId: '432ced67-050a-81ec-9574-f004bbe55e23'
---
<div class="tldr">

## Executive TL;DR

- Dense language models push every word through 100% of their weights, whereas Mixture of Experts (MoE) routes each token to only a few feed-forward subnetworks; DeepSeek-V3 holds 671B total parameters while activating just 37B per token ([arXiv](https://arxiv.org/abs/2412.19437)).
- Experts are not broad subject doctors like "math" or "biology"; they are replicated feed-forward networks (FFNs) sharing one attention backbone, specializing in token-level syntax and feature patterns ([Outcome School](https://outcomeschool.com/blog/mixture-of-experts)).
- MoE cuts compute per token, not memory footprint: all 671B weights (roughly 1.34 TB in BF16 precision) must still stay loaded in GPU memory because any token might pick any expert ([AI Master](https://www.ai-master.cc/article/kb-moe-production-deployment-001)).
- Modern 2026 models replaced coarse 8-expert designs with 128 to 256 fine-grained experts plus shared experts, though individual "Super Experts" remain fragile: pruning just 3 of 6,144 experts in Qwen3-30B-A3B collapsed its reasoning ([TensorOps](https://tensorops.ai/blog/what-is-mixture-of-experts-llm)).

Pick up an open-weight model card in late 2026 and you immediately hit cryptic hyphenated labels: `671B / 37B active`, `235B-A22B`, or `1.6T / 49B active`. To a newcomer, that looks like a contradiction. How can a model have 671 billion parameters of knowledge yet run at the speed of a 37-billion-parameter model? The answer is Mixture of Experts (MoE), an architectural split that decouples how much a model knows from how much math it performs on every word ([arXiv](https://arxiv.org/abs/2412.19437)).

</div>

## Why dense models hit a speed wall

In a traditional dense transformer, every single parameter participates in generating every single token. Ask a dense 70B model to write the word "the", and the GPU must multiply that token against all 70 billion weights. Ask it to write a complex proof, and it uses the exact same 70 billion weights.

That all-or-nothing rule creates a direct trade-off between intelligence and latency. Making a dense model smarter means adding more weights, which linearly increases the floating-point operations (`FLOPs`) required per token (roughly `2 x parameters` per token) ([Qiita](https://qiita.com/sukimaengineer/items/2708b7d559c70697e105)). Beyond a few hundred billion parameters, dense models become too slow for interactive chat and too expensive for high-volume APIs.

| Architecture | Example model | Total parameters stored | Active parameters per token | Compute vs. VRAM profile |
| --- | --- | --- | --- | --- |
| Dense transformer | Standard dense LLM | 100% of weights | 100% of weights | Compute and VRAM scale together |
| Coarse MoE (Top-2 of 8) | Mixtral 8x7B | 46.7B total | ~12.9B active | Fast per-token compute, full 46.7B VRAM ([Outcome School](https://outcomeschool.com/blog/mixture-of-experts)) |
| Fine-grained MoE | DeepSeek-V3 | 671B total | 37B active (~5.5%) | ~74 GFLOPs/token, ~1.34 TB BF16 VRAM ([Qiita](https://qiita.com/sukimaengineer/items/2708b7d559c70697e105)) |
| Fine-grained MoE (2026) | DeepSeek-V4 Pro / Flash | 1.6T (Pro) / 284B (Flash) | 49B (Pro) / 13B (Flash) | High total capacity at mid-size compute ([TensorOps](https://tensorops.ai/blog/what-is-mixture-of-experts-llm)) |

## Inside an MoE layer: one shared attention, many specialist FFNs

Many beginner guides explain MoE as a hospital reception desk: a triage nurse reads your symptoms and sends you to either the "math doctor" or the "biology doctor." That analogy is memorable, and mostly wrong.

First, MoE does not replace the entire model with separate mini-models. A transformer layer has two main jobs: an **attention block** that lets words in your prompt exchange context with each other, and a **feed-forward network (FFN)** that processes each token individually. In an MoE layer, the attention block, embeddings, and normalization layers stay completely shared across the whole model; only the FFN is split into multiple parallel "expert" subnetworks ([Outcome School](https://outcomeschool.com/blog/mixture-of-experts)). That is why Mixtral `8x7B` totals `46.7B` parameters rather than `56B` (`8 x 7`), because the shared attention layers are not duplicated eight times ([Outcome School](https://outcomeschool.com/blog/mixture-of-experts)).

Second, experts do not specialize in human school subjects like "history" or "Python." Because routing happens on one tiny token at a time (roughly three-quarters of a word), experts naturally emerge during training as specialists in low-level linguistic patterns, punctuation, syntax transitions, and local numerical structures. Nobody labels them by hand; training teaches the router which FFN handles which token shapes best.

## How the router picks experts token by token

Inside each MoE block, a tiny linear gating network called the **router** sits in front of the expert FFNs and scores every available expert for the incoming token. Here is what happens to a single token as it passes through a Top-2 MoE layer, using the worked example from [Outcome School](https://outcomeschool.com/blog/mixture-of-experts):

1. **Token arrives at the MoE sublayer:** After passing through the shared attention block, the token vector enters the router.
1. **Router scores every expert:** The lightweight gating network outputs a probability weight for each of the layer's experts (for example, ranking Experts 1 through 8).
1. **Top-k experts execute:** Only the highest-scoring experts wake up and run matrix math on the token, while the remaining experts stay idle for that token. Suppose Expert 3 scores `0.7` and Expert 5 scores `0.3`.
1. **Weighted blend passes forward:** The layer combines their outputs using the router's confidence weights: `final_output = 0.7 * Out_3 + 0.3 * Out_5`, then hands that single blended vector to the next transformer layer ([Outcome School](https://outcomeschool.com/blog/mixture-of-experts)).

Because Expert 3 earned a higher router score, its vector carries more weight than Expert 5's, giving the model a smooth blend rather than a brittle single-expert jump. In `DeepSeek-V3`, each of the 58 MoE blocks (sitting above 3 initial dense blocks) pairs `1` always-on **shared expert** with `256` routed experts, picking `8` routed experts per token so only `9` small expert FFNs run per block ([arXiv](https://arxiv.org/abs/2412.19437)).

## The VRAM catch and why 2026 models use 256 tiny experts

If `DeepSeek-V3` only runs `37B` parameters per word, why can't you run it on a single consumer laptop with 48 GB of memory?

Because **MoE saves compute, not memory**. Token 1 might pick Experts 3 and 5; Token 2 might pick Experts 19 and 204. Since the router can call any expert on the very next word, the server must keep all `671B` parameters resident in high-bandwidth GPU memory (VRAM). In BF16 precision, `671B` weights occupy roughly `1.34 TB` of memory ([AI Master](https://www.ai-master.cc/article/kb-moe-production-deployment-001)). That is why MoE models feel fast when hosted on multi-GPU cloud clusters yet still require massive memory pools to load locally.

Recent 2025 and 2026 releases also shifted from 8 large experts to 128 or 256 tiny, fine-grained experts paired with always-on shared experts:

- **Higher specialization:** Splitting the FFN budget into 128 (`Qwen3-235B-A22B`, activating 8 per token) or 256 (`DeepSeek-V3`) smaller experts lets the router combine much finer-grained skills per token ([TensorOps](https://tensorops.ai/blog/what-is-mixture-of-experts-llm)).
- **Shared-expert stability:** Running one shared expert on every token handles common baseline patterns so routed experts do not waste capacity re-learning basic grammar.
- **Load balancing and Super Expert fragility:** If a router sends too many tokens to one popular expert during training, other experts starve and GPU utilization stalls. Worse, [TensorOps](https://tensorops.ai/blog/what-is-mixture-of-experts-llm) highlights recent "Super Experts" research showing that a tiny handful of experts carry disproportionate load: pruning just `3` of `6,144` experts in `Qwen3-30B-A3B` caused catastrophic collapse, producing repetitive text and sharp drops in math and reasoning.

For anyone reading model specs or picking an API tier, the rule of thumb is simple: look at the **active** number (`37B`, `22B`, `A3B`) to estimate per-token speed and API cost, and look at the **total** number (`671B`, `235B`, `30B`) to estimate knowledge breadth and how much GPU memory is needed to host it.

## Sources

- [DeepSeek-V3 Technical Report](https://arxiv.org/abs/2412.19437): Primary paper detailing DeepSeek-V3's 671B total / 37B active parameters, Multi-head Latent Attention, and 256-routed plus 1-shared expert design.
- [LLM Mixture of Experts Explained: A 2026 Field Guide](https://tensorops.ai/blog/what-is-mixture-of-experts-llm): TensorOps breakdown of DeepSeek-V3/V4, Qwen3-235B-A22B, fine-grained routing, and the Qwen3-30B-A3B Super Experts pruning finding.
- [What is Mixture of Experts (MoE) and How Does It Work?](https://outcomeschool.com/blog/mixture-of-experts): Outcome School explanation of shared attention vs. replicated FFNs, Mixtral 8x7B's 46.7B parameter math, and the `0.7 * Out_3 + 0.3 * Out_5` routing example.
- [LLM Compute Is Almost All GEMM](https://qiita.com/sukimaengineer/items/2708b7d559c70697e105): Qiita technical note on the `2 x active parameters` per-token FLOP approximation (~74 GFLOPs/token for DeepSeek-V3's 37B active weights).
- [MoE Production Deployment Engineering](https://www.ai-master.cc/article/kb-moe-production-deployment-001): Memory footprint analysis noting 671B weights occupy roughly 1.34 TB in BF16 precision.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: A large grid of stored experts sits in memory while the router illuminates only two narrow paths per token.
- Geometry: A tall 4x4 matrix of 16 dormant expert blocks framed inside a heavy outer memory box (`{{ink}}` and `{{border}}`), with a small triangular router on the left sending two crisp `{{plum}}` beams to activate just two blocks.
- Accent: {{plum}}
- Deliberate imperfection: One of the two illuminated `{{plum}}` expert blocks is drawn slightly thicker and brighter than its partner, reflecting weighted blending (`0.7` vs `0.3`) and the outsized role of individual Super Experts.
-->
