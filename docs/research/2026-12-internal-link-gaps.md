# Internal-Link Gap Audit Across Corpus (2026-12)

Measured programmatically on 2026-12-01 against:
- All **139 published posts** (`!draft`) in `site/src/content/blog/*.md` (140 markdown files total; 1 draft excluded: `zubin-ghahramani-ai-uncertainty-deepmind.md` in `talks`)
- **45 claims** across **44 distinct backing articles** in `site/src/data/agent-tracker.ts` (`/tracker/` and `/tracker/claim/<id>/`)
- `/tools/prompt-caching-calculator/` (`site/src/pages/tools/prompt-caching-calculator.astro`)
- **5 topic hubs** in `site/src/data/topics.ts` (`/topics/<topic>/`)
- Bing baseline telemetry in `docs/telemetry/baseline/2026-11-30-bing-github-io.json` (94 days, 2026-08-27 to 2026-11-28: 185 traffic impressions / 6 clicks; 163 page-level impressions / 6 clicks across 25 distinct URLs)
- Target clusters and asset strategy in `docs/PLAN-2026-12.md`

> **Build-time note (`site/plugins/rehype-internal-links.mjs`):** At build time, `rehypeInternalLinks` injects up to `MAX_LINKS = 5` first-mention regex links per article from a 92-pattern lookup table (`TERMS`). However, it injects **0 links** to `/tracker/`, `/tracker/claim/<id>/`, or `/tools/prompt-caching-calculator/`, and only links to 2 of the 5 topic hubs (`/topics/case-studies/` and `/topics/talks/`). All metrics below measure **authored markdown body-prose links** (`/blog/...`, `/tracker/...`, `/tools/...`, `/topics/...`), which represent intentional editorial architecture and topical context.

---

## 1. Corpus Link Summary

| Metric | Value | Notes |
|---|---:|---|
| Published posts (`!draft`) | **139** | 140 files on disk minus 1 draft |
| Total body-prose internal links | **12** | Across the entire 139-post corpus |
| — Links to `/blog/<slug>/` | **11** | All 11 targets exist and are published |
| — Links to `/tracker/` or `/tracker/claim/<id>/` | **1** | Only `klarna-ai-customer-service-graded-honestly` → `/tracker/` |
| — Links to `/tools/...` | **0** | Zero links to `/tools/prompt-caching-calculator/` |
| — Links to `/topics/...` | **0** | Zero links to any topic hub |
| Posts with ≥ 1 outbound body-prose internal link | **6** (4.3%) | 133 posts (95.7%) have zero outbound internal links |
| Posts with ≥ 1 inbound body-prose internal link | **11** (7.9%) | Maximum inbound links to any single post is **1** |
| **Zero-inbound (orphan) posts** | **128** (92.1%) | 128 of 139 published posts have 0 editorial inbound links |
| Mean inbound links per post | **0.079** | 11 ÷ 139 |
| Median inbound links per post | **0** | 128 posts sit at 0 |
| Posts listed in ≥ 1 hub in `site/src/data/topics.ts` | **55** (39.6%) | 84 published posts (60.4%) belong to no topic hub |

### Breakdown by Track

| Track | Published Posts | Outbound Body Links | Inbound Body Links | Orphan Posts (0 inbound) | Orphan Rate |
|---|---:|---:|---:|---:|---:|
| `technical` | 36 | 8 | 3 | 33 | 91.7% |
| `business` | 28 | 0 | 2 | 26 | 92.9% |
| `case-studies` | 27 | 3 | 2 | 25 | 92.6% |
| `talks` | 25 | 1 | 2 | 23 | 92.0% |
| `basics` | 23 | 0 | 2 | 21 | 91.3% |
| **Total** | **139** | **12** | **11** (+1 `/tracker/`) | **128** | **92.1%** |

**Existing 12 authored body-prose internal links (complete inventory):**
1. `agent-framework-20-year-old-bugs` → `/blog/cert-in-ai-agent-incident-reporting-vs-safe/`
2. `agent-framework-20-year-old-bugs` → `/blog/enterprise-ai-agent-roi/`
3. `cert-in-ai-agent-incident-reporting-vs-safe` → `/blog/agent-framework-20-year-old-bugs/`
4. `cert-in-ai-agent-incident-reporting-vs-safe` → `/blog/eu-ai-act-timeline-chatgpt-kratsios/`
5. `feynman-technique-prompt-engineering-mental-models` → `/blog/what-a-context-window-is-and-why-it-fills-up/`
6. `feynman-technique-prompt-engineering-mental-models` → `/blog/why-ai-gives-different-answers-every-time/`
7. `klarna-ai-customer-service-graded-honestly` → `/tracker/`
8. `klarna-ai-customer-service-graded-honestly` → `/blog/commonwealth-bank-ai-fraud-detection/`
9. `klarna-ai-customer-service-graded-honestly` → `/blog/block-ai-champions-program-goose/`
10. `musk-yc-ai-startup-school-talk` → `/blog/ai-uncertainty-ghahramani-deepmind-podcast/`
11. `openai-keeps-deleting-models-you-depend-on-here-s-the-archit` → `/blog/fine-tuning-vs-prompting-when/`
12. `openai-keeps-deleting-models-you-depend-on-here-s-the-archit` → `/blog/claude-model-tiers-opus-sonnet-haiku/`

