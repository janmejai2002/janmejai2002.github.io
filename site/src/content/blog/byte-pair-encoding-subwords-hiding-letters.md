---
title: 'Byte-Pair Encoding Splits Text Into Subwords, Hiding Letters'
description: 'Byte-Pair Encoding glues frequent character or byte pairs into 50,257 to 200,019 subword tokens, turning " strawberry" into 1 token and hiding its letters.'
pubDate: 2026-12-12
publishedAt: '2026-12-12T23:24:30.905Z'
track: basics
question: 'How does Byte-Pair Encoding turn words into subword tokens, and why does that make LLMs struggle to count letters?'
keywords:
  - byte pair encoding explained
  - how LLM tokenization works
  - byte-level BPE 256
  - why LLMs fail counting letters
  - subword vocabulary size
heroImage: '../../assets/art/byte-pair-encoding-subwords-hiding-letters-light.webp'
heroImageDark: '../../assets/art/byte-pair-encoding-subwords-hiding-letters-dark.webp'
heroAlt: 'Twelve vertical letter ticks along a top rule stepping down through merge brackets into a single wide plum-accented token bar whose internal letter dividers are broken and misaligned.'
readingTime: '7 min read'
notionId: '434ced67-050a-810b-bda0-e009bf491d37'
---
<div class="tldr">

## Executive TL;DR

