---
title: 'Lost in the Middle: Why LLMs Miss Facts Inside Long Contexts'
description: 'In Stanford tests, burying an answer in the middle of 20 to 30 documents cut GPT-3.5-Turbo accuracy over 20 points, below its 56.1% no-doc score.'
pubDate: 2026-12-13
publishedAt: '2026-12-13T23:42:39.678Z'
track: basics
question: 'Why do LLMs answer accurately from the start and end of a long prompt but miss facts sitting in the middle?'
keywords:
  - lost in the middle LLM
  - context window recall degradation
  - primacy recency bias AI
  - long context prompt placement
  - RAG chunk ordering
heroImage: '../../assets/art/lost-in-the-middle-llms-miss-middle-facts-light.webp'
heroImageDark: '../../assets/art/lost-in-the-middle-llms-miss-middle-facts-dark.webp'
heroAlt: 'Twenty vertical passage bars along a baseline beneath a U-shaped plum attention curve that rises at both ends and dips below a highlighted middle passage bar at the center.'
readingTime: '6 min read'
notionId: '435ced67-050a-81e4-b792-f46003038e58'
---
<div class="tldr">

## Executive TL;DR

- A large context window measures how much text a model can accept before cutting off, not how evenly the model reads every paragraph inside it.
- In the Stanford, UC Berkeley, and Samaya AI study [Lost in the Middle (TACL 2024)](https://tacnode.io/glossary/lost-in-the-middle), accuracy across long prompts followed a U-shaped curve: models answered reliably when facts sat at the beginning or end, and worst when facts sat in the middle.
- Moving the answer passage into the middle of 20 or 30 retrieved documents caused `GPT-3.5-Turbo` accuracy to drop by more than 20 percentage points, falling to 53.8%, below its 56.1% score with zero documents provided.
- Extending the context window alone did not erase the curve: when the same prompt fit inside both standard and extended-context models, the middle dip persisted.
- You can fix most middle-loss errors without changing models by trimming distractor passages with a reranker and placing instructions and top-ranked evidence at the prompt's edges.

</div>

## Context window size is a capacity limit, not an attention guarantee

When an AI provider advertises a 128,000-token or 1-million-token context window, it is easy to picture a reader who absorbs page 450 with the same focus as page 1. In practice, a context window is a seating capacity, not an attention guarantee.

That confusion creates two very different failures that beginners often lump together:

| Failure type | Does the text reach the model? | What the model does | How you spot it |
| --- | --- | --- | --- |
| Context overflow (truncation) | No; excess tokens are dropped | Answers without ever seeing the cut text | Sudden missing sections or hard token-limit errors |
| Lost in the middle | Yes; every token fits in the window | Reads the edges sharply but dilutes focus across middle tokens | Confident wrong answers even when the right quote is in the prompt |

Think of a three-hour project meeting. Even if you sit in the room for every minute, you walk out remembering the opening agenda and the closing decision far better than a detail mentioned in hour two. Or picture shining a fixed-battery flashlight across a bigger warehouse: the beam covers more floor area, but each square foot receives dimmer light.

When you paste 30 PDFs, Slack threads, or search snippets into one prompt, nothing gets truncated. Yet the model has to spread its attention budget across tens of thousands of tokens at once, and the middle of the prompt is where that budget thins out.

## The U-shaped curve: why the start and end win

Psychologists call this pattern the **serial-position effect**, as noted in [Aditi Mishra's breakdown](https://medium.com/@aditimishra_541/why-ai-forgets-the-middle-of-a-long-document-4dcc0371cfef): humans recall the first items on a list (primacy bias) and the last items (recency bias) much better than the middle.

Large language models show the same U-shaped curve for two mechanical reasons:

1. **Primacy at the start:** System instructions, formatting rules, and the opening passages sit at the beginning of the prompt. Every token that comes afterward attends back to those early positions across every layer of the transformer, giving early facts disproportionate weight.
1. **Recency at the end:** Your question sits right at the end of the prompt, immediately before the model generates its first answer token. Passages placed right next to the question sit closest in positional distance when the model starts predicting.
1. **Distractor interference in the middle:** When 18 or 28 related-looking passages sit between the opening instructions and the closing question, the model's attention weights split across dozens of plausible but unhelpful sentences, drowning out the single sentence that actually answers the query.

Because the transformer still emits a fluent, grammatical reply, there is no error message when middle attention fades. The model simply falls back on its pre-trained memory or guesses from nearby distractor text.

## What the Stanford study proved (and why 20 docs beat zero only at the edges)

In July 2023 (`arXiv:2307.03172`, later published in *Transactions of the Association for Computational Linguistics*, vol. 12, 2024), researchers Nelson F. Liu, Kevin Lin, John Hewitt, Ashwin Paranjape, Michele Bevilacqua, Fabio Petroni, and Percy Liang from Stanford University, UC Berkeley, and Samaya AI ran a clean controlled test ([Foundational.io](https://www.foundational.io/blog/research-lost-in-the-middle), [Tacnode](https://tacnode.io/glossary/lost-in-the-middle)).

They evaluated both open and closed models (`GPT-3.5-Turbo`, `Claude-1.3`, `MPT-30B-Instruct`, and `LongChat-13B`) on two tasks:

1. **Multi-document question answering:** Using questions from NaturalQuestions-Open, the researchers gave each model a set of 10, 20, or 30 retrieved passages. Exactly one passage contained the true answer; the other 9, 19, or 29 were related distractor passages. They then slid the true passage across positions (for example, positions 1, 5, 10, 15, and 20 in a 20-document prompt).
1. **Key-value retrieval:** They asked models to look up the value for one target key inside a long list of random JSON key-value pairs, again sliding the target from the start to the middle to the end.

The multi-document results exposed a striking paradox. When `GPT-3.5-Turbo` had zero documents (`closed-book`, answering purely from memory), it scored `56.1%`. When the answer document sat at position 1 or position 20, accuracy jumped well above that baseline. When that exact same answer document sat in the middle of 20 or 30 passages, accuracy dropped by more than 20 percentage points, falling to `53.8%` as reported by [Dean of Big Data](https://deanofbigdatadobd.substack.com/p/part-3-lost-in-the-middle-the-research).

Giving the model the right answer, buried in the middle of 19 distractors, produced worse accuracy than giving it no documents at all. Equally important, [Tacnode's summary](https://tacnode.io/glossary/lost-in-the-middle) notes that when an input fit inside both standard and extended-context versions of the same models, the extended-context models scored nearly the same and still showed the U-shaped drop. Bigger windows alone do not guarantee flat attention, though [Tacnode](https://tacnode.io/glossary/lost-in-the-middle) advises measuring any newer model on your own prompt layout rather than assuming it is immune.

## Four ways to stop burying critical facts in the middle

Once you know that attention forms a U-shape, you can stop losing facts inside long prompts with four practical habits:

1. **Cut the distractors before you prompt:** If you are using search or retrieval-augmented generation (RAG), sending 5 tightly filtered passages beats sending 30 loosely related ones. Use a reranker or quick keyword filter so irrelevant pages never enter the middle of the prompt.
1. **Place rules and highest-priority evidence at the very top:** Keep system instructions, definitions, and your single most authoritative document at the start of the input where primacy bias works in your favor.
1. **Repeat the core question and top evidence at the very end:** Place the user's question and your highest-ranked supporting chunk at the bottom of the prompt, right before the model starts writing, to capture recency bias.
1. **Split multi-document reviews into per-document passes:** Instead of pasting 25 contracts or meeting transcripts into one giant prompt and asking for a single table, run a short extraction pass on each document individually and then combine those clean summaries at the end.

If you are building a simple RAG pipeline in Python, even a two-line reordering step that places the top-scored chunks at the outer edges (first and last) and pushes lower-scored chunks toward the center turns the U-shaped curve into an advantage:

```python
def u_shape_order(ranked_chunks: list):
    edges_start = ranked_chunks[0::2]
    edges_end = list(reversed(ranked_chunks[1::2]))
    return edges_start + edges_end
```

Notice how this diagnosis also separates two problems that teams often confuse during debugging, as [Tacnode](https://tacnode.io/glossary/lost-in-the-middle) highlights:

- **Retrieval or freshness failure (context lag):** The right fact was never retrieved, or an outdated document was fetched before the prompt was built. Reordering the prompt cannot fix a missing or stale source.
- **Position failure (lost in the middle):** The right, current fact actually reached the prompt, yet it sat buried between irrelevant passages and got ignored. Trimming distractors and moving that passage to position 1 or the final slot fixes the answer immediately.

By putting your strongest evidence at the start and end, you work with the model's attention geometry instead of fighting it.

## Sources

- [What Is the Lost in the Middle Problem in LLMs? | Tacnode Glossary](https://tacnode.io/glossary/lost-in-the-middle): Liu et al. (arXiv:2307.03172 / TACL 2024) study design, 20- and 30-document positions (1, 5, 10, 15, 20), >20% GPT-3.5-Turbo drop, 56.1% closed-book baseline, and extended-context comparison.
- [LLM Long Context Accuracy: What the Research Shows | Foundational.io](https://www.foundational.io/blog/research-lost-in-the-middle): Evaluated models (`GPT-3.5-Turbo`, `Claude-1.3`, `MPT-30B-Instruct`, and `LongChat-13B`), NaturalQuestions-Open multi-doc QA, and JSON key-value retrieval setup.
- [Part 3 - Lost in the Middle: The Research Behind Reasoning Drift | Dean of Big Data](https://deanofbigdatadobd.substack.com/p/part-3-lost-in-the-middle-the-research): 56.1% closed-book vs. 53.8% middle-position score on `GPT-3.5-Turbo`.
- [Why AI forgets the middle of a long document | Aditi Mishra (Medium)](https://medium.com/@aditimishra_541/why-ai-forgets-the-middle-of-a-long-document-4dcc0371cfef): Serial-position effect explanation and TACL 2024 / arXiv citations.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Model attention stays tall at the start and end of a long prompt while sagging sharply across the middle.
- Geometry: Twenty evenly spaced vertical passage bars along a horizontal prompt baseline, with a smooth {{plum}} U-shaped attention curve dipping low across the middle bars and rising high at both ends.
- Accent: {{plum}}
- Deliberate imperfection: One central middle bar at position 10 is drawn slightly taller and highlighted with a faint broken halo below the {{plum}} curve, representing the true answer passage sitting unread beneath the attention dip.
-->