---

## 2. Asset Funnel Gaps

### 2A. Tracker Backing Articles Missing Back-Links to `/tracker/` or `/tracker/claim/<id>/`

`site/src/data/agent-tracker.ts` defines **45 claims** backed by **44 distinct published posts** (`uber-querygpt-text-to-sql-case-study` backs 2 claims). Only **1** of the 44 articles (`klarna-ai-customer-service-graded-honestly`) links to `/tracker/`, and **0 of 44** link to their claim permalink (`/tracker/claim/<id>/`).

**43 backing articles (44 claims, 97.7%) fail to link back to `/tracker/` or `/tracker/claim/<id>/`:**

| # | Backing `article` slug | Track | Missing Claim Permalink (`id`) | Inbound Body Links | Bing Imp |
|---:|---|---|---|---:|---:|
| 1 | `uber-querygpt-text-to-sql-case-study` | `case-studies` | `uber-querygpt-140k-hours-unsupported`, `uber-querygpt-authoring-time` | 0 | 65 |
| 2 | `mckinsey-outcome-based-pricing-billable-hour` | `business` | `mckinsey-25-percent-outcome-based-fees` | 0 | 7 |
| 3 | `block-ai-champions-program-goose` | `case-studies` | `block-ai-champions-code-69-percent` | 1 | 3 |
| 4 | `agent-memory-filesystem` | `technical` | `agent-memory-filesystem` | 0 | 2 |
| 5 | `it-rules-2026-ai-takedown-compliance` | `business` | `meity-it-rules-2026-3-hour-takedown` | 0 | 2 |
| 6 | `commonwealth-bank-ai-fraud-detection` | `case-studies` | `commonwealth-bank-fraud-losses-attribution` | 1 | 1 |
| 7 | `agent-framework-20-year-old-bugs` | `technical` | `check-point-agent-framework-cves` | 1 | 1 |
| 8 | `enterprise-ai-bill-rising-token-price-falling` | `business` | `epoch-ai-inference-prices-13x-bills-rise` | 0 | 1 |
| 9 | `structured-outputs-latency-overhead` | `technical` | `xgrammar-json-decoding-40-percent-latency` | 0 | 1 |
| 10 | `eu-ai-act-timeline-chatgpt-kratsios` | `talks` | `eu-ai-act-timeline-chatgpt-kratsios` | 1 | 0 |
| 11 | `enterprise-ai-agent-roi` | `business` | `gartner-agentic-ai-cancellations-2027` | 1 | 0 |
| 12 | `the-95-percent-number` | `technical` | `the-95-percent-number` | 0 | 0 |
| 13 | `ai-overviews-traffic-loss-measure-your-own` | `business` | `ai-overviews-traffic-loss-measure-your-own` | 0 | 0 |
| 14 | `gitlab-duo-ai-gateway-autopsy` | `case-studies` | `gitlab-duo-crr-walked-back` | 0 | 0 |
| 15 | `the-big-four-blame-ai-for-the-graduate-hiring-cuts-the-wider` | `business` | `big-four-graduate-hiring-cuts-ai` | 0 | 0 |
| 16 | `block-goose-builderbot-ai-autopsy` | `case-studies` | `block-4000-jobs-ai-operating-model` | 0 | 0 |
| 17 | `coinbase-onramp-fraud-agent-rlvr-autopsy` | `case-studies` | `coinbase-llm-fraud-agent-ab-test` | 0 | 0 |
| 18 | `anthropic-compute-commitments-enterprise-risk` | `business` | `anthropic-compute-commitments-2045` | 0 | 0 |
| 19 | `enterprise-ai-measurable-roi-gap-kpmg-insurance-outlook` | `business` | `kpmg-insurers-1-percent-ai-roi` | 0 | 0 |
| 20 | `why-the-harness-matters-more-than-model` | `talks` | `yc-arc-agi-3-harness-95-percent` | 0 | 0 |
| 21 | `airbnb-glowc-classifier-autopsy` | `case-studies` | `airbnb-2b-classifier-1-percent-cost` | 0 | 0 |
| 22 | `anthropic-siren-agent-sandbox-escape-mitigation` | `technical` | `anthropic-siren-sandbox-escape-32-percent` | 0 | 0 |
| 23 | `atlassian-rovo-mcp-teamwork-graph-autopsy` | `case-studies` | `atlassian-rovo-87-percent-85-margin` | 0 | 0 |
| 24 | `booking-agenthub-ai-conversion-token-cost-autopsy` | `case-studies` | `booking-ai-agents-booking-channel` | 0 | 0 |
| 25 | `hubspot-breeze-outcome-pricing-nrr-autopsy` | `case-studies` | `hubspot-breeze-72-percent-resolution` | 0 | 0 |
| 26 | `intuit-genos-financial-llm-autopsy` | `case-studies` | `intuit-genos-latency-and-tax-accuracy` | 0 | 0 |
| 27 | `servicenow-now-assist-autopsy` | `case-studies` | `servicenow-ai-1b-acv` | 0 | 0 |
| 28 | `uber-software-factory-code-mode-autopsy` | `case-studies` | `uber-70-percent-ai-agent-prs` | 0 | 0 |
| 29 | `wix-base44-base-1-gross-margin-autopsy` | `case-studies` | `wix-base44-58-percent-gross-margin` | 0 | 0 |
| 30 | `enterprise-ai-model-routing-cost-optimization` | `business` | `menlo-ventures-176b-ai-spend-69-percent` | 0 | 0 |
| 31 | `chief-ai-officer-budget-authority-kill-gates` | `business` | `ibm-ibv-18-percent-caio-budget-control` | 0 | 0 |
| 32 | `llmjacking-enterprise-cloud-security` | `business` | `mandiant-gtig-llmjacking-1m-victim` | 0 | 0 |
| 33 | `salesforce-token-caps-enterprise-ai-budgets` | `business` | `salesforce-1000-usd-employee-token-cap` | 0 | 0 |
| 34 | `ai-coding-remediation-five-budgets` | `business` | `activestate-93-output-94-remediation` | 0 | 0 |
| 35 | `byte-pair-encoding-explained-simple` | `basics` | `bpe-token-chunking-arithmetic-failure` | 0 | 0 |
| 36 | `speculative-decoding-agent-tool-calling` | `technical` | `nvidia-speculative-decoding-agents` | 0 | 0 |
| 37 | `coding-agent-diff-application-failure` | `technical` | `aider-half-coding-agent-edits-fail` | 0 | 0 |
| 38 | `claude-code-agents-md-loading` | `technical` | `harbor-claude-code-skips-agents-md` | 0 | 0 |
| 39 | `stanford-cs329z-when-multi-agent-systems-hurt` | `talks` | `google-180-config-multi-agent-vs-single` | 0 | 0 |
| 40 | `stanford-cs329z-gepa-vs-grpo-distillation` | `talks` | `gepa-35x-fewer-rollouts-than-grpo` | 0 | 0 |
| 41 | `openai-devday-2026-ultrafast-cache-economics` | `talks` | `openai-gpt-6-1-soul-95-percent-cache` | 0 | 0 |
| 42 | `code-with-claude-london-2026-routines-advisor` | `talks` | `anthropic-api-17x-yoy-growth` | 0 | 0 |
| 43 | `handshake-ai-rl-environments-frontier-data` | `talks` | `handshake-ai-2000-per-rl-task` | 0 | 0 |

