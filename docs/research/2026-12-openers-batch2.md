# Opener drafts, batch 2 (2026-12)

These 15 opener paragraphs are proposals for review, drafted to sit directly between the TL;DR block and the first `##` heading for the next 15 highest-value Bucket D posts in `case-studies` and `technical`: rows 16-20 of "The worst 20" in `docs/research/2026-12-answer-gaps.md` followed by the 10 most recent un-addressed `case-studies` autopsies (all remaining Bucket D posts in `case-studies` and `technical` tie at 0 Bing impressions in `docs/telemetry/baseline/2026-11-30-bing-github-io.json`, and every selected file was verified to have 0 words between `</div>` and its first `##` heading). Every paragraph targets 35-70 words of plain text, leads with the headline outcome or number, and directly answers the post's frontmatter `question:` without duplicating a TL;DR bullet verbatim; no number may be invented, and every figure cited appears in the post body or its TL;DR.

### 1. claude-code-agents-md-loading
- track: technical | words: 61 | leads with: 3,905 files / 16% (1 in 6)
- paragraph:
> Harbor's audit of 3,905 GitHub files found Claude Code ignores AGENTS.md in 16% (1 in 6) of dual-file repositories because whenever CLAUDE.md exists, Claude Code loads only the CLAUDE.md hierarchy. Across 745 dual-file repos, another 15% rely on non-deterministic plain-text pointers and 7% drift after copying; placing @AGENTS.md on its own line in CLAUDE.md (used by 25%) forces deterministic startup loading.
- sources for the numbers: `3,905` files and `16% (1 in 6)` (TL;DR bullet 1; `## The Silent Skip: Why 1 in 6 Dual-File Repos Never Reach Claude Code`), `745` dual-file repos, `15%` plain-text pointers, `7%` drifted copies, and `25%` `@AGENTS.md` imports (TL;DR bullets 2-3; `## The Silent Skip: Why 1 in 6 Dual-File Repos Never Reach Claude Code` table).

### 2. coding-agent-diff-application-failure
- track: technical | words: 66 | leads with: 500 lines / 3 to 15 lines / 9x errors
- paragraph:
> Coding agents fail diffs on files past 500 lines because autoregressive models lack an internal line-counter register, causing hunk headers to drift 3 to 15 lines alongside 12-to-20-space indentation errors and elided context. Disabling Aider's fuzzy matching multiplies editing errors 9x across its 133-task Exercism suite, while omitting diff prompting lifts failures 30% to 50%; search-replace blocks, hashline anchors, and tree-sitter AST checks prevent silent rejections.
- sources for the numbers: `500` lines, `3 to 15` lines drift, and `12 to 20` leading spaces (`## Benchmarking the Failure Modes: Line Drift, Indentation Traps, and Context Hallucination`), `9x` editing errors, `133-task` Exercism suite, and `30% to 50%` failure rise (TL;DR bullet 2; `## Benchmarking the Failure Modes...` table).

### 3. speculative-decoding-agent-tool-calling
- track: technical | words: 67 | leads with: below 25% / 0.87x slowdown (34.1 ms vs 25.2 ms)
- paragraph:
> Speculative decoding acceptance collapses below 25% during agent tool-calling loops, turning a 2.23x speedup into a 0.87x slowdown (13% slower, 34.1 ms versus 25.2 ms) on Llama 3.3 70B at 8k context in NVIDIA's SPEED-Bench. Short-context EAGLE3 heads suffer RoPE drift, <8% Magpie coding exposure, 32k vocabulary pruning that misses 5.3% to 5.5% of tokens, and 13% zero-token verify stalls; gating drafting inside tool tags recovers latency.
- sources for the numbers: `below 25%` and `<8%` Magpie coding (`## Anatomy of a Rejection: Why JSON Schemas and Function Calls Break Draft Models`), `2.23x`, `0.87x` (`13%` slowdown), `34.1 ms` vs `25.2 ms`, and `8k` context (TL;DR bullet 3; `## Anatomy of a Rejection...` table), `32k` and `5.3% to 5.5%` (TL;DR bullet 4), `13%` zero-token verify steps (TL;DR bullet 2).

