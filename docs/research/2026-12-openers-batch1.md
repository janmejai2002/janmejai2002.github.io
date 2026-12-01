# Opener drafts, batch 1 (2026-12)

These 15 opener paragraphs are proposals for review, drafted to sit directly between the TL;DR block and the first `##` heading for rows 1-15 of "The worst 20" in `docs/research/2026-12-answer-gaps.md`. Every paragraph targets 35-70 words of plain text, leads with the headline outcome or number, and directly answers the post's frontmatter `question:` without duplicating a TL;DR bullet verbatim; no number may be invented, and every figure cited appears in the post body or its TL;DR.

### 1. commonwealth-bank-ai-fraud-detection
- track: case-studies | words: 59 | leads with: 20% / A$29M
- paragraph:
> Commonwealth Bank reports customer fraud losses fell over 20% in H1 FY26 and its Card Not Present model avoided roughly A$29 million in 2025 by raising alert accuracy over 14% across 20 million daily payments. Still, a A$900M-plus anti-fraud programme confounds pure AI attribution; building one requires layering a shadow-mode risk score atop existing rules using reviewed fraud labels.
- sources for the numbers: `over 20%` (TL;DR bullet 2; `## What does Commonwealth Bank claim it achieved?`), `A$29 million` and `over 14%` (TL;DR bullet 3; `## What did Commonwealth Bank actually build?`), `20 million` daily payments (TL;DR bullet 1; `## What did Commonwealth Bank actually build?`), `A$900M-plus` programme (TL;DR bullet 4; `## How much of Commonwealth Bank's claim should you believe?`).

### 2. prefix-caching-agent-harness
- track: technical | words: 57 | leads with: $0.58 to $4.89 / 590ms to 2,840ms
- paragraph:
> Dynamic tool schemas inflate 30-step Claude Sonnet 4.6 spend from $0.58 to $4.89 (over 8x) and push mean time-to-first-token from 590ms to 2,840ms (nearly 5x) by mutating block 0 of the serialized prompt. Across 100:1 input-to-output agent loops, one changed schema invalidates 100% of downstream KV cache hashes, forfeiting 90% read discounts and triggering full prefill recomputation.
- sources for the numbers: `$0.58 to $4.89` and `90%` read discounts (TL;DR bullet 3; `## How does the two-tier context pattern work?`), `590ms to 2,840ms` (`## Production benchmarks and cache-aware runtime architecture matrix`), `100:1` ratio (TL;DR bullet 1; `## The silent token tax inside production agent loops`), `100%` cache invalidation (TL;DR bullet 2).

### 3. structured-outputs-latency-overhead
- track: technical | words: 63 | leads with: 25% to 45% / 6.2 ms to 9.2 ms
- paragraph:
> Enforcing strict JSON schemas cuts 8B model throughput by 25% to 45%, raising time per output token on Llama-3.1-8B-Instruct from 6.2 ms to 9.2 ms at batch 16 or 44.2 ms under Outlines. Because an 8B H100 forward pass takes 5.5 to 6.2 ms, 2.0 to 3.5 ms of synchronous CPU parsing across 128,256 tokens and PCIe bitmask transfers stalls GPU tensor cores.
- sources for the numbers: `25% to 45%`, `6.2 ms to 9.2 ms`, and `44.2 ms` (TL;DR bullet 1; `## The hidden latency tax of guaranteed JSON schemas: structured outputs latency overhead`; `## Benchmarking XGrammar, Outlines, and native function calling at scale`), `5.5 to 6.2 ms`, `2.0 to 3.5 ms`, and `128,256` tokens (TL;DR bullet 2; `## The hidden latency tax of guaranteed JSON schemas: structured outputs latency overhead`).