- Large language models never see individual letters or whole words directly: a separate pre-trained tokenizer splits text into subword chunks using [Byte-Pair Encoding (BPE)](https://mlq.ai/glossary/byte-pair-encoding/) before the neural network reads a single number.
- Adapted from Philip Gage's 1994 compression trick by Rico Sennrich, Barry Haddow, and Alexandra Birch in 2015, BPE repeatedly merges the most frequent adjacent symbol pair until the vocabulary reaches a target size.
- Modern models use [byte-level BPE](https://huggingface.co/learn/llm-course/en/chapter6/5), starting from 256 raw UTF-8 bytes so any emoji, typo, or non-Latin script can be encoded without an unknown-word fallback (`<unk>`).
- Real vocabularies range from 50,257 tokens in GPT-2 to 100,277 in GPT-4 (`cl100k_base`), 128,256 in Llama 3, and 200,019 in GPT-4o (`o200k_base`).
- Because `" strawberry"` (with its leading space) maps to a single token ID in GPT-2, GPT-4, and GPT-4o, asking an LLM to count the `r` characters asks it to recall spelling from an opaque integer rather than reading letters.

</div>

## Why LLMs neither read whole words nor single letters

Before a language model predicts a single word, a fixed program called a tokenizer sits at the front door. It cuts your prompt into pieces called tokens and swaps each piece for its row number in a lookup table. Everything inside the transformer operates on those integer IDs, never on raw characters.

Why not just feed the model one token per letter, or one token per dictionary word? Take the 12-letter word `unbelievably` as an example, as shown in [Harsimar Singh's tokenization walkthrough](https://sainiharsimar.medium.com/part-3-tokenization-is-important-in-llm-40efb6e65d57):

| Granularity | How `unbelievably` splits | Token count | What breaks in practice |
| --- | --- | --- | --- |
| Characters | `u`, `n`, `b`, `e`, `l`, `i`, `e`, `v`, `a`, `b`, `l`, `y` | 12 tokens | Sequences grow roughly 4x longer, multiplying compute and latency |
| Subwords (GPT-2 BPE) | `un`, `bel`, `iev`, `ably` | 4 tokens | Compact sequence length while handling unseen combinations |
| Subwords (GPT-4 BPE) | `un`, `belie`, `vably` | 3 tokens | Larger vocabulary merges common stems into fewer pieces |
| Whole words | `unbelievably` | 1 token | Fails on names, typos, code, and coinages outside the dictionary |

Character-level models keep the alphabet tiny, but turning every word into a dozen tokens burns through context windows and slows attention down quadratically. Whole-word vocabularies keep sequences short, but English alone has hundreds of thousands of inflected forms, proper nouns, and misspellings; anything missing from the fixed list collapses into a generic `<unk>` token.

Subword tokenization splits the difference. Common words stay intact as one token, while rare or newly coined words break into reusable prefixes, stems, and suffixes. As [Hugging Face's tokenizer guide](https://huggingface.co/docs/transformers/en/tokenizer_summary) notes, modern Transformers rely on three subword families: BPE, WordPiece, and Unigram. BPE is the engine behind GPT, Llama, RoBERTa, BART, and DeBERTa.

## Inside the BPE merge loop: a worked 9-step example

Philip Gage originally published Byte-Pair Encoding in 1994 as a file-compression algorithm: scan a file, find the most frequent pair of adjacent bytes, replace every occurrence with a single unused byte, and repeat. In 2015, Rico Sennrich, Barry Haddow, and Alexandra Birch adapted that loop for neural translation so a model with a fixed vocabulary could represent words it had never seen during training.

Training a BPE tokenizer takes a text corpus and a target number of merges `M`. Following the textbook corpus from Sennrich and colleagues documented on [MLQ.ai](https://mlq.ai/glossary/byte-pair-encoding/), imagine a tiny training set where `"low"` appears 5 times, `"lower"` appears 2 times, `"newest"` appears 6 times, and `"widest"` appears 3 times. Marking word boundaries with `·`, we start with single characters:

1. **Initialize the base vocabulary:** Every unique character (`l`, `o`, `w`, `e`, `r`, `n`, `s`, `t`, `i`, `d`, `·`) sits in the starting table.
1. **Count every adjacent pair across the weighted corpus:** `e s` appears 9 times (`newest` 6 + `widest` 3), `s t` appears 9 times, `t ·` appears 9 times, `w e` appears 8 times (`lower` 2 + `newest` 6), and `l o` appears 7 times (`low` 5 + `lower` 2).
1. **Merge the highest-frequency pair:** Tie-breaking on `e s` (count 9) creates the new token `es`. The corpus becomes `n e w es t ·` (6) and `w i d es t ·` (3).
1. **Repeat counting and merging:** Next, `es t` appears 9 times, so it merges into `est`. Then `est ·` appears 9 times and merges into `est·`.
1. **Continue until reaching the merge budget `M`:** After 9 merges on this toy corpus, frequent stems (`low`, `est·`) and suffixes sit alongside individual characters in an ordered merge table.

Encoding new text at inference time applies that exact ordered list of merges in the same sequence. If a user types `"lowest"`, which never appeared in the training corpus, the tokenizer splits it into characters (`l o w e s t ·`), replays the learned merge rules, and emits `low` + `est·` in two tokens without ever throwing an unknown-word error.

## Byte-level BPE: how 256 bytes eliminate unknown tokens

Character-level BPE still has one edge case: what if someone pastes a rare kanji, a mathematical symbol, or a new emoji that never appeared in the base character set? Including every Unicode code point (over 140,000 characters) would bloat the starting vocabulary before a single merge even ran.

OpenAI solved this in GPT-2 (2019) with [byte-level BPE](https://huggingface.co/learn/llm-course/en/chapter6/5). Instead of starting with Unicode characters, the tokenizer converts all input text into raw UTF-8 bytes. Because every byte takes a value from 0 to 255, the base vocabulary is fixed at exactly 256 symbols. Any string on Earth can be written as a sequence of UTF-8 bytes, so `<unk>` disappears completely. In the worst case, an unseen symbol simply falls back to its 1 to 4 raw byte tokens.

Once the 256 base bytes are locked in, labs choose how many merges to learn:

| Tokenizer | Models | Base bytes | Learned merges | Total vocabulary |
| --- | --- | --- | --- | --- |
| `gpt2` | GPT-2, GPT-3 | 256 | 50,000 | 50,257 (includes 1 end-of-text token) |
| `cl100k_base` | GPT-3.5, GPT-4 | 256 | ~100,000 | 100,277 |
| Llama 3 | Llama 3 family | 256 | ~128,000 | 128,256 |
| `o200k_base` | GPT-4o | 256 | ~199,762 | 200,019 |

Notice the trade-off: a larger vocabulary packs more words into single tokens, shortening prompts and speeding up generation, at the cost of a bigger embedding matrix at the input and output layers of the neural network.

## Why one token for "strawberry" blinds AI to spelling and inflates costs

Because the tokenizer runs once before the model and stays frozen, its merge quirks become the model's blind spots. Running OpenAI's open-source `tiktoken` library (detailed on [MLQ.ai](https://mlq.ai/glossary/byte-pair-encoding/) and [WeStack AI](https://westack.ai/blog/tokenization-for-llms)) reveals three everyday behaviors that surprise users:

1. **Leading spaces create completely different tokens:** In `o200k_base` (GPT-4o), `"strawberry"` without a leading space splits into three tokens (`st|raw|berry`), whereas `" strawberry"` with a leading space collapses into one single token. In fact, `" strawberry"` is a single token across GPT-2, GPT-4, and GPT-4o. Similarly, in GPT-2, `" magic"` is token ID `5,536` while `"magic"` without a space is token ID `32,707`. To an untrained model, those two IDs start out as unrelated as `"cat"` and `"volcano"`.
1. **Letter-counting fails because letters are invisible:** When you ask `"How many r's are in strawberry?"`, the transformer receives a single integer for `" strawberry"` (or three chunk IDs without a space). It cannot scan individual characters; it has to infer the spelling from statistical associations learned during training. The same mechanism explains arithmetic slips when numbers split inconsistently (for example, `12345` splitting into `123|45`).
1. **Tokenization sets your bill and penalizes non-English text:** Providers bill per token, not per word. Under [OpenAI and Gemini planning averages](https://westack.ai/blog/tokenization-for-llms), 100 tokens equal roughly 75 English words (about 60 to 80 words on Gemini). In non-Latin scripts, however, UTF-8 multi-byte characters undergo far fewer merges in English-heavy training corpora. As [Harsimar Singh's comparison](https://sainiharsimar.medium.com/part-3-tokenization-is-important-in-llm-40efb6e65d57) notes, the exact same sentence can consume roughly five times as many tokens in Punjabi as in English, multiplying both API cost and context-window usage for Indian and global multilingual users.

You can inspect these exact splits locally with a five-line `tiktoken` check:

```python
import tiktoken

enc = tiktoken.get_encoding("o200k_base")
for text in ["strawberry", " strawberry", "tokenization"]:
    pieces = [enc.decode_single_token_bytes(i).decode("utf-8", errors="replace") for i in enc.encode(text)]
    print(repr(text), len(pieces), pieces)
```

Understanding the tokenizer turns mysterious model failures into predictable mechanics: whenever a prompt depends on exact characters, trailing whitespace, or non-English scripts, the bottleneck sits before the neural network even starts.

## Sources

- [Byte Pair Encoding (BPE): How LLM Tokenizers Work, Step by Step | MLQ.ai](https://mlq.ai/glossary/byte-pair-encoding/): Gage (1994) and Sennrich et al. (2015) history, worked `low`/`lower`/`newest`/`widest` pair counts (`e s`=9, `s t`=9, `t ·`=9), and `tiktoken` splits for `"tokenization"`, `"unbelievably"`, and `" strawberry"`.
- [Byte-Pair Encoding tokenization | Hugging Face LLM Course](https://huggingface.co/learn/llm-course/en/chapter6/5): Byte-level BPE base vocabulary of 256 symbols eliminating `<unk>` tokens.
- [Tokenization algorithms | Hugging Face Transformers Docs](https://huggingface.co/docs/transformers/en/tokenizer_summary): BPE vs. WordPiece vs. Unigram overview and GPT-2 vocabulary breakdown (256 bytes + 50,000 merges + end-of-text = 50,257).
- [Tokenization: how LLMs read your text and why it sets your bill | WeStack AI](https://westack.ai/blog/tokenization-for-llms): `o200k_base` `tiktoken` outputs (`"strawberry"` as 3 tokens `st|raw|berry` vs. `" strawberry"` as 1 token) and OpenAI/Gemini words-per-100-tokens rules of thumb.
- [Part 3: Tokenization is important in LLM | Harsimar Singh (Medium)](https://sainiharsimar.medium.com/part-3-tokenization-is-important-in-llm-40efb6e65d57): `unbelievably` character vs. subword vs. whole-word comparison, GPT-2 (`5,536` vs. `32,707`) space ID split, `cl100k_base`/`o200k_base`/Llama 3 vocabulary sizes, and 5x Punjabi vs. English token cost.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: BPE merges adjacent character pairs into larger opaque chunks, hiding the individual letters inside.
- Geometry: Twelve evenly spaced vertical letter ticks along a top baseline rule, paired below with progressive horizontal merge brackets stepping down from pairs to a single wide {{plum}} bar representing one merged subword token.
- Accent: {{plum}}
- Deliberate imperfection: Inside the wide {{plum}} bar, three internal vertical divider ticks are faint, broken, and misaligned from the top letter grid, showing that the model can no longer see the original letter boundaries.
-->
