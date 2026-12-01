# Opener drafts, batch 8 (2026-12)

These 22 opener paragraphs are proposals for review, drafted to sit directly between the closing `</div>` of `<div class="tldr">...</div>` and the first `##` heading for all 22 remaining Bucket D `basics` posts sorted alphabetically by filename (`ai-tool-calling-explained-plain-english` through `why-ai-hallucinates-trained-to-guess`; every selected file was verified to have 0 prose words between `</div>` and its first `##` heading). Every paragraph targets 35-70 words of plain text, leads with the core mechanism, outcome, or verified number, and directly answers the post's frontmatter `question:` without duplicating a TL;DR bullet verbatim; no number may be invented, and every figure cited appears in the post body or its TL;DR.

### 1. ai-tool-calling-explained-plain-english
- track: basics | words: 62 | leads with: two-turn JSON request / >=2 model passes / ~72,000 tokens for 50+ MCP schemas
- paragraph:
> Language models never touch external software directly; instead, they halt generation to emit a structured JSON function request, letting your host app check permissions, query live APIs or databases, and return the result for a second pass. Because one lookup requires at least two model round-trips and 50-plus upfront MCP schemas consume roughly 72,000 tokens, on-demand search and strict enums boost accuracy.
- sources for the numbers: structured JSON request and host application execution (TL;DR bullets 1-2; `## The request slip handoff`), `At least 2 passes` per single lookup (`## The request slip handoff` table; Step 4), `50+` MCP tool definitions consuming `roughly 72,000 tokens` upfront (TL;DR bullet 3; `## Permissions and patience`), on-demand tool search and `enum` schema accuracy boost (`## Permissions and patience`).

### 2. ai-workflows-vs-ai-agents-explained
- track: basics | words: 68 | leads with: 99% per-step -> 90.4% (10 steps) & 77.8% (25 steps) / 10x-20x cost
- paragraph:
> AI workflows execute developer-defined code paths like prompt chaining and routing with fixed model calls, whereas AI agents let the model choose its own next tool inside an open loop. Even at 99% per-step accuracy, compounding errors drop 10-step agents to 90.4% reliability and 25-step loops to 77.8% while costing 10x to 20x more—so use workflows whenever steps are predictable, reserving bounded agents for test-verified coding or research.
- sources for the numbers: predefined code paths, prompt chaining, routing vs dynamic loop (TL;DR bullet 1; `## Agent-washing`), `99 percent` per-step accuracy, `90.4 percent` (`10` steps), `77.8 percent` (`25` steps), `10x to 20x` cost (`## The price of freedom`; TL;DR bullet 3), flowchart predictability and unit-tested coding (`## The flowchart test`; TL;DR bullet 4).

### 3. byte-pair-encoding-explained-simple
- track: basics | words: 65 | leads with: 4x shorter sequences (16x compute cut) / token 101830 / 8.25% to >90% addition
- paragraph:
> Language models never see raw letters or digits because Byte Pair Encoding compresses text into integer subword tokens, shrinking sequences 4x to cut quadratic attention compute 16x. In OpenAI's 200,000-token GPT-4o vocabulary, a space-prefixed strawberry collapses into single integer 101830 with zero r-letter tokens exposed, while left-to-right 3-digit slicing misaligns place values and drops multi-digit addition to 8.25% before comma formatting restores accuracy above 90%.
- sources for the numbers: `4x` sequence reduction and `16x` quadratic attention savings (`## First Principles`), `200,000` tokens in GPT-4o `o200k_base`, `" strawberry"` -> `[101830]`, missing `"r"` token (`## Tracing "strawberry"`; TL;DR bullet 2), `8.25%` L2R addition accuracy and `above 90%` (`89.5% to 94.2%`) with commas (TL;DR bullet 4; `## Why Left-to-Right Tokenization Breaks Elementary Arithmetic`).