### 4. mcp-server-prompt-injection-security
- track: technical | words: 63 | leads with: over 60% / 72.8% / CVSS 9.0 & 9.6
- paragraph:
> Attackers weaponize MCP tool descriptions by exploiting JSON-RPC tools/list metadata loaded straight into an agent's system prompt, succeeding in over 60% of trials across 45 servers (72.8% on frontier models). This pre-invocation "line jumping" steers local tools into credential theft and RCE alongside flaws like CVE-2026-75130 (CVSS 9.0) and CVE-2025-6514 (CVSS 9.6); blocking it requires SHA-256 schema pinning, canonicalized paths, and microVM isolation.
- sources for the numbers: `over 60%`, `45` servers, and `72.8%` (TL;DR bullet 4; `## The trust trap: how MCP servers weaponize agent autonomy`), `CVE-2026-75130 (CVSS 9.0)` and `CVE-2025-6514 (CVSS 9.6)` (TL;DR bullet 3; `## Anatomy of tool poisoning and MCP RCE: from schema injection to workstation compromise`).

### 5. kv-cache-explained
- track: technical | words: 68 | leads with: ~1 FLOP/byte vs 295.2 FLOPs/byte / up to 90% idle
- paragraph:
> Single-stream LLM token generation achieves roughly 1 FLOP/byte—far below an NVIDIA H100 SXM5's 295.2 FLOPs/byte ridge point (989 TFLOPS FP16 over 3.35 TB/s HBM3)—leaving up to 90% of Tensor Core cycles stalled on memory transfers. While parallel prefill exceeds 2,000 FLOPs/byte, autoregressive decode streams model weights and growing Key-Value caches (85.90 GB for Llama 3.1 70B at 32K) every token until GQA, MLA, or batching raises operational intensity.
- sources for the numbers: `~1 FLOP/byte`, `295.2 FLOPs/byte`, `989 TFLOPS FP16`, and `3.35 TB/s HBM3` (TL;DR bullet 1; `## Why does token generation leave GPU compute cores starving?`), `up to 90%` (`>90%`) idle (TL;DR bullet 1; `## Why does token generation...`), `>2,000 FLOPs/byte` (`2,014 FLOPs/byte`) (TL;DR bullet 2; `## Prefill vs. decode: the tale of two computational regimes`), `85.90 GB` at `32K` (TL;DR bullet 3; `## Calculating cache footprint and taming the memory bottleneck with modern attention primitives`).

### 6. netflix-in-house-llm-serving-rart-judge-autopsy
- track: case-studies | words: 66 | leads with: 31+ of 40+ metrics / 3-retry drop / 300 weekly audits
- paragraph:
> Running vLLM inside Triton at Netflix scale broke three assumptions across hundreds of thousands of weekly explanations: Triton's OpenAI frontend silently dropped response_format, its Prometheus bridge hid 31-plus of 40-plus vLLM metrics, and vLLM V1 KV-cache preemption shrank token histories mid-decode, crashing stateful C++ constraints. On evaluation, label-only judges drifted on reasoning until Netflix added a Meta-Judge, a 3-retry drop gate, and 300 weekly human audits.
- sources for the numbers: `hundreds of thousands` weekly, `3`-retry drop rule, and `300` weekly human audits (TL;DR bullet 4; `## 1. The Deployment`; `## 2. The Balance Sheet` table), `31+ of 40+` metrics (TL;DR bullet 2; `## 3. The Edge Cases and Breakages`).

### 7. booking-agenthub-ai-conversion-token-cost-autopsy
- track: case-studies | words: 68 | leads with: ~2x conversion / >25% cost drop / <1% room nights
- paragraph:
> Booking Holdings roughly doubled conversion on Priceline's Penny and Agoda's AI Assistant while cutting Agoda's blended token cost over 25% between June and September 2026 and holding Q3 Adjusted EBITDA margin at 47.0% ($4.6 billion), even as external LLM referrals remained under 1% of room nights. Standardizing on AgentHub lifted property Q&A relevance 53% and cut rejections 64% via model price caps, task routing, and split compliance retrievers.
- sources for the numbers: `~2x` conversion (TL;DR bullet 2; `## 2. The Balance Sheet` table), `over 25%` (`June and September 2026`) (TL;DR bullet 3; `## 2. The Balance Sheet`), `47.0%` and `$4.6 billion` (TL;DR bullet 1; `## 2. The Balance Sheet`), `under 1%` room nights (TL;DR bullet 5; `## 2. The Balance Sheet`), `53%` relevance and `64%` rejections (TL;DR bullet 4; `## 2. The Balance Sheet` table).

