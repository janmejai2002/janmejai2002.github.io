---
title: 'Morphik Cut Invoice AI Cost 68% With a Fine-Tuned 4B Model'
description: 'Morphik moved invoice coding off Sonnet 4.6 onto a LoRA fine-tuned Qwen3.5-4B plus a fallback router, cutting per-invoice cost 68% at 88.1% accuracy.'
pubDate: 2026-12-20
publishedAt: '2026-12-20T00:09:59.173Z'
track: technical
question: 'How did a fine-tuned 4B model match Sonnet 4.6 on invoice coding while cutting cost 68% per task?'
keywords:
  - small model fine-tuning ROI
  - Qwen3.5-4B LoRA distillation
  - LLM fallback routing
  - break-even fine-tuning math
  - tool-call trace distillation
heroImage: '../../assets/art/morphik-4b-lora-invoice-coding-fallback-router-light.webp'
heroImageDark: '../../assets/art/morphik-4b-lora-invoice-coding-fallback-router-dark.webp'
heroAlt: 'A horizontal routing schematic shows an incoming stream passing a vertical time-cutoff wall with one severed future node behind it, then splitting at a central diamond gate into a thick lower mizu channel and a thin upper ink fallback rail that merge on the right.'
readingTime: '7 min read'
notionId: '43cced67-050a-813b-923d-da5d4b6c00e3'
---
<div class="tldr">

## Executive TL;DR

