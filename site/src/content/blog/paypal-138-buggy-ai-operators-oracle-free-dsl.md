---
title: 'PayPal Caught 138 of 138 Buggy AI Operators Without an Oracle'
description: 'PayPal''s oracle-free DSL agent blocked 138 of 138 buggy operators while sandbox checks let 129 through, as Q3 2026 TPV hit $487.1B and tech spend hit $831M.'
pubDate: 2026-12-26
publishedAt: '2026-12-26T21:40:20.964Z'
track: case-studies
question: 'How did PayPal block 138 of 138 buggy AI-written operators without ground-truth labels, and what did it cost?'
heroImage: '../../assets/art/paypal-138-buggy-ai-operators-oracle-free-dsl-light.webp'
heroImageDark: '../../assets/art/paypal-138-buggy-ai-operators-oracle-free-dsl-dark.webp'
heroAlt: 'Three tall dark bars push past a broken pale barrier on the left to show buggy operators slipping through, while a solid tall amber wall on the right holds completely intact with empty space behind it.'
readingTime: '8 min read'
notionId: '442ced67-050a-8174-bdbf-d7bf22d7cd23'
---
<div class="tldr">

## Executive TL;DR

- In its December 8, 2026 [NeurIPS 2026 research post](https://developer.paypal.com/community/blog/PayPal_AI_Research_at_NeurIPS_2026) and companion [arXiv:2610.20809](https://arxiv.org/abs/2610.20809) paper, PayPal reported that its oracle-free operator induction gate admitted 0 of 138 buggy arithmetic mutants, while sandbox execution and self-consistency each admitted 129 of 138.
- Without modifying the harness beyond schema adaptation, the same agent expanded answerable exact question-answering sets from 10 to 336 on merchant transactions (33.6x), 15 to 162 on BookSQL ledgers (10.8x), and 13 to 248 on EHRSQL clinical encounters (19.1x), hitting 1.00 exact accuracy versus 0.81 to 0.84 for text-to-SQL baselines.
- Across PayPal's wider NeurIPS 2026 suite, two other production failure modes stood out: neural LLM routers increased billable tokens during 33.27% of own-price hikes (1,006 of 3,024 steps), and Qwen3-8B jumped from 0.00 to 100% stale-memory reliance when outdated notes carried a newer timestamp.
- PayPal's [Q3 2026 Form 8-K Exhibit 99.1](https://www.sec.gov/Archives/edgar/data/1633917/000163391726000086/pypl3q-26earningsrelease.htm) shows the financial scale behind this reliability push: $487,138 million in TPV (+6% YoY), $8,584 million in net revenue (+2% YoY), $831 million in technology and development expense (+3.7% YoY), and $386 million in transaction and credit losses (down 20.1% YoY from $483 million).

</div>

## 1. The Deployment

Exact arithmetic over payment ledgers breaks standard LLM tool use. If an agent guesses a SQL join or synthesizes a helper function that passes unit tests on happy-path records, a subtle sign flip or rounding bug can misstate a merchant payout. PayPal's NeurIPS 2026 CLEA workshop system avoids text-to-SQL drift by restricting a single frozen LLM to a sandboxed, method-free domain-specific language (DSL) and expanding that language through two nested verification loops with zero ground-truth expression labels.

Alongside that research stack, PayPal's Cosmos.AI team runs an enterprise [MCP Gateway](https://developer.paypal.com/community/blog/PayPal_MCP_Gateway/) that fronts internal and approved external tools through one stable connection. Clients start with two stable discovery tools, narrow requests via semantic search, and carry individual user or agent identity into a final IAM authorization check before any tool executes.

Here is the request and self-improvement path for PayPal's oracle-free DSL agent:

1. A user or analyst submits a quantitative question over a structured ledger schema (merchant transactions, BookSQL accounting records, or EHRSQL clinical tables).
1. The frozen LLM drafts two independent DSL expressions using the currently admitted operator set.
1. The inner loop executes both expressions across every validation record and admits the pair only if their output value signatures match exactly.
1. When a recurring capability gap blocks coverage, the outer loop proposes a new Python-free DSL operator written from trusted primitives.
1. Before the new operator joins the catalog, it must pass two deterministic checks: differential testing against an independent reference implementation over fuzzed inputs, and stated metamorphic conservation laws over trusted primitives (for example, checking that the sum of per-group sums equals the total sum).
1. Operators that fail either check are rejected before entering the runtime DSL, so downstream queries run strictly over verified arithmetic primitives.

On the serving side, PayPal pairs these exactness gates with compact-model infrastructure findings from its other NeurIPS 2026 papers: spending scarce quantization bits globally via group-128 scaling (+0.146 bits per weight beats oracle-selected local 8-bit layer restoration by +21 to +52 percentage points across 8 compatible models) and compressing depth with XMerge (removing 4 transformer layers for 1.12x to 1.23x batch-1 decode speedups with 0 collapses across 14 evaluation cells).

## 2. The Balance Sheet

PayPal does not break out standalone AI revenue or GPU spend in its Q3 2026 SEC filing. What the filing does show is a $487.1 billion quarterly payment engine where shaving basis points off transaction losses and support costs matters far more than selling AI add-on seats.

In Q3 2026 (ended September 30, 2026), transaction and credit losses fell $97 million year over year (-20.1%), moving the loss rate from 0.11% to 0.08% of TPV. Customer support and operations dipped 2.9% to $434 million even as payment transactions rose 7% to 6,796 million. Technology and development rose 3.7% to $831 million, while GAAP operating margin dropped 173 basis points to 16.3% largely because restructuring and other charges jumped from $69 million to $255 million.

| Metric | Q3 2025 (USD millions) | Q3 2026 (USD millions) | YoY change |
| --- | --- | --- | --- |
| Total payment volume (TPV) | 458,088 | 487,138 | +6.3% |
| Net revenues | 8,417 | 8,584 | +2.0% |
| Transaction expense | 4,063 | 4,248 | +4.6% |
| Transaction and credit losses | 483 | 386 | -20.1% |
| Customer support and operations | 447 | 434 | -2.9% |
| Technology and development | 801 | 831 | +3.7% |
| Restructuring and other | 69 | 255 | +269.6% |
| GAAP operating income | 1,520 | 1,402 | -7.8% |
| Non-GAAP operating income | 1,568 | 1,613 | +2.9% |
| Transaction margin dollars | 3,871 | 3,950 | +2.0% |
| Free cash flow | 1,718 | 1,431 | -16.7% |

Put the research numbers next to that operating budget. For a company spending $831 million a quarter on technology and development while moving $487.1 billion in TPV, a wrong arithmetic operator is not a minor UX flaw. One subtle bug in a merchant reconciliation tool creates disputes, manual review load, and financial leakage that wipes out compute savings. On the serving economics side, PayPal's LLM routing auction study highlights another hidden cost line: commercial LLM serving prices vary up to 3.9x across hosts and roughly 100x across capability tiers. In cohort T1, switching from fixed pricing to certified mixed equilibria lifted consumer surplus by +0.56% to +3.41% and total supplier profit by +3.35% to +16.46%, yet still left a $0.149 to $0.185 per-query deadweight loss gap compared with an omniscient planner.

## 3. The Edge Cases and Breakages

Across its December 2026 NeurIPS disclosures, PayPal documented four concrete ways production AI systems break even when headline benchmarks look healthy.

| Admission gate or check | Buggy mutants admitted (out of 138) | Valid operators rejected (out of 14) |
| --- | --- | --- |
| Sandbox execution alone | 129 | Not given |
| Self-consistency voting | 129 | Not given |
| Compression heuristics | 101 | Not given |
| Majority-of-five LLM judge | Not given | 2 |
| PayPal differential + conservation gate | 0 | 0 |

1. **Passing the sandbox hides broken math.** In PayPal's 138-mutant soundness stress test, sandbox execution alone admitted 129 buggy operators (93.5%), and self-consistency admitted the same 129 (93.5%). Compression heuristics still let 101 buggy mutants slip through (73.2%). Running code without throwing an exception proves syntax, not correctness. Meanwhile, a majority-of-five LLM judge erred on the other side, rejecting 2 of 14 valid operators (14.3%).
1. **Neural routers violate basic price monotonicity.** Auditing trained VAE-softmax LLM routers across 3,024 own-price hikes revealed that raising a provider's price *increased* its billable tokens 33.27% of the time (1,006 of 3,024 steps). That non-monotonicity breaks smooth pure-strategy auction proofs and traps iterated best response in cycles. PayPal had to replace naive optimization with a 192-entry GPU allocation cache and 2,000 rounds of CPU fictitious play to drive unilateral-deviation residuals down to 3.08e-7 to 7.44e-6.
1. **Uniform ranking losses collapse entity attributes silently.** On PayPal Audience Factory (1 million users, 242 segments, 6.2 million edges), applying a single Bayesian personalized ranking (BPR) loss to both 1:N user-item edges and 1:1 attribute edges collapsed attribute embeddings toward identical vectors (pairwise cosine similarity 0.934, gender linear probe AUC falling to 0.600). Standard test NDCG@10 missed the collapse completely. Splitting cross-entropy onto 1:1 edges restored +2.8% NDCG@10 on Audience Factory and +6.5 to +31.1 percentage points of probe AUC across external benchmarks.
1. **Fresh timestamps trick larger models into stale memory.** On PayPal's SHA-256-pinned 300-scenario persistent-memory benchmark, Qwen3-8B completely ignored plain stale notes (0.00 reliance at level L0) when paired with fresh authoritative tool outputs. Once the stale note carried a newer timestamp (level L3), the same 8B model trusted the outdated note 100% of the time. Larger models parse timestamps faithfully, turning timestamp spoofing into a failure trigger; structured provenance metadata restored at least 0.90 accuracy on 4B (0.90) and 8B (0.95) models, while smaller 0.6B and 1.7B models needed deterministic conflict pre-resolution before prompt assembly (0.95 to 1.00 accuracy).

For escalation and recovery, PayPal's MCP Gateway keeps discovery separate from authorization: semantic search only suggests candidate tools available to the caller's identity, and the Auth SDK checks IAM roles again before execution. In the DSL loop, any operator that violates differential or metamorphic invariants is blocked before humans or downstream agents ever call it.

## 4. The Reusable Blueprint

Four patterns from PayPal's late-2026 production and NeurIPS work transfer cleanly to any team building agents over financial or operational data.

1. **Swap LLM judges for conservation laws on arithmetic paths.** When a skill touches money, inventory, or billing, test it with differential fuzzing and algebraic invariants (such as sum of parts equals the whole). In PayPal's test, deterministic checks dropped buggy admissions from 129/138 down to 0/138.
1. **Audit router allocation caches directly.** Do not assume a neural router sends less traffic to a provider whose price rises. Sweep price hikes against your routing cache to catch monotonicity breaks like PayPal's 33.27% anomaly before linking pricing or SLA rules to the router.
1. **Add attribute probes alongside ranking metrics.** Standard NDCG@10 or click-through rates hide representation collapse on 1:1 categorical edges. Pair every ranking model with a held-out linear probe so silent collapse surfaces in CI.
1. **Match memory-conflict fixes to model scale.** Provenance metadata works once a model is roughly 4B parameters or larger (0.90 to 0.95 accuracy in PayPal's benchmark). If you deploy 0.6B to 1.7B edge models, resolve conflicts deterministically in code before constructing the prompt.

## Try this in five minutes

1. Pick one aggregation function your AI agent or SQL copilot writes often (for example, `sum_by_category` or `net_revenue`). Write 3 tiny mutant versions on paper or in a scratch file: one that drops the last row, one that double-counts a duplicate key, and one that rounds before summing.
1. Run each mutant through your current acceptance check (sandbox execution, one test query, or an LLM-as-judge prompt). Count how many of the 3 pass, just like PayPal's 138-mutant test (`129/138` slipped past sandbox and self-consistency).
1. Now add one metamorphic conservation check with no ground-truth label needed: verify that `sum(group_totals) == grand_total` across 5 random shuffled inputs with duplicate keys and negative values.
1. Re-run all 3 mutants against the conservation check and record how many still survive.
1. Read the result: if any mutant survives step 2, your current gate checks syntax, not math. Block every agent-written financial or analytical operator from entering production until it passes at least two conservation checks on fuzzed inputs.

## Sources

- [PayPal AI Research at NeurIPS 2026 (PayPal Community Blog, Dec. 8, 2026)](https://developer.paypal.com/community/blog/PayPal_AI_Research_at_NeurIPS_2026): primary source for all seven NeurIPS 2026 papers, including the 138-mutant DSL gate, 33.27% LLM routing monotonicity audit, Audience Factory collapse metrics, quantization, XMerge, and memory trust gap results.
- [A Self-Improving Agent that Grows its Own DSL: Oracle-Free Operator Induction for Exact Question Answering (arXiv:2610.20809, Oct. 14, 2026)](https://arxiv.org/abs/2610.20809): preprint backing the two-loop oracle-free DSL operator induction method and cross-family verification findings.
- [PayPal Reports Third Quarter 2026 Results (Form 8-K, Exhibit 99.1, Oct. 27, 2026)](https://www.sec.gov/Archives/edgar/data/1633917/000163391726000086/pypl3q-26earningsrelease.htm): primary SEC filing for Q3 2026 TPV, net revenue, transaction and credit losses, customer support expense, technology and development spend, restructuring, margins, and cash flow.
- [What We Learned Building PayPal's MCP Gateway (PayPal Community Blog, Oct. 8, 2026)](https://developer.paypal.com/community/blog/PayPal_MCP_Gateway/): primary engineering post detailing PayPal's identity-preserving MCP Gateway, two-step semantic discovery, and final IAM authorization check.

<!--
Artwork brief — from the writer routine. Draw per docs/ARTWORK.md,
then delete this comment.

- Argument in one sentence: Three common validation gates let almost every buggy operator pass through a broken barrier, while PayPal's single amber gate holds solid and stops all 138.
- Geometry: On a `{{paper}}` canvas, three tall dark `{{ink}}` bars on the left represent the leaked buggy mutants admitted by sandbox execution (129), self-consistency (129), and compression heuristics (101), pushing across a broken `{{border}}` horizontal barrier; on the right stands one solid tall `{{moss}}` wall spanning the frame height with an empty open column beside it representing zero admitted mutants.
- Accent: `{{moss}}`, concentrated solely on the solid vertical gate wall on the right.
- Deliberate imperfection: The horizontal `{{border}}` barrier splits open cleanly beneath each of the three left bars where bugs slip past, remaining intact only against the solid amber gate.
-->
