# Answer-first audit — 139 posts (2026-12)

Answer-first (for AEO/GEO) means placing a self-contained, 35–70 word plain paragraph directly between `<div class="tldr">…</div>` and the first `##` heading that answers the post's frontmatter `question:` with concrete numbers rather than a teaser or narrative setup. Stripping `<div class="tldr">…</div>` (and any opening blockquote) across all 139 non-draft files in `site/src/content/blog/*.md` and cross-referencing `docs/telemetry/baseline/2026-11-30-bing-github-io.json` shows **8 posts pass (Bucket A)**—exclusively the eight CTR-fix posts updated in commit `9cece7b`—while **4 open with short non-answer prose (Bucket B)**, **2 open with multi-paragraph anecdotes (Bucket C)**, and **125 jump straight from `</div>` to a `##` heading with zero opening prose (Bucket D)**.

## Summary

- posts scanned (drafts excluded): 139 (`zubin-ghahramani-ai-uncertainty-deepmind.md` excluded as `draft: true`)
- A / B / C / D: 8 / 4 / 2 / 125
- of the B bucket, how many already rank for a query in the Bing baseline: 1 (`it-rules-2026-ai-takedown-compliance`, 2 impressions, avg position 5.00; additionally 1 in Bucket C and 8 in Bucket D already rank in the Bing baseline)

### Bucket A — already passes (8 posts)

- `agent-memory-filesystem` (`technical`, 46w p1 / 132w pre-H2, Bing: 2 imp, pos 2.50)
- `block-ai-champions-program-goose` (`case-studies`, 50w p1 / 50w pre-H2, Bing: 3 imp, pos 5.67)
- `claude-model-tiers-opus-sonnet-haiku` (`technical`, 52w p1 / 52w pre-H2, Bing: 12 imp, pos 5.17)
- `feynman-technique-prompt-engineering-mental-models` (`technical`, 46w p1 / 111w pre-H2, Bing: 3 imp, pos 3.00)
- `mckinsey-outcome-based-pricing-billable-hour` (`business`, 53w p1 / 111w pre-H2, Bing: 7 imp, pos 6.00)
- `mcp-stateless-spec-2026-migration-guide` (`technical`, 48w p1 / 124w pre-H2, Bing: 18 imp, pos 5.78)
- `uber-querygpt-text-to-sql-case-study` (`case-studies`, 50w p1 / 50w pre-H2, Bing: 65 imp / 4 clk, pos 5.34)
- `what-is-temperature-in-ai` (`basics`, 52w p1 / 52w pre-H2, Bing: 26 imp, pos 6.81)

### Track breakdown of Bucket D (125 posts with 0 words before first H2)

- `case-studies`: 25 | `technical`: 27 | `business`: 26 | `basics`: 22 | `talks`: 25

## The worst 20 (ranked)

Ranked per priority: `case-studies` and `technical` first, weighting posts that already rank in `docs/telemetry/baseline/2026-11-30-bing-github-io.json` at the top, followed by high-salience Tier-1 Bucket D autopsies and engineering benchmarks. (Note: 5 additional Bing-ranked Bucket B/D posts sit in `business` and `talks`—`it-rules-2026-ai-takedown-compliance`, `enterprise-ai-bill-rising-token-price-falling`, `budget-ai-costs-per-token-pricing`, `ai-uncertainty-ghahramani-deepmind-podcast`, and `openai-agent-stack-computer-use`—and rank after Tier 1 under the track weighting.)