*(Note: `klarna-ai-customer-service-graded-honestly` links to `/tracker/` in prose, though not to `/tracker/claim/klarna-ai-customer-service-graded-honestly/`.)*

### 2B. Caching & Token-Cost Economics Posts Missing `/tools/prompt-caching-calculator/`

**50 unique published posts** discuss prompt caching, KV-cache, prefix caching, or token-cost economics; **0 of 50** link to `/tools/prompt-caching-calculator/`.

**Tier 1 — Direct prompt caching, KV-cache, or prefix-caching posts (24 posts, 0 link to calculator):**
- `technical` (6): `prompt-caching-scheduled-agent-savings`, `prefix-caching-agent-harness`, `claude-model-tiers-opus-sonnet-haiku` (12 Bing imp), `kv-cache-explained`, `hugging-face-openrouter-llm-routing`, `speculative-decoding-agent-tool-calling`
- `talks` (8): `agent-memory-memgpt-kv-cache-memoryarena`, `reiner-pope-blackwell-roofline-fast-mode`, `openai-devday-2026-ultrafast-cache-economics`, `ai-agent-design-patterns-cs329z`, `dont-build-agents-build-skills`, `stanford-cs329z-when-multi-agent-systems-hurt`, `test-time-compute-scaling-frontier`, `code-with-claude-london-2026-routines-advisor`
- `business` (5): `open-weight-vs-closed-api-total-cost-ownership`, `enterprise-ai-model-routing-cost-optimization`, `enterprise-ai-pricing-audit-seats-vs-tokens`, `enterprise-ai-bill-rising-token-price-falling` (1 Bing imp), `enterprise-ai-api-spend-visibility`
- `case-studies` (5): `netflix-in-house-llm-serving-rart-judge-autopsy`, `uber-software-factory-code-mode-autopsy`, `pinterest-4b-journey-llm-gpu-cost-autopsy`, `airbnb-glowc-classifier-autopsy`, `duolingo-max-gpt4-autopsy`

