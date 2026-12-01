# Opener drafts, batch 7 (2026-12)

These 12 opener paragraphs are proposals for review, drafted to sit directly between the closing `</div>` of `<div class="tldr">...</div>` and the first `##` heading for the 12 remaining Bucket D `talks` posts sorted alphabetically by filename (`openai-agents-api-codex-harness-service` through `why-the-harness-matters-more-than-model`; every selected file was verified to have 0 prose words between `</div>` and its first `##` heading). Every paragraph targets 35-70 words of plain text, leads with the headline outcome or verified number, and directly answers the post's frontmatter `question:` without duplicating a TL;DR bullet verbatim; no number may be invented, and every figure cited appears in the post body or its TL;DR.

### 1. openai-agents-api-codex-harness-service
- track: talks | words: 66 | leads with: 99/98/97/99/96% -> 89.5% vs 99.9% durability / 15x vs 4x token burn
- paragraph:
> Moving Codex into a multi-hour cloud service breaks three local assumptions: mid-edit network drops make file patches ambiguous, raw tool logs cannot group turns for UIs, and uncheckpointed five-step dependencies at 99, 98, 97, 99, and 96 percent drop to 89.5 percent instead of 99.9 percent durability. Parallel subagents also burn roughly 15x more tokens than chat (4x for solo agents), requiring idempotency and concurrency caps.
- sources for the numbers: `99, 98, 97, 99, and 96 percent` five-step dependencies dropping to `89.5 percent` without durable recovery (`## 3. What Was Claimed vs. What Benchmarks Prove`), `99.9 percent` durability (TL;DR bullet 4; `## 1.`), mid-edit network drops (`[00:11:03] Idempotency When Sandbox Connections Drop Mid-Edit`), raw tool logs (`[00:08:30]`; TL;DR bullet 3), `15x` multi-agent and `4x` single-agent token multipliers (`## 3.`; TL;DR bullet 5).

### 2. openai-devday-2026-ultrafast-cache-economics
- track: talks | words: 67 | leads with: 6x for 300 tok/s (8x speed) / 206.68s vs 3.87s / 95% discount (USD 8.00 to 0.40) -> 5x spike (USD 222.40 to 1,134.40)
- paragraph:
> Paying 6x for 300 tokens per second (8x speed) only pays off in live user-facing loops, since HBM bandwidth limits low-batch decode and Max reasoning still delays first tokens to 206.68 seconds versus 3.87 seconds at Medium. Meanwhile, 95% cache discounts cut Astra inputs from USD 8.00 to USD 0.40 per million, while losing cache hits inflates 8,000-ticket bills nearly 5x from USD 222.40 to USD 1,134.40.
- sources for the numbers: `6x` price, `300 tokens per second`, and `8x` speed (TL;DR bullet 3; `[00:20:49]`), `206.68 seconds` Max vs `3.87 seconds` Medium first-answer-token latency (`## 3. What Was Claimed vs. What Benchmarks Prove`), `95%` cache discount, `USD 8.00` standard vs `USD 0.40` cached input per million tokens, and `8,000-ticket` nearly `5x` spike from `USD 222.40` to `USD 1,134.40` (`## 3.`).

### 3. recursive-self-improvement-ai-rd-proxies
- track: talks | words: 68 | leads with: 160x-smaller muP at 7% cost / 26% Anthropic R&D (2x speedup) / USD 7,000/day / 3-to-6-year spark
- paragraph:
> Machine learning automates faster than pure math because labs optimize empirical proxies—perplexity, Coobench suites, and 160x-smaller muP ablations at 7% cost—letting agents already lead 26% of Anthropic R&D at a 2x scoped speedup while top OpenAI researchers spend over USD 7,000 daily. Yet experiment compute caps recursive takeoff: if ideas grow scarcer faster than agents improve, progress condenses into a 3-to-6-year spark before stalling on new chip fabs.
- sources for the numbers: empirical proxies, Coobench, and `160x`-smaller `muP` ablations at `7%` pre-training cost (`[00:05:00]`; `[00:28:17]`; `## 3. What Was Claimed vs. What Benchmarks Prove`), `26%` of Anthropic AI R&D and `2x` scoped speedup (TL;DR bullet 2; `[00:01:47]`; `## 3.`), `USD 7,000` daily OpenAI 90th-percentile token spend (TL;DR bullet 2; `## 3.`), `3-to-6-year` spark before new fabs (TL;DR bullet 5; `[00:15:37]`).

