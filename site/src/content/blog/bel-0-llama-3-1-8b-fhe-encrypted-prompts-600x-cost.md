---
title: 'Bel-0 Runs Llama 3.1 8B on Encrypted Prompts at 600x Hosting Cost'
description: 'Belfort Labs'' Bel-0 runs Llama 3.1 8B under FHE at 1.7 tok/s with 0.028% token drift, at 600x hosting cost, 513-token cap, and a shared preview key.'
pubDate: 2026-12-03
publishedAt: '2026-12-03T01:23:14.347Z'
track: technical
question: 'How does Bel-0 run Llama 3.1 8B on FHE ciphertext without seeing prompts, and why does it cost 600x more?'
keywords:
  - Homomorphic Encryption LLM
  - Bel-0 FHE Inference
  - Encrypted Llama 3.1 8B
  - Confidential Cloud AI
heroImage: '../../assets/art/bel-0-llama-3-1-8b-fhe-encrypted-prompts-600x-cost-light.webp'
heroImageDark: '../../assets/art/bel-0-llama-3-1-8b-fhe-encrypted-prompts-600x-cost-dark.webp'
heroAlt: 'Geometric diagram of an encrypted prompt entering a 32-layer mizu ciphertext compute lattice that expands 600x in width before narrowing into a small 513-token-capped output block.'
readingTime: '6 min read'
notionId: '42bced67-050a-81e4-a9b3-fb621d35e812'
---
<div class="tldr">

## Executive TL;DR