**Tier 2 — Token-cost, per-token billing, and inference unit-economics posts (26 additional posts, 0 link to calculator):**
- `basics` (1): `what-is-a-token-ai-billing`
- `business` (6): `budget-ai-costs-per-token-pricing` (1 Bing imp), `salesforce-token-caps-enterprise-ai-budgets`, `snowflake-atlassian-ai-budget-overrun-governance`, `apple-intelligence-usage-packs-enterprise-pricing`, `fine-tuning-vs-prompting-when`, `google-workspace-mcp-mandate-scaled-billing`
- `technical` (2): `inkling-2-mini-looped-transformer-bandwidth-cost`, `coding-agent-direct-api-routing-fallback`
- `talks` (3): `why-pdfs-break-frontier-vlms-reducto-r1`, `why-the-harness-matters-more-than-model`, `stanford-cs329z-gepa-vs-grpo-distillation`
- `case-studies` (14): `figma-ai-agent-mcp-margin-autopsy`, `snowflake-cortex-gross-margin-ai-credits-autopsy`, `wix-base44-base-1-gross-margin-autopsy`, `cloudflare-workers-ai-gateway-code-mode-autopsy`, `datadog-bits-ai-scout-mcp-autopsy`, `servicenow-now-assist-autopsy`, `hubspot-breeze-outcome-pricing-nrr-autopsy`, `gitlab-duo-ai-gateway-autopsy`, `atlassian-rovo-mcp-teamwork-graph-autopsy`, `booking-agenthub-ai-conversion-token-cost-autopsy`, `doordash-ask-assistant-autopsy`, `shopify-sidekick-task-experts-autopsy`, `spotify-generative-recommendation-tensorrt-llm-autopsy`, `coinbase-onramp-fraud-agent-rlvr-autopsy`

---

## 3. High-Value Orphan & Under-Linked Posts (0–1 Inbound Body Links)

Across the corpus, **18 published `/blog/<slug>/` posts** have Bing search impressions (plus `what-is-mcp-model-context-protocol` via the `/unstop-mcp/` redirect in `site/astro.config.mjs`: 5 imp, pos 4.4) and **44 published posts** back tracker claims (`9` overlap; **53 unique posts**, or **54** counting the `/unstop-mcp/` target). Because the corpus maximum inbound body-link count is **1**, **all 54 high-value posts have 0–1 inbound body links** (45 have **0** inbound links; 9 have **1** inbound link).

### Ranked Table (All 19 Bing-Indexed Posts + Top Tracker-Cited Orphans)