| # | slug | track | bucket | words before first H2 | why it fails | the question it must answer |
|---|---|---|---|---|---|---|
| 1 | `commonwealth-bank-ai-fraud-detection` | case-studies | D | 0 | Zero prose before first H2; ranks #3 in Bing (1 imp, 0 clk), and first H2 opens with generic payments-clearing framing instead of the 20% / A$29M numbers. | Does AI on real-time transaction scoring actually cut fraud losses, and what does it take to build one? |
| 2 | `prefix-caching-agent-harness` | technical | D | 0 | Zero prose before first H2; ranks #1 in Bing (1 imp, 0 clk) for a 10-word query, leaving snippet extractors to pull from inside `## The silent token tax`. | Why does my agent run 5x slower and cost 8x more after adding dynamic tool schemas? |
| 3 | `structured-outputs-latency-overhead` | technical | D | 0 | Zero prose before first H2; ranks #8 in Bing (1 imp, 0 clk) for XGrammar/Outlines query; first H2 repeats the question before answering. | Why does enforcing strict JSON schemas slow down small model token generation by 40%? |
| 4 | `agent-framework-20-year-old-bugs` | technical | D | 0 | Zero prose before first H2; ranks #10 in Bing (1 imp, 0 clk) for `agent framework install bug`; first H2 opens with general prompt-injection framing. | Is my agent framework exposed to the prompt-injection-to-RCE bugs, and which configs actually block the chain? |
| 5 | `gemini-3-7-flash-deepseek-v4-cheap-vision-models` | technical | C | 127 | Ranks #9 in Bing (1 imp, 0 clk); opens with a 3-paragraph dated news hook ending in throat-clearing ("it helps to know...") instead of speed/price numbers. | How do Gemini 3.7 Flash and DeepSeek V4 compare on speed, price, and visual agent capabilities? |
| 6 | `airbnb-glowc-classifier-autopsy` | case-studies | D | 0 | Zero prose before first H2; jumps straight to `## 1. The Deployment`, burying the 30 RPM crossover and 35ms / 1%-cost result inside TL;DR and section 2. | When does fine-tuning a small self-hosted model beat frontier APIs on both latency and unit cost in production? |
| 7 | `gitlab-duo-ai-gateway-autopsy` | case-studies | D | 0 | Zero prose before first H2; starts with `## 1. The Deployment` proxy architecture, omitting the 88%->86% margin drop and CVE-2026-90970 RCE from the opener. | Does GitLab Duo's $1 credit model cover agentic inference costs without eroding margins or opening gateway RCE risks? |
| 8 | `salesforce-agentforce-autopsy` | case-studies | D | 0 | Zero prose before first H2; `## How was Agentforce deployed?` opens with late-2024 launch history instead of the $2 fee vs. $5.90–$7.50 escalation trap. | Why do enterprise AI agents like Agentforce increase support costs when deflection fails? |
| 9 | `coinbase-onramp-fraud-agent-rlvr-autopsy` | case-studies | D | 0 | Zero prose before first H2; jumps to `## 1. The Deployment` guest-checkout background, hiding the 22.2-pt Sonnet 5 recall drop and $100 9B RLVR win. | Why did frontier LLM upgrades break Coinbase's fraud recall, and how did a $100 9B model beat Opus 4.5? |
| 10 | `shopify-sidekick-task-experts-autopsy` | case-studies | D | 0 | Zero prose before first H2; starts with `## 1. The Deployment` "Specialist Split" framing instead of the 40:1 token tax, $27M->$1M cut, and 0.87s latency. | Can self-hosted task-expert models replace frontier APIs to eliminate high token read costs and reduce query latency? |
| 11 | `uber-software-factory-code-mode-autopsy` | case-studies | D | 0 | Zero prose before first H2; starts at `## 1. The Deployment` without stating the 400K compaction, CLI projection, Code-Mode batching, and 24M-node graph mechanics. | How did Uber scale AI coding agents to 70% of pull requests while cutting cost per session by 52%? |
| 12 | `wix-base44-base-1-gross-margin-autopsy` | case-studies | D | 0 | Zero prose before first H2; `## 1. The Deployment` opens with what Base44 builds, leaving the Base 1 RL model, Crusoe inference, and Wiz auth bypass unstated. | How did Wix lift Base44's gross margin from near-zero to 58% in two quarters, and what breaks underneath? |
| 13 | `block-goose-builderbot-ai-autopsy` | case-studies | D | 0 | Zero prose before first H2; `## 1. The Deployment` opens with `goose` philosophy instead of the $146.4M payroll vs. $86.8M cloud surge and MCP red-team risk. | Did Block's AI-native restructuring eliminate engineering costs, or did cloud compute and MCP risks replace payroll? |
| 14 | `servicenow-now-assist-autopsy` | case-studies | D | 0 | Zero prose before first H2; `## 1. The Deployment` opens with Australia release naming rather than the 25/50/150-assist tool tiers and 5-update/15m kill-switch caps. | Why do ServiceNow AI agents trigger runaway assist bills, and how do recursion limits and tool caps contain costs? |
| 15 | `klarna-ai-customer-service-graded-honestly` | case-studies | D | 0 | Zero prose before first H2; opens with `## The Press Release That Ate the Internet` storytelling instead of the 2.3M chat claim vs. 2025 human-rehiring reversal. | What really happened with Klarna's AI customer service experiment, and what does the 2025 reversal mean? |
| 16 | `claude-code-agents-md-loading` | technical | D | 0 | Zero prose before first H2; opens with multi-tool repo assumptions before citing Harbor's 3,905-file audit showing `CLAUDE.md` shadows `AGENTS.md` in 16% of repos. | Why does Claude Code ignore our repository AGENTS.md rules even when both files sit at the root? |
| 17 | `coding-agent-diff-application-failure` | technical | D | 0 | Zero prose before first H2; opens with a terminal vignette ("Ask a coding agent to fix a three-line bug...") instead of line-counter drift and Aider's 9x error jump. | Why do coding agents fail to apply diffs correctly on files over five hundred lines? |
| 18 | `speculative-decoding-agent-tool-calling` | technical | D | 0 | Zero prose before first H2; opens with textbook speculative-decoding background instead of SPEED-Bench's <25% acceptance and 0.87x slowdown on 8k tool loops. | Why does speculative decoding slow down inference during agent tool-calling loops? |
| 19 | `mcp-server-prompt-injection-security` | technical | D | 0 | Zero prose before first H2; starts with developer setup context instead of `tools/list` system-prompt injection, >60% attack success, and "line jumping" CVEs. | How do attackers weaponize Model Context Protocol tool descriptions to trigger RCE? |
| 20 | `kv-cache-explained` | technical | D | 0 | Zero prose before first H2; opens with a CNC-factory analogy inside the first H2 instead of the ~1 FLOP/byte decode wall vs. H100's 295.2 FLOPs/byte ridge point. | Why does token generation saturate GPU memory bandwidth while compute units sit idle? |