- On November 30, 2026, Belfort Labs released `Bel-0`, a public research preview running Meta's `Llama 3.1 8B Instruct` under fully homomorphic encryption (FHE) at `4.8s` time to first token and `~1.7` tokens/sec on eight NVIDIA B200 GPUs ([explainx.ai](https://explainx.ai/blog/belfort-bel-0-fhe-llm-llama-research-preview-november-2026), [Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)).
- Across `304,061` tokens generated from `1,000` prompts, `Bel-0` matched `float64` plaintext Llama 3.1 8B within `0.028%` of next-token picks, with all disagreements sitting within `0.015` logits ([Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)).
- While `Bel-0` runs more than `20x` faster than prior academic Sylph prototypes (`0.083` tok/s), Wired's testing puts hosting cost at roughly `600x` standard LLM hosting, and Belfort's own table shows a `~2,000x` gap between `2,800` output tokens/USD (projected multi-user B200) and `5.6 million` tokens/USD on plaintext RTX PRO 6000 ([explainx.ai](https://explainx.ai/blog/belfort-bel-0-fhe-llm-llama-research-preview-november-2026), [Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)).
- The public preview enforces strict limits: a `513`-token total ceiling (`128`-token prompt cap), one concurrent user, zero multi-turn memory, and a single shared preview key whose seed is published ([Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)).

</div>

Belfort Labs' Bel-0 evaluates Meta's Llama 3.1 8B Instruct weights directly on ciphertext using fully homomorphic encryption (FHE), matching plaintext within 0.028% token drift without decrypting prompts. Running encrypted matrix math on eight NVIDIA B200 GPUs slows output to about 1.7 tokens per second, driving 600x hosting costs and a 513-token cap.

## Beyond TLS: What Bel-0 Actually Computes on Encrypted Llama 3.1 8B Tensors

Standard cloud AI uses transport encryption (TLS) and sometimes customer-managed storage keys, yet the inference server still has to decrypt your prompt into plaintext memory before running matrix multiplications. Once plaintext sits on the GPU, a cloud operator, subpoena, or host-level compromise can read it ([Belfort Labs](https://belfortlabs.com/blog)).

On November 30, 2026, Belfort Labs (a startup rooted in KU Leuven's COSIC cryptography group and an accelerator partner on Google's HEIR FHE compiler effort) released `Bel-0`, a research preview running `Llama 3.1 8B Instruct` under 128-bit lattice-based fully homomorphic encryption ([explainx.ai](https://explainx.ai/blog/belfort-bel-0-fhe-llm-llama-research-preview-november-2026), [Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)). Its encrypted inference flow runs in four steps:

1. **Client-side tokenization and encryption**: The user's device tokenizes the prompt and encrypts it before any bytes leave the browser or client (~`50ms` client-side overhead excluded from server timing) ([Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)).
1. **Ciphertext forward pass across 32 layers**: Eight NVIDIA B200 GPUs run all `32` transformer layers (attention, feed-forward networks, and normalization) directly on encrypted tensors using the original Llama weights without retraining or fine-tuning ([Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)).
1. **Encrypted output scoring and token selection**: Unlike earlier academic prototypes that bounced each token back to the client for decryption, `Bel-0` performs output embedding and next-token selection under encryption and feeds the encrypted token straight back into the next decode step ([Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)).
1. **Client decryption**: The server returns encrypted tokens that only the holder of the secret key can decode into readable text ([explainx.ai](https://explainx.ai/blog/belfort-bel-0-fhe-llm-llama-research-preview-november-2026)).

To keep polynomial noise from corrupting deep transformer layers, Belfort fits polynomial approximations to layer value ranges and schedules FHE bootstrapping refreshes around each layer's computation while splitting matrix multiplications across GPUs using 32-bit arithmetic ([Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)).

## Parity Without Plaintext: Reading the 0.028 Percent Token and 0.015 Logit Numbers

Because FHE replaces non-polynomial operations like softmax and activations with polynomial approximations, engineers rightly worry that encrypted inference might quietly degrade model quality.

Belfort published concrete parity numbers against a `float64` plaintext `Llama 3.1 8B` baseline across `304,061` generated tokens from `1,000` prompts ([Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)). Only `0.028%` of next-token selections differed from plaintext, and every disagreement occurred between near-tied candidate tokens separated by at most `0.015` logits ([Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)).

| Metric | Bel-0 Preview (8x NVIDIA B200) | Prior Academic Sylph (Belfort Table) | Plaintext Reference | Source |
| --- | --- | --- | --- | --- |
| Time to First Token | `4.8s` | `20s` | Sub-second | [explainx.ai](https://explainx.ai/blog/belfort-bel-0-fhe-llm-llama-research-preview-november-2026) |
| Decode Speed | `~1.7` tok/s | `0.083` tok/s | Hundreds of tok/s | [explainx.ai](https://explainx.ai/blog/belfort-bel-0-fhe-llm-llama-research-preview-november-2026), [Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/) |
| Output Economics | `~2,800` tok/USD (multi-user est.; `~440` single-user) | `87` tok/USD | `5.6 million` tok/USD (RTX PRO 6000) | [explainx.ai](https://explainx.ai/blog/belfort-bel-0-fhe-llm-llama-research-preview-november-2026), [Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/) |
| Security Level | `128`-bit lattice FHE | `128`-bit | Plaintext in GPU RAM | [explainx.ai](https://explainx.ai/blog/belfort-bel-0-fhe-llm-llama-research-preview-november-2026) |

In short, FHE numerical drift is small enough for focused tasks like field extraction or classification, while `Bel-0`'s speed represents a `>20x` leap over `Sylph`-class academic baselines even if `~1` minute for a `100`-token answer still feels slow compared with consumer chat ([explainx.ai](https://explainx.ai/blog/belfort-bel-0-fhe-llm-llama-research-preview-november-2026), [Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)).

## The Four Preview Ceilings: 600x Cost, 513 Tokens, and the Shared-Key Catch

Security architects should read Belfort's preview caveats carefully before describing `Bel-0` as "Signal for AI" in an executive slide deck. The November 30 public preview carries four hard boundaries:

1. **One shared encryption key**: Every user on the public preview shares a single secret key generated by Belfort, and the company published the seed used to generate it so the server holds one ~`45 GB` set of evaluation keys ([Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)). Anyone capturing preview ciphertext can decrypt it, meaning zero real secrets belong on the public demo.
1. **One concurrent user**: The launch stack serves one request at a time without multi-tenant batching ([explainx.ai](https://explainx.ai/blog/belfort-bel-0-fhe-llm-llama-research-preview-november-2026), [Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)).
1. **`513`-token combined ceiling and `128`-token prompt cap**: Because an encrypted KV cache grows rapidly in memory with each token, requests cap prompts at `128` tokens and total input plus output at `513` tokens ([Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)).
1. **Zero conversation memory**: Every prompt is stateless; there is no multi-turn history yet ([Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)).

The cost gap is just as steep. Wired's testing cites roughly `600x` standard hosting cost in Belfort's accounting, while Belfort's own `tok/USD` table puts `2,800` tokens/USD against `5.6 million` on-prem plaintext tokens/USD at `~2,000x` (`~440` tok/USD when one user monopolizes eight B200s) ([explainx.ai](https://explainx.ai/blog/belfort-bel-0-fhe-llm-llama-research-preview-november-2026), [Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)). For a `10,000`-query compliance classification batch generating `100` output tokens each (`1,000,000` output tokens), at `2,800` tokens/USD the compute bill reaches roughly `USD 357`, versus less than `USD 0.20` on the `5.6 million` tok/USD plaintext reference.

| Preview Bottleneck | November 30, 2026 Status | What Must Ship for Production | Source |
| --- | --- | --- | --- |
| Key Custody | Single shared Belfort key (`45 GB` eval keys) | Client-generated per-tenant keys | [Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/) |
| Concurrency | One concurrent user | Multi-tenant batch scheduling (`Bel-1` target) | [Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/) |
| Context & Memory | `513`-token cap, zero history | Encrypted KV cache and larger context windows | [explainx.ai](https://explainx.ai/blog/belfort-bel-0-fhe-llm-llama-research-preview-november-2026) |

## FHE vs. Hardware Enclaves: What Security Architects Should Deploy in 2026

Choosing a confidential AI stack in late 2026 comes down to your threat model and latency budget.

| Architecture | Threat Model Guarantee | Latency / Context | Cost Profile | 2026 Production Readiness |
| --- | --- | --- | --- | --- |
| TLS + BYOK Cloud APIs | Protects bytes on wire and disk; provider sees plaintext in GPU RAM | Instant (`50-150` tok/s), `128K+` context | `1x` baseline | Production standard for general enterprise |
| Hardware TEEs (Confidential GPUs) | Decrypts inside hardware enclave; trusts chip vendor and firmware ([Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)) | Near-native speed, full context | `~1.1x-1.5x` | Ready today for regulated healthcare/finance |
| FHE Preview (`Bel-0`) | Server never decrypts; trusts only math and client key ([Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)) | `4.8s` TTFT, `1.7` tok/s, `513`-token cap | `600x` to `2,000x` | R&D preview only; shared key in demo |

Even when FHE ships per-tenant keys, two limits remain: metadata (request timing, IP address, and packet size) is still visible to the host, and FHE alone does not prove the server ran the exact model weights you expected ([Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)). Belfort's roadmap targets `Bel-1` (`27B` parameters, up to `37.6` tok/s) in 2027 and `Bel-2` (`70B` on custom `Fort` FHE silicon) in 2029, both unmeasured targets today ([Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/)).

For production workloads today, deploy Confidential GPUs or on-premise VPC clusters for sensitive PHI and legal pipelines, and use `Bel-0` as a benchmark sandbox for sanitized test prompts while waiting for per-user keys and encrypted KV caches.

Further reading: [canary tokens and zero-data-retention inference](/blog/canary-tokens-llm-inference-prompt-theft-zdr/) cover the cheaper privacy options, and [open-weight versus closed API total cost of ownership](/blog/open-weight-vs-closed-api-total-cost-ownership/) frames the hosting math. More in the [LLM costs topic hub](/topics/llm-costs/).

## Sources

- [Bel-0 FHE LLM: Encrypted Llama 3.1 8B Preview (Nov 2026) : explainx.ai Blog](https://explainx.ai/blog/belfort-bel-0-fhe-llm-llama-research-preview-november-2026): Nov 30, 2026 launch breakdown, `4.8s` TTFT, `1.7` tok/s vs. `0.083` tok/s Sylph, `~600x` Wired hosting cost vs. `~2,000x` tok/USD table, and Google HEIR context
- [Belfort Labs Releases Bel-0, an LLM Running Entirely on Encrypted Data : Unite.AI](https://www.unite.ai/belfort-labs-releases-bel-0-an-llm-running-entirely-on-encrypted-data/): `304,061`-token parity test (`0.028%` token diff, `0.015` logit gap), `45 GB` shared evaluation keys, `513`-token / `128`-token caps, TEE comparison, and `Bel-1` / `Bel-2` roadmap
- [Blog : Belfort Labs](https://belfortlabs.com/blog): official Nov 30, 2026 `Bel-0` launch announcement (`bel.belfortlabs.com`) and `>20x` academic speedup claim

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Encrypted prompt blocks pass through all 32 transformer layers on a blind GPU grid without ever exposing plaintext, at the cost of a steep 600x compute expansion.
- Geometry: A compact encrypted prompt block on the left entering a dense 32-tick GPU lattice, expanding into a wide encrypted compute grid in the center and narrowing back to a single decrypted output block on the right.
- Accent: {{mizu}}
- Deliberate imperfection: All 32 layers inside the central lattice remain sealed inside a solid `{{mizu}}` ciphertext frame with zero plaintext openings, while a tiny `513`-token ceiling bar cuts off the top of the right-hand output channel.
-->