| Rank | Slug | Track | Bing Imp / Clicks (Pos) | Tracker Claims | Inbound Links | Outbound Links |
|---:|---|---|---|---:|---:|---:|
| 1 | `uber-querygpt-text-to-sql-case-study` | `case-studies` | **65 / 4** (5.3) | 2 | **0** | 0 |
| 2 | `what-is-temperature-in-ai` | `basics` | **26 / 0** (6.8) | 0 | **0** | 0 |
| 3 | `mcp-stateless-spec-2026-migration-guide` | `technical` | **18 / 0** (5.8) | 0 | **0** | 0 |
| 4 | `claude-model-tiers-opus-sonnet-haiku` | `technical` | **12 / 0** (5.2) | 0 | **1** | 0 |
| 5 | `mckinsey-outcome-based-pricing-billable-hour` | `business` | **7 / 0** (6.0) | 1 | **0** | 0 |
| 6 | `what-is-mcp-model-context-protocol` *(via `/unstop-mcp/`)* | `technical` | **5 / 0** (4.4) | 0 | **0** | 0 |
| 7 | `feynman-technique-prompt-engineering-mental-models` | `technical` | **3 / 0** (3.0) | 0 | **0** | 2 |
| 8 | `block-ai-champions-program-goose` | `case-studies` | **3 / 0** (5.7) | 1 | **1** | 0 |
| 9 | `agent-memory-filesystem` | `technical` | **2 / 0** (2.5) | 1 | **0** | 0 |
| 10 | `it-rules-2026-ai-takedown-compliance` | `business` | **2 / 0** (5.0) | 1 | **0** | 0 |
| 11 | `ai-uncertainty-ghahramani-deepmind-podcast` | `talks` | **2 / 0** (3.5) | 0 | **1** | 0 |
| 12 | `enterprise-ai-bill-rising-token-price-falling` | `business` | **1 / 0** (2.0) | 1 | **0** | 0 |
| 13 | `prefix-caching-agent-harness` | `technical` | **1 / 0** (1.0) | 0 | **0** | 0 |
| 14 | `budget-ai-costs-per-token-pricing` | `business` | **1 / 0** (5.0) | 0 | **0** | 0 |
| 15 | `structured-outputs-latency-overhead` | `technical` | **1 / 0** (8.0) | 1 | **0** | 0 |
| 16 | `gemini-3-7-flash-deepseek-v4-cheap-vision-models` | `technical` | **1 / 0** (9.0) | 0 | **0** | 0 |
| 17 | `openai-agent-stack-computer-use` | `talks` | **1 / 0** (10.0) | 0 | **0** | 0 |
| 18 | `commonwealth-bank-ai-fraud-detection` | `case-studies` | **1 / 0** (3.0) | 1 | **1** | 0 |
| 19 | `agent-framework-20-year-old-bugs` | `technical` | **1 / 0** (10.0) | 1 | **1** | 2 |
| 20 | `the-95-percent-number` *(homepage plate)* | `technical` | 0 / 0 | 1 | **0** | 0 |
| 21 | `ai-overviews-traffic-loss-measure-your-own` *(homepage plate)* | `business` | 0 / 0 | 1 | **0** | 0 |
| 22 | `klarna-ai-customer-service-graded-honestly` *(homepage plate)* | `case-studies` | 0 / 0 | 1 | **0** | 3 |
| 23 | `eu-ai-act-timeline-chatgpt-kratsios` *(homepage plate)* | `talks` | 0 / 0 | 1 | **1** | 0 |
| 24 | `anthropic-siren-agent-sandbox-escape-mitigation` | `technical` | 0 / 0 | 1 | **0** | 0 |
| 25 | `why-the-harness-matters-more-than-model` | `talks` | 0 / 0 | 1 | **0** | 0 |
| 26 | `gitlab-duo-ai-gateway-autopsy` | `case-studies` | 0 / 0 | 1 | **0** | 0 |
| 27 | `wix-base44-base-1-gross-margin-autopsy` | `case-studies` | 0 / 0 | 1 | **0** | 0 |
| 28 | `llmjacking-enterprise-cloud-security` | `business` | 0 / 0 | 1 | **0** | 0 |

*(Rows 29–54 are the remaining 26 tracker-backed posts in Section 2A; 25 have 0 inbound links, and `enterprise-ai-agent-roi` has 1 inbound link.)*

---

## 4. Cluster Internal-Link Density (W5 Target Clusters)

Per `docs/PLAN-2026-12.md` §4 (W5), authority is built in three notebook-backed clusters. None of the three proposed hub URLs (`/topics/agent-security/`, `/topics/harness-engineering/`, `/topics/ai-unit-economics/`) exists yet in `site/src/data/topics.ts`.

| Target Cluster | Posts (`n`) | Possible Directed Edges `n(n-1)` | Intra-Cluster Body Links | Link Density | External Inbound Links | Outbound Asset Links | Hub Exists? |
|---|---:|---:|---:|---:|---:|---:|---|
| **1. Agent security / red-teaming** | 16 | 240 | **2** | **0.833%** | 0 | 0 | No (`/topics/agent-security/` missing) |
| **2. Harness engineering** | 22 | 462 | **0** | **0.000%** | 0 | 0 | No (`/topics/harness-engineering/` missing) |
| **3. AI unit economics** | 42 | 1,722 | **0** | **0.000%** | 3 | 0 | No (`/topics/ai-unit-economics/` missing; `/topics/llm-costs/` covers 11 slugs) |

### Cluster Membership Inventories

