---
title: 'HNSW: How Vector Search Skips Millions of Comparisons'
description: 'Exact vector search over 10M 768-dim rows needs 7.68B multiply-adds. Learn how HNSW layers skip 99% of checks, plus its RAM and filter traps.'
pubDate: 2026-12-20
publishedAt: '2026-12-20T00:09:57.459Z'
track: basics
question: 'How does HNSW search 10 million embeddings in milliseconds without checking every single vector?'
keywords:
  - HNSW vector search
  - approximate nearest neighbor basics
  - HNSW parameters M efSearch
  - how vector databases work
  - HNSW vs brute force
heroImage: '../../assets/art/hnsw-vector-search-skip-lists-graphs-explained-light.webp'
heroImageDark: '../../assets/art/hnsw-vector-search-skip-lists-graphs-explained-dark.webp'
heroAlt: 'Three stacked horizontal graph layers grow progressively denser from top to bottom while a plum path takes a long hop on the top layer, drops vertically through the middle layer, and detours around one hollow severed node on the bottom layer to reach its target.'
readingTime: '9 min read'
notionId: '43cced67-050a-8141-8e9c-d4d3207b7bb7'
---
<div class="tldr">

## Executive TL;DR

- Comparing one `768`-dimensional query against `10 million` stored embeddings by brute force requires [7.68 billion floating-point multiply-adds, roughly 0.8 seconds on a single 10 GFLOPS CPU core](https://synapcores.com/blog/hnsw-explained).
- [Malkov and Yashunin's Hierarchical Navigable Small World (HNSW) algorithm](https://arxiv.org/abs/1603.09320) combines two classic data structures: a layered probability skip list for long-range jumps and a proximity graph for dense local neighborhoods.
- Three tuning knobs control the speed-versus-accuracy dial: `M` (max edges per node, build-time), `efConstruction` (build search depth, build-time), and `efSearch` (query-time candidate list size, tunable per request).
- HNSW buys millisecond latency by keeping the entire graph in RAM; raw float32 vectors plus graph links typically add [roughly 30% overhead on top of vector storage](https://synapcores.com/blog/hnsw-explained), pushing billion-scale workloads toward quantization or SSD-backed indexes like DiskANN.
- Strict metadata filters break naive HNSW traversal: when a `WHERE` clause discards 99% of vectors, post-filtering silently drops true matches unless the engine uses filterable edges, [query-time ACORN-1 traversal](https://qdrant.tech/articles/filtered-vector-search-acorn/), or iterative scans.

</div>

## 1. Why Checking Every Vector Fails at 10 Million Rows

When a retrieval-augmented generation (RAG) app searches a knowledge base, it turns your question into a list of numbers called an embedding vector. A common embedding model outputs `768` floating-point numbers per document chunk. To find the closest documents, the database computes similarity (usually cosine distance or Euclidean distance) between your query vector and stored vectors.

With `10,000` documents, checking every single row is effortless. At `10 million` rows, exact brute-force search hits a physical wall.

Do the arithmetic directly:

- `10,000,000 vectors * 768 dimensions = 7,680,000,000` (`7.68 billion`) floating-point multiply-add operations for a single user query.
- On a commodity CPU core sustaining roughly `10 GFLOPS`, [that single exact scan takes about 0.8 seconds](https://synapcores.com/blog/hnsw-explained).
- Memory bandwidth hurts just as badly: `10 million` float32 vectors at `4 bytes` per number occupy `30.72 GB` of raw data, so every exact query has to stream tens of gigabytes through memory just to return 10 document IDs.

If 50 users query your app at the same time, brute-force search collapses. To return answers in `5` to `20` milliseconds, vector databases switch from exact nearest neighbor search to **Approximate Nearest Neighbor (ANN)** search. You trade a tiny slice of mathematical certainty (say, `97%` recall instead of `100%`) to skip more than `99.9%` of the distance calculations.

## 2. Express Highways and Local Streets: How HNSW Combines Skip Lists and Graphs

Hierarchical Navigable Small World (HNSW), introduced by [Yury Malkov and Dmitry Yashunin (2016)](https://arxiv.org/abs/1603.09320), is the default ANN index in most modern vector databases because it achieves logarithmic search scaling without clustering centroids.

As [Pinecone's HNSW guide](https://www.pinecone.io/learn/series/faiss/hnsw/) explains, HNSW merges two straightforward ideas:

1. **Probability skip lists (William Pugh, 1990):** Imagine a rail line with 1,000 local stations. Riding a local train from station 1 to station 842 takes 841 stops. A skip list adds an express track above it that stops only every 100 stations, and a super-express track above that stopping every 500. You ride the fastest track until you are close, then step down to slower tracks for the final few stops.
1. **Navigable Small World (NSW) proximity graphs:** Instead of a one-dimensional line, embeddings live in high-dimensional space. Each vector is a node connected by edges to a handful of nearby "neighbor" vectors. Because a few links span long distances across the space while most links connect local neighbors, a greedy walk can hop from almost anywhere to anywhere in a few steps.

HNSW stacks multiple proximity graphs on top of each other. Every vector lives on the bottom layer (`Layer 0`), which holds dense short-range neighborhood links. When a vector is inserted, a decaying random coin flip decides how many upper layers it also joins. Very few vectors reach the top layer, so top-layer edges naturally act as long-range express highways across the entire vector space.

Here is the exact four-step walk an HNSW query follows at runtime:

1. **Enter at the top layer:** Start at a fixed entry node on the sparsest upper layer and measure its distance to your query vector.
1. **Greedy-walk across the express layer:** Inspect the current node's neighbors. If any neighbor is closer to the query, jump to it. Repeat until no neighbor on that layer is closer (a local minimum).
1. **Drop one layer down:** Using that winning node as the new starting point on the next denser layer below, repeat the greedy walk with shorter, more precise hops.
1. **Widen the search on Layer 0:** Once you reach the bottom layer containing every vector, switch from tracking just one best node to maintaining a dynamic candidate list of size `efSearch`, then return the top `k` closest matches.

Notice why this skips millions of comparisons. Instead of inspecting `10 million` points, the query leaps across the map on upper layers in a handful of hops and inspects only a few hundred local neighbors near the destination on `Layer 0`.

## 3. Tuning M, efConstruction, and efSearch Without Guessing

Most HNSW implementations (including Faiss, Milvus, Qdrant, and PostgreSQL's `pgvector`) expose three core knobs. Confusing build-time knobs with query-time knobs is the most common beginner mistake.

| Parameter | When It Applies | What It Controls | Increasing It Gives You | Increasing It Costs You |
| --- | --- | --- | --- | --- |
| `M` | Index build | Max edges stored per node (`2M` on Layer 0) | Higher recall, better bridges across clusters | More RAM and slower index builds |
| `efConstruction` | Index build | Candidate list depth while wiring new nodes | Cleaner graph topology and higher recall ceiling | Slower index build time (no extra RAM) |
| `efSearch` | Query runtime | Candidate list depth explored on Layer 0 | Higher recall per query, tunable live | Higher per-query latency |

A practical example in `pgvector` makes the build-vs-query split concrete:

```sql
CREATE INDEX docs_embedding_hnsw
ON documents
USING hnsw (embedding halfvec_cosine_ops)
WITH (m = 16, ef_construction = 64);

SET hnsw.ef_search = 100;
SELECT id, title
FROM documents
ORDER BY embedding <=> '[0.05, -0.21, 0.14]'::halfvec(3)
LIMIT 10;
```

Watch out for one sharp operational edge in `pgvector` documented in [Ayse Bilge Gunduz's August 2026 pgvector guide](https://medium.com/@aysebilgegunduz/all-you-need-to-know-about-pgvector-part-6-quantization-0920ffec6203): `hnsw.ef_search` defaults to `40` and does **not** automatically grow to match your `LIMIT`. If you ask for `LIMIT 100` while leaving `hnsw.ef_search = 40`, Postgres can return fewer than 100 rows because the candidate queue never held more than 40 nodes.

Also remember that your distance metric (cosine, Euclidean, or inner product) is baked into the graph edges when you build the index. As [SynapCores notes](https://synapcores.com/blog/hnsw-explained), you cannot switch distance metrics at query time without rebuilding the index.

## 4. Two Production Traps: RAM Cost and Strict Metadata Filters

HNSW looks effortless on clean benchmarks, yet two production realities regularly surprise teams moving from a prototype to live traffic.

### Trap 1: The RAM Footprint Cliff

HNSW keeps both vectors and graph adjacency lists in RAM so random pointer hops stay fast. Look at the memory bill for `10 million` `768`-dim float32 vectors at `M = 16`:

- Raw vectors: `10M * 768 * 4 bytes = 30.72 GB`.
- Bottom-layer graph links alone (`2M = 32` edges per node at `4-byte` IDs): [`1.28 GB`](https://vibeengines.com/handbook/vector-databases), plus upper layers and allocator overhead.
- At `1 billion` `768`-dim float32 vectors, [SynapCores estimates](https://synapcores.com/blog/hnsw-explained) roughly `3 TB` for raw vectors plus another `~30%` for graph structure.

As [The Vector Databases Handbook](https://vibeengines.com/handbook/vector-databases) warns, an HNSW index that spills out of RAM onto disk does not degrade gracefully; random graph hops trigger disk seeks and latency jumps sharply.

When your embeddings outgrow RAM, you have three clean paths depending on scale:

| Index Strategy | Memory Profile | Recall vs. Latency Profile | Best Fit |
| --- | --- | --- | --- |
| Exact flat scan | Raw vectors only | 100% recall; linear latency | Under ~50k vectors or strict exactness |
| HNSW (in-RAM) | ~1.3x+ raw vectors (or 50% less with `halfvec`) | Sub-20ms latency, 95% to 99% recall | 50k to ~100M vectors fitting in RAM |
| IVFFlat / IVF-PQ | Compact clusters / compressed codes | Lower RAM; centroids drift on bulk inserts | Memory-tight setups tolerating lower recall |
| DiskANN (Vamana) | PQ codes in RAM + full graph on NVMe SSD | Under 5ms latency at 95%+ recall on SIFT-1B | Hundreds of millions to 1B+ vectors |

Even before abandoning HNSW, quantization buys immediate breathing room. In `pgvector`, switching from 32-bit `vector` to 16-bit [`halfvec` cuts memory by 50%](https://medium.com/@aysebilgegunduz/all-you-need-to-know-about-pgvector-part-6-quantization-0920ffec6203) and lifts the indexable dimension cap from `2,000` to `4,000`, while binary quantization (`bit`) shrinks vectors `32x` for fast first-pass screening followed by full-precision reranking. Once you cross into hundreds of millions or billions of vectors on a tight RAM budget, [DiskANN](https://www.couchbase.com/blog/diskann/) keeps compressed Product Quantization (PQ) codes in RAM while storing the single-layer Vamana graph and full vectors on NVMe SSD, indexing `1B+` vectors on a `64 GB` RAM machine.

### Trap 2: Strict Metadata Filters Breaking Graph Connectivity

Real apps almost never run pure vector search. They run filtered vector search: "find the 10 closest support tickets where `tenant_id = 42` AND `status = 'open'`."

If a naive engine runs **post-filtering** (walk HNSW for 100 candidates, then throw away rows failing the filter), a strict filter matching only `1%` of rows discards 99 of those 100 candidates. As [Qdrant's August 7, 2026 filtering analysis](https://qdrant.tech/blog/pre-filtering-vs-post-filtering/) warns, the query still finishes fast and dashboards stay green while true nearest matches silently vanish.

If the engine runs **pre-filtering** (find all rows matching the filter first, then brute-force scan them), a loose filter matching `30%` of `10 million` rows forces a `3 million`-vector brute-force scan.

Modern vector engines solve that middle zone inside the graph itself. In [Qdrant's benchmark of 1 million vectors](https://qdrant.tech/articles/filtered-vector-search-acorn/), two complementary repairs keep recall intact:

- **Filterable HNSW:** adds extra graph edges between nodes sharing an indexed payload value at build time (costing `4.4x` to `5.6x` longer build time in Qdrant's 1M-point test), keeping filtered subgraphs connected.
- **ACORN-1 (Patel et al., SIGMOD 2024):** operates purely at query time on a standard HNSW graph by stepping through neighbors-of-neighbors whenever direct neighbors fail a multi-field `AND` filter, recovering recall without rebuilding the index.

When a filter is ultra-selective (matching well under `1%` of rows), a smart query planner skips the graph entirely and scans the payload index directly. Understanding both halves of HNSW (why its skip-list layers fly in RAM, and where RAM cliffs and metadata filters break it) tells you exactly when HNSW is the right tool and how to tune it before users notice slow or missing results.

## Sources

- [Malkov & Yashunin: Hierarchical Navigable Small World Graphs (arXiv 1603.09320)](https://arxiv.org/abs/1603.09320): Original HNSW paper establishing the skip-list-inspired layered proximity graph and logarithmic search scaling.
- [SynapCores: HNSW Index Explained: How It Works and How to Tune M & efConstruction (May 27, 2026)](https://synapcores.com/blog/hnsw-explained): 10M x 768-dim brute-force arithmetic (7.68B multiply-adds, ~0.8s on a ~10 GFLOPS core), ~30% graph memory overhead at 1B scale, and immutable distance metric rule.
- [Pinecone: Hierarchical Navigable Small Worlds (HNSW)](https://www.pinecone.io/learn/series/faiss/hnsw/): Foundations of William Pugh's 1990 probability skip list and 2011-2014 Navigable Small World proximity graphs.
- [The Vector Databases Handbook (Vibe Engines, Jul 12, 2026)](https://vibeengines.com/handbook/vector-databases): Bottom-layer link memory math at M=16 (1.28 GB for 10M nodes), RAM spill latency cliff, and HNSW vs. IVF-PQ vs. brute-force trade-offs.
- [All You Need To Know About PGVector Part 6: Quantization (Aug 10, 2026)](https://medium.com/@aysebilgegunduz/all-you-need-to-know-about-pgvector-part-6-quantization-0920ffec6203): `halfvec` 50% RAM savings and 4,000-dim cap, 32x binary quantization, `hnsw.ef_search` default 40 vs. `LIMIT` behavior, and `ivfflat.probes`.
- [Qdrant: Filtered Vector Search: What ACORN Fixes, and What Fixes ACORN (Aug 7, 2026)](https://qdrant.tech/articles/filtered-vector-search-acorn/): 1M-point benchmark comparing Plain HNSW, Filterable HNSW (4.4x to 5.6x build time), and query-time ACORN-1 for `AND` filters.
- [Qdrant: Pre-Filtering vs Post-Filtering (Aug 7, 2026)](https://qdrant.tech/blog/pre-filtering-vs-post-filtering/): Explains silent recall drop under post-filtering and per-query planner routing across payload index, full scan, filterable HNSW, and ACORN.
- [Couchbase: What Is DiskANN? Billion-Scale Vector Search Explained (Jun 8, 2026)](https://www.couchbase.com/blog/diskann/): RAM/SSD split with PQ codes in RAM and Vamana graph on SSD, achieving <5 ms latency at 95%+ recall on SIFT-1B on 64 GB RAM.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: An HNSW query drops rapidly from sparse express highways on the top layer down to dense local streets on the bottom layer, skipping millions of untouched nodes.
- Geometry: Three stacked horizontal perspective planes representing Layer 2 (sparse express nodes with long arcs), Layer 1 (medium regional nodes), and Layer 0 (a dense field of local neighborhood nodes); a bold plum greedy-walk polyline enters top-left, takes one long express hop, drops vertically down through the layers, and lands on the target node at bottom-right.
- Accent: {{plum}}
- Deliberate imperfection: One filtered-out node on Layer 0 sits hollow with an X-break along the plum path's nearest neighbor edge, forcing a secondary detour arc around it to illustrate how strict metadata filters sever direct HNSW hops.
-->
