---
title: 'Canva AI Autopsy: 85% Cost Cut and 240ms Latency on a 4B VLM'
description: 'Canva replaced third-party VLMs with a QLoRA-tuned 4B model checking 100k+ images daily, cutting LLM costs 85% and p50 latency 15x from 3.5s to 240ms.'
pubDate: 2026-12-05
publishedAt: '2026-12-05T20:06:33.648Z'
track: case-studies
question: 'How did Canva cut multimodal review costs 85% and latency 15x to 240ms without losing recall?'
heroImage: '../../assets/art/canva-4b-vlm-speculative-decoding-autopsy-light.webp'
heroImageDark: '../../assets/art/canva-4b-vlm-speculative-decoding-autopsy-dark.webp'
heroAlt: 'Geometric diagram showing 30 sequential key-value bars on the left compressing through a moss-highlighted grammar gate into a compact 240ms column with probability dots on the right, and one offset hollow square below the gate.'
readingTime: '6 min read'
notionId: '42dced67-050a-8194-aebf-d9ac10ca7cdf'
---
<div class="tldr">

## Executive TL;DR

- Canva [replaced](https://www.canva.dev/blog/engineering/local-jev-multimodal-llms-in-production/) third-party vision-language APIs on its public-library moderation pipeline with a fine-tuned `Qwen3.5-4B` model that runs 30+ content and quality checks on more than 100,000 images per day.
- Moving inference onto Canva's own GPUs cut LLM review costs by roughly 85% after the initial training investment and halved the false negative rate (missed violations) without increasing false positives.
- Exploiting the fixed JSON schema with a custom vLLM speculative decoding proposer and matching grammar constraints cut median (`p50`) production latency by 15x, from 3.5 seconds down to 240 milliseconds.
- Reaching that 240ms target required fixing three subtle engineering traps: QLoRA quantization to fit batches past 4 examples, masking training loss to focus on `true`/`false` decision tokens, and applying a three-state grammar mask during speculative verification.
- Serving [265 million monthly users](https://www.canva.com/newsroom/news/Canva-Code/) across 190 countries, Canva paired this custom VLM pipeline with adaptive [queue-worker backpressure](https://www.canva.dev/blog/engineering/) so downstream dependency stalls throttle ingestion automatically.

</div>

## 1. The Deployment

Every day, Canva reviews more than 100,000 uploaded images for its public content library, checking each asset against over 30 content and quality criteria. Early versions relied on hosted third-party multimodal LLMs with written rubric prompts. As library volume scaled across Canva's 265 million monthly active users, external API bills climbed and prompt-only definitions struggled with subjective visual flaws such as poor styling.

In a [November 30, 2026 engineering post](https://www.canva.dev/blog/engineering/local-jev-multimodal-llms-in-production/), Canva Machine Learning Engineer Sachinthaka Abeywardana detailed how the team trained and deployed a compact `Qwen3.5-4B` vision-language model (`local-jev`) in-house to emit calibrated per-check probabilities at sub-second speed.

Four architectural layers govern the production system:

1. **QLoRA Fine-Tuning with Boundary-Masked Loss**: Canva trained `Qwen3.5-4B` via HuggingFace TRL (`SFTTrainer`) on labeled image examples. Because standard LoRA exhausted GPU memory above a batch size of 4, the team switched to QLoRA (quantized frozen base weights) and masked training loss using `prompt_attention_mask.sum(dim=1)` so gradients update only on the JSON decision tokens rather than repeated boilerplate keys.
1. **Structured Outputs with Logit-Derived Probabilities**: Instead of reading bare boolean text, [vLLM structured outputs](https://docs.vllm.ai/en/latest/features/structured_outputs.html) enforce a strict JSON schema across all 30+ checks and extract token probabilities for each boolean decision so downstream moderation thresholds stay tunable.
1. **Schema-Driven Speculative Decoding**: Because all 30+ JSON keys and structural delimiters repeat identically on every image, Canva registered a deterministic speculative proposer via vLLM's `custom_class` speculative method, drafting predictable structural tokens ahead so the 4B model verifies multiple tokens in a single GPU forward pass.
1. **Three-State Grammar Mask During Verification**: To stop the target model from rejecting valid draft tokens over equivalent JSON formatting (such as two spaces instead of one), Canva expressed a three-state mask as a grammar constraint applied identically during speculative verification.

When an uploaded library image enters moderation, execution runs in five steps:

1. Queue workers pull the image and enforce adaptive backpressure if downstream GPU or storage dependencies degrade.
1. The serving request formats the image and fixed review rubric into a consistent conversation template with a deterministic JSON schema.
1. vLLM's `custom_class` speculative proposer drafts known structural JSON key tokens, while the `Qwen3.5-4B` model verifies batches of structural tokens in single forward passes and predicts each `true` or `false` decision token.
1. The three-state grammar mask constrains valid output tokens during verification so formatting variations never trigger unnecessary speculative rollbacks.
1. The service extracts calibrated probabilities from the boolean token logits across all 30+ checks, returning the full scored payload in 240 milliseconds at `p50` (down from 3.5 seconds).

## 2. The Balance Sheet

As a private company, Canva does not file quarterly SEC 10-Q reports, though its [2026 newsroom disclosures](https://www.canva.com/newsroom/news/Canva-Code/) report 265 million monthly active users across 190 countries (with over 4 billion cumulative AI tool uses across Magic Studio and Canva AI). Against that traffic base, repeating the same 30+ image checks over 100,000 times a day turned third-party vision-language APIs into an unsustainable variable tax.

Replacing hosted frontier VLM calls with self-hosted `Qwen3.5-4B` shifted Canva from per-token external margins to predictable GPU amortization:

| Metric / Workload Dimension | Hosted Third-Party VLM | Self-Hosted `Qwen3.5-4B` (`local-jev`) | Measured Production Impact |
| --- | --- | --- | --- |
| Daily Moderation Volume | 100,000+ images, 30+ checks/image | 100,000+ images, 30+ checks/image | High repetition justified fine-tuning |
| LLM Serving Cost | High external API token burn | Self-hosted GPUs (post-training) | ~85% lower LLM cost |
| Median (`p50`) Latency | 3.5 seconds | 240 milliseconds | 15x faster response time |
| Violation Detection Quality | Prompt-only rubric definitions | Labeled-image QLoRA fine-tuning | 50% fewer missed violations (FN) |
| False Positive Rate | Baseline acceptance threshold | Calibrated logit probabilities | Zero increase in false positives |

Canva was explicit about when this math works and when it breaks. Fine-tuning and operating custom GPU serving pays off because the moderation workload is clearly defined, schema-stable, and repeated more than 100,000 times daily. For smaller-volume tasks or products whose review criteria and output schemas change weekly, Canva noted that hosted third-party APIs remain cheaper than maintaining training pipelines and dedicated GPU pools.

## 3. The Edge Cases and Breakages

Taking a 4B multimodal model from a training notebook to a 240ms production SLA exposed four concrete engineering failures:

1. **Prompt rubrics failing subjective visual defects**: Written definitions in third-party VLM prompts failed consistently on nuanced aesthetic and quality flags such as `"poor styling"`. Models interpreted subjective prose inconsistently until Canva trained directly on labeled visual examples, cutting missed violations in half without raising false positives.
1. **GPU memory exhaustion at batch size 5 under standard LoRA**: Even with LoRA freezing the base model, storing full-precision base weights alongside activation memory caused Canva's training runs to run out of GPU memory above 4 examples per batch. Switching to QLoRA quantized the frozen weights and unlocked practical training batches.
1. **Training loss wasted on JSON boilerplate**: Naive supervised fine-tuning computes cross-entropy loss across the entire assistant turn, including repeated headers and static JSON key names. Without masking the prompt and header boundary (`prompt_attention_mask.sum(dim=1)`), model capacity went toward memorizing syntax instead of calibrating the 30+ `true`/`false` decisions.
1. **Speculative decoding rollbacks on equivalent JSON whitespace**: Registering a custom speculative proposer initially failed to deliver full speedups because the draft proposer only *suggests* tokens; without matching constraints during verification, the target 4B model rejected drafted structural tokens whenever it preferred an equivalent JSON tokenization (such as emitting two separate space or punctuation tokens). Expressing the three-state mask directly as a vLLM grammar constraint eliminated those false rejections and unlocked the jump from 3.5 seconds to 240ms.

Human escalation and tunable safety margins sit on the probability outputs: because the service returns calibrated probabilities per check rather than hard binary strings, moderation teams can route borderline scores to human reviewers or adjust policy cutoffs without retraining the model.

## 4. The Reusable Blueprint

1. **Reserve custom 4B VLMs for high-volume, schema-stable tasks**: Once a multimodal classification or moderation pipeline clears tens of thousands of daily runs with stable criteria, QLoRA fine-tuning on a 4B backbone can cut inference spend by ~85% and double violation recall.
1. **Mask training loss onto decision tokens only**: Locate the exact token boundary after your prompt and assistant header so fine-tuning gradients optimize only the classification tokens that drive business decisions.
1. **Extract boolean token probabilities instead of binary text**: Pair structured JSON decoding with token log-probabilities so product teams can tune precision-recall thresholds and human escalation bands dynamically after deployment.
1. **Match grammar masks to speculative proposers**: Whenever output schemas have fixed keys, write a deterministic `custom_class` speculative proposer in vLLM and apply the exact same grammar mask during verification so equivalent whitespace never causes token rejections.

## Sources

- [Training and Serving Multimodal LLMs in Production (Canva Engineering Blog)](https://www.canva.dev/blog/engineering/local-jev-multimodal-llms-in-production/)
- [Canva Engineering Blog (Machine Learning & Worker Backpressure)](https://www.canva.dev/blog/engineering/)
- [Vibe coding that matches your vision: Canva Code 2.0 (Canva Newsroom)](https://www.canva.com/newsroom/news/Canva-Code/)
- [vLLM Structured Outputs Documentation](https://docs.vllm.ai/en/latest/features/structured_outputs.html)

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Locking a deterministic speculative proposer and a three-state grammar mask around 30+ fixed JSON keys compresses a 3.5-second autoregressive decode into a 240-millisecond forward-pass burst.
- Geometry: On the left, a tall stack of 30 sequential key-value bars stretches across a 3.5s baseline; in the center, a tight moss-highlighted grammar gate aligns the keys into parallel verification blocks; on the right, a compact 240ms moss column emits calibrated probability dots, while one misaligned whitespace block sits outside the gate.
- Accent: {{moss}}
- Deliberate imperfection: One slightly offset hollow square sits just outside the central grammar gate, representing a speculative token rejected over equivalent JSON whitespace before the three-state verification mask was applied.
-->