1. **Agent security / red-teaming (`n = 16`):** `agent-framework-20-year-old-bugs`, `ai-attacks-hijack-bank-approvals-cert-in-rbi`, `ai-coding-agent-search-api-malware-websec-benchmark`, `anthropic-siren-agent-sandbox-escape-mitigation`, `autonomous-ai-patch-diffing-exploits`, `background-agent-check-ins-bypass-chat-logs`, `canary-tokens-llm-inference-prompt-theft-zdr`, `cert-in-ai-agent-incident-reporting-vs-safe`, `coding-agent-telemetry-secret-scrubbing`, `enterprise-ai-subprocessor-security-breach`, `ghostscript-cve-2026-125396-pdf-upload-hardening`, `java4shell-cve-2026-114938-sbom-blind-spot`, `llmjacking-enterprise-cloud-security`, `mcp-server-prompt-injection-security`, `self-hosted-claude-managed-agents-enterprise`, `system-prompts-vs-user-prompts-prompt-injection`.
   - *Only existing edges:* `agent-framework-20-year-old-bugs` ↔ `cert-in-ai-agent-incident-reporting-vs-safe` (2 intra-cluster links).
2. **Harness engineering (`n = 22`):** `why-the-harness-matters-more-than-model`, `ai-agent-eval-harness-ci-cd`, `terminal-bench-harbor-agent-evals`, `ai-agent-design-patterns-cs329z`, `dont-build-agents-build-skills`, `garry-tan-gstack-thin-harness-skills`, `rethinking-claude-code-sandboxed-loops`, `claude-code-agents-md-loading`, `openai-agents-api-codex-harness-service`, `openai-agent-stack-computer-use`, `coding-agent-diff-application-failure`, `coding-agent-direct-api-routing-fallback`, `persistent-state-ai-agents-youra-verification-architecture`, `prefix-caching-agent-harness`, `structured-outputs-latency-overhead`, `speculative-decoding-agent-tool-calling`, `agent-memory-filesystem`, `why-coding-agents-replace-rag-local-search`, `stanford-cs329z-when-multi-agent-systems-hurt`, `code-with-claude-london-2026-routines-advisor`, `what-data-do-ai-agents-need-cs329z`, `better-data-for-ai-agents-cs329z`.
3. **AI unit economics (`n = 42`):** 21 pricing/TCO/ROI posts (`enterprise-ai-bill-rising-token-price-falling`, `enterprise-ai-pricing-audit-seats-vs-tokens`, `enterprise-ai-api-spend-visibility`, `enterprise-ai-model-routing-cost-optimization`, `open-weight-vs-closed-api-total-cost-ownership`, `budget-ai-costs-per-token-pricing`, `what-is-a-token-ai-billing`, `prompt-caching-scheduled-agent-savings`, `claude-model-tiers-opus-sonnet-haiku`, `kv-cache-explained`, `openai-devday-2026-ultrafast-cache-economics`, `reiner-pope-blackwell-roofline-fast-mode`, `salesforce-token-caps-enterprise-ai-budgets`, `snowflake-atlassian-ai-budget-overrun-governance`, `apple-intelligence-usage-packs-enterprise-pricing`, `fine-tuning-vs-prompting-when`, `enterprise-ai-agent-roi`, `enterprise-ai-measurable-roi-gap-kpmg-insurance-outlook`, `mckinsey-outcome-based-pricing-billable-hour`, `ai-coding-remediation-five-budgets`, `anthropic-compute-commitments-enterprise-risk`) + 21 margin/cost case-study autopsies (`airbnb-glowc-classifier-autopsy`, `atlassian-rovo-mcp-teamwork-graph-autopsy`, `block-goose-builderbot-ai-autopsy`, `booking-agenthub-ai-conversion-token-cost-autopsy`, `cloudflare-workers-ai-gateway-code-mode-autopsy`, `coinbase-onramp-fraud-agent-rlvr-autopsy`, `datadog-bits-ai-scout-mcp-autopsy`, `doordash-ask-assistant-autopsy`, `duolingo-max-gpt4-autopsy`, `figma-ai-agent-mcp-margin-autopsy`, `gitlab-duo-ai-gateway-autopsy`, `hubspot-breeze-outcome-pricing-nrr-autopsy`, `netflix-in-house-llm-serving-rart-judge-autopsy`, `pinterest-4b-journey-llm-gpu-cost-autopsy`, `salesforce-agentforce-autopsy`, `servicenow-now-assist-autopsy`, `shopify-sidekick-task-experts-autopsy`, `snowflake-cortex-gross-margin-ai-credits-autopsy`, `spotify-generative-recommendation-tensorrt-llm-autopsy`, `uber-software-factory-code-mode-autopsy`, `wix-base44-base-1-gross-margin-autopsy`).
   - *External inbound links into cluster:* 3 (`agent-framework-20-year-old-bugs` → `enterprise-ai-agent-roi`; `openai-keeps-deleting-models-you-depend-on-here-s-the-archit` → `fine-tuning-vs-prompting-when`, `claude-model-tiers-opus-sonnet-haiku`).

