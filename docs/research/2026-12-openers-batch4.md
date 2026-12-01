# Opener drafts, batch 4 (2026-12)

These 15 opener paragraphs are proposals for review, drafted to sit directly between the TL;DR block and the first `##` heading for the next 15 highest-value remaining Bucket D posts: all 8 remaining un-addressed `technical` posts followed by the top 7 remaining un-addressed `business` posts (the 2 remaining `business` posts ranking with 1 Bing impression in `docs/telemetry/baseline/2026-11-30-bing-github-io.json`—one of which is also tracker-backed—followed by the 5 newest tracker-backed `business` posts in `site/src/data/agent-tracker.ts`; every selected file was verified to have 0 prose words between `</div>` and its first `##` heading). Every paragraph targets 35-70 words of plain text, leads with the headline outcome or number, and directly answers the post's frontmatter `question:` without duplicating a TL;DR bullet verbatim; no number may be invented, and every figure cited appears in the post body or its TL;DR.

### 1. coding-agent-direct-api-routing-fallback
- track: technical | words: 67 | leads with: 67 minutes (Nov 13) / $20-$200 seats / $4 to $9 failover
- paragraph:
> Interactive Claude Code sessions stalled for 67 minutes on November 13, 2026 (09:58 to 11:05 UTC) while api.anthropic.com stayed operational because browser OAuth logins must refresh session leases against identity servers before spawning tools. Stateless API keys and AWS IAM credentials authenticate directly at the gateway edge, letting $20-$200 monthly seats fail over to Bedrock for $4 to $9 per developer in a one-hour outage without WebSearch.
- sources for the numbers: `67 minutes`, `November 13, 2026`, `09:58` to `11:05 UTC`, and `api.anthropic.com` operational (TL;DR bullet 1; `## The Auth Bottleneck: Why Healthy Model Weights Cannot Save an OAuth Lockout`), `$20–$200 / mo` flat seats, `~$4 to $9 per dev` during a `1-hour` failover window, and disabled `WebSearch` (TL;DR bullet 5; `## Unit Economics of Resilience: Balancing Flat Subscriptions Against API Failover Pools` table).

### 2. ai-agent-eval-harness-ci-cd
- track: technical | words: 68 | leads with: 61.2% to <25% pass^8 / 28.4% to 4.1% flake / $38.40 to $6.15
- paragraph:
> Agent CI suites flake across identical commits because multi-step tool trajectories compound step drift—collapsing a 61.2% single-run pass^1 score below 25% by pass^8—while ungrounded LLM judges add a 28.4% five-run flake rate and 31% false positives. Replacing prompt rubrics with VCR stubs, tree-sitter AST invariants, and clean-room fail-to-pass container grading cuts flake rates to 4.1% and drops 200-task runs from 41.2 to 14.5 minutes and $38.40 to $6.15.
- sources for the numbers: `61.2%` `pass^1` and `< 25%` at `pass^8` (TL;DR bullet 3; `## The Mathematics of Compound Failure: pass@k vs. pass^k`), `28.4%` and `4.1%` flake rate across 5 runs, `200` tasks, `41.2` to `14.5` minutes, and `$38.40` to `$6.15` (TL;DR bullet 5; `## Head-to-Head Benchmark: 4 Agent Evaluation Architectures in CI/CD` table), `31%` false-positive rate (TL;DR bullet 4; `## Why LLM-as-a-Judge Fails on Multi-Step Code and Tool Trajectories`).

### 3. why-coding-agents-replace-rag-local-search
- track: technical | words: 66 | leads with: 6-14 turns / 215ms-545ms vs 4ms-15ms (96% cut) / 100% vs 34%-52%
- paragraph:
> Cloud vector RAG stalls coding agents across 6 to 14 iterative retrieval turns, adding 215ms to 545ms per query while cosine similarity returns only 34% to 52% precision on exact error symbols and 500-token chunks inject 25% to 40% noise. Local ripgrep and ast-grep hit 100% identifier precision in 4ms to 15ms (a 96% latency cut), while Tree-sitter PageRank maps compress repository structure into 1,024 tokens.
- sources for the numbers: `6 and 14` turns, `215ms - 545ms`, `4ms - 15ms`, and `96%` latency reduction (`## How does cloud vector latency compare with local search?`), `34% - 52%` and `100%` precision (`## Why does cosine distance break code navigation?`), `500-token` chunks and `25% to 40%` noise (TL;DR bullet 3), `1,024-token` budget (TL;DR bullet 4; `## Structural Maps: Tree-sitter and PageRank Over Code Chunks`).

