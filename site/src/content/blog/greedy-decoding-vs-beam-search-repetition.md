---
title: 'Greedy Decoding Repeats 74% vs. 29% for Beam Search'
description: 'Greedy decoding repeats in 73.66% of GPT-2 Large continuations vs. 28.94% for width-16 beam search. Here is why maximization loops and when to sample.'
pubDate: 2026-12-18
publishedAt: '2026-12-18T23:46:13.355Z'
track: basics
question: 'Why do greedy decoding and beam search get stuck repeating text when chat models sample instead?'
keywords:
  - beam search vs greedy decoding
  - LLM decoding strategies
  - why LLMs repeat themselves
  - length normalization beam search
  - nucleus sampling vs beam search
heroImage: '../../assets/art/greedy-decoding-vs-beam-search-repetition-light.webp'
heroImageDark: '../../assets/art/greedy-decoding-vs-beam-search-repetition-dark.webp'
heroAlt: 'A horizontal decoding diagram shows an upper ink ray curling back into three tight repeating loops while lower branching beam paths march steadily right and a single plum path forks outward into open space.'
readingTime: '8 min read'
notionId: '43aced67-050a-81fa-88e6-c7f679553c75'
---
<div class="tldr">

## Executive TL;DR

- In Holtzman et al.'s ICLR 2020 study of 5,000 GPT-2 Large continuations, [greedy decoding entered repetition loops 73.66% of the time](https://arxiv.org/html/1904.09751v2), compared with [28.94% for width-16 beam search](https://arxiv.org/html/1904.09751v2) and [0.28% in human text](https://notes.elimelt.com/ml/nlp/decoding-strategies).
- Stochastic methods nearly erase that failure mode: [stochastic beam search (b=16) dropped repetition to 0.32%](https://arxiv.org/html/1904.09751v2), and [nucleus sampling (p=0.95) reached 0.36%](https://openreview.net/pdf?id=rygGQyrFvH).
- Beam search keeps `B` competing partial sequences at every step instead of committing to one token, avoiding short-sighted mistakes at the cost of running `B` parallel trajectories through attention.
- Raw cumulative log-probability penalizes longer answers because every added token multiplies by a probability below 1, which is why [Google's 2016 GNMT system divides scores by length raised to a power alpha (typically 0.6 to 0.7)](https://www.tensortonic.com/guides/llm-decoding-strategies).
- Without prefix sharing, holding `B` beams multiplies KV cache demand; [PagedAttention copy-on-write shares identical prompt blocks across branches and saves roughly 37% to 55% of beam search memory](https://pub.towardsai.net/stop-wasting-gpu-memory-a-deep-dive-into-vllms-pagedattention-a7155f1aa0ec).

</div>

## Greedy Decoding vs. Beam Search: One Path vs. Keeping B Hypotheses

Every autoregressive language model predicts a probability distribution over its vocabulary at each step. For GPT-2, that vocabulary holds 50,257 tokens, as noted in [Hugging Face's decoding strategies guide](https://huggingface.co/blog/mlabonne/decoding-strategies). The model itself does not choose a word. A separate rule called a decoding strategy converts those probabilities into the next token.

Think of the model as a map showing the probability of every outgoing road from your current intersection. Greedy decoding takes the single widest road immediately ahead and throws away every other turn on the map. Formally, at step `t`, it picks the token with the highest conditional probability given the prefix.

That local choice is fast because you track only one path. Its flaw is myopia. If a slightly less likely first word opens onto a far better sentence two steps later, greedy decoding can never see it. Once it steps off the highway, it cannot backtrack.

Beam search keeps a small roster of `B` best partial sequences (called beams or hypotheses) alive simultaneously. At each decode step:

1. Extend every surviving beam by all candidate next tokens in the vocabulary.
1. Score each extended sequence using the cumulative log-probability of its tokens so far: `score = sum(log P(token_i | prefix))`.
1. Sort all candidate extensions across all `B` beams and keep only the top `B` overall.
1. Discard the rest until the stop token or length limit is reached.

Consider a compact two-step illustration where `B = 2`. Suppose your prompt ends with `"The cat"` and the model scores two first-token choices: `" sat"` at probability `0.50` (`log = -0.69`) and `" quietly"` at probability `0.40` (`log = -0.92`). Greedy decoding immediately drops `" quietly"` forever.

Now suppose on the second step, `"The cat sat"` leads to a lukewarm continuation `" on"` at `0.30` (`log = -1.20`), yielding a combined log-probability of `-1.89` (joint probability `0.15`). Meanwhile, `"The cat quietly"` unlocks `" slipped"` at `0.85` (`log = -0.16`), yielding a combined log-probability of `-1.08` (joint probability `0.34`). Beam search with `B = 2` keeps both first steps alive, spots the stronger continuation on step two, and picks `"The cat quietly slipped"`.

```python
import math

def score_beam(log_probs, length, alpha=0.6):
    total = sum(log_probs)
    penalty = ((5.0 + length) / 6.0) ** alpha
    return total / penalty

greedy_two_step = score_beam([math.log(0.50), math.log(0.30)], length=2, alpha=0.0)
beam_two_step = score_beam([math.log(0.40), math.log(0.85)], length=2, alpha=0.0)
print(round(greedy_two_step, 3), round(beam_two_step, 3))
```

Notice that setting `B = 1` reduces beam search exactly to greedy decoding. Raising `B` widens your lookahead, which is why beam search became standard for constrained tasks like machine translation where a single faithful output exists.

## Why Maximizing Probability Loops 74% of the Time in Greedy Mode

If beam search improves lookahead, why do chat models avoid both greedy decoding and beam search for open-ended replies? The landmark empirical answer comes from Ari Holtzman and colleagues in [The Curious Case of Neural Text Degeneration (ICLR 2020)](https://arxiv.org/html/1904.09751v2).

The authors generated 5,000 text continuations from GPT-2 Large and measured repetition: a phrase of at least two tokens repeating at least three times at the end of a passage. Human-written reference text rarely loops. Maximization-based decoding loops constantly.

| Decoding Strategy | GPT-2 Large Repetition Rate | Key Behavior Observed |
| --- | --- | --- |
| Human text (reference) | 0.28% | Natural variation across long passages |
| Greedy search (`B = 1`) | 73.66% | Locks into tight repeating phrases |
| Beam search (`B = 16`) | 28.94% | Fewer loops than greedy, still degenerate |
| Stochastic beam (`B = 16`) | 0.32% | Adds randomness inside beam search |
| Nucleus sampling (`p = 0.95`) | 0.36% | Matches human variation without loops |

Every figure above comes directly from [Holtzman et al.'s main results table](https://arxiv.org/html/1904.09751v2), the [OpenReview camera-ready paper](https://openreview.net/pdf?id=rygGQyrFvH), and the [summary notes citing the same 0.28% human baseline](https://notes.elimelt.com/ml/nlp/decoding-strategies). Even a wide beam of 16 still repeats nearly 29% of the time, over 100 times more often than human writing.

The mechanism is a feedback loop inside probability itself. Language models trained to minimize cross-entropy assign the highest probability to bland, predictable text. Once a greedy or beam decoder happens to repeat a phrase even once, the context window now contains evidence that repetition is the pattern of this document. The model rewards repeating the same phrase again with an even higher probability on the next step.

In [Hugging Face's walkthrough](https://huggingface.co/blog/mlabonne/decoding-strategies), the author demonstrates this exact quirk on GPT-2 using the prompt `"I have a dream"`: even with a multi-beam graph search, the highest-scoring sequence collapses into `"I have a dream. I have a dream."` Pure maximization mistakes repetition for confidence.

Sampling breaks the cycle by refusing to always take the peak. Instead of maximizing probability, chat models adjust sharpness with temperature and truncate the noisy long tail:

- **Temperature (`T`)**: divides logits before softmax. Lower `T` sharpens probabilities toward the top choices; higher `T` flattens them toward uniform randomness.
- **Top-k sampling**: restricts random draws to the `k` most likely next tokens at each step, blocking low-probability gibberish.
- **Nucleus (top-p) sampling**: proposed by [Holtzman et al.](https://openreview.net/pdf?id=rygGQyrFvH), picks the smallest set of top tokens whose cumulative probability exceeds `p` (such as `0.95`), so the candidate pool shrinks automatically when the model is confident and widens when multiple natural continuations exist.

By contrast, pure un-truncated sampling (`T = 1.0`, full vocabulary) swings to the opposite extreme: it avoids loops but risks incoherent surprises from the long tail, which is why nucleus sampling hits the sweet spot for conversational prose.

## Length Normalization and the Hidden KV Cache Cost of Wide Beams

Even on tasks where beam search fits well, two practical problems appear as soon as you move beyond toy prompts: brevity bias and GPU memory overhead.

First, raw log-probabilities are always zero or negative because every token probability `P` lies between `0` and `1`. Adding another token adds another negative number to the sequence sum. A crisp five-word sentence therefore tends to outscore a complete fifteen-word answer simply by paying the probability tax fewer times.

As [research on correcting length bias in neural machine translation](https://statmt.org/wmt18/pdf/WMT022.pdf) documents, widening a beam without correction often makes translations *shorter* and lowers BLEU scores. To counter that penalty, [Google's 2016 GNMT system](https://www.tensortonic.com/guides/llm-decoding-strategies) introduced length normalization, dividing the total log-probability by `((5 + length) / 6)^alpha`, with `alpha` typically tuned between `0.6` and `0.7`. At `alpha = 0`, you get raw unnormalized sums. At `alpha = 1`, you get the average log-probability per token.

Second, wide beams carry a real systems bill in GPU memory. During autoregressive generation, transformers store past key and value tensors in the KV cache so they do not recompute attention over earlier tokens at every step. As [MachineLearningMastery's KV cache guide](https://machinelearningmastery.com/kv-cache-memory-management/) explains, naive contiguous allocation duplicates prompt and prefix history across beams, scaling memory linearly with beam width `B`.

For example, consider a Llama-3 8B class model (32 layers, 8 KV heads, 128-dimensional heads, FP16), where [one token consumes roughly 128 KiB of KV cache](https://www.analyticsvidhya.com/blog/2026/08/pagedattention-radixattention-llm-kv-cache/). On a 4,096-token context, a single sequence uses about `512 MiB` of KV cache. Running naive beam search with `B = 16` without prefix sharing expands that single request to roughly `8 GiB` of dynamic cache before any other user even hits the server.

Modern serving engines mitigate that waste with copy-on-write block sharing. [PagedAttention divides the KV cache into fixed-size blocks](https://pub.towardsai.net/stop-wasting-gpu-memory-a-deep-dive-into-vllms-pagedattention-a7155f1aa0ec) so all competing beams point to the exact same physical prompt blocks and copy a block only when branches diverge. Across beam search workloads, that block sharing delivers roughly `37%` to `55%` memory savings, and [trie-based beam decoding](https://aclanthology.org/2025.emnlp-main.748.pdf) pushes sharing further by merging common prefixes in a tree. Still, even with sharing, beam search demands more scheduling and kernel overhead than single-stream decoding, which is why serving stacks like vLLM still optimize carefully around beam-width loops.

## Which Decoding Rule to Pick: Greedy, Beam Search, or Sampling

You do not need one universal decoding rule across every AI workflow. Match the rule to whether your task has a single right answer or an open space of valid phrasing.

| Task Profile | Recommended Decoding | Typical Starting Settings | Why It Fits |
| --- | --- | --- | --- |
| JSON extraction, SQL, classification | Greedy decoding | `temperature = 0`, `B = 1` | Deterministic, low latency, single valid format |
| Translation, short ASR transcripts | Beam search + length norm | `B = 4` to `8`, `alpha = 0.6` | Looks ahead past local traps on tightly constrained text |
| Chatbots, essays, brainstorming | Nucleus sampling + temp | `top_p = 0.90` to `0.95`, `T = 0.7` to `0.9` | Cuts repetition loops from 74% down below 1% |
| Code generation with test verification | Parallel sampling (`n > 1`) | `top_p = 0.95`, `T = 0.6` to `0.8` | Explores distinct candidate implementations for tests to rank |

One practical boundary is worth remembering. Greedy decoding is not "smarter" just because it is deterministic, and nucleus sampling is not "less accurate" because it introduces randomness. Determinism protects brittle schemas and repeatable benchmarks; controlled sampling protects fluency and prevents probability feedback loops in long-form text. Start by locking structured parsers at `temperature = 0`, keep beam search narrow with length normalization only when your output closely mirrors source text, and let nucleus sampling handle open-ended conversation.

## Sources

- [The Curious Case of Neural Text Degeneration (Holtzman et al., arXiv ICLR 2020)](https://arxiv.org/html/1904.09751v2): Primary 5,000-continuation GPT-2 Large table (greedy 73.66%, beam b=16 28.94%, stochastic beam b=16 0.32%, pure sampling 22.73% perplexity/repetition definition).
- [The Curious Case of Neural Text Degeneration (OpenReview PDF)](https://openreview.net/pdf?id=rygGQyrFvH): Confirms nucleus sampling (p=0.95) repetition rate of 0.36% and Zipf/probability-distribution explanation.
- [Beam Search, Length Normalization, and Language Model Decoding](https://notes.elimelt.com/ml/nlp/decoding-strategies): Notes the 0.28% human text repetition baseline alongside Holtzman et al. 73.66% and 28.94%.
- [LLM Decoding Strategies: Greedy, Beam Search, Top-k, Top-p (TensorTonic, Dec 11, 2026)](https://www.tensortonic.com/guides/llm-decoding-strategies): Explains GNMT length normalization dividing by length^alpha (0.6 to 0.7) and KV-cache decode reuse.
- [Decoding Strategies in Large Language Models (Hugging Face Blog, Oct 29, 2024)](https://huggingface.co/blog/mlabonne/decoding-strategies): GPT-2 50,257-token vocabulary and worked "I have a dream" repetition example.
- [Correcting Length Bias in Neural Machine Translation (WMT 2018)](https://statmt.org/wmt18/pdf/WMT022.pdf): Empirical analysis of brevity bias and why unnormalized wide beams hurt translation quality.
- [KV Cache Memory Management (MachineLearningMastery, Nov 7, 2026)](https://machinelearningmastery.com/kv-cache-memory-management/): Copy-on-write block allocation when beam-search branches diverge after a shared prompt.
- [Stop Wasting GPU Memory: vLLM's PagedAttention (Towards AI, Sep 3, 2026)](https://pub.towardsai.net/stop-wasting-gpu-memory-a-deep-dive-into-vllms-pagedattention-a7155f1aa0ec): 37% to 55% memory savings for beam search via copy-on-write block sharing.
- [KV Cache Management: PagedAttention & RadixAttention (Analytics Vidhya, Aug 21, 2026)](https://www.analyticsvidhya.com/blog/2026/08/pagedattention-radixattention-llm-kv-cache/): Llama-3 8B FP16 KV cache figure (~128 KiB per token).
- [Efficient Beam Search for LLMs Using Trie-Based Decoding (EMNLP 2025)](https://aclanthology.org/2025.emnlp-main.748.pdf): Consolidating shared prefix KV caches across beams via prefix trees.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Maximization paths lock into tight repeating circles while beam search fans across parallel branches and a plum sampling fork escapes the loop altogether.
- Geometry: A left-to-right decoding tree where a heavy upper ink track shows greedy decoding collapsing into three concentric self-returning loops; below it, a branching hairline lattice tracks beam width B parallel hypotheses with vertical step ticks; one lower-middle branch turns plum and bends cleanly outward past the looping wall into open paper space.
- Accent: {{plum}}
- Deliberate imperfection: The greedy upper ray wraps back onto its own earlier node and breaks its horizontal forward axis, illustrating the 73.66% repetition trap.
-->