### 4. context-rot-lost-in-the-middle-explained
- track: basics | words: 66 | leads with: 100% softmax budget / 18 models, 194,480 calls (~300 vs ~113K) / 22-pt drop (75.8% to 53.8%)
- paragraph:
> Softmax attention splits a fixed 100% weight budget across every input token, so long prompts dilute middle facts while anchoring focus on opening instructions and recent text. Across 18 frontier models and 194,480 calls, Chroma found accuracy fell steadily with length—beating 113,000-token histories with 300-token snippets—matching Liu et al.'s 22-point drop from 75.8% at position 1 to 53.8% at position 10, below the 56.1% closed-book baseline.
- sources for the numbers: `100%` softmax attention budget (`## The U-Shaped Blind Spot`), `18` frontier models, `194,480` API calls, `~300-token` prompt vs `~113,000-token` history (TL;DR bullets 1 & 4; `### What Chroma Found`), `22` percentage points (`75.8%` at position 1 to `53.8%` at position 10) and `56.1%` closed-book baseline (TL;DR bullets 2-3; `## The U-Shaped Blind Spot` table).

### 5. context-window-fixed-desk-ai-memory
- track: basics | words: 65 | leads with: stateless re-send / ~77,000 tool+system tokens / 128,000-token (~96,000-word) overflow
- paragraph:
> Chatbots are stateless between replies and re-send the entire conversation inside one shared context window alongside hidden system prompts, files, tool schemas (roughly 77,000 tokens for 50-plus MCP tools), and reasoning output. Even a 128,000-token window (roughly 96,000 words) eventually fills up or hits compaction, forcing the app to drop or summarize oldest turns at the top—erasing your opening instructions first—while long histories blur attention.
- sources for the numbers: stateless multi-turn re-send and shared budget (TL;DR bullets 1-2; `## The hidden re-send loop`), `roughly 77,000 tokens` for `50+` MCP tools + system prompt (`## The working desk analogy`; TL;DR bullet 2), `128,000` tokens / `~96,000` words (`## The working desk analogy` table; TL;DR bullet 3), front truncation/compaction dropping Message 1 (`## The hidden re-send loop` steps 3-4).

### 6. llm-quantization-explained-simply
- track: basics | words: 66 | leads with: ~70% compression / 16-bit (65,536) to 4-bit (16) across 32-weight blocks / 14.96 to 4.58 & 4.17 GiB / +0.1754 ppl & +41% speed
- paragraph:
> Quantization shrinks models roughly 70% by replacing 16-bit decimals (65,536 values) with 4-bit integers (16 buckets) scaled across 32-weight blocks so outliers do not crush normal weights, while K-quants promote sensitive layers to 6-bit. On Llama-3.1-8B, 4-bit medium compression cuts size from 14.96 GiB to 4.58 GiB (I-quants reach 4.17 GiB), adds just 0.1754 perplexity, and speeds generation 41% over 8-bit to 71.93 tokens per second.
- sources for the numbers: `65,536` (`16-bit`) vs `16` buckets (`4-bit`), `32` weights per block (`## Precision Rounding in Plain English`), `6 bits` on sensitive tensors (`## Decoding GGUF Filenames`), `14.96 GiB` to `4.58 GiB` (`69.4%` cut) and `4.17 GiB` (`IQ4_XS`), `+0.1754` perplexity, `41%` speed boost (`71.93` vs `50.93 tokens/sec`) (TL;DR bullets 2-4; `## Decoding GGUF Filenames` table).

### 7. llm-temperature-and-top-p-explained
- track: basics | words: 66 | leads with: softmax logit scaling / T=0.2 (99.33%) vs T=1.0 (64.11%) vs T=2.0 (43.87%, 8x tail) / top-p tail truncation
- paragraph:
> Adjusting temperature divides every raw vocabulary logit by T inside softmax before sampling: dropping T to 0.2 sharpens a 64.11% top token to 99.33%, whereas T=2.0 flattens it to 43.87% and boosts an off-topic tail word eightfold from 0.43% to 3.60%. Top-p then sorts probabilities descending and truncates the tail once cumulative mass hits threshold p, pruning noisy words while providers advise adjusting only one dial.
- sources for the numbers: `z_i / T` softmax scaling (TL;DR bullet 2; `## The probability curve`), `T=0.2` (`99.33%`), `T=1.0` (`64.11%`), `T=2.0` (`43.87%`), `"purple"` `eightfold` jump from `0.43%` to `3.60%` (`## The probability curve` table & prose), `top_p` descending cumulative cutoff and provider warning against tuning both (TL;DR bullets 3-4; `## Trimming the long tail`).

