# Opener drafts, batch 6 (2026-12)

These 13 opener paragraphs are proposals for review, drafted to sit directly between the closing `</div>` of `<div class="tldr">...</div>` and the first `##` heading for the first 13 remaining Bucket D `talks` posts sorted alphabetically by filename (`agent-memory-memgpt-kv-cache-memoryarena` through `openai-agent-stack-computer-use`; every selected file was verified to have 0 prose words between `</div>` and its first `##` heading). Every paragraph targets 35-70 words of plain text, leads with the headline outcome or verified number, and directly answers the post's frontmatter `question:` without duplicating a TL;DR bullet verbatim; no number may be invented, and every figure cited appears in the post body or its TL;DR.

### 1. agent-memory-memgpt-kv-cache-memoryarena
- track: talks | words: 66 | leads with: 94.4% vs 93.4% / MemoryArena loss / 80%-90% cache & 85% latency loss
- paragraph:
> External agent memory only beats a long context window once multi-session trajectories overflow effective limits; on Deep Memory Retrieval, a full-conversation GPT-4 Turbo baseline scored 94.4 percent against MemGPT's 93.4 percent, and memory agents scored worse than raw long context on MemoryArena. Meanwhile, mutating working-context prefixes invalidates KV caches on every edit, forfeiting 80 to 90 percent prompt-caching discounts and up to 85 percent latency cuts.
- sources for the numbers: `94.4 percent` full-conversation GPT-4 Turbo baseline and `93.4 percent` MemGPT (`## 3. What Was Claimed vs. What Benchmarks Prove`), MemoryArena raw long-context superiority (TL;DR bullet 5; `### [01:13:12] Memory Agents Underperform Long Context on MemoryArena`), working-context KV cache invalidation (TL;DR bullet 3; `### [00:48:58] Rewriting Working Context Invalidates the KV Cache`), `80 to 90 percent` prefill savings and `up to 85 percent` latency cuts (`## 3. What Was Claimed vs. What Benchmarks Prove`; `## 4. What This Changes for Applied Engineers`).