### 4. agent-framework-20-year-old-bugs
- track: technical | words: 59 | leads with: 11 vulnerabilities / six frameworks
- paragraph:
> Check Point Research disclosed 11 vulnerabilities across six major agent frameworks—including LangChain, LangGraph, CrewAI, AutoGen, Microsoft Agent Framework, and Google ADK—where model-controlled strings cross into eval, SQL queries, or deserializers like CVE-2025-68664 (CVSS 9.3). Blocking the chain requires patching past fixed releases such as langchain-core 1.2.5, langgraph 1.0.10, and semantic-kernel 1.39.4, scoping IAM credentials, sandboxing execution, and filtering egress.
- sources for the numbers: `11` vulnerabilities and `six` frameworks (TL;DR bullet 1; `## Why the same four bug classes keep showing up`), `CVE-2025-68664 (CVSS 9.3)` and fixed releases `langchain-core 1.2.5`, `langgraph 1.0.10`, `semantic-kernel 1.39.4` (TL;DR bullets 3-5; `## The CVE table`; `## What actually blocks the attack chain?`).

### 5. gemini-3-7-flash-deepseek-v4-cheap-vision-models
- track: technical | words: 63 | leads with: 3x faster / $0.75 vs $3.92
- paragraph:
> Gemini 3.7 Flash runs roughly 3x faster than DeepSeek V4 Flash (340 versus 113 tokens per second) and leads on agentic and web workflows, priced at an introductory $0.75 per million input tokens before doubling in January 2027. DeepSeek answers on unit cost—running a 20M-input, 4M-output workload for roughly $3.92 versus $30 (7.6x cheaper)—while shipping its V4 text base under MIT open weights.
- sources for the numbers: `3x` faster, `340` vs `113` tokens/sec, and `7.6x` cheaper (TL;DR bullet 3; `## The showdown, spec for spec`), `$0.75` and January `2027` expiry (TL;DR bullets 1 and 5; `## The showdown, spec for spec`), `20M` input / `4M` output and `$3.92` vs `$30` (`## The showdown, spec for spec`).

### 6. airbnb-glowc-classifier-autopsy
- track: case-studies | words: 63 | leads with: 30 RPM / 0.902 F1 / 35ms
- paragraph:
> Fine-tuned small models beat frontier APIs on both cost and speed once stable classification traffic crosses 30 requests per minute. On a single RTX Pro 6000 GPU, Airbnb's fine-tuned 2B Gemma4-E2B classifier matched frontier quality at 0.902 max F1 with 35ms median latency—versus roughly 900ms for GPT-6.1 Sol and Claude Sonnet 5.5—and about 1% of API cost at thousands of requests per minute.
- sources for the numbers: `30` requests per minute crossover (TL;DR bullet 3; `## 2. The Balance Sheet`; `## 4. The Reusable Blueprint`), `2B`, `0.902` max F1, `35ms` vs `~900ms`, and `~1%` cost (TL;DR bullets 1-2; `## 2. The Balance Sheet` table).

### 7. gitlab-duo-ai-gateway-autopsy
- track: case-studies | words: 62 | leads with: $1.00 credits / 88% to 86% / CVSS 9.9
- paragraph:
> GitLab's $1.00 on-demand credits shift multi-step agent token burn from flat seats onto namespaces—from $0.02 per code suggestion to $4.00 per SAST resolution flow—after a $7.5M third-party hosting surge pushed Q1 FY2027 cost of revenue up 50% and compressed gross margin from 88% to 86%. Meanwhile, Self-Hosted AI Gateway 18.1.6 through 19.4.0 exposed a CVSS 9.9 template-injection RCE, CVE-2026-90970, patched in 19.4.1.
- sources for the numbers: `$1.00`, `$0.02`, and `$4.00` (TL;DR bullet 2; `## 2. The Balance Sheet`), `$7.5M`, `50%`, and `88% to 86%` (TL;DR bullet 1; `## 2. The Balance Sheet`), `18.1.6 through 19.4.0`, `CVSS 9.9`, `CVE-2026-90970`, and `19.4.1` (TL;DR bullet 4; `## 3. The Edge Cases and Breakages`).