- On 553 held-out development invoices, [Morphik's December 16, 2026 engineering write-up](https://www.morphik.ai/guides/why-we-finetuned-a-4b-model-to-code-invoices) shows a LoRA fine-tuned `Qwen3.5-4B` jumping from `74.3%` (`411/553`) exact ERP match to `85.4%` (`472/553`), cutting errors by `43%`.
- Adding a fallback path to Anthropic's `Sonnet 4.6` lifted combined accuracy to `88.1%` (`487/553`), within one invoice of a single `Sonnet 4.6` run at `88.2%` (`488/553`).
- Morphik replaced expensive 5-run self-consistency voting with a 24-feature gradient-boosted tree classifier trained on `513` votes, keeping `85.93%` of answers on the single-pass 4B model and escalating `14.07%` to `Sonnet 4.6`.
- Per-invoice inference cost dropped `68%`, from `11.85 cents` (`USD 0.1185`) to `3.77 cents` (`USD 0.03773`), saving `USD 0.0807671` per task and breaking even after `37,144` tasks on a `USD 3,000` setup.
- The two engineering habits that made distillation trustworthy were time-frozen ERP tool replays (blocking future records) and loss masking restricted strictly to tool calls and final outputs.

</div>

## 1. Why Invoice Coding Hit the Sweet Spot for 4B Distillation

Most teams debating whether to fine-tune a small open-weight model pick the wrong workload first. Open-ended chat or broad reasoning shifts constantly, making supervised fine-tuning brittle. Accounts payable invoice coding has the opposite structure: a narrow loop, recurring vendor history, and an unambiguous ground truth sitting inside the customer's ERP ledger.

In [Morphik's production pipeline](https://www.morphik.ai/guides/why-we-finetuned-a-4b-model-to-code-invoices), the coding model queries the customer's ERP through a fixed harness of tools (such as fuzzy-searching active vendors and inspecting prior bills) to assign general ledger (GL) accounts. A human reviewer then approves or edits the proposed coding before posting it to the ledger. That review step produces a clean metric automatically: approval rate without edits, proxied offline by exact ERP match.

To isolate the model's contribution, Morphik held the prompt, tool definitions, and validation logic completely constant while swapping only the underlying model across `553` development invoices (from October 20 to 30) and a separate `400`-invoice test set (from November 1 to 13).

| Model Configuration | Exact ERP Match (Dev, n=553) | Correct / Total | Error Rate |
| --- | --- | --- | --- |
| `Qwen3.5-4B` Base model | 74.3% | 411 / 553 | 25.7% |
| `Qwen3.5-4B` LoRA Finetuned | 85.4% | 472 / 553 | 14.6% |
| `Sonnet 4.6` Single run | 88.2% | 488 / 553 | 11.8% |
| `4B` + fallback (`Sonnet 4.6`) | 88.1% | 487 / 553 | 11.9% |

Fine-tuning added `61` correct invoices on the development set, slashing the error count from `142` to `81` (`43%` fewer errors). The sharpest improvement appeared on the hardest slice: the `56` invoices split across multiple GL accounts. The base 4B model solved only `18/56`. After LoRA fine-tuning, it solved `38/56`, practically tying `Sonnet 4.6` at `39/56`.

Why did LoRA fit so cleanly here? As Edward Hu and colleagues established in [the original LoRA paper](https://arxiv.org/html/2106.09685v1), freezing base weights and training low-rank decomposition matrices lowers the training hardware barrier by `3x` while letting teams merge the learned adapter weights back into the base model at deployment with zero added inference latency. When your task is repetitive multi-step tool calling, low-rank updates capture domain-specific lookup habits without distorting the base model's language syntax.

## 2. Time-Frozen Tool Evals and Generating 2,307 Teacher Trajectories

Two subtle failure modes ruin most agent fine-tuning projects before training even starts: missing intermediate trajectories and silent temporal leakage during replay.

First, ERP databases store only the final approved GL codes. They do not record which vendor searches, historical lookups, or disambiguation steps the human accountant performed to reach that answer. Training a 4B model directly on `(invoice, final_GL_code)` pairs teaches it to guess from memory instead of teaching it how to interrogate ERP tools.

Second, if you evaluate historical invoices against a live ERP database, the vendor-history tool cheats by reading bills posted *after* the test invoice was uploaded. Freezing the entire database at the day before the oldest evaluation invoice avoids leakage, but throws away legitimate vendor history accumulated during the evaluation window.

Morphik solved both problems with a clean four-step distillation workflow:

1. **Freeze tools per invoice timestamp:** For every invoice in the evaluation and data-generation sets, restrict ERP tool queries to records dated strictly before the day that specific invoice was uploaded.
1. **Generate teacher trajectories on pre-cutoff data:** Select invoices predating October 20 (strictly before both the 553-invoice dev set and the 400-invoice test set) and run a strong teacher model (`Qwen3.8-Max`, which matched `Sonnet 4.6` on the 553-invoice validation set) roughly `5` times per invoice.
1. **Filter to verified tool-call traces:** Keep only runs whose final coding matched the ERP ground truth, yielding `2,307` verified multi-step trajectories from `Qwen3.8-Max`.
1. **Apply masked LoRA supervised fine-tuning:** Train `Qwen3.5-4B` on those `2,307` traces, computing cross-entropy loss *only* on the model's tool calls and final answer tokens while masking out system prompts and tool-response payloads.

Masking tool responses out of the loss function is easy to overlook and critical in practice. You never want a 4B model wasting gradient capacity learning to predict JSON payloads returned by your ERP API. You want every bit of adapter capacity spent predicting the next tool invocation and the final coding decision.

## 3. Closing the Last 2.8 Points With a Gradient-Boosted Fallback Router

Even after LoRA fine-tuning, a `2.8`-percentage-point gap remained between `Qwen3.5-4B` (`85.4%`) and `Sonnet 4.6` (`88.2%`), or `16` missed invoices out of `553`. In accounting workflows, an extra 16 manual corrections per 553 invoices is noticeable to finance teams.

Morphik first tested self-consistency voting by running the fine-tuned 4B model `5` times per invoice. The calibration signal was stark:

- When at least `3` of the other `4` runs agreed with the first run on the vendor and per-account totals, the first answer was right `95%` of the time.
- When fewer than `3` agreed, the first answer was right only `38%` of the time.

Escalating the low-agreement cases to `Sonnet 4.6` raised overall accuracy to `88.1%` (`487/553`), shrinking the gap against `Sonnet 4.6` from `16` invoices down to `1`.

The catch is obvious: running the 4B model `5` times on every invoice multiplies serving compute fivefold and adds latency. To keep the routing gain without paying the 5x inference tax, Morphik collected `513` voting records (from November 25 through December 2) and trained a lightweight gradient-boosted tree (GBT) classifier to predict whether the 4B model's first pass would have passed the vote.

The classifier consumes `24` features computed from the invoice, the vendor's history, and the single 4B pass (two named examples are the lowest confidence score across line items and how frequently the customer has used the chosen GL accounts for that vendor). Now the production stack executes `Qwen3.5-4B` exactly once. If the GBT router flags uncertainty, the request falls back to `Sonnet 4.6`.

This pattern aligns with broader 2026 research on heterogeneous LLM pools. In the [HyDRA dynamic routing paper (June 12, 2026)](https://arxiv.org/html/2605.17106v2), researchers similarly found that a fast learned router sitting in front of a strong/weak model pair can stay within `0.3` percentage points of `Sonnet 4.6` on SWE-Bench Verified while cutting cost by `54.1%`. A tabular GBT router takes that same principle and makes it sub-millisecond and trivial to audit on structured business data.

## 4. Break-Even Math: When Small-Model Routing Beats Frontier APIs

Fine-tuning only pays off when unit savings clear fixed engineering and training costs within an acceptable payback horizon. Morphik published the exact inputs behind its break-even calculation so engineers can audit the trade-off rather than guessing:

- **Frontier baseline (`Sonnet 4.6`):** `USD 0.1185` (`11.85 cents`) per invoice.
- **Fine-tuned `Qwen3.5-4B` single run:** `USD 0.02106` (`2.106 cents`) per invoice.
- **Keep rate vs. fallback rate:** `85.93%` of answers kept on the 4B model, leaving a `14.07%` fallback rate (`1 - 0.8593`) where you pay *both* the 4B run and the `USD 0.1185` fallback call.
- **Blended routed cost:** `0.02106 + 0.1407 * 0.1185 = USD 0.03773295` (`3.77 cents`), a `68.2%` reduction (`~68%` in Morphik's write-up).
- **Net savings per task:** `0.1185 - 0.03773295 = USD 0.0807671`.
- **One-time setup cost:** `USD 3,000` (covering data generation, training, evaluation, and engineering).

The break-even volume follows directly:

```python
import math

baseline_cost = 0.1185
small_model_cost = 0.02106
keep_rate = 0.8593
fallback_rate = 1.0 - keep_rate
one_time_cost = 3000.0

blended_cost = small_model_cost + fallback_rate * baseline_cost
savings_per_task = baseline_cost - blended_cost
break_even_tasks = math.ceil(one_time_cost / savings_per_task)

print(f"Blended cost: USD {blended_cost:.6f}")
print(f"Savings/task: USD {savings_per_task:.7f}")
print(f"Break-even:   {break_even_tasks} tasks")
```

Running that calculation outputs `USD 0.037733` blended cost, `USD 0.0807671` savings per task, and `37,144` tasks to break even, matching Morphik's published calculator to the exact invoice.

Before copying this architecture onto your own agent loop, check three practical caveats Morphik highlights in its audit checklist. First, if your monthly task volume sits below `5,000` tasks, `37,144` tasks represents more than seven months of payback, during which frontier API prices may drop anyway. Second, self-hosting a 4B model on dedicated GPUs only hits `USD 0.02106` per run if arrival bursts, queue delays, and utilization stay well-behaved; spiky low-volume traffic favors per-run serverless hosting or batch APIs. Third, if human correction costs rise even slightly after switching models, include that extra reviewer time in your net savings equation before declaring victory.

## Sources

- [Morphik AI: Why we finetuned a 4B model to code invoices (Dec 16, 2026)](https://www.morphik.ai/guides/why-we-finetuned-a-4b-model-to-code-invoices): Primary production write-up with the 553-invoice dev and 400-invoice test splits, 2,307 Qwen3.8-Max trajectories, time-frozen tool evals, 513-vote 24-feature GBT classifier, accuracy table (74.3% / 85.4% / 88.2% / 88.1%), split-invoice jump (18/56 to 38/56 vs. 39/56), and break-even inputs (USD 0.1185 baseline, USD 0.02106 small run, 85.93% keep rate, USD 3,000 setup, 37,144 tasks).
- [LoRA: Low-Rank Adaptation of Large Language Models (Hu et al., arXiv 2106.09685)](https://arxiv.org/html/2106.09685v1): Establishes frozen base weights with trainable low-rank matrices, 3x lower training hardware barrier, and zero inference latency after weight merging.
- [Hybrid Dynamic Routing Architecture for Heterogeneous LLM Pools (HyDRA, arXiv 2605.17106v2, Jun 12, 2026)](https://arxiv.org/html/2605.17106v2): Independent benchmark evidence showing learned routing staying within 0.3 percentage points of Sonnet 4.6 on SWE-Bench Verified at 54.1% cost savings.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: A single-pass 4B model keeps 85.93% of invoice tasks on a low-cost mizu lane while a confidence gate escalates the uncertain 14.07% to a frontier fallback rail, guarded by a time-frozen evaluation cutoff.
- Geometry: A left-to-right routing conduit with a vertical time-cutoff barrier on the left blocking future grid nodes, a central diamond confidence gate splitting the stream into a thick lower mizu channel (85.93% kept) and a thin upper ink fallback rail (14.07% escalated) that reconnects into a unified right-hand ledger bar.
- Accent: {{mizu}}
- Deliberate imperfection: One hollow evaluation node behind the vertical time-cutoff barrier sits disconnected and offset from the historical grid, representing future ERP records deliberately severed to prevent data leakage during replay.
-->