### 4. the-agent-protocol-shortlist-is-now-two-mcp-and-a2a
- track: technical | words: 65 | leads with: 50+ partners / 4-layer stack
- paragraph:
> Teams building multi-agent systems need both protocols because each solves a distinct architectural boundary: MCP uses a client-server JSON-RPC interface with rigid schemas to fetch read-only resources and invoke tools, whereas Google's A2A (backed by over 50 partners) uses public JSON Agent Cards and stateful Task IDs over HTTP and SSE to delegate work between peer agents, a four-layer pattern Elastic already runs in production.
- sources for the numbers: `more than 50` technology partners (TL;DR bullet 1), `four-protocol` phased stack (TL;DR bullet 4; `## The academic case for stacking all four`), JSON-RPC schemas (`## What does MCP do?`), Agent Cards, Task IDs, HTTP, and SSE (`## What does A2A do?`), Elastic production pipeline (TL;DR bullet 5; `## What the stack looks like in production`).

### 5. prompt-caching-scheduled-agent-savings
- track: technical | words: 69 | leads with: 5-minute window / 1.25x ($2.50 vs $2) / 1.35x vs 2.0x / 90% vs 50%
- paragraph:
> Prompt caching saves money on scheduled agents only when prefixes stay byte-identical inside a five-minute window; otherwise timestamp or tool-order drift turns every cron run into a 1.25x write surcharge on Anthropic ($2.50 versus $2 per million tokens). With stable prefixes, Sonnet 5 breaks even after one reuse (1.35x across two calls versus 2.0x uncached) with 90%-off $0.20 reads, while OpenAI offers a penalty-free 50% discount above 1,024 tokens.
- sources for the numbers: `five minutes` TTL (TL;DR bullet 6; `## When does prompt caching break even?`), `1.25x` write, `1.35x` vs `2.0x` across two calls, and `90%` discount (TL;DR bullet 1; `## When does prompt caching break even?`), `$2`, `$2.50`, and `$0.20` per million tokens (`## What is the cache, actually?`), `50%` discount and `1,024` tokens (TL;DR bullets 4-5; `## Anthropic vs OpenAI: two different bets`).

### 6. what-is-mcp-model-context-protocol
- track: technical | words: 66 | leads with: JSON-RPC 2.0 / 3 primitives / 5x10=50 to N+M
- paragraph:
> When software supports Anthropic's open Model Context Protocol, it runs a JSON-RPC 2.0 server exposing three primitives—read-only Resources, interactive Prompts, and permission-gated Tools—over local stdio or Streamable HTTP. That standard turns an N x M custom connector bottleneck, such as wiring 5 AI interfaces to 10 enterprise data sources across 50 brittle pipelines, into an N + M integration where any compliant host discovers capabilities dynamically.
- sources for the numbers: `JSON-RPC 2.0` and `three` core primitives (TL;DR bullets 2-3; `## What are MCP's three core primitives?`), `stdio` and `Streamable HTTP` (`## Transport Layers: Local vs Remote`), `5` AI interfaces, `10` data sources, `50` pipelines, and `N × M` to `N + M` (`## What problem does MCP solve?`).

### 7. what-is-rag-retrieval-augmented-generation
- track: technical | words: 63 | leads with: 1M-2M windows / O(n²) >3s TTFT / 10-20+ pt drop / 2,000-4,000 tokens
- paragraph:
> You still need RAG for production querying because pasting documents into 1M-to-2M-token windows incurs quadratic O(n²) attention latency (over 3 seconds time-to-first-token) and triggers Lost in the Middle recall drops of 10 to 20-plus percentage points. Standard and hybrid RAG across 100k-plus documents keep prompts flat at 2,000 to 4,000 targeted tokens per turn, preserving verifiable attribution and fresh knowledge without retraining weights.
- sources for the numbers: `1M to 2M` token context windows (`## The 1M-Token Window Era and Context Rot`), `O(n²)` complexity (`## What are RAG's cost and latency trade-offs?`), `10 to 20+` percentage points (`## The "Lost in the Middle" Degradation`), `TTFT > 3s`, `100k+` documents, and `2,000–4,000` tokens per turn (`## Architectural Trade-off Matrix` table).

### 8. cert-in-ai-agent-incident-reporting-vs-safe
- track: technical | words: 68 | leads with: 6 hours (CERT-In) / 1 year & 1 crore / 72 hours (DPDP) vs 4 business days (SAFE)
- paragraph:
> Any AI agent reaching an unauthorized system or dataset triggers India's legally binding six-hour reporting clock to CERT-In from the moment of discovery, with no AI exception under the April 2022 directions and penalties up to one year's imprisonment or one crore rupees. If personal data is exposed, DPDP rules add a 72-hour report to the Data Protection Board, outpacing SAFE's voluntary 72-hour customer and four-business-day exchange deadlines.
- sources for the numbers: `6 hours` (`six hours`) and `28 April 2022` directions (TL;DR bullet 3; `## SAFE's timeline vs CERT-In's six-hour rule`), `a year's imprisonment` and `one crore rupees` (`## SAFE's timeline vs CERT-In's six-hour rule`), `72-hour` DPDP report to Data Protection Board (TL;DR bullet 4; `## SAFE's timeline...` table), SAFE `72 hours` customer notice and `4 business days` exchange report (TL;DR bullet 2; `## SAFE's timeline...` table).