### 2. ai-agent-design-patterns-cs329z
- track: talks | words: 67 | leads with: +20% (CodeAct, 17 LLMs) / 4-tool Pi (#2) / 2.6x cost over 40 turns vs 5-10-turn blocks (90% cache)
- paragraph:
> Deterministic workflows, executable CodeAct scripts (boosting success rates up to 20 percent across 17 LLMs), and minimalist four-tool harnesses like Terminal-Bench runner-up Pi improve reliability, whereas unverified self-reflection degrades GSM8K and CommonsenseQA accuracy. Trimming old observations halves raw token costs, yet masking on every turn breaks prefix caches and costs 2.6x more over 40 turns; teams must mask in 5-to-10-turn blocks to keep 90 percent cache discounts.
- sources for the numbers: `up to 20 percent` and `17 LLMs` (`## 3. What Was Claimed vs. What Benchmarks Prove`; TL;DR bullet 3), `four` built-in tools and ranked `second` on Terminal-Bench (TL;DR bullet 5; `## 3.`), GSM8K and CommonsenseQA self-reflection drop (TL;DR bullet 2; `### [00:41:24]`), halves raw token cost (TL;DR bullet 4; `## 3.`), `2.6x` more over `40 turns` (`## 3.`), `5-to-10-turn` blocks and `90 percent` KV-cache discounts (TL;DR bullet 4; `## 4. What This Changes for Applied Engineers`).

### 3. ai-uncertainty-ghahramani-deepmind-podcast
- track: talks | words: 63 | leads with: 70% calibration (70 of 100) / 50+ member 15-day GenCast ensembles in 8 minutes on 1 TPU
- paragraph:
> Today's LLMs lack an explicit, stable estimate of what they know versus inherent randomness, causing them to stay overconfident on adversarial inputs or reverse answers under mild pushback. That gap breaks Ghahramani's 70% calibration yardstick—being right seventy times out of a hundred—unlike DeepMind's GenCast weather model, which builds uncertainty in via 50-plus-member 15-day ensembles generated in about 8 minutes on a single TPU.
- sources for the numbers: randomness vs knowledge holes and pushback reversals (TL;DR bullets 2-3; `## What is the argument?`), `70%` and `hundred` / `seventy` calibration yardstick (`## What does it mean for you?`), `15-day` ensemble of `more than 50` members in `about 8 minutes` on `a single TPU` (`## What holds up, and what should you watch?`).

### 4. better-data-for-ai-agents-cs329z
- track: talks | words: 70 | leads with: 1-7 of 8 rollouts / 13.9% vs 72.7% & 13.4% / 5,000 vs 8,000 / 28.57% to 0.56% / 3-4.5M Docker-hours
- paragraph:
> Only tasks solved 1 to 7 times across 8 rollouts produce active GRPO learning signal, leaving just 13.9 percent of unscreened pools usable because 72.7 percent always fail and 13.4 percent always pass. Screening out broken specs, masking noisy SFT steps, and monitoring rollouts let 5,000 filtered CodeMidas tasks beat 8,000 unfiltered ones while slashing reward hacking from 28.57 percent to 0.56 percent without wasting 3 to 4.5 million Docker-hours.
- sources for the numbers: `at least once but no more than seven times` on `eight rollouts` (`### [00:31:27] The Goldilocks Window for RL Gradient Signal`), `13.9 percent`, `72.7 percent`, and `13.4 percent` (TL;DR bullet 3; `## 3. What Was Claimed vs. What Benchmarks Prove`), `5,000` vs `8,000` CodeMidas tasks (`## 3.`), `28.57 percent` to `0.56 percent` reward-hacking cut (TL;DR bullet 4; `## 3.`), `3 to 4.5 million` Docker-hours (TL;DR bullet 5; `## 3.`).

### 5. bm25-to-agentic-rag-cs329z
- track: talks | words: 68 | leads with: 49% failure cut (5.7% to 2.9%) at USD 1.02/1M tokens / 6x-10x ColBERT vs 66.7% pooling / 20%-24% Search-R1
- paragraph:
> Pairing prompt-cached contextual embeddings with sparse BM25 via Reciprocal Rank Fusion cuts top-20 retrieval failures by 49 percent (from 5.7% to 2.9%) at roughly USD 1.02 per million document tokens while preserving exact numbers and SKUs. Keeping first-stage retrieval in single-vector bi-encoders avoids ColBERT's 6x to 10x storage bloat (or cuts vectors 66.7 percent via pooling), while RL-trained Search-R1 loops lift multi-hop QA by 20 to 24 percent.
- sources for the numbers: `49 percent`, `5.7%` to `2.9%`, `USD 1.02` per million document tokens, and `RRF` / exact numbers and SKUs (TL;DR bullets 2-3; `## 3. What Was Claimed vs. What Benchmarks Prove`; `## 4.`), `6x to 10x` storage footprint and `66.7 percent` vector cut via `pool_factor=3` (TL;DR bullet 4; `## 3.`), `20 to 24 percent` Search-R1 multi-hop QA boost (TL;DR bullet 5; `## 3.`).

### 6. code-with-claude-london-2026-routines-advisor
- track: talks | words: 69 | leads with: 5x lower cost (Eve Legal) / 40-turn quadratic scaling / 30% tokenizer growth / 20x-25x cache penalty
- paragraph:
> Anthropic's advisor tool beats single-model loops on long mechanical coding or research sessions—cutting Eve Legal's inference costs 5x by pairing a cheaper executor with Opus at hard forks—while private MCP tunnels securely bridge firewalled data into self-hosted sandboxes and webhook-driven routines automate PR fixes. Yet those patterns still require append-only prefixes and benchmarked effort tuning to avoid 40-turn quadratic scaling, 30% tokenizer inflation, and 20x to 25x cache-break penalties.
- sources for the numbers: `5x` (`five times lower cost`) at Eve Legal (TL;DR bullet 2; `[22:23] Splitting Execution from Advising for 5x Lower Cost`), private MCP tunnels and self-hosted sandboxes (TL;DR bullet 3; `[24:42]`), webhook-driven routines (TL;DR bullet 5; `[42:51]`), `40-turn` quadratic scaling, `30%` Claude 4.7+ tokenizer growth, and `20x to 25x` cache-break penalties (TL;DR bullet 4; `## 3. What Was Claimed vs. What Benchmarks Prove`).

### 7. dont-build-agents-build-skills
- track: talks | words: 63 | leads with: 15%-30% context consumed (95% idle) / <50 metadata tokens (up to 80% cut) / 350ms to 2,400ms TTFT
- paragraph:
> Anthropic is replacing custom agent scaffolding with file-based skills because static JSON schemas consume 15% to 30% of context budgets upfront and sit idle across 95% of steps. Progressive disclosure over bash and a filesystem loads under 50 metadata tokens initially (cutting baseline prompts up to 80%), provided teams pin cache breakpoints so runtime reads do not spike TTFT from 350ms to 2,400ms.
- sources for the numbers: `15% to 30%` context budget (TL;DR bullet 3), `95%` idle steps (`[03:36] The Context Poisoning of Traditional Tool Schemas`), `<50 tokens` metadata (TL;DR bullet 2), `up to 80%` baseline prompt token cut (`## What does this change for applied engineers?`), `350ms` to `2,400ms` TTFT cache-break spike (`## What was claimed, and what do benchmarks actually prove?`).

### 8. eeg-foundation-models-generalization-subject-identity
- track: talks | words: 66 | leads with: 5-9M vs 4K-1M params / 2.9-3.1 ratios at 240 labels / subject identity > task on 5 of 6 datasets
- paragraph:
> Under frozen-backbone, few-label, and channel-drop tests, 5-to-9-million-parameter EEG foundation models beat supervised baselines of 4,000 to a million parameters only on long-context clinical tasks, reaching sample-efficiency ratios of 2.9 to 3.1 at 240 labels. On four short-window tasks and stripped channels, they match or trail small CNNs, while linear probes decode subject identity from aperiodic 1/f features better than the task on five of six datasets.
- sources for the numbers: `5-to-9-million-parameter` foundation models and `4,000` to `about a million` supervised baselines (TL;DR bullet 2; `## What do the numbers say?`), `2.9 to 3.1` sample-efficiency ratios at `240` training examples (TL;DR bullet 3; `## What do the numbers say?`), `four` short-window datasets and channel drops (`## What do the numbers say?`), `five of the six` datasets and `1/f` aperiodic features (TL;DR bullet 5; `## What do the embeddings actually encode?`).

### 9. eu-ai-act-timeline-chatgpt-kratsios
- track: talks | words: 67 | leads with: Nov 30, 2022 (ChatGPT) vs Dec 8, 2023 (EU deal) & mid-2024 / 70%-30% vs 67%-21% NSF
- paragraph:
> No: ChatGPT launched on November 30, 2022, whereas EU negotiators did not reach political agreement on the AI Act until December 8, 2023—more than a year later—before it entered into force in mid-2024. While the initial 2021 Commission draft predated ChatGPT, the final law was rewritten specifically to cover general-purpose AI models, and Kratsios's 70%-to-30% federal R&D shift also misses NSF's 67%-to-21% record by nearly 10 points.
- sources for the numbers: `November 30, 2022`, `December 8, 2023`, `mid-2024`, and `2021` Commission proposal (TL;DR bullet 2; `## What holds up, and what doesn't?`), `70%` to `30%` vs `67%` to `21%` NSF share and `close to 10 points` (TL;DR bullet 6; `## What holds up, and what doesn't?`).

### 10. garry-tan-gstack-thin-harness-skills
- track: talks | words: 67 | leads with: 2,000ms-3,000ms MCP vs <100ms CLI / 10-15 worktrees (50 PRs/day) / 12-18 GB RAM & USD 500-1,000/mo
- paragraph:
> Garry Tan dropped browser MCP tools because DOM bloat added 2,000ms to 3,000ms lag per click, whereas a local Playwright CLI cuts action latency below 100ms. Pairing modular skills with 10 to 15 parallel git worktrees lets solo builders ship up to 50 PRs daily, though 15 Chromium sessions consume 12 to 18 gigabytes RAM, exhaust 400,000 TPM limits, and cost USD 500 to USD 1,000 monthly.
- sources for the numbers: `2,000ms to 3,000ms` MCP lag (TL;DR bullet 3; `[18:26]`), `sub-100ms` Playwright CLI latency (`[18:26] The Latency Failure of Browser MCP Servers`), `10 to 15` concurrent git worktrees and `up to 50` PRs daily (TL;DR bullet 4; `[19:38]`), `15` browser agents using `12 to 18 gigabytes` of RAM, `400,000 TPM` Tier-4 limit, and `USD 500 to USD 1,000` monthly inference cost (`## 3. What Was Claimed vs. What Benchmarks Prove`).

### 11. handshake-ai-rl-environments-frontier-data
- track: talks | words: 68 | leads with: USD 200-2,000 per task vs USD 2,400 GPU rollouts / 20-file (95%=100% wrong) / USD 10B to 100B / 89%-93% cache
- paragraph:
> Labs pay USD 200 to USD 2,000 per expert RL environment because templatized synthetic data triggers model collapse and GPU rollouts burn roughly USD 2,400 per task, making sub-USD 500 tasks with weak graders costlier overall. Knowledge work lacks binary tests across 20-file sandboxes where 95% right equals 100% wrong, driving a USD 10B market toward USD 100B alongside Goldilocks filtering and 89% to 93% cache hit rates.
- sources for the numbers: `USD 200 to USD 2,000` per task, `roughly USD 2,400` GPU rollouts, and `under USD 500` tasks (TL;DR bullet 4; `## 3. What Was Claimed vs. What Benchmarks Prove`), `20` files (`20+`) and `95% right` = `100% wrong` (TL;DR bullet 2; `[00:10]`; `[08:35]`), `USD 10B` to `USD 100B` market (TL;DR bullet 1; `[02:41:01]`), `89% to 93%` prompt-cache hit rates (`## 3.`).

### 12. musk-yc-ai-startup-school-talk
- track: talks | words: 63 | leads with: June 2025 ("this year"/"next year") / 10-20% doom vs 80-90% / 100,000 H100s in 6 vs 18-24 months
- paragraph:
> At YC's June 2025 Startup School, Elon Musk predicted digital superintelligence "this year" or "next year for sure," putting human annihilation odds at 10 to 20%—reframed as an 80 to 90% chance of a great outcome. Calling truth-seeking his core safety mechanism, he linked that race to standing up 100,000 H100s in six months instead of 18 to 24 months without independent verification.
- sources for the numbers: `June 2025`, `"this year"` / `"next year for sure"` (TL;DR bullet 1; `## When does Musk expect superintelligence?`), `10 to 20%` annihilation vs `80 to 90%` great outcome (TL;DR bullet 2; `## When does Musk expect superintelligence?`), truth-seeking safety thesis (`## Truth as a Safety Mechanism`), `100,000 H100` chips in `six` months vs `18 to 24 months` and no independent verification (TL;DR bullet 3; `## How did xAI build Memphis in six months?`).

### 13. openai-agent-stack-computer-use
- track: talks | words: 69 | leads with: 1,600 vision tokens / 8x faster & up to 70% token cut / 12h cache (80% cut) / 25,000-40,000 tree tokens (>500ms TTFT)
- paragraph:
> Screenshot loops burn 1,600 vision tokens per frame and compound roundtrip latency across single-click turns, whereas pairing OS accessibility trees with multi-action JavaScript runs up to eight times faster than humans and cuts token ingestion costs up to 70%. Bi-directional websockets enable mid-turn steering and 12-hour KV-cache guarantees cut input fees up to 80%, though full enterprise trees still emit 25,000 to 40,000 tokens and push TTFT past 500ms.
- sources for the numbers: `1,600` vision tokens per frame (TL;DR bullet 3; `## What was claimed, and what do benchmarks actually prove?`), `eight times` faster (`## What is the core argument?`), `up to 70%` token ingestion cut (`## What does this change for applied engineers?`), `12-hour` KV-cache guarantees and `up to 80%` fee cut (TL;DR bullet 5; `[34:35]`), `25,000 to 40,000` text tokens and `past 500ms` TTFT (`## What was claimed, and what do benchmarks actually prove?`).

## Review checklist

- Verify every figure (paper accuracies, cache-break multipliers, benchmark pass ratios, latency percentiles, API costs, and talk timeline dates) against the primary talks and papers linked in each post before merging into the post body.
- Mirror any approved opener paragraph into the corresponding Notion page in Article Production so the Notion-to-GitHub sync does not overwrite or drift from the repo file.
- Confirm none of the opener sentences repeat an existing Executive TL;DR bullet verbatim or introduce markdown emphasis, links, or throat-clearing above the first `##` heading.