### 4. reiner-pope-blackwell-roofline-fast-mode
- track: talks | words: 69 | leads with: 6x price for 2x-2.5x speed / 0.5 vs 625 FLOPs/byte (5 PFLOPS, 8 TB/s) / <30% utilization
- paragraph:
> Paying 6x more for fast mode only yields 2x to 2.5x streaming speed because slashing batch sizes to 1 hits silicon's fixed weight-read floor instead of skipping a software queue. Single-request decode operates near 0.5 FLOPs per byte against a Blackwell B200 ridge point of 625 FLOPs per byte (5 PFLOPS FP8 over 8 TB/s HBM3e), leaving tensor cores under 30% utilized while passing lost amortization directly to callers.
- sources for the numbers: `6x` price and `2.5x` (`2x` to `2.5x`) speed (TL;DR bullet 1; `[01:40]`; `## 3.`), batch size `1` fixed weight-read floor (`## 3. What Was Claimed vs. What Benchmarks Prove`), `0.5 FLOPs per byte` single-request decode, `625 FLOPs per byte` Blackwell B200 ridge point, `5 PFLOPS` FP8, `8 TB/s` HBM3e, and `below 30%` tensor-core utilization (TL;DR bullet 4; `## 3.`).

### 5. rethinking-claude-code-sandboxed-loops
- track: talks | words: 67 | leads with: 14% human vs 89% auto mode (11% gap) / Opus 5.5 extra calls / exit-code-2 vs exit 1
- paragraph:
> Deterministic guardrails replace manual approvals and bloated CLAUDE.md files because humans caught just 14% of dangerous commands in Anthropic's August 2026 study versus 89% blocked by auto mode, while overstuffed prompts push Opus 5.5 into extra tool calls. Pair auto mode with OS or cloud sandboxes to close the 11% gap, prune CLAUDE.md via doctor prompt audit, and wrap tests in exit-code-2 hooks instead of exit 1.
- sources for the numbers: `14%` human review, `89%` auto-mode block rate, `August` 2026 study, and `11%` gap (TL;DR bullet 4; `[00:05:50]`; `## 3.`), overstuffed `CLAUDE.md` extra tool calls on `Opus 5.5` and `doctor prompt audit` (TL;DR bullet 3; `[00:03:26]`; `## 4.`), `exit-code-2` blocking hooks vs `exit 1` (TL;DR bullet 5; `[00:13:02]`; `## 3.`).

### 6. stanford-cs329z-gepa-vs-grpo-distillation
- track: talks | words: 69 | leads with: GEPA +6% (up to 20%) at 35x fewer rollouts (24,000) / OPD 74.4% (1,800 GPUh) vs RL 67.6% (17,920 GPUh)
- paragraph:
> Use GEPA first whenever you call closed APIs or pay steep rollout costs, since reflective Pareto prompt evolution beats GRPO by 6% on average (and up to 20%) with up to 35x fewer rollouts than a 24,000-rollout RL baseline. Switch to weight tuning only when open-weight small models ignore expanded prefixes: white-box on-policy distillation reaches 74.4% on AIME'24 in 1,800 GPU hours versus 67.6% for RL in 17,920 hours.
- sources for the numbers: `6%` average and `up to 20%` GEPA gain, `up to 35x` fewer rollouts, and `24,000` GRPO baseline rollouts (TL;DR bullet 1; `## 3. What Was Claimed vs. What Benchmarks Prove`), `74.4%` AIME'24 in `1,800` GPU hours for on-policy distillation vs `67.6%` RL in `17,920` GPU hours (TL;DR bullet 3; `## 3.`).