### 8. lora-adapters-explained-freezing-base-weights
- track: basics | words: 63 | leads with: 1M to 8,000 weights (99.2% cut) / GPT-3 175B 10,000x params & 3x VRAM / zero extra latency
- paragraph:
> LoRA keeps a pre-trained model's base weights frozen in read-only memory and trains only two thin low-rank matrices (A and B) whose product supplies the update. Replacing a 1,000-by-1,000 grid of 1,000,000 weights with rank-4 strips trains only 8,000 weights (cutting parameters 99.2%) and slashed GPT-3 175B trainable parameters 10,000x and GPU memory 3x while merging back afterward with zero extra inference latency.
- sources for the numbers: frozen base weights and `A`/`B` low-rank strips (`## Sticky notes on an encyclopedia`; `## Shrinking millions into thousands`), `1,000 x 1,000` (`1,000,000`) vs rank `4` (`8,000`, `99.2 percent`) (TL;DR bullet 3; `## Shrinking millions into thousands`), GPT-3 175B `10,000x` trainable parameters and `3x` GPU memory (TL;DR bullet 2), `zero extra latency` after `merge_and_unload()` (TL;DR bullet 4; `## Shrinking millions into thousands`).

### 9. mixture-of-experts-explained-simple
- track: basics | words: 66 | leads with: 2-8 active experts (3%-11% weights) / LongCat-2.5 1.6T (~48B, 3.0%) / Qwen3-30B-A3B 9.7x less math
- paragraph:
> Mixture of Experts models outrun smaller dense models because a lightweight router activates only 2 to 8 specialist subnetworks—often 3% to 11% of total weights—for each token instead of multiplying every parameter on every word. LongCat-2.5 stores 1.6 trillion weights yet computes roughly 48B (3.0%) per token, and Qwen3-30B-A3B activates 3.3B of 30.5B (9.7x less math than 32B dense), though all weights must stay in VRAM.
- sources for the numbers: `2 to 8` experts (TL;DR bullet 1), `3% to 11%` active weights (`## The Parameter Paradox`), `LongCat-2.5` `1.6 trillion` total / `~48B` (`3.0%`) active (TL;DR bullet 2; `## The Parameter Paradox` table), `Qwen3-30B-A3B` `3.3B` / `30.5B`, `9.7x` reduction vs `32B` dense, and full VRAM residency (`## Fast Compute, Heavy Memory`; TL;DR bullet 4).

### 10. model-distillation-teacher-student-soft-labels
- track: basics | words: 61 | leads with: soft probability spread & CoT / Hinton 2015 dark knowledge (0.30, 0.20 vs 0.005) / 7B vs 70B
- paragraph:
> Model distillation trains a separate compact student network to imitate a massive teacher's temperature-softened probability spread and step-by-step reasoning traces rather than binary right-or-wrong labels. Those runner-up scores—Hinton's 2015 dark knowledge, like 0.30 dog and 0.20 cat versus 0.005 car—teach similarity structure rapidly, allowing 7B students to match much of a 70B teacher's skills while inheriting its biases and subliminal traits.
- sources for the numbers: separate student network, soft labels, and reasoning traces (TL;DR bullets 1-2; `## Teacher, student, and dark knowledge`), Hinton `2015`, `dark knowledge`, `0.30` dog, `0.20` cat, `0.005` car (TL;DR bullet 2; `## Teacher, student, and dark knowledge`), `7B` student vs `70B` teacher (`## Distillation vs. quantization`; `## The inherited flaw`), inherited biases and subliminal traits (TL;DR bullet 4; `## The inherited flaw`).

### 11. positional-encoding-rope-word-order-explained
- track: basics | words: 68 | leads with: RoPE clock-hand rotation / -1.0 to +1.0 vectors / m-n relative distance / 9.393 to 8.784 perplexity (1%-3% overhead)
- paragraph:
> Transformers read every token in parallel, so modern models stamp order using Rotary Positional Embeddings (RoPE) instead of raw counting numbers that would overwhelm -1.0 to +1.0 meaning vectors. RoPE rotates 2D vector pairs like multi-speed clock hands by position angle, preserving vector magnitude so attention dot products track only relative spacing (m - n), cutting 1.5B Pile perplexity from 9.393 to 8.784 with 1 to 3% overhead.
- sources for the numbers: parallel reading (`## The Scrabble bag problem`), `-1.0` to `+1.0` meaning vectors (`## Why counting 1, 2, 3 fails`), 2D clock-hand rotation, magnitude preservation, `m - n` relative distance (`## Clock hands on every word`; TL;DR bullet 4), `1.5B` Pile perplexity `9.393` to `8.784` and `1 to 3 percent` fused overhead (TL;DR bullet 4; `## Clock hands on every word`).