### 9. enterprise-ai-bill-rising-token-price-falling
- track: business | words: 65 | leads with: 95% price drop / 80% agent tokens / 50x loops / 18.5% ($28,800 of $156,000)
- paragraph:
> Corporate AI invoices are tripling despite a 95% per-token price drop because autonomous agents—now driving 80% of OpenRouter tokens after growing 37x—multiply consumption 50x in 10-cycle loops ($5.00 to $8.00 per task) while quadratic context growth fills turns past 120,000 tokens. Meanwhile, raw model inference represents just 18.5% ($28,800) of a $156,000 Year-1 production stack, with data prep, vector databases, and governance absorbing roughly 70%.
- sources for the numbers: `95%` discount (`## The token price paradox: why cheap intelligence produces expensive invoices`), `80%` OpenRouter tokens, `37x` growth, `50x` multiplier, `10-cycle` loop, `$5.00-$8.00` per task, and `>120,000` tokens (TL;DR bullet 3; `## Agentic token inflation: how multi-turn autonomous loops multiply compute usage 50x`), `18.5%`, `$28,800`, `$156K` Year-1 stack, and `~70%` non-token TCO (TL;DR bullet 4; `## Deconstructing enterprise TCO: the hidden toll of data pipelines, vector stores, and human tuning` text & table).

### 10. budget-ai-costs-per-token-pricing
- track: business | words: 65 | leads with: 3.5 chars/token / 5x output ($10 vs $2) / $4.50 to $14.50 per 1,000 runs
- paragraph:
> AI bills run per token—roughly 3.5 English characters each—because output length varies wildly and response tokens cost five times input tokens ($10 versus $2 per million on Sonnet 5). Auditing vendor quotes requires checking three numbers: the production model tier ($5 Haiku, $10 Sonnet, or $25 Opus per million output, shifting a 1,000-interaction batch from $4.50 to $14.50), average output tokens, and repeated cached input.
- sources for the numbers: `3.5` English characters per token (TL;DR bullet 6; `## What is a token, and why does it matter for your invoice?`), `5x` (`five times`), `$10` vs `$2` per million (TL;DR bullet 1; `## The meter you didn't know was running`), `$5`, `$10`, `$25` per million output (TL;DR bullet 2; `## Three questions that catch an inflated vendor quote`), `1,000-interaction` batch and `$4.50` to `$14.50` (`## What happens when the model swaps under you`).

### 11. enterprise-ai-model-routing-cost-optimization
- track: business | words: 67 | leads with: 69% of USD 176.8B / 20% tokens for 4% dollars / USD 64,800 saved
- paragraph:
> Anthropic, OpenAI, and Google capture 69% of USD 176.8 billion in enterprise AI spend because buyers hold hyperscaler cloud credits and default coding workflows (USD 34 billion of the USD 77 billion app market) to flagship APIs. Yet open-weight models process 20% of tokens for 4% of dollars, and routing 60% of 10 billion monthly routine tokens to 30%-cheaper serverless endpoints saves USD 64,800 annually before caching.
- sources for the numbers: `69 percent` and `USD 176.8 billion` (TL;DR bullet 1; `## The 69 percent concentration: why frontier labs still own most enterprise AI dollars`), `USD 34 billion` and `USD 77 billion` (`## The 69 percent concentration...` text & table), `20 percent` (`1 in 5`) tokens and `4 percent` (`1 in 25`) dollars (TL;DR bullet 3; `## The 80 percent agent tax...`), `60 percent`, `10 billion` monthly tokens, `30 percent` lower, and `USD 64,800` per year (`## Serverless open weights: capturing 30 percent discounts without GPU ops overhead`).

### 12. enterprise-ai-measurable-roi-gap-kpmg-insurance-outlook
- track: business | words: 67 | leads with: 1% of 100 insurers / 82% priority / 64% budget 11%-20% / 3% modernized
- paragraph:
> Only 1% of 100 major insurers in KPMG's 2026 survey see measurable AI returns despite 82% prioritizing AI and 64% committing 11% to 20% of budgets because isolated tools cannot move fragmented legacy cores. While 77% report modernization progress, just 3% are fully modernized end to end, leaving workflow gains stuck in manual handoffs as implementation cost barriers jumped from 37% to 48% alongside 52% skills shortages.
- sources for the numbers: `1 percent`, `100` insurance CEOs, `82 percent`, `64 percent`, and `11 to 20 percent` (TL;DR bullet 1; `## The 1 percent paradox: why massive AI budgets outpace measurable returns`), `77 percent` and `3 percent` (TL;DR bullet 2; `## The 3 percent modernization trap: why isolated pilots fail to compound`), `37 percent to 48 percent` and `52 percent` (TL;DR bullet 3; `## Rising implementation bills: unpacking the jump from 37 to 48 percent cost friction`).