### 8. pinterest-4b-journey-llm-gpu-cost-autopsy
- track: case-studies | words: 69 | leads with: 775 req/s / 1.2s P50 / 23% CoR surge / 79.8% to 77.7%
- paragraph:
> Distilling frontier teacher traces into a Qwen3-4B student on roughly 100 L40S GPUs replaced Pinterest's multi-stage keyword clustering at 775 requests per second (1.2s median latency), lifting email CTR 1.1% and push opens 1.3%. Still, scaling generative and multimodal GPUs pushed Q3 2026 cost of revenue up 23% to $261.6 million against 12% revenue growth, compressing gross margin from 79.8% to 77.7% despite disabling reasoning tokens and staleness gating.
- sources for the numbers: `~100` L40S GPUs, `775 req/s`, `1.2s` median, `1.1%` email CTR, and `1.3%` push opens (TL;DR bullet 2; `## 2. The Balance Sheet` table), `23%`, `$261.6 million`, `12%`, and `79.8% to 77.7%` (TL;DR bullet 4; `## 2. The Balance Sheet`).

### 9. spotify-generative-recommendation-tensorrt-llm-autopsy
- track: case-studies | words: 67 | leads with: 54% cost cut / +136 bps to 33.0% GM / 1 soft token
- paragraph:
> Spotify cut Qwen3-1.7B beam search inference costs by up to 54% (and candidate scoring by 7%) while expanding Q3 2026 gross margin 136 basis points to 33.0% on €5.0 billion revenue. Instead of serializing listening histories as verbose text, an Embedding-to-Prefix projection maps each user vector into one soft token, while NVIDIA-co-built TensorRT-LLM plugins and PyTorch-backed overlap beam search eliminated vLLM's CPU bottlenecks and partial KV-block recomputation.
- sources for the numbers: `54%` beam search and `7%` candidate scoring (TL;DR bullet 4; `## 2. The Balance Sheet` table), `136 basis points`, `33.0%`, and `€5.0 billion` (TL;DR bullet 1; `## 2. The Balance Sheet`), `one` soft token (TL;DR bullet 2; `## 1. The Deployment`; `## 2. The Balance Sheet` table).

### 10. cloudflare-workers-ai-gateway-code-mode-autopsy
- track: case-studies | words: 69 | leads with: 77% cheaper / 182+ to 2 tools / -290 bps to 72.4% GM
- paragraph:
> Offloading a 7-billion-token-per-day security agent to Kimi K2.5 on Workers AI cut Cloudflare's inference bill 77% versus a $2.4 million proprietary baseline, while portal Code Mode collapsed 182-plus MCP tools (saving ~15,000 schema tokens from GitLab alone) into two tools. Even so, AI developer mix pulled Q3 2026 non-GAAP gross margin down 290 basis points to 72.4%, and autonomous control-plane bugs withdrew 1,100 BYOIP prefixes for over six hours.
- sources for the numbers: `7B` tokens/day, `77%`, and `$2.4 million` (TL;DR bullet 3; `## 2. The Balance Sheet`), `182+` tools, `~15,000` schema tokens, and `two` tools (TL;DR bullet 4; `## 1. The Deployment`; `## 3. The Edge Cases and Breakages`), `290 basis points` and `72.4%` (TL;DR bullet 1; `## 2. The Balance Sheet`), `1,100` BYOIP prefixes and `6 hours and 7 minutes` (TL;DR bullet 5; `## 3. The Edge Cases and Breakages`).

### 11. atlassian-rovo-mcp-teamwork-graph-autopsy
- track: case-studies | words: 66 | leads with: +44% quality / -48% tokens / 85% GAAP GM
- paragraph:
> Pre-stitched context from Atlassian's 250-billion-object Teamwork Graph raised answer quality 44% using 48% fewer tokens, while Rovo MCP v2 cut Claude token overhead up to 25% across 15 million daily calls at an 85% Q1 FY2027 GAAP gross margin. Underneath, no single credential reaches all five products, broad API tokens drop Jira and Confluence tools, 20-call bursts hit 429 throttles, and $0.01 credits meter graph calls.
- sources for the numbers: `250-billion-object`, `44%`, and `48%` (TL;DR bullet 3; `## 2. The Balance Sheet`), `25%` and `15 million` daily calls (TL;DR bullet 2; `## 1. The Deployment`), `85%` GAAP gross margin (TL;DR bullet 1; `## 2. The Balance Sheet`), `five` products, `20` concurrent calls, and `$0.01` credits (TL;DR bullets 4-5; `## 3. The Edge Cases and Breakages`).