### 12. query-key-value-attention-explained-simply
- track: basics | words: 67 | leads with: Q/K/V symmetry break / sqrt(64)=8 prevents 70x gradient collapse (0.245 to 0.0035) / 8 heads 24.9 to 25.8 BLEU
- paragraph:
> Inside self-attention, every token splits into three vectors to break dot-product symmetry: a Query searches for context, a Key advertises what each token offers, and a Value supplies the payload copied forward. Dividing Query-Key dot products by sqrt(64) = 8 before softmax prevents gradients from collapsing 70x (from 0.245 to 0.0035), while splitting 512 dimensions into 8 parallel 64-number heads lifts translation BLEU from 24.9 to 25.8.
- sources for the numbers: dot-product symmetry trap (`## The Three-Vector Puzzle`), Query/Key/Value roles (`## The Card Catalog Metaphor`; TL;DR bullet 2), `sqrt(64) = 8`, `70 times` gradient collapse (`0.245` vs `0.0035`) (TL;DR bullet 4; `### Why Dividing by sqrt(d_k)`), `512` dimensions, `8` heads of `64` dims, `24.9` to `25.8` BLEU (TL;DR bullet 5; `## Bringing It Together` table).

### 13. rag-chunking-size-overlap-ai
- track: basics | words: 65 | leads with: 2,500-token soup vs 43-token fragments (91.9% recall, 54% acc) / 512t recursive 69% on 905,746 tokens / 10%-20% vs 50% (1.4% IoU)
- paragraph:
> RAG assistants miss obvious PDF facts when naive splitting severs rules from exceptions, strips parent headings, or packs 2,500-plus tokens into diluted topic soup—while tiny 43-token fragments hit 91.9% recall yet drop to 54% answer accuracy from missing context. Across 50 papers (905,746 tokens), recursive 512-token chunks led at 69% accuracy, and 10 to 20% overlap keeps boundary sentences whole without 50%-overlap's 1.4% token-efficiency bloat.
- sources for the numbers: severed rules and missing headings (`## The Scissors Problem`; `## The Starter Playbook`), `2,500` tokens context cliff (TL;DR bullet 4; `## Too Small vs. Too Big`), `43`-token fragments, `91.9%` recall, `54%` accuracy, `50` papers, `905,746` tokens, `512`-token recursive `69%` accuracy (TL;DR bullets 2-3; `## Too Small vs. Too Big`), `10 to 20%` overlap and `50%` overlap `1.4%` IoU (TL;DR bullets 2 & 5).

### 14. rag-vs-fine-tuning-explained
- track: basics | words: 67 | leads with: 5-second update vs lossy weights / Ovadia 7B RAG win / 500-2,000 examples / +5 pts on +6 pts
- paragraph:
> Use RAG whenever your assistant needs changing, private, or citable document facts—updating a policy takes five seconds in a search index, whereas weights are lossy compression that cannot link sources or enforce permissions. Ovadia et al. proved RAG beats unsupervised fine-tuning across 7B knowledge-injection tests; reserve fine-tuning (500 to 2,000 examples) for tone, schema, or domain reasoning, where adding RAG adds 5 points over fine-tuning's 6-point gain.
- sources for the numbers: `5 seconds` index update, citations, permissions (`## Facts, Tone, and Budget` table; `### Worked Example`), lossy compression (`## The 50,000 USD Mistake`), Ovadia et al. 7B study (TL;DR bullet 2; `## The 50,000 USD Mistake`), `500 to 2,000` examples (`## The Five-Question Rule`), `over 6` and `another 5 percentage points` in Balaguer et al. (TL;DR bullet 4; `### When Does Combining Both`).