### 8. salesforce-agentforce-autopsy
- track: case-studies | words: 61 | leads with: $2.00 fee / $5.90 to $7.50 / 77% stall
- paragraph:
> Failed AI deflections double-bill support teams: each unresolved Agentforce ticket still incurs the $2.00 conversation fee plus 42 seconds of human transcript parsing, pushing escalated costs to $5.90 to $7.50 per ticket. With 77% of pilots stalling and deflection plateauing near 40%, blended ticket costs rise 18% from $5.20 to $6.15—before Data Cloud and integration overhead pushes annual budgets past $225,000.
- sources for the numbers: `$2.00`, `$5.90 to $7.50`, and `18%` (TL;DR bullet 2; `## What did Agentforce do to the economics?`), `42 seconds`, `40%` deflection, `$5.20 to $6.15`, and `$225,000` (`## What did Agentforce do to the economics?`; TL;DR bullet 4), `77%` stalled pilots (TL;DR bullet 1; `## How was Agentforce deployed?`).

### 9. coinbase-onramp-fraud-agent-rlvr-autopsy
- track: case-studies | words: 67 | leads with: -22.2 recall / under $100 / +9.6 F1
- paragraph:
> Frontier model upgrades quietly shifted Coinbase's fraud boundary toward false negatives on its 16,140-transaction benchmark: Sonnet 5 dropped 22.2 recall points, GPT-5.6 dropped 20.7 points, and Opus 5 regressed across all four metrics. Post-training Qwen3.5-9B with RLVR using LoRA and GRPO against verified fraud outcomes on one 96GB GPU for under $100 beat Claude Opus 4.5 by 9.6 F1 points while cutting P50 latency 55% to 683ms.
- sources for the numbers: `16,140-transaction`, `22.2` points, `20.7` points, and all `4` metrics (TL;DR bullet 2; `## 2. The Balance Sheet` table; `## 3. The Edge Cases and Breakages`), `96GB`, `under $100`, `9.6` F1 points, `55%`, and `683ms` (TL;DR bullets 3-4; `## 2. The Balance Sheet`).

### 10. shopify-sidekick-task-experts-autopsy
- track: case-studies | words: 60 | leads with: 96% cost cut / $27M to $1.08M / 0.87s
- paragraph:
> Self-hosted task experts cut Shopify Sidekick's annual GraphQL inference bill 96%—from a projected $27 million to $1.08 million—and dropped median response latency from 6.50s to 0.87s. Replacing frontier APIs on a 40:1 input-to-output schema workload with a post-trained Nemotron 3.5 Lightning MoE model (3B active parameters) plus 4:1 gisting prompt compression also surpassed the frontier benchmark baseline (74.5 versus 73.0).
- sources for the numbers: `96%`, `$27 million to $1.08 million`, `40:1`, `3B` active, `6.50s to 0.87s`, and `4:1` gisting (TL;DR bullets 1-4; `## 2. The Balance Sheet`), `74.5 versus 73.0` (`## 3. The Edge Cases and Breakages`).

### 11. uber-software-factory-code-mode-autopsy
- track: case-studies | words: 64 | leads with: 70% PRs / 52% session cost cut
- paragraph:
> Uber scaled AI-attributed pull requests past 70% while cutting session costs 52% by stripping prompt bloat from its harness. Projecting 1,000-plus MCP tools as CLI commands removes 50,000 to 70,000 schema tokens per turn, Code-Mode batching cuts wide SQL runs from 1,431,594 to 900 tokens, a 24M-node Context Graph compresses discovery from 20m 09s to 38s, and 400K compaction plus 1-hour caches stop rebuilds.
- sources for the numbers: `70%` PRs and `52%` session cost cut (TL;DR bullets 1-2; `## 1. The Deployment`; `## 2. The Balance Sheet`), `1,000+` MCP servers, `50,000 to 70,000` schema tokens, `400K` compaction, and `1-hour` caches (`## 1. The Deployment`; `## 2. The Balance Sheet`), `1,431,594 to 900` tokens and `24M-node` Context Graph (`20m 09s to 38s`) (TL;DR bullets 3-4; `## 2. The Balance Sheet` table).

