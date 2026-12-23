---
title: 'How eBay Trained e-Llama 70B on 480 H100s Without Forgetting'
description: 'eBay spent 340k H100 GPU-hours adapting Llama 3.1 to e-commerce for 25%-30% domain gains and 1% general NLU loss, while Q3 2026 GAAP margins slipped 110 bps.'
pubDate: 2026-12-23
publishedAt: '2026-12-23T20:46:42.177Z'
track: case-studies
question: 'When should an enterprise spend 340k GPU-hours on continued pretraining instead of paying for frontier LLM APIs?'
heroImage: '../../assets/art/ebay-e-llama-70b-continued-pretraining-autopsy-light.webp'
heroImageDark: '../../assets/art/ebay-e-llama-70b-continued-pretraining-autopsy-dark.webp'
heroAlt: 'Two horizontal token streams merge into a 6x10 hairline grid representing 60 GPU nodes, feeding two tall moss-accented domain benchmark bars beside a baseline line that dips by one small notch.'
readingTime: '7 min read'
notionId: '43fced67-050a-81dc-a4c7-fdce0f9a98c7'
---
<div class="tldr">

## Executive TL;DR

- eBay adapted Llama 3.1 8B and 70B into e-Llama via continued pretraining on 60 nodes of 8 NVIDIA H100 80GB GPUs (480 GPUs) over 1 trillion tokens, using about 340k GPU-hours (~1 month) for the 70B run ([eBay Innovation](https://innovation.ebayinc.com/stories/scaling-large-language-models-for-e-commerce-the-development-of-a-llama-based-customized-llm-for-e-commerce/)).
- A 1:1 replay mix of general-domain data (10% non-English) and filtered eBay listings produced ~25% English and ~30% non-English e-commerce benchmark gains while holding general NLU degradation on e-Llama 70B to 1% ([eBay Innovation](https://innovation.ebayinc.com/stories/scaling-large-language-models-for-e-commerce-the-development-of-a-llama-based-customized-llm-for-e-commerce/)).
- Internally, eBay paired GitHub Copilot (150-dev A/B test: 27% acceptance, 17% faster PR merge time, 12% lower Lead Time for Change), fine-tuned Code Llama 13B (`eBayCoder`), and an internal RAG assistant ([eBay Engineering](https://innovation.ebayinc.com/stories/cutting-through-the-noise-three-things-weve-learned-about-generative-ai-and-developer-productivity/)).
- In Q3 2026, eBay reported $3,206 million in revenue (+14% YoY) and $23,166 million in GMV (+15% YoY), expanding AI-powered Magical Listing to six markets and adding AI moderation on eBay Live ([eBay Q3 2026 Results](https://investors.ebayinc.com/investor-news/press-release-details/2026/eBay-Inc--Reports-Third-Quarter-2026-Results/default.aspx)).
- Margins still compressed: Q3 2026 GAAP operating margin fell from 20.3% to 19.2% (-110 bps YoY), Non-GAAP dipped from 27.0% to 26.3% (-70 bps), and nine-month transaction losses climbed 44% to $393 million ([eBay Q3 2026 Results](https://investors.ebayinc.com/investor-news/press-release-details/2026/eBay-Inc--Reports-Third-Quarter-2026-Results/default.aspx)).

</div>

## 1. The Deployment

Calling third-party APIs such as GPT-4 or Claude for every marketplace task creates three problems for eBay: high recurring inference bills, data-security exposure around proprietary listings, and no way to fine-tune weights across billions of active listings in 190 markets. eBay took a hybrid path: building its LiLiuM models from scratch where full vocabulary and licensing control mattered, while adapting Meta's Llama 3.1 8B and 70B models via continued pretraining into "e-Llama" ([eBay Innovation](https://innovation.ebayinc.com/stories/scaling-large-language-models-for-e-commerce-the-development-of-a-llama-based-customized-llm-for-e-commerce/)).

The core technical hazard in continued pretraining is catastrophic forgetting: feeding a model too much domain text erases general reasoning and world knowledge. eBay tuned a replay mixture on smaller runs before committing to 70B parameters.

### Training Recipe and Request Path

eBay ran training on its internal compute cluster across 60 nodes of 8 NVIDIA H100 80GB GPUs (480 GPUs total), wired with NVLink inside each node and InfiniBand between nodes. Software ran on Megatron-LM using 3D parallelism (data, tensor, and pipeline parallel), distributed optimizer states, and FlashAttention-2.

1. **Corpus assembly:** Engineers collected public eBay listings and product reviews, filtered them, and serialized structured fields for autoregressive language modeling. A trained e-commerce classifier also pulled marketplace examples from a larger open-source web corpus.
1. **Replay mixture:** To retain general capabilities, eBay blended curated public datasets back in at a 1:1 ratio with e-commerce data. Ten percent of the general-domain slice was non-English text to boost multilingual performance.
1. **Optimization:** Cosine learning-rate scheduling with warmup set peak LR at 10% of Llama 3.1's original maximum. Batches of roughly 11.8 million tokens ran for 85k update steps, totaling 1 trillion tokens.
1. **Post-training:** Once pretraining finished (~1 month and ~340k GPU-hours for 70B), eBay instruction-tuned the models with human feedback for instruction following and safety guardrails.

### Parallel Developer AI Stack

eBay runs three complementary tracks for internal engineering ([eBay Engineering](https://innovation.ebayinc.com/stories/cutting-through-the-noise-three-things-weve-learned-about-generative-ai-and-developer-productivity/)).

1. **Commercial baseline:** In a summer 2023 A/B test with 300 developers (150 using GitHub Copilot, 150 control), Copilot posted a 27% code acceptance rate, 70% documentation accuracy, 60% code accuracy, 17% shorter PR creation-to-merge time, and 12% lower Lead Time for Change. Sonar code quality held steady across both groups.
1. **Fine-tuned open weights (`eBayCoder`):** Because Copilot could only view nearby files, eBay post-trained Code Llama 13B on internal code and documentation to assist framework upgrades (such as Spring and Spring Boot) and reduce duplicate utilities.
1. **Internal RAG assistant:** Enterprise GitHub Markdown, Google Docs, Jira, Slack, and Wikis feed a vector database on a recurring schedule. Each query embeds, retrieves nearest chunks via cosine similarity, and prompts private commercial or open-source LLMs to answer truthfully from context or say "I don't know."

Two engineering details remain undisclosed: production serving latency targets (p50/p99 ms) for e-Llama 8B versus 70B, and quantization precision at inference.

## 2. The Balance Sheet

eBay does not isolate AI spend or e-Llama cost savings in SEC filings. Testing whether in-house models improve unit economics requires reading the Q3 2026 and nine-month financial statements directly ([eBay Q3 2026 Results](https://investors.ebayinc.com/investor-news/press-release-details/2026/eBay-Inc--Reports-Third-Quarter-2026-Results/default.aspx)).

| Metric (USD millions, except % and bps) | Q3 2025 | Q3 2026 | YoY Change | 9M 2025 | 9M 2026 |
| --- | --- | --- | --- | --- | --- |
| Net revenues | 2,820 | 3,206 | +13.7% | 8,135 | 9,429 |
| Gross profit | 2,026 | 2,319 | +14.5% | 5,894 | 6,908 |
| Gross margin (%) | 71.8% | 72.3% | +50 bps | 72.5% | 73.3% |
| Product development expense | 455 | 517 | +13.6% | 1,300 | 1,451 |
| Sales and marketing expense | 606 | 747 | +23.3% | 1,728 | 2,117 |
| Transaction losses | 106 | 122 | +15.1% | 273 | 393 |
| GAAP operating income | 571 | 616 | +7.9% | 1,661 | 1,903 |
| GAAP operating margin (%) | 20.3% | 19.2% | -110 bps | 20.4% | 20.2% |
| Non-GAAP operating income | 760 | 843 | +10.9% | 2,298 | 2,643 |
| Non-GAAP operating margin (%) | 27.0% | 26.3% | -70 bps | 28.3% | 28.0% |
| Purchases of property and equipment (CapEx) | 97 | 126 | +29.9% | 309 | 421 |
| Free cash flow (continuing ops) | 803 | 749 | -6.7% | 1,006 | 1,973 |
| Gross Merchandise Volume (GMV) | 20,105 | 23,166 | +15.2% | Not reported | 67,761 |

Top-line growth accelerated. Q3 2026 first-party advertising hit $575 million (+16% YoY) out of $607 million total ad revenue. Active buyers grew 10% to 147 million after the July 30, 2026 cash acquisition of Depop ($1.4 billion, or $1,321 million net of cash acquired). Excluding Depop and Tise, organic active buyers rose 1% to 136 million. AI-powered Magical Listing reached all new and reactivated listers in the U.S., U.K., Germany, Australia, France, and Italy, while eBay Live added AI moderation across chat, audio, and video.

Operating costs still absorbed those gains:

1. **Higher CapEx and depreciation:** Nine-month CapEx climbed 36.2% YoY from $309 million to $421 million (Q3 rose 29.9% to $126 million). Nine-month depreciation and amortization rose 49.0% from $208 million to $310 million.
1. **Flat R&D ratio:** Q3 product development reached $517 million (+13.6% YoY), matching net revenue growth at 16.1% of sales in both Q3 2025 and Q3 2026. Stock-based compensation inside Q3 product development rose from $73 million to $86 million.
1. **Marketing and loss drag:** Q3 sales and marketing rose 23.3% to $747 million, transaction losses climbed 44.0% over nine months to $393 million, and nine-month transaction-related Non-GAAP adjustments added $66 million.

For compute economics, 340k H100 GPU-hours is a material fixed bet. At illustrative cloud rates of $2 to $3 per H100-hour, one 70B run costs roughly $680,000 to $1.02 million before ablations, data engineering, or serving. Against $9,429 million in nine-month revenue and $1,973 million in free cash flow, eBay absorbs that easily. A smaller business spending $200,000 a year on APIs cannot justify it.

## 3. The Edge Cases and Breakages

1. **Residual catastrophic forgetting:** Even with a 1:1 replay mix and 10% peak LR cap, e-Llama 70B lost 1% on general-domain NLU benchmarks ([eBay Innovation](https://innovation.ebayinc.com/stories/scaling-large-language-models-for-e-commerce-the-development-of-a-llama-based-customized-llm-for-e-commerce/)). Unmonitored domain runs erode general reasoning.
1. **Repository-context limits:** Copilot accelerated single-file edits yet hit prompt-size ceilings across millions of lines of code, risking duplicated helpers when it misses neighboring internal libraries ([eBay Engineering](https://innovation.ebayinc.com/stories/cutting-through-the-noise-three-things-weve-learned-about-generative-ai-and-developer-productivity/)).
1. **RAG hallucinations:** eBay reports its internal assistant still returns nonsensical answers when retrieval misses or docs conflict. Mitigating it requires employee UI feedback feeding RLHF loops as wikis and APIs drift.
1. **Trust and loss exposure:** Nine-month transaction losses reached $393 million (4.2% of nine-month revenue, up from 3.4% in 9M 2025). Multi-modal AI moderation on eBay Live runs alongside human authentication guarantees for watches, trading cards, luxury fashion, and coins ([eBay Q3 2026 Results](https://investors.ebayinc.com/investor-news/press-release-details/2026/eBay-Inc--Reports-Third-Quarter-2026-Results/default.aspx)). High-value provenance still relies on human graders.
1. **Attribution limits:** With organic active buyers up 1% YoY ex-acquisitions, public disclosures cannot separate Magical Listing AI's lift on the 15.2% GMV gain from Focus Categories, eBay Live, or recommerce demand.

## 4. The Reusable Blueprint

1. **Gate continued pretraining on proprietary scale.** Spend 340k GPU-hours only if you process billions of repeated domain records. For smaller or fast-changing corpora, RAG and targeted fine-tuning win on cost and freshness.
1. **Start ablations with 1:1 replay and a 10% LR cap.** eBay tested hyperparameters at smaller scale first, locking in 1:1 general-to-domain sampling, 10% non-English general data, and 10% peak LR. That kept general NLU loss to 1% while lifting domain scores ~25% (English) and ~30% (non-English).
1. **Pair three developer tracks with strict abstention.** Combine commercial autocomplete (checked with A/B tests), a fine-tuned repository model for upgrades, and a RAG assistant instructed to answer "I don't know" when context is missing. Keep Sonar or static-analysis gates intact.
1. **Budget for the full operating drag alongside GPU hours.** Model training is a discrete event; serving, human RLHF feedback, moderation, and CapEx compound quarterly. Track GAAP operating margin and loss rates next to benchmark scores.

## Sources

- [Scaling Large Language Models for e-Commerce: The Development of a Llama-Based Customized LLM](https://innovation.ebayinc.com/stories/scaling-large-language-models-for-e-commerce-the-development-of-a-llama-based-customized-llm-for-e-commerce/): e-Llama 8B/70B continued-pretraining recipe, 480 H100s, Megatron-LM 3D parallelism, 1T tokens, ~340k GPU-hours, replay mix, and +25%/+30%/-1% benchmarks.
- [eBay Inc. Reports Third Quarter 2026 Results](https://investors.ebayinc.com/investor-news/press-release-details/2026/eBay-Inc--Reports-Third-Quarter-2026-Results/default.aspx): Q3 and 9M 2026 revenue, GMV, operating margins, product development, transaction losses, CapEx, FCF, Depop acquisition, Magical Listing, and eBay Live AI moderation.
- [Cutting Through the Noise: Three Things We've Learned About Generative AI and Developer Productivity](https://innovation.ebayinc.com/stories/cutting-through-the-noise-three-things-weve-learned-about-generative-ai-and-developer-productivity/): 300-developer GitHub Copilot A/B test, eBayCoder (Code Llama 13B), and internal RAG assistant with "I don't know" grounding prompt and RLHF feedback.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Mixing general replay tokens 1:1 with e-commerce tokens on 60 compute nodes lifts domain scores sharply while leaving a faint 1% notch of forgetting in the general baseline.
- Geometry: On the left, two parallel horizontal token streams (general replay with evenly spaced multilingual tick marks above, dense e-commerce bars below) merge into a central 6x10 hairline grid representing 60 H100 nodes; on the right, two tall vertical moss-accented domain lift columns rise above a quiet ink baseline line.
- Accent: `{{moss}}`
- Deliberate imperfection: The general-domain baseline datum line on the far right dips downward by one hairline notch at its final segment, marking the 1% NLU degradation that replay cannot erase completely.
-->