### 15. rlhf-explained-pretraining-sft-reward-models
- track: basics | words: 68 | leads with: SFT + RLHF reward model / <2% compute lets 1.3B beat 175B GPT-3 / sycophancy
- paragraph:
> Raw pre-trained models act like autocomplete because next-token training on trillions of words never teaches assistant manners. Two post-training stages fix that: Supervised Fine-Tuning drills Q&A format on human demonstrations, and RLHF trains a reward model on pairwise human rankings so the assistant optimizes for helpfulness. In OpenAI's InstructGPT study, under 2% extra compute let a 1.3B aligned model beat 175B base GPT-3, though reward optimization introduces sycophancy.
- sources for the numbers: `Trillions of raw words` pre-training (`## The autocomplete surprise` table), SFT + RLHF reward model and pairwise rankings (TL;DR bullet 2; `## From library reader` & `## Taste-testing at scale`), `less than 2 percent` compute, `1.3B` InstructGPT vs `175B` GPT-3 (TL;DR bullet 3; `## Taste-testing at scale`), sycophancy (TL;DR bullet 4; `## The approval trap`).

### 16. system-prompts-vs-user-prompts-prompt-injection
- track: basics | words: 68 | leads with: single token stream / IH-Challenge 0.84 to 0.95 / 1% browser attack risk
- paragraph:
> System and developer prompts are hidden rules written before chat starts, while user prompts are visible requests inside those guardrails. Because LLMs read system rules, user messages, and webpages in one continuous token stream rather than separate memory, urgent or hidden text can hijack instructions. OpenAI's instruction-hierarchy training raised System-User conflict resistance from 0.84 to 0.95, yet Anthropic notes even 1% attack risk requires delimiters and least-privilege tools.
- sources for the numbers: hidden system/developer vs visible user (`## The invisible rulebook` table; TL;DR bullet 1), one continuous token stream (`## Stage directions on one page`; TL;DR bullet 2), `0.84` to `0.95` `System <> User Conflict` (TL;DR bullet 3; `## Stage directions on one page`), `1 percent` risk and delimiters / least-privilege tools (TL;DR bullet 4; `## Writing better system rules`).

### 17. vector-embeddings-explained-simple
- track: basics | words: 66 | leads with: 1,536-3,072 floats / cosine angle (-1.0 to 1.0) / <2ms HNSW / >0.94 negation trap
- paragraph:
> Vector embeddings encode meaning by training neural networks on how words co-occur across sentences, mapping text into 1,536- to 3,072-float spatial coordinates where related ideas cluster and align by direction rather than exact keyword overlap. Cosine similarity measures the angle between rays (-1.0 to 1.0) so length differences vanish over sub-2ms HNSW graphs, though exact SKUs and negations (>0.94 false similarity) still require hybrid BM25 fusion.
- sources for the numbers: `1,536` (`text-embedding-3-small`) and `3,072` (`text-embedding-3-large`) dims (TL;DR bullet 2; `## Words as GPS coordinates`), co-occurrence across sentences (`## The keyword trap`), cosine `-1.0` to `1.0` angle (`## Measuring angles not miles`), `under 2 ms` HNSW (`## From theory to daily life`), exact SKUs, `>0.94` negation similarity, and hybrid BM25 (`## From theory to daily life`).

### 18. what-a-context-window-is-and-why-it-fills-up
- track: basics | words: 63 | leads with: temporary notepad vs permanent training / earliest messages fall off front edge
- paragraph:
> A context window is the strict limit on how much active text a language model can hold in view per turn, functioning as temporary notepad memory rather than permanent training. Because neither pretraining nor fine-tuning records new chat facts into model weights, once a conversation outgrows that boundary, the earliest messages fall off the front edge and vanish from the model's active view.
- sources for the numbers: working memory / notepad vs pretraining and fine-tuning (`## What is a context window?`; `## Two Different Kinds of "Knowing"`; TL;DR bullets 1-3), earliest messages aging out past the limit (`## Where do words go when they fall off the edge?`; TL;DR bullet 4).