### 13. salesforce-token-caps-enterprise-ai-budgets
- track: business | words: 68 | leads with: USD 1,000 / USD 500 / USD 100 / 10x tokens for 2x PRs / 43% over budget
- paragraph:
> Role-based AI budgets curb runaway spend without stalling builders by pairing monthly allowances—such as Salesforce's USD 1,000 for technical sales, USD 500 for delivery, and USD 100 for sellers—with a 20% manager overflow pool and 90-day outcome gates. Jellyfish telemetry shows top-decile spenders burn 10x the tokens for 2x the merged PRs (lifting PR cost from USD 0.26 to USD 25), explaining why 43% of leaders exceed budgets.
- sources for the numbers: `USD 1,000`, `USD 500`, and `USD 100` (TL;DR bullet 1; `## From adoption to impact: inside Salesforce's 1,000-to-100 USD token memo`), `20 percent` overflow pool and `90-day` review (TL;DR bullet 4; `## The CFO playbook: designing role caps, team pools, and outcome gates`), `10x` tokens, `2x` merged PRs, and `USD 0.26 to roughly USD 25` (TL;DR bullet 3; `## The diminishing return curve: why 10x token spend only buys 2x output`), `43 percent` over budget (TL;DR bullet 4; `## How JPMorgan, Apple, Tesla, and Salesforce tier employee AI budgets`).

### 14. anthropic-compute-commitments-enterprise-risk
- track: business | words: 68 | leads with: USD 895.4B (USD 900.9B IPO) / USD 451.6B by 2030 vs USD 250B / 58% Q3 revenue
- paragraph:
> Anthropic's USD 895.4 billion Form S-1/A compute obligation through 2045 (USD 900.9 billion at IPO)—including USD 451.6 billion due before 2030 against roughly USD 250 billion in post-IPO liquidity—creates renewal lock-in risk because pure-play labs absorb leases strictly as fixed costs, consuming 58% of Q3 revenue. Buyers should keep direct contracts to 12-month terms, route Claude through AWS Bedrock or Google Cloud commits, and require 12-month deprecation notices.
- sources for the numbers: `USD 895.4 billion`, `2045`, and `USD 900.9 billion` (TL;DR bullet 1; `## Inside the USD 895.4 billion S-1 number: mapping Anthropic's compute obligations`), `USD 451.6 billion` before `2030` and `~USD 250 billion` liquidity (TL;DR bullet 2; `## Inside the USD 895.4 billion S-1 number...` table), `58%` of Q3 revenue (TL;DR bullet 3; `## How vendor balance sheets hit your API renewal: pricing, margins, and lock-in`), `12-month` terms and `12-month` deprecation notices (`## The enterprise procurement shield: cloud marketplaces and portability clauses`).

### 15. chief-ai-officer-budget-authority-kill-gates
- track: business | words: 68 | leads with: 82% of 1,667 CAIOs / 96% vs 46% kill-gates / 8 vs 13.5 months
- paragraph:
> Four out of five (82%) of 1,667 surveyed Chief AI Officers lack full budget control because boards created the seat for policy and risk oversight while leaving capital inside separate IT and business-unit ledgers. The empowered 18% enforce sponsor-blind kill-gates—halting 96% of failing initiatives versus 46% among peers—reinvest 95% of gains, move 49% of pilots to production (versus 33%), and scale enterprise-wide in 8 months instead of 13.5.
- sources for the numbers: `82%` (frontmatter `question:`; `## The figurehead trap: why 82 percent of Chief AI Officers cannot move a dollar`), `1,667` CAIOs and `18%` control (TL;DR bullet 1; `## The figurehead trap...`), `96%` vs `46%` kill-gates, `95%` reinvest, `49%` vs `33%` pilot-to-production, and `8 months` vs `13.5` months (TL;DR bullets 2-3; `## What the top 18 percent do differently: kill-gates, reallocation, and 8-month scaling` table).

## Review checklist

- Verify every figure (outage minutes, benchmark pass^k rates, latency percentiles, API token rates, survey percentages, and S-1 commitments) against the primary sources linked in each post before merging into the post body.
- Mirror any approved opener paragraph into the corresponding Notion page in Article Production so the Notion-to-GitHub sync does not overwrite or drift from the repo file.
- Confirm none of the opener sentences repeat an existing Executive TL;DR bullet verbatim or introduce markdown emphasis, links, or throat-clearing above the first `##` heading.