---

## 5. Actionable Batch 1 Link Insertions (Top 25 Highest-ROI Edits)

Every `source_slug` and `target_url` below exists in the repository today. All `where` locations point to body sections (between `## Executive TL;DR` and `## Sources`, where `rehype-internal-links.mjs` does not skip and editorial context holds).

| # | `source_slug` | `target_url` | `anchor_text` | `where` (exact `##` heading + verbatim sentence fragment) |
|---:|---|---|---|---|
| 1 | `uber-querygpt-text-to-sql-case-study` | `/tracker/claim/uber-querygpt-140k-hours-unsupported/` | `audited QueryGPT claim record` | `## What does Uber claim it achieved?` — sentence: *"That is the complete set of outcome metrics in the post. There is no published accuracy rate, no execution-success percentage..."* |
| 2 | `mckinsey-outcome-based-pricing-billable-hour` | `/tracker/claim/mckinsey-25-percent-outcome-based-fees/` | `tracked McKinsey pricing claim` | `## What was actually disclosed, and what was just rewritten` — sentence: *"The number doing the rounds is that about a quarter of McKinsey's global fees now come from outcome-based pricing."* |
| 3 | `block-ai-champions-program-goose` | `/tracker/claim/block-ai-champions-code-69-percent/` | `Block Champions evidence entry` | `## What does Block claim it achieved?` — sentence: *"Three months after the champions program launched, Block's engineering blog reported AI-authored code up 69%, self-reported time savings up 37%, and automated PRs up 21x..."* |
| 4 | `agent-memory-filesystem` | `/tracker/claim/agent-memory-filesystem/` | `LongMemEval-V2 tracker entry` | `## The results, latency included` — sentence: *"The Medium tier moves the numbers but not the ordering: retrieval-to-slice falls to 38.1%, AgentRunbook-R holds at 57.0%, and AgentRunbook-C lands at 70.1%."* |
| 5 | `it-rules-2026-ai-takedown-compliance` | `/tracker/claim/meity-it-rules-2026-3-hour-takedown/` | `MeitY 3-hour takedown claim audit` | `## The takedown clock, and what actually loses you safe harbour` — sentence: *"On a lawful order or reasoned government intimation, the removal window for unlawful..."* |
| 6 | `enterprise-ai-bill-rising-token-price-falling` | `/tracker/claim/epoch-ai-inference-prices-13x-bills-rise/` | `Epoch AI vs. enterprise spend claim record` | `## The token price paradox: why cheap intelligence produces expensive invoices` — sentence: *"Per Epoch AI, the price to reach a fixed benchmark score fell 47% per quarter (13x annually) since 2023..."* |
| 7 | `commonwealth-bank-ai-fraud-detection` | `/tracker/claim/commonwealth-bank-fraud-losses-attribution/` | `Commonwealth Bank fraud claim entry` | `## What does Commonwealth Bank claim it achieved?` — bullet: *"Reduce customer fraud losses by over 20% in the first half of 2026 financial year compared to the first half of 2025 financial year"* |
| 8 | `agent-framework-20-year-old-bugs` | `/tracker/claim/check-point-agent-framework-cves/` | `Check Point agent CVE tracker entry` | `## The CVE table` — sentence: *"Every row has a fixed release. Versions shown are the first safe ones."* |
| 9 | `structured-outputs-latency-overhead` | `/tracker/claim/xgrammar-json-decoding-40-percent-latency/` | `structured decoding latency claim audit` | `## The hidden latency tax of guaranteed JSON schemas: structured outputs latency overhead` — sentence: *"Why does enforcing strict JSON schemas slow down small model token generation by 40%?"* |
| 10 | `the-95-percent-number` | `/tracker/claim/the-95-percent-number/` | `MIT Project NANDA claim record` | `## What did the study actually measure?` — sentence: *"The source is The GenAI Divide: State of AI in Business 2025, from MIT's Project NANDA."* |
| 11 | `anthropic-siren-agent-sandbox-escape-mitigation` | `/tracker/claim/anthropic-siren-sandbox-escape-32-percent/` | `Siren sandbox-escape claim audit` | `## Boundary probing vs. misuse: reading the Claude 5.5 and Mythos 5.2 numbers` — table row: *"Claude 5.5 & Mythos 5.2 | 21% to 32% | 0.6% to 1.6%"* |
| 12 | `why-the-harness-matters-more-than-model` | `/tracker/claim/yc-arc-agi-3-harness-95-percent/` | `ARC-AGI-3 harness claim audit` | `## 1. The Core Argument in Three Sentences` — sentence: *"The AI industry treated model weights and pre-training perplexity as the primary drivers of benchmark performance..."* |
| 13 | `gitlab-duo-ai-gateway-autopsy` | `/tracker/claim/gitlab-duo-crr-walked-back/` | `GitLab Duo Form 8-K revision entry` | `## 2. The Balance Sheet` — sentence: *"After leadership cited \"nearly $20 million\" in paid Consumption Run Rate (CRR) on the Q1 earnings call..."* |
| 14 | `wix-base44-base-1-gross-margin-autopsy` | `/tracker/claim/wix-base44-58-percent-gross-margin/` | `Base44 gross-margin claim record` | `## 2. The Balance Sheet` — sentence: *"In Q1 2026, external frontier-model API bills pushed Base44's non-GAAP gross margin near zero."* |
| 15 | `claude-model-tiers-opus-sonnet-haiku` | `/tools/prompt-caching-calculator/` | `prompt caching cost calculator` | `## The 5-Minute Trap` — sentence: *"The default cache window is 5 minutes, and it's free to refresh — every hit resets the clock at no extra charge..."* |
| 16 | `prefix-caching-agent-harness` | `/tools/prompt-caching-calculator/` | `prompt caching break-even calculator` | `## The silent token tax inside production agent loops` — sentence: *"Why is my agent slower with dynamic tools, running 5x slower and costing 8x more after adding dynamic schemas?"* |
| 17 | `prompt-caching-scheduled-agent-savings` | `/tools/prompt-caching-calculator/` | `interactive prompt caching calculator` | `## When does prompt caching break even?` — list: *"Call 1 (write): 1.25x"* |
| 18 | `budget-ai-costs-per-token-pricing` | `/tools/prompt-caching-calculator/` | `prompt caching calculator` | `## The worked example: 1,000 interactions, two ways` — sentence: *"Say you're running a support bot. Each interaction averages 1,000 input tokens..."* |
| 19 | `open-weight-vs-closed-api-total-cost-ownership` | `/tools/prompt-caching-calculator/` | `prompt caching savings calculator` | `## The Fully Loaded TCO Ledger: 50M vs. 300M vs. 1.5B Tokens per Day` — sentence: *"Let us run the exact monthly ledger for a company running a 70B-class workload (75% input tokens, 25% output tokens, 50% prompt-cache hit rate on input)..."* |
| 20 | `openai-devday-2026-ultrafast-cache-economics` | `/tools/prompt-caching-calculator/` | `prompt caching cost calculator` | `## 3. What Was Claimed vs. What Benchmarks Prove` — sentence: *"External pricing analyses and GPU roofline physics explain both why OpenAI's 95 percent cache discount works..."* |
| 21 | `why-ai-gives-different-answers-every-time` | `/blog/what-is-temperature-in-ai/` | `how AI temperature works at zero` | `## Temperature, in one paragraph` — sentence: *"Temperature is the dial that sets how strictly the model sticks to its top-ranked candidate."* *(Rescues #2 Bing post, 26 imp, 0 inbound)* |
| 22 | `what-is-mcp-model-context-protocol` | `/blog/mcp-stateless-spec-2026-migration-guide/` | `2026-07-28 stateless MCP migration guide` | `## Transport Layers: Local vs Remote` — bullet: *"Streamable HTTP / Server-Sent Events (SSE)"* *(Rescues #3 Bing post, 18 imp, 0 inbound)* |
| 23 | `mcp-stateless-spec-2026-migration-guide` | `/blog/what-is-mcp-model-context-protocol/` | `how MCP hosts, clients, and servers fit together` | `## Is MCP just an API again?` — sentence: *"What MCP still does that a REST API doesn't: tools/list gives an LLM a machine-readable, self-describing catalog..."* *(Rescues `/unstop-mcp/` redirect target, 5 imp, 0 inbound)* |
| 24 | `anthropic-siren-agent-sandbox-escape-mitigation` | `/blog/mcp-server-prompt-injection-security/` | `second-stage prompt injection or tool-output redirect` | `## Boundary probing vs. misuse: reading the Claude 5.5 and Mythos 5.2 numbers` — sentence: *"Once a boundary probe maps an internal service or confirms a credential path exists, a second-stage prompt injection or tool-output redirect in the same session can exploit what the agent just discovered."* *(Links Security cluster)* |
| 25 | `ai-agent-design-patterns-cs329z` | `/blog/prefix-caching-agent-harness/` | `how dynamic tool schemas break agent prefix caches` | `## 3. What Was Claimed vs. What Benchmarks Prove` — sentence: *"Peer-reviewed benchmarks confirm Ryan's core claims while exposing subtle caching traps."* *(Seeds Harness cluster & rescues Bing-indexed post)* |
