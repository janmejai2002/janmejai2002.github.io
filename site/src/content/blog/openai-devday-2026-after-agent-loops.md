---
title: 'OpenAI DevDay 2026: What Replaces Loops in Agentic Architecture'
description: 'OpenAI ran 10,000 agents for 130B output tokens on Navier-Stokes, while training compaction and persistence straight into model weights.'
pubDate: 2026-12-19
publishedAt: '2026-12-19T08:42:38.723Z'
track: talks
question: 'What replaces hand-coded agent loops when models learn compaction, persistence, and multi-agent coordination natively?'
heroImage: '../../assets/art/openai-devday-2026-after-agent-loops-light.webp'
heroImageDark: '../../assets/art/openai-devday-2026-after-agent-loops-dark.webp'
heroAlt: 'A dashed outer ring around a solid ink core on the left transitions to a flat hub-and-node coordination mesh on the right with three concentric tier arcs and one detached angled gate interrupting a lower branch.'
readingTime: '7 min read'
notionId: '43bced67-050a-8132-b75f-db1f28dc9823'
---
<div class="tldr">

## Executive TL;DR

- OpenAI co-designed and trained `Codex` inside a minimal open-source harness (`github.com/openai/codex`), baking context compaction and multi-turn persistence directly into `GPT-5.6` and `GPT-6` weights instead of relying on outer `continue` loops ([DevDay 2026 Talk](https://www.youtube.com/watch?v=nAubbmlhPfI), [openai/codex](https://github.com/openai/codex)).
- Server-side compaction in the Responses API compresses overflowing context into encrypted state items via `compact_threshold`, letting a single agent run across multiple context windows without losing its goal ([OpenAI Compaction Docs](https://developers.openai.com/api/docs/guides/compaction)).
- OpenAI's DX team cautions that extra rules between agents create a "middle management tax" where teams stall awaiting fake hierarchy approvals, and advises starting with one agent plus a compact work log ([DevDay 2026 Talk](https://www.youtube.com/watch?v=nAubbmlhPfI)).
- At extreme scale, OpenAI reported running roughly `10,000` concurrent agents across `2.7 million` messages and `130 billion` output tokens over `88` hours on Navier-Stokes ([OpenAI Navier-Stokes](https://openai.com/index/navier-stokes-solution/), [Priority Controversy](https://en.wikipedia.org/wiki/Navier%E2%80%93Stokes_priority_controversy)).
- At December 2026 API rates, `130 billion` output tokens would cost `USD 65,000` on `GPT-6 Luna` (`USD 0.50/M`), `USD 1.30M` on `GPT-6.2 Sol` (`USD 10/M`), or `USD 5.20M` on `GPT-6.3 Astra` (`USD 40/M`), a `100x` spread versus `GPT-6 Astra` (`USD 50/M`) that makes effort scaling critical ([BenchLM OpenAI Pricing](https://benchlm.ai/openai/api-pricing), [Maxim AI Pricing](https://www.getmaxim.ai/articles/openai-api-pricing/)).

</div>

## 1. The Core Argument in Three Sentences

Because frontier models are now trained inside the same minimal harness they run in, habits that once required brittle outer-loop scaffolding (compaction, persistence across turns, and knowing when to stop) are moving directly into model weights. Moving beyond a single loop into multi-agent teams unlocks parallel work and effort scaling across cheaper and stronger tiers, yet rigid coordination rules introduce a middle-management tax that wastes tokens and stalls execution. Engineers should default to one persistent agent with a compact work log, delegate across model tiers selectively, and treat every workflow pattern as temporary because model updates quickly absorb today's best practices.

## 2. Five Timestamped Inflection Points

- **[06:20] Native compaction trained into the weights:** Describing how `Codex` runs past a single context window, Raj explains the shift from prompt-level summarization to joint training: "What's really special in codeex itself is we actually train this idea of compaction into the model So the model understands what it means to be compacted It understands what it means to work forward from a compacted state." When the Responses API calls compaction under the hood, the model knows what information to preserve and how to resume cleanly afterward. That eliminates the cliff where long-horizon coding tasks collapse once tool outputs fill the context window.
- **[09:30] Persistence eliminates the outer loop:** After recalling how early users queued repeated `continue` prompts and shipped external `Ralph` loops and `-goal` flags to keep agents from quitting early, Raj points to `GPT-5.6` as the turning point: "with GBT56 that was our really big unlock We train persistence into the model itself The model could understand what useful steps meant it could check its own work and it wouldn't need another set of continues." As persistence moves into weights, external retry loops shift from mandatory crutches to occasional safety nets. Teams that keep heavy outer-loop orchestration pay extra latency and token overhead for nudges the model already generates internally.
- **[13:20] Effort scaling across Sol, Astra, and Luna:** Handing off to Eric from OpenAI's DX team, the talk frames multi-agent routing as a cost-and-quality dial rather than a static model choice: "With the right skill you can have Soul ask Astra for help when needed to spend a few turns iterating on a test failure and focus on the difficult part while keeping Soul in charge of the integration All the while Luna agents can be handed simpler supporting tasks that don't need as much attention from Soul." Eric adds honestly that even `Astra` cannot always predict the cheapest winning model, so this skill mainly removes developer guesswork. In practice, delegating routine chores down to `Luna` protects budget margins without abandoning frontier reasoning on hard bugs.
- **[17:40] The middle management tax:** Warning against over-engineered org charts of agents, Eric flags a real behavioral failure mode: "While agents love to collaborate every time you make a new rule about how they're supposed to work together they can start to stall out as they seek approval through madeup hierarchies I call this the middle management tax." Adding procedural approval chains turns autonomous sub-agents into hesitant bureaucracies that burn tokens waiting for permission. Keeping team topologies flat (one agent by default, a tightly bounded pair when two systems co-evolve, or a thin thread manager) preserves throughput and predictability.
- **[20:10] Ten thousand agents on Navier-Stokes:** Closing with what comes after small teams, Raj cites OpenAI's math run: "we found a solution with 10,000 agents working together Across the full effort there were 2.7 million messages and about 130 billion output tokens." Rather than having every agent duplicate the same derivation, OpenAI split work into diverse "agent teams" that exchanged findings across groups and pivoted collectively once a promising unforced Euler lead emerged. That architecture shows coordination, not raw context length, becoming the dominant scaling axis for research workloads.

## 3. What Was Claimed vs. What Benchmarks Prove

Several engineering claims in the DevDay talk check out cleanly against OpenAI's own repositories and documentation, while the Navier-Stokes economics and credit claims carry sharp caveats when verified externally.

| Claim from Talk | External Verification | Verdict |
| --- | --- | --- |
| `Codex` harness is minimal and open source | Apache-2.0 Rust repo, `139k` stars, `22k` forks ([openai/codex](https://github.com/openai/codex)) | Confirmed |
| Responses API supports native compaction | Server-side `context_management` with `compact_threshold` ([OpenAI Docs](https://developers.openai.com/api/docs/guides/compaction)) | Confirmed |
| `10,000` agents, `2.7M` messages, `130B` tokens | Exact figures in OpenAI's Sep 8 post (`88` hours, `166`-page paper) ([OpenAI](https://openai.com/index/navier-stokes-solution/)) | Confirmed figures, disputed credit |
| Effort scaling cuts decision fatigue across tiers | `100x` price gap: `USD 0.50/M` (`Luna`) vs `USD 50/M` (`Astra`) ([BenchLM](https://benchlm.ai/openai/api-pricing)) | Confirmed economically |
| Compaction preserves goals across long steers | Encrypted state items carry prior context, still drift without a work log ([OpenRouter](https://openrouter.ai/docs/api_reference/responses/compaction)) | Confirmed with workaround |

Three concrete checks matter for teams budgeting or replicating these patterns:

1. **The `130 billion` output-token run is far outside normal SaaS budgets.** Multiplying `130,000` million output tokens by verified December 2026 standard API rates shows how steep flat multi-agent scaling gets: `USD 65,000` on `GPT-6 Luna` (`USD 0.50/M`), `USD 1.30M` on `GPT-6.1`/`6.2 Sol` (`USD 10/M`), `USD 5.20M` on `GPT-6.2`/`6.3 Astra` (`USD 40/M`), and `USD 6.50M` on `GPT-6 Astra` (`USD 50/M`) ([BenchLM OpenAI Pricing](https://benchlm.ai/openai/api-pricing)). Even with Batch API halving rates, a single `Sol`-class run would consume `USD 650,000`. Output tokens cost `5x` uncached input tokens across every `GPT-6` tier, and once prompts hit cache (`5%`–`10%` of input rate), output accounts for roughly `69%` of a typical cached `GPT-6.1 Sol` bill ([Maxim AI Pricing](https://www.getmaxim.ai/articles/openai-api-pricing/)).
1. **Navier-Stokes proof verification does not erase the credit and framing dispute.** OpenAI's `88`-hour run generated a `166`-page paper with a Lean formalization, yet external records note an active priority dispute with mathematicians Buckmaster and Alpöge and a September 11 declaration signed by `28` Fields Medalists criticizing AI labs for treating open math problems as benchmarks ([Priority Controversy](https://en.wikipedia.org/wiki/Navier%E2%80%93Stokes_priority_controversy)). OpenAI researcher Noam Brown also confirmed electricity costs alone ran into the millions of dollars. For applied engineers, the transferable lesson is the parallel team-diversity mechanism, not copying a brute-force token budget.
1. **Server-side compaction is tied to the Responses API format.** The OpenAI compaction guide triggers server-side compression automatically when input crosses `compact_threshold`, returning an encrypted compaction object to pass into the next turn ([OpenAI Compaction Docs](https://developers.openai.com/api/docs/guides/compaction)). However, providers translating requests into Chat Completions or Anthropic Messages drop the `context_management` field entirely ([OpenRouter Compaction Reference](https://openrouter.ai/docs/api_reference/responses/compaction)). Multi-provider setups cannot assume compaction behaves identically across endpoints without testing.

## 4. What This Changes for Applied Engineers

1. **Delete redundant outer-loop nudges when upgrading models.** Audit existing `continue` loops, step counters, and external goal wrappers whenever you move to a newer model generation. Keep hard safety timeouts and verification gates, while dropping brittle prompt-level retries that now fight the model's trained persistence.
1. **Default to one agent, then add a compact work log before adding teammates.** Ask a single long-running agent to maintain a tight rolling state file covering the overall goal, active workstreams, and how your latest steer changes both. That prevents drift after three or four compaction cycles without bloating token spend into an append-only failure diary.
1. **Route subtasks by tier explicitly using a thin coordinator skill.** Keep your integration agent on a mid-tier model (`GPT-6.2 Sol` at `USD 2/USD 10` per million), escalate stuck test loops to `Astra` (`USD 8/USD 40`), and push repetitive boilerplate or lint passes to `Luna` (`USD 0.10/USD 0.50`). Because output tokens dominate cached bills, tiering beats prompt tweaking for controlling unit costs ([Maxim AI Pricing](https://www.getmaxim.ai/articles/openai-api-pricing/)).
1. **Keep multi-agent rules flat to avoid the middle-management tax.** Define clean input/output contracts and stopping boundaries when pairing two agents (such as a capture agent and a decoder agent), and avoid multi-layer approval chains. Review team topologies once per quarter because today's orchestration trick often becomes a built-in model feature within months.

## Sources

- [What Comes After Loops?: Deep Dive Into Agentic Architecture | DevDay 2026](https://www.youtube.com/watch?v=nAubbmlhPfI): Primary talk (OpenAI, November 11, 2026) featuring Raj (Applied AI Engineering) and Eric (DX Team).
- [On the Navier–Stokes Millennium Prize Problem - OpenAI](https://openai.com/index/navier-stokes-solution/): Official announcement citing `10,000` concurrent agents, `2.7 million` messages, and `130 billion` output tokens.
- [Navier–Stokes priority controversy - Wikipedia](https://en.wikipedia.org/wiki/Navier%E2%80%93Stokes_priority_controversy): Summary of the `88`-hour run, Lean formalization, `28` Fields Medalists' declaration, and priority dispute.
- [Compaction | OpenAI API](https://developers.openai.com/api/docs/guides/compaction): Official documentation for Responses API server-side compaction via `compact_threshold`.
- [GitHub - openai/codex](https://github.com/openai/codex): Open-source Apache-2.0 Rust terminal coding agent harness (`139k` stars, `22k` forks).
- [OpenAI API Pricing (December 2026) | BenchLM.ai](https://benchlm.ai/openai/api-pricing): Standard and batch token rates for `GPT-6.3 Astra`, `GPT-6.2 Sol`, `GPT-6 Astra`, and `GPT-6 Luna`.
- [OpenAI API Pricing in 2026 | Maxim AI](https://www.getmaxim.ai/articles/openai-api-pricing/): Analysis of `5x` output-to-input ratios, caching discounts, and cached bill composition (`69%` output on `GPT-6.1 Sol`).
- [Responses API Compaction | OpenRouter Docs](https://openrouter.ai/docs/api_reference/responses/compaction): API behavior note showing encrypted compaction items and non-Responses provider drop behavior.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Single-loop agent execution gives way to flat, tiered coordination as models absorb persistence and compaction natively, while unrestrained hierarchy stalls the team.
- Geometry: On the left, a single dashed outer-loop ring with an inner solid `ink` circle represents the shift from external loop nudging to native persistence; on the right, a central `ink` coordinator hub connects outward to three concentric model-tier arcs (`Luna`, `Sol`, `Astra` represented purely by stroke weight and radius) and four parallel `hanko` team nodes sharing cross-links.
- Accent: `{{hanko}}`
- Deliberate imperfection: One angled `hanko` approval gate sits severed across an extra inner link on the lower branch, visualizing the middle-management tax that stalls parallel agents when unnecessary hierarchy rules are imposed.
-->
