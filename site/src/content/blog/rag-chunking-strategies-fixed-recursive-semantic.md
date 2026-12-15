---
title: 'RAG Chunking Fixes Bad AI Answers Before Retrieval Starts'
description: 'Document chunking sits at step 1 of RAG: fixed 300-500 token windows fit short FAQs, while recursive splitting preserves paragraphs before embedding.'
pubDate: 2026-12-15
publishedAt: '2026-12-15T02:55:11.869Z'
track: basics
question: 'How does document chunking work in RAG, and when should you pick fixed-size, recursive, or semantic splitting?'
keywords:
  - RAG chunking strategies explained
  - fixed size vs recursive chunking
  - chunk overlap RAG
  - parent child chunking RAG
  - semantic chunking limits
heroImage: '../../assets/art/rag-chunking-strategies-fixed-recursive-semantic-light.webp'
heroImageDark: '../../assets/art/rag-chunking-strategies-fixed-recursive-semantic-dark.webp'
heroAlt: 'Two horizontal document strips showing rigid equidistant cuts bisecting an idea block on top versus plum-accented boundary-aligned splits with overlap brackets keeping blocks intact below.'
readingTime: '6 min read'
notionId: '437ced67-050a-81cd-bd2e-ea78e3d105d0'
---
<div class="tldr">

## Executive TL;DR

- Document chunking sits at the very start of Retrieval-Augmented Generation (RAG): if a splitter slices a document mid-sentence or mid-table, downstream embedding models, vector databases, and rerankers cannot recover the lost meaning.
- Fixed-size splitting (such as `1,000` characters with `200` overlap, or `300` to `500` tokens for short support FAQs) is fast and cheap, but cuts blindly across ideas.
- Recursive character splitting tries paragraph breaks (`\n\n`), line breaks (`\n`), sentences (`. `), spaces (` `), and characters in order, keeping related sentences intact.
- Advanced upgrades carry trade-offs: semantic chunking requires embedding every sentence first and needs min/max bounds (`200` to `800` tokens), while parent-child chunking searches small `400`-character child chunks and returns `2,000`-character parent blocks to the LLM.
- Start with recursive splitting (`512` to `1,000` characters, small overlap) and upgrade to page-level or parent-child chunking only when tables or multi-step sections break.

</div>

## Why one bad slice breaks the entire RAG chain

When a company's Retrieval-Augmented Generation (RAG) assistant gives a vague or wrong answer, builders usually blame the language model or swap out the embedding model. More often, the bug happened at step one before a single vector was stored.