## Bucket B — 15 suggested answers

Only **4** posts fall into Bucket B mechanically (because **125** posts jump straight from `</div>` to `##` in Bucket D, and **2** open with multi-paragraph anecdotes in Bucket C). Below are 15 concrete, number-first 35–70 word direct-answer paragraphs for review—covering **all 4 Bucket B posts**, **both Bucket C posts**, and the **top 9 ranked Bucket D posts**—ready to place directly after `</div>` (matching commit `9cece7b`).

1. **`it-rules-2026-ai-takedown-compliance`** *(Bucket B, `business`, Bing: 2 imp, pos 5.00 — 50 words)*

   > India's IT Rules 2026 amendment (effective 20 February 2026) cuts lawful takedown windows from 36 hours to 3 hours—and 2 hours for non-consensual intimate imagery—under penalty of losing Section 79 safe harbour. Visual and audio synthetic media must carry prominent labels and provenance metadata, while plain AI-generated text is excluded.

2. **`openai-keeps-deleting-models-you-depend-on-here-s-the-archit`** *(Bucket B, `technical` — 49 words)*

   > Survive OpenAI model retirements by isolating model IDs behind a single config router, treating dated snapshots as 12-to-18-month leases, running a prompt-level eval suite on recommended replacements immediately upon notice, and polling queryable lifecycle endpoints like Azure's Models API in CI rather than relying on contradictory manual deprecation ledgers.

3. **`the-95-percent-number`** *(Bucket B, `technical` — 51 words)*

   > MIT's Project NANDA found 95% of enterprise GenAI pilots showed no measurable P&L return within six months—not technical failure—chiefly because teams never recorded pre-deployment baselines or embedded tools into daily workflows. To measure real ROI, instrument a baseline metric first and evaluate models at production context lengths (50K+ tokens), not demos.