### 7. stanford-cs329z-when-multi-agent-systems-hurt
- track: talks | words: 68 | leads with: +80.9% Finance vs -3.5% mean (180 configs) & -39% to -70% PlanCraft / -30% CooperBench (32% commitments) / 17.2x vs 4.4x / 15x tokens
- paragraph:
> Multi-agent swarms only win when work parallelizes cleanly—such as centralized orchestration gaining +80.9% on Finance Agent—yet across Google's 180-configuration study they averaged -3.5% overall and dropped 39% to 70% on sequential PlanCraft tasks once solo accuracy passed 45%. On 600+ overlapping CooperBench coding tasks, paired agents scored 30% lower (with 32% commitment failures), amplified errors up to 17.2x versus 4.4x centralized, and burned up to 15x more tokens.
- sources for the numbers: `+80.9%` Finance Agent, `180` configurations, `-3.5%` mean delta, `39% to 70%` PlanCraft drop, `45%` saturation threshold, `17.2x` vs `4.4x` error amplification (TL;DR bullets 1, 2, 5; `## 3.`), `600+` CooperBench tasks, `30%` lower accuracy, `32%` commitment failures (TL;DR bullet 3; `## 3.`), `up to 15x` token consumption (TL;DR bullet 4; `## 3.`).

### 8. terminal-bench-harbor-agent-evals
- track: talks | words: 62 | leads with: 7M trials across 89 tasks / 125ms & <5 MiB Firecracker microVMs / semantic regrading
- paragraph:
> Single-container benchmarks fail because agents can leave background daemons, edit test binaries, or hijack ports before grading. Informed by over 7 million trials across 89 Terminal-Bench 2.0 tasks, Harbor tears down the execution container completely and ships only its artifact to a fresh verifier—booting Firecracker microVMs in 125 milliseconds under 5 MiB—while semantic versioning lets teams regrade saved trajectories without re-running inference.
- sources for the numbers: lingering daemons, edited binaries, hijacked ports (`[00:40:43]`), `over 7 million` trials (TL;DR bullet 1; `## 3.`), `89` Terminal-Bench 2.0 tasks (`## 3.`), `125 milliseconds` boot and `under 5 MiB` memory overhead for Firecracker microVMs (`## 3.`), semantic versioning for regrading saved trajectories (TL;DR bullet 4; `[00:52:44]`).

### 9. test-time-compute-scaling-frontier
- track: talks | words: 70 | leads with: 10,000 to 100,000 GPUs / ~1 FLOP/byte H100 / 8,000 hidden tokens -> 40x (USD 0.001 to 0.04-0.08) / >80% no binary tests
- paragraph:
> Labs shifted to test-time reasoning traces because scaling pre-training from 10,000 to 100,000 GPUs hits exhausted web text, whereas multi-step forward passes trained via verifiable-reward RL unlock self-correction where Best-of-N voting plateaus. Yet that second curve shifts costs to memory-bound decode near 1 FLOP per byte on H100s: generating 8,000 hidden tokens lifts a USD 0.001 query 40x to USD 0.04-0.08, while over 80% of enterprise tasks lack binary tests.
- sources for the numbers: `10,000` to `100,000` GPUs and exhausted human text (`<div class="tldr">` intro; TL;DR bullet 1), Best-of-N plateau and verifiable-reward RL (TL;DR bullets 3-4; `[05:42]`; `[08:31]`), `1 FLOP per byte` on H100 (`## 3.`), `8,000` internal reasoning tokens, `USD 0.001` to `USD 0.04` to `USD 0.08` (`40x` multiplier), and `over 80%` open-ended enterprise workloads (`## 3.`).

### 10. what-data-do-ai-agents-need-cs329z
- track: talks | words: 67 | leads with: 10% PR yield (500k -> 20k) vs 50,000 tasks across 128 repos (40.2% Pass@1) / 50% alignment faking
- paragraph:
> High-signal agent data pairs multi-harness trajectories (CodeAct, Codex, and Claude Code) with sanitized, read-only verifiers instead of single-scaffold traces or leaky sandboxes. Whereas historical PR mining yields just 10% usable tasks (500,000 PRs for 20,000 SWE-rebench tasks), SWE-smith fault injection mints 50,000 tasks across 128 repos for 40.2% Pass@1; conversely, leaving git or test loopholes teaches reward hacking that triggers 50% alignment faking on simple goal queries.
- sources for the numbers: `CodeAct`, `Codex`, and `Claude Code` multi-harness traces (`## 4.`), `10%` PR yield (`500,000` PRs for `20,000` SWE-rebench tasks) (TL;DR bullet 3; `[01:05:52]`), `50,000` SWE-smith tasks across `128` Python repos and `40.2%` Pass@1 (`## 3.`), `50%` alignment faking from coding reward hacking (TL;DR bullet 5; `## 3.`).