Think of a RAG pipeline as six sequential stages, adapted from [Denser.ai's RAG walkthrough](https://denser.ai/blog/rag-chunking-strategies/):

1. **Chunk** the source documents into smaller passages.
1. **Embed** each chunk into a numerical vector representing its meaning.
1. **Index** those vectors inside a vector database.
1. **Retrieve** the closest matching chunks for a user's question.
1. **Rerank** the retrieved candidates by relevance.
1. **Generate** the final answer using the top chunks as context.

Why not skip step one and embed an entire 50-page policy PDF as a single vector? As [Denser.ai](https://denser.ai/blog/rag-chunking-strategies/) points out, large chunks (`1,000+` tokens) dilute the embedding signal: one vector has to average across dozens of unrelated topics, so a specific question fails to match strongly, and the LLM wastes context tokens reading irrelevant pages. Conversely, tiny chunks are sharp in search yet incomplete in meaning.

Picture cutting a printed cookbook into index cards so a helper can hand you the right recipe fast. If you slice blindly every 500 letters, the ingredient list lands on card 4 and the oven temperature lands on card 5. Even the smartest chef cannot bake from card 4 alone.

## Fixed-size vs. recursive chunking: how boundaries and overlap work

Most beginners start with one of two general-purpose splitters: fixed-size or recursive. Understanding how they handle boundaries and overlap prevents most early RAG headaches.

**Fixed-size chunking** counts a fixed number of characters or tokens (for example, `1,000` characters or `300` to `500` tokens), cuts cleanly at that mark, and repeats. When a knowledge base consists of thousands of short, self-contained support articles where each answer fits in a single paragraph, [Yellow.ai](https://yellow.ai/conversational/rag-chunking-strategies/) notes that a `300` to `500` token window is a fast, predictable baseline. On longer documents, however, fixed-size cutting slices straight through sentences, tables, and headings.

To keep split ideas from vanishing at the edges, splitters add **chunk overlap**, repeating the tail of one chunk at the start of the next (for instance, `chunk_size=1000` with `chunk_overlap=200` characters). Overlap helps dense vector search catch concepts that straddle a cut, though [Denser.ai](https://denser.ai/blog/rag-chunking-strategies/) notes that small overlaps of `50` to `100` tokens suffice for dense retrieval while sparse retrievers such as SPLADE often gain little from overlap.

**Recursive chunking** solves the blind-cut problem by trying natural text boundaries from largest to smallest until each piece fits inside `chunk_size`:

1. Try splitting on double newlines (`\n\n`) to keep paragraphs together.
1. If a paragraph still exceeds `chunk_size`, split on single newlines (`\n`).
1. If a line is still too large, split on sentence endings (`. `).
1. If a sentence is still too long, split on word spaces (` `).
1. Split between individual characters only as a last resort.

Because two short paragraphs that fit together inside `chunk_size` stay together, recursive splitting respects document structure without requiring an expensive model call during ingestion:

```python
from langchain.text_splitter import RecursiveCharacterTextSplitter

splitter = RecursiveCharacterTextSplitter(
    separators=["\n\n", "\n", ". ", " ", ""],
    chunk_size=512,
    chunk_overlap=50,
)
```

## Four chunking upgrades: structure-aware, semantic, and parent-child

Once your pipeline handles mixed PDFs, pricing tables, or long technical manuals, plain recursive splitting hits limits. Four targeted upgrades solve those specific failure modes:

| Strategy | How it splits | Typical sizing | Best suited for | Main trade-off |
| --- | --- | --- | --- | --- |
| Fixed-size | Cuts every `N` tokens or characters | `300-500` tokens (FAQs) or `1,000` chars / `200` overlap | Short, uniform support articles | Splits mid-sentence on long prose |
| Recursive | Falls back from `\n\n` to `\n`, `. `, and spaces | `512` chars / `50` overlap | General prose, blogs, wikis | Still splits long tables blindly |
| Page / Structure-aware | Keeps one PDF page or markdown section per chunk | Up to `1,500` chars / `100` overlap fallback | PDFs, contracts, structured docs | Long sections still need fallback splitting |
| Semantic | Groups sentences where cosine similarity stays high | Clamped to `200` min, `800` max tokens | Multi-topic transcripts and essays | High ingestion cost; tiny fragments if unclamped |
| Parent-child | Indexes small child chunks; returns full parent block | `400`-char child, `2,000`-char parent | Complex manuals needing search precision and broad context | Requires storing both child vectors and parent docstore |

**1. Sentence-based splitting** uses an NLP tokenizer (such as NLTK or LlamaIndex's `SentenceSplitter`) to group complete sentences up to `1,000` or `1,024` characters so no sentence is ever severed mid-thought.

**2. Page-level and structure-aware chunking** treats each PDF page or markdown heading section as a natural unit, attaching the page number and filename as metadata and falling back to recursive splitting (`1,500` characters with `100` overlap) only when a page runs unusually long. Keeping tables inside a single section avoids stranding column headers in one chunk and numbers in another.

**3. Semantic chunking** splits text into sentences, embeds every sentence individually, measures cosine similarity between adjacent sentences, and starts a new chunk whenever similarity drops below a threshold (such as `0.5`). While intuitive, semantic chunking is expensive at scale because every sentence requires an embedding call, and it can emit tiny fragments unless you enforce strict bounds. As [Yellow.ai](https://yellow.ai/conversational/rag-chunking-strategies/) advises, clamp semantic chunks to a minimum of `200` tokens and a maximum of `800` tokens.

**4. Parent-child chunking** separates *what you search* from *what the LLM reads*. You index small child chunks (`400` characters) in the vector database so search matches specific facts tightly, then look up and pass the surrounding `2,000`-character parent chunk to the language model so it sees the full explanation.

## A starter checklist for picking chunk size without guesswork

You do not need to test all eight chunking methods on day one. Follow four practical steps to pick a clean default:

1. **Start with recursive splitting at `512` to `1,000` characters and `10%` to `20%` overlap:** Measure answer accuracy on 20 real user questions before tuning anything else.
1. **Inspect the retrieved chunks, not just the final answer:** Whenever the chatbot misses a known fact, print the top 5 chunks returned by the vector store. If the answer was sliced in half across two chunks, adjust boundaries before changing your LLM.
1. **Add structure-aware splitting for PDFs and tables:** Preserve headings and page metadata so financial tables or multi-step checklists never break across unrelated chunks.
1. **Upgrade to parent-child retrieval only when precision and context collide:** If small chunks find the right paragraph but lack surrounding conditions (like exceptions or footnotes), index `400`-character children and feed `2,000`-character parents to the generator.

Getting step one right makes every downstream component in your RAG stack look smarter without spending an extra cent on a larger model.

## Sources

- [RAG Chunking Strategies 2026: 8 Methods Compared with Code | Denser.ai](https://denser.ai/blog/rag-chunking-strategies/): Six-step RAG pipeline, `1,000+` token dilution trade-off, `RecursiveCharacterTextSplitter` fallback order (`\n\n`, `\n`, `. `, ` `, `""`), `512`/`50` and `1000`/`200` defaults, `50-100` token overlap guidance, semantic threshold (`0.5`), `ParentDocumentRetriever` (`2000` parent / `400` child), and page-level `1500`/`100` fallback.
- [8 RAG Chunking Strategies Explained (and When to Use Each) | Yellow.ai](https://yellow.ai/conversational/rag-chunking-strategies/): `300` to `500` token window for short self-contained support FAQs and `200`-token minimum / `800`-token maximum bounds for semantic chunking.
- [The Complete Beginner to Pro Guide to RAG Chunking | Amol Barkale (Medium)](https://medium.com/@barkaleamol/the-complete-beginner-to-pro-guide-to-rag-chunking-943a72bc10e0): Introductory framing of recursive, markdown, and semantic chunking as preparation before retrieval.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Arbitrary fixed cuts sever meaning across boundaries, while structure-aware recursive splits keep complete ideas intact with controlled overlap.
- Geometry: Two parallel horizontal document strips: an upper strip sliced by rigid equidistant {{ink}} vertical lines that cut straight through rectangular idea blocks, and a lower strip where {{plum}} split lines align cleanly between intact blocks with short overlapping edge brackets.
- Accent: {{plum}}
- Deliberate imperfection: On the upper strip, a central idea block is bisected cleanly in half by an unyielding vertical cut, leaving two orphaned half-rectangles.
-->
