---
title: 'BPE Tokenization Turns Text Into IDs by Merging Pairs'
description: 'Byte-Pair Encoding turns text into LLM token IDs by merging frequent pairs; byte-level BPE starts from 256 bytes so emojis and rare scripts never hit [UNK].'
pubDate: 2026-12-23
publishedAt: '2026-12-23T01:44:45.662Z'
track: basics
question: 'How does Byte-Pair Encoding break text into LLM tokens without failing on rare words or emojis?'
keywords:
  - Byte-Pair Encoding
  - BPE tokenization explained
  - byte-level BPE
  - LLM tokens
  - subword tokenization
heroImage: '../../assets/art/bpe-tokenization-turns-text-into-ids-by-merging-pairs-light.webp'
heroImageDark: '../../assets/art/bpe-tokenization-turns-text-into-ids-by-merging-pairs-dark.webp'
heroAlt: 'Four descending rows of rectangular blocks show 16 fine unit squares at the top progressively fusing into wider merged ink and plum subword blocks below, while the far-right end of the bottom row remains split into four tiny plum-outlined raw byte squares.'
readingTime: '7 min read'
notionId: '43fced67-050a-816d-8bea-e34aac4de0cd'
---
<div class="tldr">

## Executive TL;DR

- Language models cannot read raw letters or whole words directly; they read integer token IDs produced by a tokenizer, and Byte-Pair Encoding (BPE) builds a compact subword vocabulary by repeatedly merging the most frequent adjacent symbol pairs ([Hugging Face](https://huggingface.co/learn/llm-course/chapter6/5)).
- Originally a data compression algorithm adapted for neural machine translation by Rico Sennrich et al. (boosting WMT 2015 baselines by 1.1 BLEU on English-German and 1.3 BLEU on English-Russian), BPE balances vocabulary size against sequence length ([arXiv:1508.07909](https://arxiv.org/abs/1508.07909)).
- Training counts pair frequencies to learn an ordered merge list; inference replays those exact merge rules in order, splitting unseen words like `bug` into known pieces (`["b", "ug"]`) instead of failing ([Hugging Face](https://huggingface.co/learn/llm-course/chapter6/5)).
- Byte-level BPE (popularized by OpenAI's GPT-2 with a 50,257-token vocabulary: 256 raw bytes, 50,000 merges, and one end-of-text token) guarantees zero `[UNK]` failures on emojis, typos, or rare scripts, averaging about 4 bytes per English token in `tiktoken` ([OpenAI GPT-2](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf), [tiktoken](https://github.com/openai/tiktoken)).
- Vocabulary choices directly affect prompt cost and context length: a 22-word test sentence took 25 English tokens on both `cl100k_base` and `o200k_base`, while its Hindi translation took 112 tokens on `cl100k_base` versus 30 on `o200k_base` ([Acta AI](https://acta.ai/blogs/llm-tokenizers-explained)).

Every prompt you send to an LLM gets converted into a list of integers before a single matrix multiplication runs. You type `"Hello world"`, and the model receives something like `[15496, 995]`. How a model chops raw text into those integer IDs shapes everything from API billing and context-window capacity to why models sometimes stumble on simple spelling questions.

Byte-Pair Encoding (BPE) is the algorithm behind that translation step in GPT-2, GPT-4, Llama 3, and most modern language models. It solves an old trade-off cleanly: keep common words intact as single tokens while breaking rare words, typos, and emojis into smaller building blocks without ever giving up.

</div>

## Why Word and Character Splitting Both Fail LLMs

Before subword tokenizers took over, NLP engineers faced two blunt options, and both broke down at scale:

- **Word-level splitting** divides text on spaces and punctuation. That keeps sequences short, but the vocabulary explodes to hundreds of thousands of entries because `run`, `runs`, `running`, and `ran` each need separate IDs. Worse, any typo or unseen product name collapses into an `[UNK]` (unknown) token, erasing its meaning completely.
- **Character-level splitting** keeps the vocabulary tiny (a few dozen letters plus punctuation) and handles typos naturally, but every word stretches into five or ten tokens. Because Transformer attention scales quadratically with token count, character sequences chew through context windows and GPU memory fast.

| Tokenization Strategy | Vocabulary Size | Sequence Length | Unseen Words & Emojis |
| --- | --- | --- | --- |
| Word-level | Huge (hundreds of thousands) | Short | Fails with `[UNK]` on typos and rare terms |
| Character-level | Very small (~100 ASCII chars) | Very long | Handles typos, breaks on unseen Unicode |
| Character-level BPE | Medium (32K to 200K) | Compact (~4 bytes/token) | Splits rare words; still hits `[UNK]` on unseen chars |
| Byte-level BPE | Medium (50K to 200K) | Compact (~4 bytes/token) | Zero `[UNK]`; falls back to 256 raw UTF-8 bytes |

In 2015, Rico Sennrich, Barry Haddow, and Alexandra Birch adapted Byte-Pair Encoding from data compression to open-vocabulary neural machine translation, improving WMT 2015 translation quality by 1.1 BLEU on English-German and 1.3 BLEU on English-Russian over dictionary back-off systems ([arXiv:1508.07909](https://arxiv.org/abs/1508.07909)). Subwords gave models the sweet spot: frequent words stay whole, while rare words decompose into meaningful fragments.

## Step by Step: How BPE Learns Merge Rules From Frequencies

BPE training is purely statistical. Take the classic five-word toy corpus from the Hugging Face LLM Course, with each word's corpus frequency attached: `("hug", 10)`, `("pug", 5)`, `("pun", 12)`, `("bun", 4)`, and `("hugs", 5)` ([Hugging Face](https://huggingface.co/learn/llm-course/chapter6/5)).

The base vocabulary starts with the seven unique characters present in those words: `["b", "g", "h", "n", "p", "s", "u"]`. Each word is split into individual symbols (`"h" "u" "g"`, `"p" "u" "g"`, and so on). Training then repeats a simple counting loop until the vocabulary reaches its target size:

1. **Count adjacent symbol pairs:** In the starting corpus, `("h", "u")` appears 15 times (`hug` 10 + `hugs` 5), while `("u", "g")` appears **20 times** (`hug` 10 + `pug` 5 + `hugs` 5).
1. **Merge the top pair (`"u"` + `"g"`):** Add `"ug"` to the vocabulary and record Merge Rule 1: `("u", "g")` becomes `"ug"`. The corpus updates to `("h" "ug", 10)`, `("p" "ug", 5)`, `("p" "u" "n", 12)`, `("b" "u" "n", 4)`, `("h" "ug" "s", 5)`.
1. **Recount pairs:** Now `("h", "ug")` appears 15 times, while `("u", "n")` appears **16 times** (`pun` 12 + `bun` 4).
1. **Merge the next top pair (`"u"` + `"n"`):** Add `"un"` to the vocabulary and record Merge Rule 2: `("u", "n")` becomes `"un"`.
1. **Recount pairs again:** The top pair is now `("h", "ug")` at **15 occurrences**.
1. **Merge `("h", "ug")` into `"hug"`:** Add `"hug"` to the vocabulary and record Merge Rule 3. The vocabulary now holds 10 tokens: `["b", "g", "h", "n", "p", "s", "u", "ug", "un", "hug"]`, and the corpus shrinks to `("hug", 10)`, `("p" "ug", 5)`, `("p" "un", 12)`, `("b" "un", 4)`, `("hug" "s", 5)`.

One subtle implementation detail surprises many developers: running BPE training twice on the exact same text with two different libraries can produce slightly different vocabularies. When two adjacent pairs tie for the highest frequency, a simple Python loop picks whichever pair it encounters first in dictionary iteration order, whereas Rust-based Hugging Face `tokenizers` breaks ties using internal token IDs ([Hugging Face](https://huggingface.co/learn/llm-course/chapter6/5)).

## Applying Learned Merges to Unseen Words and Typos

A common point of confusion is thinking BPE counts frequencies again at inference time. It does not. Once training finishes, the frequency counts are thrown away, and the tokenizer keeps only the base alphabet plus the **ordered list of merge rules**.

When a new prompt arrives, the tokenizer normalizes and pre-tokenizes the text (for example, GPT-2 pre-tokenization marks leading spaces with a special `Ġ` character so `"the"` and `" the"` stay distinct), splits each word into base symbols, and replays the learned merge rules in exact training order ([Hugging Face](https://huggingface.co/learn/llm-course/chapter6/5)):

```python
def apply_bpe_merges(word, merge_rules):
    tokens = list(word)
    for left, right in merge_rules:
        i = 0
        while i < len(tokens) - 1:
            if tokens[i] == left and tokens[i + 1] == right:
                tokens[i : i + 2] = [left + right]
            else:
                i += 1
    return tokens
```

Watch what happens when our tiny 3-rule tokenizer (`ug`, `un`, `hug`) encounters two words it never saw during training:

- **`bug`:** Splits into `["b", "u", "g"]`. Rule 1 merges `"u"` and `"g"` into `"ug"`. Rules 2 and 3 do not match. Result: `["b", "ug"]`, cleanly represented with zero errors.
- **`mug`:** Splits into `["m", "u", "g"]`. Because `"m"` never appeared in our five-word training corpus, a character-level BPE tokenizer replaces `"m"` with `[UNK]`, producing `["[UNK]", "ug"]`.

That `[UNK]` failure on `"m"` is the exact same reason character-level tokenizers choked whenever users typed an emoji, a math symbol, or a non-Latin character absent from the training alphabet.

## Byte-Level BPE: How 256 Base Bytes Eliminate Unknown Tokens

In 2019, OpenAI's GPT-2 paper fixed the `[UNK]` problem permanently by moving BPE one level lower: from Unicode characters down to **raw UTF-8 bytes** ([OpenAI GPT-2](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)).

Every piece of digital text on Earth, whether English prose, Devanagari script, Python indentation, or a rocket emoji, encodes into a sequence of bytes, and there are only **256 possible byte values** (`0` to `255`). Starting BPE with those 256 bytes as the base vocabulary guarantees two properties: the encoding is 100% reversible and lossless, and an `[UNK]` token is impossible ([tiktoken](https://github.com/openai/tiktoken)). GPT-2 combined those 256 base bytes with 50,000 learned merges and one end-of-text token to create its famous **50,257-token** vocabulary ([Acta AI](https://acta.ai/blogs/llm-tokenizers-explained)).

Modern frontier tokenizers build on this exact foundation, adding regex pre-tokenization rules (to stop merges from bridging punctuation or mixing digits awkwardly) and scaling vocabulary sizes much higher:

| Tokenizer / Model Family | Vocabulary Size | Notable Behavior |
| --- | --- | --- |
| GPT-2 (2019) | 50,257 | 256 base bytes + 50,000 merges + 1 end-of-text token |
| Llama 2 | 32,000 | Splits numbers into individual single digits |
| OpenAI `cl100k_base` | 100,277 | Used by GPT-4; heavy non-English token overhead |
| Llama 3.2 | 128,256 | Larger multilingual vocab; groups up to 3 digits |
| OpenAI `o200k_base` | 200,019 | Sharply cuts non-English token counts vs. `cl100k_base` |

Source: [Acta AI](https://acta.ai/blogs/llm-tokenizers-explained).

The byte fallback does come with one practical catch: any script or emoji that rarely appeared in training falls back into multiple raw byte tokens, inflating prompt length and API cost. In a December 2026 benchmark by Acta AI, a 22-word English sentence cost **25 tokens** on both `cl100k_base` and `o200k_base`, whereas the same sentence in Hindi cost **112 tokens** on `cl100k_base` before dropping to **30 tokens** on the larger `o200k_base` vocabulary ([Acta AI](https://acta.ai/blogs/llm-tokenizers-explained)).

Note that this worked walkthrough illustrates the core BPE loop; production tokenizers also apply regex splitting patterns and special control tokens (`<|im_start|>`, `<|im_end|>`) before running merges. Whenever you budget API spend or size a context window, measure real prompts with the target model's own tokenizer (`tiktoken` or Hugging Face `AutoTokenizer`) rather than estimating from word counts.

## Sources

- [Byte-Pair Encoding tokenization (Hugging Face LLM Course Chapter 6.5)](https://huggingface.co/learn/llm-course/chapter6/5) - Worked 5-word corpus `("hug", 10)` through `("hugs", 5)`, frequency counts, ordered merge replay, GPT-2 `Ġ` space marker, and tie-breaking differences between Python loops and Rust `tokenizers`.
- [Neural Machine Translation of Rare Words with Subword Units (arXiv:1508.07909)](https://arxiv.org/abs/1508.07909) - Rico Sennrich, Barry Haddow, and Alexandra Birch paper adapting BPE to open-vocabulary NMT (+1.1 BLEU English-German, +1.3 BLEU English-Russian on WMT 2015).
- [Language Models are Unsupervised Multitask Learners (OpenAI GPT-2 Paper)](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf) - Byte-level BPE formulation starting from a 256-byte base vocabulary expanded to 50,257 tokens.
- [tiktoken: Fast BPE Tokeniser for OpenAI Models (GitHub)](https://github.com/openai/tiktoken) - Reversible, lossless byte-level BPE properties, ~4 bytes per English token average, and 3x to 6x speed comparison on 1 GB of text.
- [LLM Tokenizers Explained: BPE and Token Counts (Acta AI)](https://acta.ai/blogs/llm-tokenizers-explained) - December 2026 vocabulary comparison (GPT-2 50,257, Llama 2 32,000, `cl100k_base` 100,277, Llama 3.2 128,256, `o200k_base` 200,019) and English vs. Hindi token-count test (25 vs. 112 vs. 30 tokens).

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Byte-Pair Encoding compresses raw streams of individual bytes upward into compact merged subword blocks, while falling back cleanly to raw byte units on unfamiliar symbols.
- Geometry: Four stacked horizontal tiers descending top to bottom: the top row holds 16 equal fine unit squares in border hairlines; the second and third rows fuse adjacent pairs into progressively wider ink and plum subword blocks linked by vertical merge brackets; the bottom row holds compact merged plum token blocks.
- Accent: `{{plum}}`
- Deliberate imperfection: At the right end of the final compressed row, one unmerged unfamiliar symbol breaks back down into four tiny discrete plum-outlined raw byte squares instead of fusing into a wide block, showing how byte-level BPE handles emojis and rare scripts without ever dropping an unknown token.
-->