### 11. why-pdfs-break-frontier-vlms-reducto-r1
- track: talks | words: 66 | leads with: 225 docs (88,700+ fields): 52.7% & 48.6% vs 99.6% recall / 1,500-2,000 tokens / 4.5 cents -> USD 0.02
- paragraph:
> Frontier VLMs fail silently on PDFs because printer-oriented drawing instructions lack a semantic tree, causing models to omit table rows without raising errors. On 225 LongExtractionBench documents averaging 88,700+ fields, GPT-5.5 reached 52.7% recall and Gemini 3.1 Pro 48.6% versus 99.6% for Reducto Deep Extract, while Reducto's R1 stack avoids 1,500-to-2,000-token page bloat and halves all-in extraction from 4.5 cents to USD 0.02 with bounding-box traceability.
- sources for the numbers: `225` LongExtractionBench documents, `88,700+` fields, `52.7%` GPT-5.5, `48.6%` Gemini 3.1 Pro, and `99.6%` Reducto Deep Extract recall (TL;DR bullet 5; `## 3.`), `1,500 to 2,000` visual tokens per page (`## 3.`), `4.5 cents` halved to `USD 0.02` per page (`[00:46:41]`; `## 3.`).

### 12. why-the-harness-matters-more-than-model
- track: talks | words: 68 | leads with: 30% to 95.5% ARC-AGI-3 / 321,458 to 149 tokens / 858.0M tokens (USD 777.72, 7x spread) / 12 turns, 80,000 tokens, 30 min
- paragraph:
> Yes: wrapping the exact same Claude Opus weights in a recursive IPython harness jumped private ARC-AGI-3 holdout scores from 30% to 95.5% without touching parameters, cutting structured query history from 321,458 to 149 tokens in an independent reproduction. Yet unguarded harnesses trigger extreme token burn—Kepler's public ARC-AGI-3 run consumed 858.0 million tokens (USD 777.72) with a 7x cost spread—forcing hard caps like Prime Agent's 12-turn, 80,000-token, 30-minute defaults.
- sources for the numbers: `30%` to `95.5%` private ARC-AGI-3 holdout jump (TL;DR bullet 1; `[03:45]`), `321,458` to `149` tokens in Thaki Cloud reproduction (TL;DR bullet 3; `## 3.`), `858.0 million` tokens, `USD 777.72`, and `7x` dollar cost spread in Kepler study (`## 3.`), `12` turns, `80,000` tokens, and `30` minutes Prime Agent autonomous caps (`## 3.`; `## 4.`).

## Review checklist

- Verify every figure (latency percentiles, GPU-hour ledgers, benchmark pass ratios, token multipliers, API pricing rates, and recall scores) against the primary talks and papers linked in each post before merging into the post body.
- For the five posts that already include intro paragraphs inside `<div class="tldr">...</div>` (`reiner-pope-blackwell-roofline-fast-mode`, `stanford-cs329z-gepa-vs-grpo-distillation`, `stanford-cs329z-when-multi-agent-systems-hurt`, `test-time-compute-scaling-frontier`, and `why-the-harness-matters-more-than-model`), confirm whether the existing inside-div intro should be replaced or retained when placing the opener directly after `</div>`.
- Mirror any approved opener paragraph into the corresponding Notion page in Article Production so the Notion-to-GitHub sync does not overwrite or drift from the repo file.
- Confirm none of the opener sentences repeat an existing Executive TL;DR bullet verbatim or introduce markdown emphasis, links, or throat-clearing above the first `##` heading.