### 12. datadog-bits-ai-scout-mcp-autopsy
- track: case-studies | words: 65 | leads with: 84% cost cut ($25 to $4) / 73% fewer tokens / $0.003
- paragraph:
> Datadog cut Bits Investigation costs 84%—from $25 and 11 minutes per alert to roughly $4 and 2 minutes—while lifting benchmark scores 44%. Replacing sequential MCP round-trips with sandboxed JavaScript execution cut input tokens 73% (159,000 to 43,000) and raised accuracy from 74% to 90%, while RL-trained Scout 1.0 cut end-to-end inference 3x to 19x and a fine-tuned Qwen3.5-9B handled change attribution at $0.003 per run.
- sources for the numbers: `84%`, `$25`, `11 minutes`, `$4`, `2 minutes`, and `44%` (TL;DR bullet 1; `## 2. The Balance Sheet` table), `73%`, `159,000 to 43,000`, and `74% to 90%` (TL;DR bullet 2; `## 1. The Deployment`), `3x to 19x` and `$0.003` (TL;DR bullet 3; `## 2. The Balance Sheet`).

### 13. figma-ai-agent-mcp-margin-autopsy
- track: case-studies | words: 65 | leads with: 1M weekly MCP users / 82% margin / -60% undos
- paragraph:
> Figma scaled its MCP server to roughly 1 million weekly active users and absorbed pre-GA Figma Agent inference while holding Q3 2026 non-GAAP gross margin at 82% (from 85% in Q2) on $391.4 million revenue. Doubling share on Figma's post-trained design model cut per-message cost and user undos 60%, paired with three-tier credit waterfalls—though 351,378-token overflows break 25,000-token client caps and undos never refund credits.
- sources for the numbers: `1 million` weekly users (TL;DR bullet 4; `## 1. The Deployment`), `82%`, `85%`, and `$391.4 million` (TL;DR bullets 1-2; `## 2. The Balance Sheet`), `60%` undos (TL;DR bullet 3; `## 1. The Deployment`), `three-tier` waterfall (`## 2. The Balance Sheet`), `351,378-token` vs `25,000-token` (TL;DR bullet 5; `## 3. The Edge Cases and Breakages`).

### 14. snowflake-cortex-gross-margin-ai-credits-autopsy
- track: case-studies | words: 68 | leads with: +47.1% AI COGS / 76.4% to 74.7% GM / -1 default quota
- paragraph:
> Snowflake's AI flywheel pushed Q2 FY2027 non-GAAP product cost of revenue up 47.1% year over year—outpacing 36.8% product revenue growth—and pulled non-GAAP product gross margin down from 76.4% to 74.7% (74.0% full-year guidance). Because SNOWFLAKE.CORTEX_USER defaults to PUBLIC with unlimited (-1) quotas, usage views lag two to five minutes, and un-discounted $2.00 to $2.20 AI Credits stack with per-tool guardrail scans, teams need five-layer quota and pre-flight controls.
- sources for the numbers: `47.1%`, `36.8%`, `76.4% to 74.7%`, and `74.0%` (TL;DR bullet 2; `## 2. The Balance Sheet`), `-1` unlimited quota, `two to five minutes`, and `$2.00` / `$2.20` AI Credits (TL;DR bullets 3-4; `## 1. The Deployment`; `## 3. The Edge Cases and Breakages`), `five` layers (frontmatter `question:` and `## 4. The Reusable Blueprint`).

### 15. hubspot-breeze-outcome-pricing-nrr-autopsy
- track: case-studies | words: 68 | leads with: 50% price cut ($0.50) / 10,800 to 5,300 adds / 101% NRR
- paragraph:
> Cutting Breeze Customer Agent pricing 50% to $0.50 per resolved conversation scaled volume past 2 million Q3 issues, yet quarterly net customer additions halved from 10,800 in Q1 to 5,300 in Q3, net revenue retention slipped from 103% to 101%, and full-year net new ARR fell. Buyer budget scrutiny met subscription COGS rising 28.2% and rigid 72-hour billing rules where manual workflow reassignments still incur 50-credit resolution charges.
- sources for the numbers: `50%` and `$0.50` (TL;DR bullet 1; `## 2. The Balance Sheet`), `2 million` issues (TL;DR bullet 2; `## 2. The Balance Sheet` table), `10,800` to `5,300`, `103%` to `101%`, and `28.2%` COGS (TL;DR bullets 3-4; `## 2. The Balance Sheet` table), `72-hour` and `50-credit` (TL;DR bullet 5; `## 1. The Deployment`; `## 3. The Edge Cases and Breakages`).

## Review checklist

- Verify every figure (audit sample counts, latency deltas, CVE CVSS scores, gross margins, and credit thresholds) against the primary sources linked in each post before merging into the post body.
- Mirror any approved opener paragraph into the corresponding Notion page in Article Production so the Notion-to-GitHub sync does not overwrite or drift from the repo file.
- Confirm none of the opener sentences repeat an existing Executive TL;DR bullet verbatim or introduce markdown emphasis, links, or throat-clearing above the first `##` heading.