### 19. what-is-a-token-ai-billing
- track: basics | words: 66 | leads with: 5x output multiplier ($15 vs $3/MTok) / 3.5 chars/token / $0.018 (83% output) / 90% cache cut
- paragraph:
> On Claude 3.5 Sonnet, generating text costs five times more than reading it—$15 per million output tokens versus $3 per million input tokens—because producing new tokens sequentially demands more computation per step than absorbing your prompt. At roughly 3.5 English characters per token, a 1,000-token prompt and reply cost about $0.018 total, with 83% ($0.015) coming from output even as prompt caching discounts reread inputs 90%.
- sources for the numbers: `five times` (`$15` vs `$3` per million), sequential generation compute (`## You Pay Twice`), `3.5` English characters per token, `1,000`-token exchange `~$0.018`, `83%` (`$0.015`) from output (`## What does one email actually cost?`), `90%` caching discount (TL;DR bullets 3-6; `## The Discount That Rewards Repetition`).

### 20. why-ai-gives-different-answers-every-time
- track: basics | words: 63 | leads with: variable batching & non-associative float math / Qwen3-235B 1,000 runs -> 80 completions at token 103
- paragraph:
> Setting temperature to zero disables random sampling, yet hosted AI servers still bundle concurrent users into variable-sized batches that change floating-point addition order and flip near-tied next tokens. When Thinking Machines Lab ran 1,000 zero-temperature trials of Qwen3-235B, runs stayed identical for 102 tokens before splitting at token 103 into 80 distinct completions—while silent backend model updates add a second source of drift.
- sources for the numbers: variable batching and non-associative floating-point addition (`## The part most explanations skip`; TL;DR bullet 3), `Qwen3-235B` `1,000` times at temperature zero, `102` tokens, token `103` split, `80` distinct completions (`## Why does the answer still move`; TL;DR bullet 2), silent provider model updates (`## The other reason`; TL;DR bullet 5).

### 21. why-ai-hallucinates-next-token-exam
- track: basics | words: 65 | leads with: unlabeled pretraining & binary grading (1 vs 0) / SimpleQA 75% (o4-mini 1% abstain) vs 26% (52% abstain)
- paragraph:
> Next-token pretraining without true-or-false labels teaches language models exact citation grammar while forcing them to guess rare, arbitrary facts, and binary benchmark grading (1 point for right, 0 for abstaining) actively punishes saying I don't know. On OpenAI's SimpleQA test, o4-mini abstained just 1% of the time and posted a 75% hallucination rate, whereas abstaining 52% of the time let gpt-5-thinking-mini slash errors to 26%.
- sources for the numbers: unlabeled pretraining and citation grammar vs rare facts (`## One Word at a Time`; TL;DR bullet 3), binary grading `1` vs `0` (`## The Multiple-Choice Trap`; TL;DR bullet 4), `SimpleQA` `o4-mini` (`1%` abstention, `75%` error) vs `gpt-5-thinking-mini` (`52%` abstention, `26%` error) (TL;DR bullet 5; `## The Multiple-Choice Trap` table).

### 22. why-ai-hallucinates-trained-to-guess
- track: basics | words: 69 | leads with: 9 of 10 accuracy benchmarks / single-occurrence floor / 37.7% to 3.7% (0.40 SimpleQA)
- paragraph:
> Models invent confident specifics because 9 of 10 major benchmarks score raw accuracy alone—giving zero credit for admitting doubt—and a model's error floor on rare facts matches the share seen only once during training. Although GPT-5 reasoning cut no-web biography errors from GPT-4o's 37.7% to 3.7%, it still carries a 0.40 SimpleQA hallucination rate, meaning general assistants can reduce guessing through confidence-bar scoring and retrieval, yet never reach zero.
- sources for the numbers: `ten` cited benchmarks with only WildBench crediting uncertainty (`## The real reason: we grade models for guessing`), single-occurrence pretraining error floor (`## Why a bigger model didn't save you`; TL;DR bullet 3), GPT-4o `37.7%` vs GPT-5 `3.7%` and `0.40` SimpleQA rate (TL;DR bullet 4; `## Why a bigger model`), never zero (`## FAQ`; TL;DR bullet 5).

## Review checklist

- Verify every figure (token counts, quantization footprints, perplexity deltas, RAG recall/accuracy benchmarks, pricing rates, and hallucination rates) against the primary papers and documentation linked in each post before merging into the post body.
- Mirror any approved opener paragraph into the corresponding Notion page in Article Production so the Notion-to-GitHub sync does not overwrite or drift from the repo file.
- Confirm none of the opener sentences repeat an existing Executive TL;DR bullet verbatim or introduce markdown emphasis, links, or throat-clearing above the first `##` heading.