### 12. wix-base44-base-1-gross-margin-autopsy
- track: case-studies | words: 68 | leads with: near-zero to 58% margin / >50% cost cut
- paragraph:
> Wix lifted Base44's non-GAAP gross margin from near-zero in Q1 2026 to 58% in Q3—cutting free-user AI costs over 50%—by defaulting traffic to its RL-tuned Base 1 model and moving over 50% of inference onto Crusoe GPUs with cache-aware routing. Underneath, Wiz uncovered a 2025 manifest auth bypass (patched in 24 hours), CLI eject exports empty databases, and GPU prepayments trimmed 2026 free cash flow margin to 16%.
- sources for the numbers: `near-zero` in `Q1 2026` to `58%` in `Q3`, `over 50%` free-user cut, `over 50%` Crusoe inference (TL;DR bullets 2-3; `## 2. The Balance Sheet`), `2025` auth bypass (`24 hours` patch) and `16%` FCF margin (TL;DR bullets 4-5; `## 2. The Balance Sheet`; `## 3. The Edge Cases and Breakages`).

### 13. block-goose-builderbot-ai-autopsy
- track: case-studies | words: 62 | leads with: 59% / $146.4M payroll vs $86.8M cloud
- paragraph:
> Block's Q2 2026 filings show cloud bills replaced 59% of its engineering payroll cuts: product development personnel spend fell $146.4 million year-over-year after cutting over 4,000 roles, while cloud compute fees in the same line jumped $86.8 million alongside $495.0 million in H1 restructuring charges. Meanwhile, red-teaming exposed shell hijacking via Calendar MCP prompt injections and base64 recipes across 100-plus internal servers.
- sources for the numbers: `over 4,000` roles and `$495.0 million` restructuring charges (TL;DR bullet 1; `## 2. The Balance Sheet` table), `$146.4 million`, `$86.8 million`, and `59%` (TL;DR bullet 2; `## 2. The Balance Sheet`), `100+` internal MCP servers (TL;DR bullet 3; `## 1. The Deployment`).

### 14. servicenow-now-assist-autopsy
- track: case-studies | words: 63 | leads with: 25/50/150 assists / 5 updates per 15 minutes
- paragraph:
> ServiceNow AI agents trigger runaway bills through tool-tier multipliers—jumping from 25 assists (0 to 4 tools) to 50 (5 to 8 tools) and 150 (9 to 20 tools)—and recursive On Record Updated triggers that re-fire when agents post work notes. Default caps of 5 updates per 15 minutes, a 3-day kill switch (25 records/24 hours), human-group reassignment, and sub-5-tool agents contain the spend.
- sources for the numbers: `25` (`0 to 4` tools), `50` (`5 to 8` tools), and `150` (`9 to 20` tools) assists (TL;DR bullet 2; `## 2. The Balance Sheet` table), `5` updates per `15 minutes` and `3-day` kill switch (TL;DR bullet 3; `## 3. The Edge Cases and Breakages`), `25` distinct records / `24 hours` (`## 3. The Edge Cases and Breakages`), sub-`5`-tool agents (`## 4. The Reusable Blueprint`).

### 15. klarna-ai-customer-service-graded-honestly
- track: case-studies | words: 65 | leads with: 2.3M chats / 700 agents / $40M forecast
- paragraph:
> Klarna's February 2024 release claimed its OpenAI assistant handled 2.3 million first-month chats—equivalent to 700 agents—cutting resolution time from 11 minutes to under 2 and forecasting $40 million in 2024 profit improvement, though customer satisfaction only matched humans and no figure was audited. Fourteen months later, CEO Sebastian Siemiatkowski cited "lower quality" from over-optimizing on cost and began rehiring humans into a hybrid gig-based model.
- sources for the numbers: `February 2024`, `2.3 million` chats, `700` agents, `11 minutes to under 2`, and `$40 million` (TL;DR bullets 1-5; `## The Press Release That Ate the Internet`), `14 months later` (TL;DR bullet 6; `## Why did Klarna start rehiring humans?`).

## Review checklist

- Verify every figure (dollar totals, latency percentiles, model versions, CVE patch ranges, and F1/recall deltas) remains accurate against the latest primary source or vendor disclosure before merging into the post body.
- Mirror any approved opener paragraph into the corresponding Notion page in Article Production so the Notion-to-GitHub sync does not overwrite or drift from the repo file.
- Confirm none of the opener sentences repeat an existing Executive TL;DR bullet verbatim or introduce markdown emphasis, links, or throat-clearing above the first `##` heading.