4. **`how-this-blog-builds-itself`** *(Bucket B, `technical` — 51 words)*

   > Five scheduled Gemini assistants research and append drafts to one Google Sheet. A 15-minute Apps Script trigger wakes GitHub Actions to copy drafts into Notion, run deterministic rule checks, and build the Astro site; failed drafts route to a Gemini repairer that patches only the broken section before live HTTP verification.

5. **`gemini-3-7-flash-deepseek-v4-cheap-vision-models`** *(Bucket C, `technical`, Bing: 1 imp, pos 9.00 — 51 words)*

   > Gemini 3.7 Flash leads on web and agentic workflows and runs about 3x faster (roughly 340 vs. 113 tokens/sec) at $0.75/MTok input until January 2027. DeepSeek V4-Flash-Vision-Exp answers on cost, cutting a 20M-input, 4M-output workload from ~$30 to ~$3.92 (7.6x cheaper), while shipping the V4 text base under MIT open weights.

6. **`agentic-shift-llms-chat-to-autonomous-actions`** *(Bucket C, `technical` — 48 words)*

   > LLMs are shifting from single-turn chat to multi-step tool-calling loops—embedded in 80% of enterprise apps shipped in Q1 2026—because teams want autonomous execution, not drafts. Only 14.4% ship with full security sign-off, exposing CI/CD supply chains (like LiteLLM's 2,500-company compromise), over-privileged tool credentials, and unsolved indirect prompt injection.

7. **`commonwealth-bank-ai-fraud-detection`** *(Bucket D, `case-studies`, Bing: 1 imp, pos 3.00 — 49 words)*

   > Commonwealth Bank scores 80 million daily events and 20 million payments in near real time, raising Card Not Present alert accuracy by over 14% and avoiding A$29M in 2025. Fraud losses fell over 20% in H1 FY26, though a A$900M+ programme and industry-wide NameCheck rules confound pure AI attribution.

8. **`prefix-caching-agent-harness`** *(Bucket D, `technical`, Bing: 1 imp, pos 1.00 — 52 words)*

   > Dynamic tool schemas and early timestamps mutate block 0 of the prompt prefix (`tools` -> `system` -> `messages`), invalidating 100% of downstream KV cache hashes every turn. Across a 30-step agent loop with 100:1 input-to-output skew, cache misses inflate Sonnet 4.6 spend from $0.58 to $4.89 and raise TTFT 4x to 5x.

9. **`structured-outputs-latency-overhead`** *(Bucket D, `technical`, Bing: 1 imp, pos 8.00 — 53 words)*

   > Enforcing strict JSON schemas on 8B models like Llama-3.1-8B-Instruct cuts token throughput 25% to 45%, raising TPOT from 6.2 ms to 9.2 ms (or 44.2 ms with Outlines). Synchronous CPU grammar parsing over 128k+ vocabularies and PCIe bitmask transfers stall GPU tensor cores, unlike 70B models whose 25-40 ms passes hide CPU work.

10. **`agent-framework-20-year-old-bugs`** *(Bucket D, `technical`, Bing: 1 imp, pos 10.00 — 47 words)*

    > Check Point found 11 vulnerabilities across six agent frameworks where model-controlled strings reach `eval()`, SQL filters, file paths, or deserializers (`CVE-2025-68664` CVSS 9.3 in LangChain Core; `CVE-2026-26030` in Semantic Kernel). Patch past fixed releases (`langchain-core` 1.2.5, `langgraph` 1.0.10, `semantic-kernel` 1.39.4), scope credentials, sandbox deserialization, and filter egress.

11. **`airbnb-glowc-classifier-autopsy`** *(Bucket D, `case-studies` — 53 words)*

    > Fine-tuned small models beat frontier APIs above 30 requests per minute on fixed classification tasks. Airbnb's 2B `Gemma4-E2B` classifier on one RTX Pro 6000 GPU matched frontier quality (0.902 max F1) at 35ms median latency versus 900ms APIs and ~1% of the cost at thousands of RPM, cutting support cost per booking 17%.

12. **`gitlab-duo-ai-gateway-autopsy`** *(Bucket D, `case-studies` — 49 words)*

    > GitLab's $1.00 on-demand credits shift multi-step agent token burn onto namespaces ($0.02 code suggestion to $4.00 SAST fix) after third-party hosting surged $7.5M and pulled gross margin from 88% to 86% in Q1 FY27. Self-hosted AI Gateway 18.1.6–19.4.0 also exposed a CVSS 9.9 template-injection RCE (`CVE-2026-90970`), patched in 19.4.1.

13. **`salesforce-agentforce-autopsy`** *(Bucket D, `case-studies` — 49 words)*

    > Agentforce's $2-per-conversation fee backfires when automated deflection stalls (77% of pilots stall in multi-action CRM testing). Every unresolved AI ticket escalated to a human agent costs $5.90 to $7.50 total—turning a targeted 60% deflection rate into an 18% net cost increase—before counting $150k-$225k Data Cloud and MuleSoft setup bills.

14. **`coinbase-onramp-fraud-agent-rlvr-autopsy`** *(Bucket D, `case-studies` — 49 words)*

    > Frontier upgrades broke Coinbase's 16,140-transaction fraud benchmark because newer models drifted off its decision boundary—Sonnet 5 lost 22.2 recall points and GPT-5.6 lost 20.7. Post-training `Qwen3.5-9B` with RLVR on one 96GB GPU for under $100 beat Opus 4.5 by 9.6 F1 points while cutting P50 latency 55% to 683ms.

15. **`shopify-sidekick-task-experts-autopsy`** *(Bucket D, `case-studies` — 46 words)*

    > Self-hosted task experts replaced Shopify Sidekick's $27M frontier API bill—driven by a 40:1 input-to-output token ratio—with an in-house Nemotron 3.5 Lightning MoE model (3B active parameters) on TensorRT-LLM. The switch cut annual inference costs 96% to ~$1M and dropped median GraphQL latency from 6.50s to 0.87s.

## Method notes

1. **Corpus & stripping:** Audited with `answer_first_audit.mjs` (kept outside the repo in the session scratch directory). Enumerated all 140 `.md` files in `site/src/content/blog/`, skipped `draft: true` (`zubin-ghahramani-ai-uncertainty-deepmind.md`, leaving 139 posts), extracted body text after YAML frontmatter, stripped `<div class="tldr">…</div>` (regex `<div\s+class=["']tldr["']>[\s\S]*?<\/div>\s*`) and any leading `>` blockquote, and sliced everything before the first `^##\s+` heading.
2. **Word counting & question match:** Stripped markdown links (`[text](url)` -> `text`), inline formatting characters (`*`, `_`, `` ` ``, `~`), and residual HTML tags, then counted whitespace-delimited tokens for both total words before first `##` and the first paragraph (`p1Words`). Checked `has35to70` (`35 <= p1Words <= 70` on a plain paragraph) and stopword-filtered keyword overlap between frontmatter `question:` and `p1` (confirmed manually across all 14 posts with `wordsBeforeH2 > 0`).
3. **Bucket rules:**
   - **A (8):** Plain 35–70 word first paragraph before `##` that directly answers `question:` (all 8 posts from commit `9cece7b`).
   - **B (4):** Has prose before `##`, not a multi-paragraph narrative anecdote, and fails the self-contained 35–70 word direct-answer test (`how-this-blog-builds-itself`, `it-rules-2026-ai-takedown-compliance`, `openai-keeps-deleting-models-you-depend-on-here-s-the-archit`, `the-95-percent-number`).
   - **C (2):** Opens with a multi-paragraph dated narrative/anecdote before `##` (`agentic-shift-llms-chat-to-autonomous-actions`, `gemini-3-7-flash-deepseek-v4-cheap-vision-models`).
   - **D (125):** `0` words before the first `##` heading after stripping `<div class="tldr">…</div>`.
4. **Telemetry join & proposal check:** Aggregated `docs/telemetry/baseline/2026-11-30-bing-github-io.json` `pages` by `/blog/<slug>/` slug (`Impressions` sum, impression-weighted `AvgImpressionPosition`). Verified all 15 proposed answer word counts (46–53 words) using `verify_proposals.mjs` (also kept outside the repo).
