---
title: 'Elastic AI Autopsy: 71% Token Cut, 4.4% Margin, and Context Engine'
description: 'Elastic''s Context Engine cut agent tool calls from 33 to 9 and latency from 213s to 64s, while Q2 FY27 GAAP margin sat at 4.4% and growth slowed.'
pubDate: 2026-12-10
publishedAt: '2026-12-10T20:21:35.159Z'
track: case-studies
question: 'Can precomputing enterprise context cut AI agent latency and token burn without crushing cloud margins?'
heroImage: '../../assets/art/elastic-context-engine-alertzero-autopsy-light.webp'
heroImageDark: '../../assets/art/elastic-context-engine-alertzero-autopsy-dark.webp'
heroAlt: 'Geometric contrast between a tangled 33-step search path on the left and a precomputed moss Context Engine block feeding a clean 9-step path on the right, with one detached stale memory node below the baseline.'
readingTime: '8 min read'
notionId: '432ced67-050a-8120-89e0-cefd35db528d'
---
<div class="tldr">

## Executive TL;DR

- Elastic reported [$496M in Q2 FY27 revenue](https://ir.elastic.co/News--Events/news/news-details/2026/Elastic-Reports-Second-Quarter-Fiscal-2027-Financial-Results/default.aspx) (+17% year-over-year) for the quarter ended October 31, 2026, with a 22.2% non-GAAP operating margin, a 4.4% GAAP operating margin, and $44M in adjusted free cash flow.
- In Elastic's benchmark of its [Context Engine](https://www.elastic.co/search-labs/blog/context-engineering-for-agents), precomputing structured data context cut an agent's tool calls from 33 to 9, input tokens by 71%, and latency from 213 seconds to 64 seconds.
- On 20 million documents, [filtered vector search](https://www.elastic.co/search-labs/blog/agent-memory-elastic-context-engine) averaged 25 to 98ms under role-based access control, while [Agent Builder](https://www.elastic.co/search-labs/blog/elastic-agent-builder-ai-agents-context-management) cut token costs by 40% using on-demand skill loading and selective compaction.
- Despite the engineering gains, Elastic guided Q3 FY27 growth slowing to ~13% (pushing shares down ~7% after hours) and agreed to acquire [HoneyHive](https://ir.elastic.co/News--Events/news/news-details/2026/Elastic-Reports-Second-Quarter-Fiscal-2027-Financial-Results/default.aspx) to fill agent evaluation and observability gaps.

</div>

## 1. The Deployment

Enterprise agents fail at discovery before they fail at reasoning. When an agent queries raw logs, security alerts, or business documents, it burns most of its context window figuring out schemas, field names, and entity relationships. On the next query, it repeats that discovery from scratch even when nothing in the underlying database changed.

Elastic attacked this bottleneck across three linked products in 2026: [Elastic Agent Builder](https://www.elastic.co/search-labs/blog/elastic-agent-builder-ai-agents-context-management) (generally available on Elasticsearch 9.4+), [Elastic Context Engine](https://www.elastic.co/search-labs/blog/context-engineering-for-agents), and two vertical agent suites built on top of them, [AlertZero](https://www.elastic.co/security-labs/blog/ai-soc-agents-alertzero-workers) for security operations and [Elastic nightshift](https://www.elastic.co/observability-labs/blog/elastic-nightshift-ai-sre-alert-investigation) for site reliability engineering. Rather than letting an agent explore raw indices at runtime, Elastic shifts discovery into background automations that precompute small, structured units of context inside a specialized Elasticsearch AI index.

A live agent request through Context Engine and Agent Builder follows seven steps:

1. An incoming prompt or alert triggers a specialized agent (such as an AlertZero Triage Worker or a nightshift SRE investigator) with only lightweight stubs (name and description) for unused skills, keeping system prompt bloat low.
1. When a task requires domain logic, [Agent Builder](https://www.elastic.co/search-labs/blog/elastic-agent-builder-ai-agents-context-management) loads the relevant skill instructions dynamically on demand.
1. The agent queries the [Context Engine](https://www.elastic.co/search-labs/blog/context-engineering-for-agents) AI index using hybrid retrieval (keyword plus semantic vector search), filtered by user and session metadata under enterprise role-based access control (RBAC).
1. Instead of scanning raw tables, the agent retrieves precomputed Knowledge Indicators (service dependencies, known failure patterns, and verified queries) alongside consolidated memories from past investigations.
1. Large query results are routed to an in-memory conversation context store ("file store") rather than dumped directly into the prompt, and top-snippets retrieval trims unnecessary text.
1. Model calls route across configured tiers ([Efficient, Balanced, Frontier, or Cyber domain models](https://www.elastic.co/docs/solutions/security/alertzero/glossary)) depending on whether the step needs fast classification or multi-step forensics.
1. Once the run finishes, a background memory pass extracts new facts, updates entities, merges duplicates, and retires stale entries so the next investigation starts warm.

In Elastic's published comparison using the exact same model and dataset, the baseline agent without Context Engine took [213 seconds, made 33 tool calls, and still missed a key relationship](https://www.elastic.co/search-labs/blog/context-engineering-for-agents). With Context Engine enabled, the agent finished in 64 seconds across 9 tool calls and used 71% fewer input tokens. On a 20-million-document filtered vector search benchmark, [Elastic's memory store](https://www.elastic.co/search-labs/blog/agent-memory-elastic-context-engine) held average retrieval latency between 25 and 98ms depending on the recall target.

## 2. The Balance Sheet

Elastic's Q2 FY27 financials (for the quarter ended October 31, 2026) show a company growing steadily in enterprise search and observability while absorbing steep GAAP costs and shifting to multi-dimensional AI metering.

| Metric | Q2 FY27 Actual | Context or Benchmark | Source |
| --- | --- | --- | --- |
| Total revenue | $496M | +17% YoY (+17% constant currency) | [Elastic Q2 FY27 Release](https://ir.elastic.co/News--Events/news/news-details/2026/Elastic-Reports-Second-Quarter-Fiscal-2027-Financial-Results/default.aspx) |
| Subscription revenue | $465M | $415M sales-led (+19% YoY) | [Elastic Q2 FY27 Release](https://ir.elastic.co/News--Events/news/news-details/2026/Elastic-Reports-Second-Quarter-Fiscal-2027-Financial-Results/default.aspx) |
| GAAP operating margin | 4.4% | $22M GAAP operating income; $0.00 EPS | [Elastic Q2 FY27 Release](https://ir.elastic.co/News--Events/news/news-details/2026/Elastic-Reports-Second-Quarter-Fiscal-2027-Financial-Results/default.aspx) |
| Non-GAAP operating margin | 22.2% | $110M non-GAAP operating income | [Elastic Q2 FY27 Release](https://ir.elastic.co/News--Events/news/news-details/2026/Elastic-Reports-Second-Quarter-Fiscal-2027-Financial-Results/default.aspx) |
| Adjusted free cash flow | $44M | $1.423B cash and securities | [Elastic Q2 FY27 Release](https://ir.elastic.co/News--Events/news/news-details/2026/Elastic-Reports-Second-Quarter-Fiscal-2027-Financial-Results/default.aspx) |
| RPO and cRPO | $1.858B / $1.157B | +23% YoY RPO; +19% YoY cRPO | [Elastic Q2 FY27 Release](https://ir.elastic.co/News--Events/news/news-details/2026/Elastic-Reports-Second-Quarter-Fiscal-2027-Financial-Results/default.aspx) |
| Customer cohort and NRR | 1,830+ >$100K ACV | Up from >1,600 YoY; ~111% NRR | [MLQ.ai / Q2 Release](https://mlq.ai/news/elastic-shares-fall-after-it-guides-revenue-growth-slowing-to-about-13-next-quarter/) |
| Context Engine speedup | 64s vs. 213s | 9 vs. 33 tool calls; -71% input tokens | [Elasticsearch Labs](https://www.elastic.co/search-labs/blog/context-engineering-for-agents) |

The unit economics cut both ways for Elastic and its customers. For Elastic, non-GAAP profitability looks healthy at 22.2%, yet GAAP operating margin sits at just 4.4% ($22M on $496M revenue) and GAAP diluted EPS was $0.00. Full-year FY27 revenue guidance stayed at a $2.004B midpoint ($2.000B to $2.008B), implying [Q3 revenue growth slowing to roughly 13%](https://mlq.ai/news/elastic-shares-fall-after-it-guides-revenue-growth-slowing-to-about-13-next-quarter/), which sent the stock down about 7% after hours. Elastic also announced a $500M share buyback and an agreement to acquire [HoneyHive](https://ir.elastic.co/News--Events/news/news-details/2026/Elastic-Reports-Second-Quarter-Fiscal-2027-Financial-Results/default.aspx) to add agent evaluation and observability.

For enterprise buyers, Elastic's engineering cuts token waste while introducing a three-part meter. On the savings side, top-snippets retrieval reduced tokens by [27% to 34%](https://www.elastic.co/search-labs/blog/elastic-agent-builder-ai-agents-context-management), and Elasticsearch 9.4 Agent Builder shipped dynamic skills and selective compaction to cut overall token costs by 40%. On the billing side, [AlertZero documentation](https://www.elastic.co/docs/solutions/security/alertzero) spells out three separate cost meters: workflow executions for every Worker run, Elastic Agent Builder executions for every agent analysis response, and per-token charges if using an Elastic Managed LLM (or direct third-party model billing). Precomputing Knowledge Indicators and memories trades higher background indexing and storage compute for lower runtime token latency, a cost shift that shows up in ingestion volume even as per-query LLM bills fall.

## 3. The Edge Cases and Breakages

Elastic's engineering and documentation teams highlight four concrete failure modes where agentic search and automated triage break in production:

1. **Discovery loops and missed relationships.** Without a precomputed context layer, an agent exploring raw indices spends dozens of tool calls inferring schema fields. In Elastic's test case, the baseline agent executed [33 tool calls over 213 seconds](https://www.elastic.co/search-labs/blog/context-engineering-for-agents) and still failed to identify a key entity relationship, proving that extra inference time does not guarantee higher recall.
1. **Stale memory poisoning.** Giving an agent persistent memory across sessions creates a worse failure than amnesia if old facts are never retired. As Elastic's memory engineering post warned, failing to update or forget outdated context causes an agent to [confidently apply a six-month-old workaround](https://www.elastic.co/search-labs/blog/agent-memory-elastic-context-engine) to a changed system. Elastic's mitigation requires a five-part lifecycle (write, update, forget, infer, recall) with background consolidation that retires stale entries.
1. **Context window overflow and drift.** Long-running investigations pull large JSON payloads from observability or security indices. Dumping raw query results into the active prompt crowds out instructions and triggers behavioral drift. Elastic mitigated this by offloading large result sets into an [in-memory conversation context store](https://www.elastic.co/search-labs/blog/elastic-agent-builder-ai-agents-context-management), compacting older turns selectively, and exposing turn-and-tool monitoring APIs because agent behavior shifts as context changes.
1. **Autonomous remediation risk.** Letting an AI SOC or SRE agent isolate hosts or rewrite detection rules unsupervised creates immediate operational blast radius. Both AlertZero and nightshift restrict write actions behind explicit human gates.

Elastic's human escalation path is built into [AlertZero's Watch and Worker architecture](https://www.elastic.co/docs/solutions/security/alertzero/watches-and-workers). Every Worker starts at **Manual** autonomy, meaning each proposed action (closing a false positive, isolating an endpoint, or tuning a rule) waits on a Proposed Actions page with the Worker's evidence and ES|QL queries attached. Teams can raise specific Workers to **Assisted** (runs analysis automatically, waits for approval to act) or **Supervised** (approves its own routine actions), but detection rule changes always wait for human sign-off. Similarly, [Elastic nightshift AI SRE](https://www.elastic.co/observability-labs/blog/elastic-nightshift-ai-sre-alert-investigation) currently surfaces a hypothesis tree of confirmed and dismissed causes for human review, with automatic remediation still pending. Two commercial gaps also remain open: Elastic has not disclosed the HoneyHive acquisition price or closing timeline, and both AlertZero and nightshift remain in preview on Serverless and Elastic 9.6+.

## 4. The Reusable Blueprint

Tech leads building enterprise agents over logs, tickets, or documents can apply four patterns from Elastic's architecture:

- **Precompute schema and entity context out of band.** Do not let runtime agents discover database schemas and service dependencies from scratch on every prompt. Run background automations to distill raw logs and docs into small, indexed context units; Elastic cut tool calls from 33 to 9 and input tokens by 71% with this shift alone.
- **Treat forgetting as a first-class memory operation.** An agent memory store that only appends facts will eventually surface obsolete fixes. Build a background consolidation pass that merges duplicates and expires stale entries, and enforce RBAC filters at vector retrieval time so memory never leaks across tenants or roles.
- **Stub unused tools and offload large payloads.** Keep only tool names and short descriptions in the initial prompt, load full skill instructions on demand, and write large query results to an external scratchpad store instead of the message history. Combining top-snippets retrieval with selective compaction cut Elastic's Agent Builder token bill by 40%.
- **Separate model tiers and start agents at Manual autonomy.** Route high-frequency coverage checks to small Efficient models, reserve Frontier or domain models for deep forensics, and ship every action-taking agent in Manual approval mode with attached query evidence before allowing supervised execution.

## Sources

- [Elastic Reports Second Quarter Fiscal 2027 Financial Results](https://ir.elastic.co/News--Events/news/news-details/2026/Elastic-Reports-Second-Quarter-Fiscal-2027-Financial-Results/default.aspx): Q2 FY27 revenue ($496M), GAAP/non-GAAP margins (4.4% / 22.2%), RPO/cRPO, $44M FCF, and HoneyHive acquisition agreement.
- [Elastic shares fall after it guides revenue growth slowing to about 13% next quarter (MLQ.ai)](https://mlq.ai/news/elastic-shares-fall-after-it-guides-revenue-growth-slowing-to-about-13-next-quarter/): FY27 guidance midpoint ($2.004B), ~13% Q3 growth outlook, >1,830 $100K+ ACV customers, ~111% NRR, and $500M buyback.
- [Context engineering for agents: 33 tool calls down to 9 (Elasticsearch Labs)](https://www.elastic.co/search-labs/blog/context-engineering-for-agents): Baseline 213s / 33 tool calls / missed relationship vs. Context Engine 64s / 9 tool calls / -71% input tokens.
- [Why your agent forgets: The 5 jobs a memory system has to do before it's worth building on (Elasticsearch Labs)](https://www.elastic.co/search-labs/blog/agent-memory-elastic-context-engine): Five memory jobs (write, update, forget, infer, recall), stale-workaround failure mode, RBAC, and 25-98ms latency on 20M documents.
- [Elastic Agent Builder: How we taught AI agents to manage their own context (Elasticsearch Labs)](https://www.elastic.co/search-labs/blog/elastic-agent-builder-ai-agents-context-management): Dynamic skill stubs, conversation context store, 27-34% top-snippets token cut, and 40% overall token cut in Elasticsearch 9.4.
- [AI SOC agents in Elastic Security: How AlertZero works (Elastic Security Labs)](https://www.elastic.co/security-labs/blog/ai-soc-agents-alertzero-workers): AlertZero 4 Watches, 6 Workers, Manual/Assisted/Supervised autonomy, and model tiering.
- [AlertZero Documentation and Glossary (Elastic Docs)](https://www.elastic.co/docs/solutions/security/alertzero): Three-dimension Worker billing (workflow executions, Agent Builder executions, AI tokens) and rule-change human approval gate.
- [Elastic nightshift AI SRE: Automatic alert investigation (Elastic Observability Labs)](https://www.elastic.co/observability-labs/blog/elastic-nightshift-ai-sre-alert-investigation): Proactive Knowledge Indicators from telemetry, hypothesis trees, and human-review preview status.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Precomputing enterprise context turns a 33-hop blind search into a 9-hop moss path, while a fractured stale-memory node shows why outdated context must be retired.
- Geometry: Left-side tangled web of 33 scattered ink segments and open nodes contrasting with a right-side structured moss Context Engine block feeding a clean 9-node path, plus one cracked, detached memory circle drifting below the grid.
- Accent: {{moss}}
- Deliberate imperfection: A single stale memory node detaches below the right-hand index baseline with a broken dashed stem, representing a six-month-old workaround that failed to expire.
-->
