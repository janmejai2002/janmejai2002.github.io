---
title: 'Rerankers Fix AI Search by Reading Top Candidates Side by Side'
description: 'A two-stage reranker reads your question and top 20 candidates side by side, avoiding 65-hour scans and cutting retrieval failures from 2.9% to 1.9%.'
pubDate: 2026-12-03
publishedAt: '2026-12-03T01:23:13.043Z'
track: basics
question: 'Why does AI search bury the best answer at result #12, and how does a two-stage reranker move it to #1?'
keywords:
  - RAG Reranker Explained
  - Bi-Encoder vs Cross-Encoder
  - Two-Stage AI Search
  - Fix Search Ranking
heroImage: '../../assets/art/rerankers-fix-ai-search-reading-candidates-side-by-side-light.webp'
heroImageDark: '../../assets/art/rerankers-fix-ai-search-reading-candidates-side-by-side-dark.webp'
heroAlt: 'Geometric diagram of 12 candidate bars on the left where the bottom plum bar at rank 12 is promoted diagonally through a reranker lens into rank 1 on the right.'
readingTime: '6 min read'
notionId: '42bced67-050a-81df-a9c3-ca50798062f2'
---
<div class="tldr">

## Executive TL;DR

- First-stage vector search (**bi-encoder**) compresses your question and every document into separate frozen summaries before comparing them, which makes scanning millions of passages fast yet often buries the best answer at rank `#8` or `#12` ([Sentence-BERT Docs](https://sbert.net/examples/cross_encoder/applications/README.html), [Chatbotscape](https://chatbotscape.com/glossary/reranking)).
- A **cross-encoder reranker** reads your question and a candidate passage together word by word, catching exact nuance, though running it across `10,000` sentences would take `65 hours` compared with `5 seconds` for a bi-encoder ([Sentence-BERT Docs](https://sbert.net/examples/cross_encoder/applications/README.html)).
- Two-stage retrieval solves both problems by over-fetching the top `20` to `150` candidates with fast hybrid search and then reranking only that shortlist down to the best `3` to `20` passages ([Anthropic Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval), [Chatbotscape](https://chatbotscape.com/glossary/reranking)).
- In Anthropic's benchmarks, adding a reranker to contextual embeddings and contextual BM25 cut top-20 retrieval failures from `2.9%` down to `1.9%`, a `67%` total reduction from the `5.7%` plain embedding baseline ([Anthropic Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval), [Chatbotscape](https://chatbotscape.com/glossary/reranking)).

</div>

First-stage bi-encoder search compresses your query and each document into separate frozen vectors, losing word-level nuance and burying the exact answer at rank #12. A two-stage **cross-encoder reranker** reads the query and top 20 to 150 candidates side by side, avoiding 65-hour full scans and cutting retrieval failures from 2.9% to 1.9%.

## The Rank-#12 Problem: Why Fast Vector Search Misses Subtle Nuance

Anyone who has built a document chatbot has seen this happen: you ask a specific policy question, the model gives a vague or wrong answer, and when you inspect the search logs, the exact paragraph you needed was sitting at result `#12` while irrelevant chunks crowded the top three spots.

Why did the database miss it? Because standard vector search uses a **bi-encoder**. As Sentence-BERT's documentation explains, a bi-encoder encodes your question and every stored paragraph *independently* into separate fixed-length number lists (embeddings) before comparing them with cosine similarity ([Sentence-BERT Docs](https://sbert.net/examples/cross_encoder/applications/README.html)). Because those document embeddings are precomputed and stored in an index ahead of time, searching is fast, yet the paragraph never sees your actual question during encoding.

Because the paragraph was compressed into one frozen summary weeks ago, subtle interactions between your query words and the passage get blurred out. Anthropic's engineering team gives a concrete example from SEC filings: a split chunk reading `"The company's revenue grew by 3% over the previous quarter"` loses which company and which quarter it describes unless context is preserved ([Anthropic Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval)). Prepending `50` to `100` tokens of chunk-specific context (costing roughly `USD 1.02` per million document tokens with prompt caching) helps the first-stage search, yet small wording mismatches can still knock the single best answer down to `#12` ([Anthropic Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval)).

## Two Jobs, Two Models: The Speed-Reading Scout and the Careful Recruiter

Production AI search fixes this by splitting retrieval into two jobs using two different models, much like hiring for an open role:

- **Stage 1: The Speed-Reading Scout (Bi-Encoder)**. You have `50,000` resumes in a filing room. A fast scout glances at one-line summaries and pulls the top `20` plausible candidates in milliseconds ([Sentence-BERT Docs](https://sbert.net/examples/cross_encoder/applications/README.html)).
- **Stage 2: The Careful Recruiter (Cross-Encoder Reranker)**. Now a senior recruiter sits down with the job description in one hand and each shortlisted resume in the other, reading both **side by side** to score true fit on a clean `0` to `1` scale and move the best candidate to `#1` ([Sentence-BERT Docs](https://sbert.net/examples/cross_encoder/applications/README.html), [Chatbotscape](https://chatbotscape.com/glossary/reranking)).

| Model Type | How It Reads Text | Speed on Whole Library | Ranking Accuracy | Typical Role | Source |
| --- | --- | --- | --- | --- | --- |
| Bi-Encoder (Vector Search) | Encodes query and passage separately; compares frozen vectors | `5 seconds` for `10,000` sentences | Good for broad recall; misses subtle query-doc interaction | Stage 1 Scout (`top-20` to `top-150`) | [Sentence-BERT Docs](https://sbert.net/examples/cross_encoder/applications/README.html) |
| Cross-Encoder (Reranker) | Reads query and passage jointly in one pass (`0` to `1` score) | `65 hours` for `10,000` sentences | Highest precision; sees every word interaction | Stage 2 Recruiter (`top-3` to `top-20`) | [Sentence-BERT Docs](https://sbert.net/examples/cross_encoder/applications/README.html) |
| Hybrid + Reranker Pipeline | BM25 + vectors shortlist; cross-encoder re-sorts shortlist | Sub-second end-to-end | Cuts failed retrievals from `5.7%` baseline to `1.9%` | Default 2026 production RAG stack | [Anthropic Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval), [Chatbotscape](https://chatbotscape.com/glossary/reranking) |

## The 65-Hour Math: Why Two-Stage Filtering Keeps Search Instant

If a cross-encoder is so much more accurate, why not throw away vector search and run the cross-encoder on every document?

Sentence-BERT's benchmarks give the exact reason: computing similarity scores across `10,000` sentences requires roughly `50 million` pair comparisons, which takes **65 hours** with a cross-encoder compared with **5 seconds** using a bi-encoder ([Sentence-BERT Docs](https://sbert.net/examples/cross_encoder/applications/README.html)). A cross-encoder does not produce reusable vectors you can index ahead of time; it must run a full neural-network pass for every query-document pair at search time ([Sentence-BERT Docs](https://sbert.net/examples/cross_encoder/applications/README.html), [Chatbotscape](https://chatbotscape.com/glossary/reranking)).

Pointing that expensive reader at only `20` to `150` shortlisted candidates changes the math completely:

1. **Over-fetch candidates**: Stage 1 searches the full library with fast hybrid search (BM25 + vectors) and grabs a wide shortlist, such as the top `20` or top `150` passages ([Anthropic Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval), [Chatbotscape](https://chatbotscape.com/glossary/reranking)).
1. **Score pairs in parallel**: Stage 2 feeds those `20` to `150` `(question, passage)` pairs into a reranker (such as Cohere's reranker or an open-weight `BGE` reranker), which scores all of them in parallel in milliseconds ([Anthropic Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval)).
1. **Re-sort by true relevance**: The passage that sat at `#12` jumps straight to `#1` once the reranker sees how directly it answers the question.
1. **Hand only the best chunks to the LLM**: Passing the top `3` to `20` reranked passages reduces prompt size, lowers token cost, and keeps distracting filler out of the model's context window. In Anthropic's tests comparing `5`, `10`, and `20` chunks, `20` performed best, while smaller knowledge bases under `200,000` tokens (roughly `500` pages) can skip RAG altogether using prompt caching (cutting latency by `>2x` and costs by up to `90%`) ([Anthropic Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval)).

## Hybrid Search vs. Reranking: How Both Work Together in Three Steps

Beginners often ask whether they should pick hybrid search *or* a reranker. They actually solve two different problems and stack together cleanly. Hybrid search (combining BM25 keyword matching with dense vectors) makes sure exact product codes and conceptual matches both enter the shortlist, while a reranker sorts that shortlist by reading each passage against your question word for word.

Anthropic's Contextual Retrieval research measured how those gains stack across codebases, fiction, ArXiv papers, and science papers ([Anthropic Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval)):

- Plain semantic embeddings started with a `5.7%` top-20 retrieval failure rate ([Anthropic Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval), [Chatbotscape](https://chatbotscape.com/glossary/reranking)).
- Adding contextualized embeddings and contextual BM25 cut failures by `49%` down to `2.9%` ([Anthropic Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval), [Chatbotscape](https://chatbotscape.com/glossary/reranking)).
- Adding a reranking pass on top of the `150` initial candidates cut failures further to `1.9%`, a `67%` total drop ([Anthropic Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval), [Chatbotscape](https://chatbotscape.com/glossary/reranking)).

Follow three simple rules when building your first search assistant:

1. **Over-fetch 20 candidates and keep 3 to 5**: Giving the scout a wider net ensures the right passage enters the shortlist without bloating the final LLM prompt ([Chatbotscape](https://chatbotscape.com/glossary/reranking)).
1. **Fix retrieval ordering before tweaking prompts**: If the true answer is sitting at `#12`, no amount of prompt engineering will make the chatbot read a paragraph it never received.
1. **Add a reranker when answers sit in top 20 but miss top 3**: Reranking adds a small latency step at query time because every candidate must be scored live, so reserve it for corpora large enough (`>500` pages) that a fast first-stage search alone drops subtle matches ([Anthropic Contextual Retrieval](https://www.anthropic.com/research/contextual-retrieval)). Putting a careful recruiter behind a fast scout gives your assistant both speed and accuracy.

Further reading: [hybrid search with BM25 and vectors](/blog/hybrid-search-bm25-vectors-exact-lookups-explained/), [RAG chunk size and overlap](/blog/rag-chunking-size-overlap-ai/), and [what RAG is](/blog/what-is-rag-retrieval-augmented-generation/). More in the [how AI models work hub](/topics/ai-basics/).

## Sources

- [Cross-Encoders : Sentence Transformers Documentation](https://sbert.net/examples/cross_encoder/applications/README.html): bi-encoder vs. cross-encoder architecture and the `65 hours` vs. `5 seconds` benchmark on `10,000` sentences (`~50 million` pairs)
- [Contextual retrieval in AI systems : Anthropic](https://www.anthropic.com/research/contextual-retrieval): `150`-candidate initial retrieval reranked to top `20`, cutting retrieval failures by `49%` (`5.7%` to `2.9%`) and by `67%` (`5.7%` to `1.9%`) with reranking, `50`-`100` token context (`USD 1.02`/M tokens), `5`/`10`/`20` chunk comparison, and `200,000`-token (`~500` pages) prompt-caching threshold
- [Reranking - Re-Scoring the Shortlist Before a Chatbot Reads It : Chatbotscape](https://chatbotscape.com/glossary/reranking): plain-English walkthrough of two-stage retrieval and `2.9%` to `1.9%` failure-rate drop

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: A wide first-stage shortlist captures a buried `{{plum}}` candidate at position 12, and a side-by-side reranker promotes it straight to rank 1.
- Geometry: A tall column of 12 candidate bars on the left feeding through a converging lens into a compact 3-bar top shortlist on the right.
- Accent: {{plum}}
- Deliberate imperfection: Bar 12 at the bottom of the left-hand column is highlighted in solid `{{plum}}`, and a diagonal promotion line carries that exact `{{plum}}` bar up to the top slot on the right.
-->
