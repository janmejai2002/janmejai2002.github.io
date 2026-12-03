# SEO / AEO / GEO Audit: 18 New Posts (`dce0e00..3757cdf`, Nov 28–Dec 3, 2026)

Audited against the 18 new articles added to `site/src/content/blog/` between `dce0e00` and `3757cdf`:
- 6 `technical`, 6 `business`, 6 `basics` (all `pubDate: 2026-12-03`).
- Checked against `AGENTS.md` caps (`title <= 70`, `description <= 160`, `question <= 120`), `site/src/data/entities.ts` (`entitiesFor`), `site/src/data/topics.ts`, `site/src/data/agent-tracker.ts`, and `docs/research/2026-12-openers-batch*.md` conventions.

---

## 1. Executive Summary & Scorecard

| Criterion | Pass Rate | Findings |
|---|---:|---|
| **Frontmatter Caps** (`title<=70`, `desc<=160`, `question<=120`) | **18 / 18** | All 18 pass. Watchlist: `hybrid-search-...` is at `70/70` title; 3 posts sit at `158/160` description. All 18 have `heroImage` + `heroAlt`. |
| **Answer-First Opener** (40–60w prose before first H2) | **0 / 18** | Every post opens with `<div class="tldr">\n\n## Executive TL;DR\n\n- ...` — **0 prose words** before the first H2 (`## Executive TL;DR`) and **0 prose words** between `</div>` and the first body `##` heading. |
| **Authored Internal Cross-Links** (`/tracker/`, `/inference/`, `/topics/*`, `/blog/*`) | **0 / 18** | **0** authored body-prose internal links across all 18 posts; **0 / 18** listed in `site/src/data/topics.ts`; **0 / 18** linked from `site/src/data/agent-tracker.ts`. |
| **Wikidata Entity / Schema Coverage** (`entitiesFor`) | **13 / 18 clean** | **2 / 18** have **0** matched entities (`git-hooks-...`, `sap-github-...`). **3 / 18** have **false-positive** matches (`sec` in `tokens/sec` → US SEC `Q953944`; `microsoft` / `amazon` matched inside source URLs). |

---

## 2. Full 18-Post Audit Matrix

| # | Slug | Track | T / D / Q Len | Opener Words (Pre-H2) | Authored Internal Links | `topics.ts` | Matched Entities (`entitiesFor`) | Flags |
|---|---|---|---:|---:|---:|:---:|---|---|
| 1 | `4837-hijacked-github-accounts-harvest-ai-keys-ci` | `technical` | 61 / 150 / 107 | 0 | 0 | No | `AWS`, `Microsoft` | Missing `GitHub` (ambiguous in `entity-map.md`), `Entra ID` |
| 2 | `54-percent-enterprises-fund-2027-ai-cutting-sga-staff` | `business` | 67 / 158 / 100 | 0 | 0 | No | `Gartner` | Desc near cap (158/160); no `/tracker/` link |
| 3 | `ai-coding-20-percent-gains-developer-token-costs-10x` | `business` | 65 / 150 / 98 | 0 | 0 | No | `Gartner`, `McKinsey` | No `/tracker/` or `/tools/prompt-caching-calculator/` link |
| 4 | `anthropic-takes-72-percent-dual-lab-enterprise-spend` | `business` | 67 / 154 / 109 | 0 | 0 | No | `Anthropic`, `OpenAI`, `Google`, `AWS` | Missing `Vertice`, `Simon-Kucher` |
| 5 | `aws-bundles-claude-agents-1-dollar-ergo-bedrock` | `business` | 66 / 155 / 110 | 0 | 0 | No | `AWS`, `Amazon`, `anthropic` (URL), `NVIDIA` | `anthropic` matched in URL before prose |
| 6 | `backpropagation-gradient-descent-teach-ai-weights` | `basics` | 64 / 158 / 111 | 0 | 0 | No | `Google` | Desc near cap (158/160); missing `PyTorch` |
| 7 | `bel-0-llama-3-1-8b-fhe-encrypted-prompts-600x-cost` | `technical` | 65 / 149 / 105 | 0 | 0 | No | `Meta`, **`sec` (FP)**, `NVIDIA`, `Google` | **False positive**: `tokens/sec` → US `SEC` (`Q953944`) |
| 8 | `citi-1-5b-devin-claim-vendor-roi-attribution-gaps` | `business` | 64 / 154 / 103 | 0 | 0 | No | `McKinsey` | Missing `Citigroup`, `Cognition`; no `/tracker/` link |
| 9 | `diffusion-models-paint-images-erasing-static-step-by-step` | `basics` | 63 / 141 / 103 | 0 | 0 | No | `Hugging Face` | Missing `Stable Diffusion` |
| 10 | `docker-sandboxes-cve-2026-136998-api-key-leak` | `technical` | 66 / 143 / 102 | 0 | 0 | No | `anthropic` (URL), `openai` (URL), `Google` | Missing `Docker` (ambiguous in `entity-map.md`) |
| 11 | `gguf-malware-supply-chain-attack-hijacks-agents` | `technical` | 65 / 154 / 106 | 0 | 0 | No | `Hugging Face` | Missing `JFrog` |
| 12 | `git-hooks-stop-coding-agents-faking-tests-packages` | `technical` | 59 / 150 / 109 | 0 | 0 | No | **None (0)** | 0 entities; missing `Git` / `GitHub` |
| 13 | `hybrid-search-bm25-vectors-exact-lookups-explained` | `basics` | **70** / 145 / 104 | 0 | 0 | No | **`microsoft` (URL FP)** | Title at 70/70 cap; `microsoft` matched only in URL |
| 14 | `offline-search-simulators-4b-dr-tulu-2-rival-397b-qwen` | `technical` | 65 / 158 / 106 | 0 | 0 | No | `Hugging Face` | Desc near cap (158/160); missing `Ai2` (`Allen Institute for AI`), `Qwen` |
| 15 | `rerankers-fix-ai-search-reading-candidates-side-by-side` | `basics` | 62 / 149 / 103 | 0 | 0 | No | `Anthropic`, `SEC` | `SEC` is valid (`SEC filings` in prose) |
| 16 | `sap-github-token-breach-ai-supply-chain-risk-buyers` | `business` | 62 / 138 / 103 | 0 | 0 | No | **None (0)** | **0 entities** — missing `SAP SE` (`Q28733`*) |
| 17 | `synthetic-data-trains-ai-without-model-collapse` | `basics` | 62 / 136 / 105 | 0 | 0 | No | `Stanford` | Clean; add `/inference/` & `ai-basics` hub link |
| 18 | `thinking-tokens-reasoning-ai-scratchpaper-cost` | `basics` | 66 / 143 / 107 | 0 | 0 | No | `OpenAI`, `Anthropic`, `AWS`, **`amazon` (URL FP)** | `amazon` matched only in `docs.aws.amazon.com` URL |

---

## 3. Systemic Pipeline Fixes (High-Leverage, Code-Level)

1. **Fix `entitiesFor()` false positives in `site/src/data/entities.ts` & `site/src/layouts/Post.astro`:**
   - **Strip Markdown URLs before matching:** `Post.astro` passes `` `${title}\n${description}\n${cleanBody}` `` directly to `entitiesFor()`, causing `microsoft`, `amazon`, `anthropic`, and `openai` to match inside `https://...` links. Strip `[label](url)` URLs (replace with `label`) before calling `entitiesFor()`.
   - **Case-sensitive match for short all-caps acronyms:** `ENTITY_RE` uses `/gi`, so `SEC` matches `tokens/sec` in `bel-0-llama-3-1-8b-fhe-encrypted-prompts-600x-cost`. Match `SEC`, `AWS`, and `KPMG` case-sensitively (uppercase only).
   - **Expand verified Wikidata QIDs in `docs/research/2026-12-entity-map.md` → `site/src/data/entities.ts`:** Look up and verify via `wbsearchentities` + `Special:EntityData`: `SAP SE`, `Citigroup`, `Allen Institute for AI` (Ai2), `PyTorch`, and decide disambiguation for `GitHub` (`Q364` service vs `Q28771536` Inc.) and `Docker` (`Q15206305` software vs `Q21892650` Inc.).
2. **Add new posts to `site/src/data/topics.ts`:**
   - `ai-agents`: `docker-sandboxes-cve-2026-136998-api-key-leak`, `gguf-malware-supply-chain-attack-hijacks-agents`, `git-hooks-stop-coding-agents-faking-tests-packages`, `offline-search-simulators-4b-dr-tulu-2-rival-397b-qwen`
   - `llm-costs`: `ai-coding-20-percent-gains-developer-token-costs-10x`, `anthropic-takes-72-percent-dual-lab-enterprise-spend`, `aws-bundles-claude-agents-1-dollar-ergo-bedrock`, `thinking-tokens-reasoning-ai-scratchpaper-cost`
   - `ai-basics`: `backpropagation-gradient-descent-teach-ai-weights`, `diffusion-models-paint-images-erasing-static-step-by-step`, `hybrid-search-bm25-vectors-exact-lookups-explained`, `rerankers-fix-ai-search-reading-candidates-side-by-side`, `synthetic-data-trains-ai-without-model-collapse`, `thinking-tokens-reasoning-ai-scratchpaper-cost`
3. **Standardize Answer-First Opener placement:**
   - In all 18 posts, insert a **40–60 word direct-answer paragraph** either immediately after `</div>` (matching `2026-12-openers-batch*.md`) or before `<div class="tldr">` so AI extractors see prose before the first H2 (`## Executive TL;DR`).

---

## 4. Per-Post Patch-Ready Recommendations

All proposed openers below are **40–60 words**, lead with the mechanism/outcome and verified numbers already in each post, and directly answer the post's `question:`.

### 1. `4837-hijacked-github-accounts-harvest-ai-keys-ci` (`technical`)
- **Caps**: Title `61/70` | Desc `150/160` | Question `107/120` — **PASS**.
- **Patch-ready opener (51 words)**:
  > Starting November 10, 2026, the `wfx-loot` campaign used `4,837` already-compromised GitHub accounts to open probe pull requests across `61,764+` repositories without exploiting any GitHub flaw. On repos with write access, attackers pushed a `1,500`-line CI script, harvested AI and cloud keys in `1,806+` runs, and deleted workflow logs.
- **Add internal links**:
  - `/blog/llmjacking-enterprise-cloud-security/` (credential theft & cloud AI key abuse)
  - `/blog/sap-github-token-breach-ai-supply-chain-risk-buyers/` (sibling GitHub token supply-chain breach)
  - `/blog/git-hooks-stop-coding-agents-faking-tests-packages/` (CI enforcement)
- **Entities**: `AWS`, `Microsoft` matched; add `GitHub` (`Q364`/`Q28771536`) once disambiguated.

### 2. `54-percent-enterprises-fund-2027-ai-cutting-sga-staff` (`business`)
- **Caps**: Title `67/70` | Desc `158/160` | Question `100/120` — **PASS** (desc 2 chars under cap).
- **Patch-ready opener (49 words)**:
  > Funding 2027 AI budgets with upfront SG&A cuts hollows out the IT, compliance, and workflow capacity needed to capture value. Gartner's survey of `150` USD 250M+ firms shows `54%` cutting SG&A early to pay for AI, yet only `23%` of CPOs report very high purchasing-cost value from AI.
- **Add internal links**:
  - `/tracker/` (link to Enterprise AI Claim Tracker for verified ROI benchmarks)
  - `/blog/enterprise-ai-agent-roi/` and `/blog/citi-1-5b-devin-claim-vendor-roi-attribution-gaps/`
  - `/inference/` (applied AI finance & operations evaluation framework)
- **Entities**: `Gartner` (`Q174198`) matched cleanly.

### 3. `ai-coding-20-percent-gains-developer-token-costs-10x` (`business`)
- **Caps**: Title `65/70` | Desc `150/160` | Question `98/120` — **PASS**.
- **Patch-ready opener (51 words)**:
  > Gartner found enterprise AI coding gains average `20%`—far below `50%` to `60%` vendor claims—because teams bolt assistants onto unchanged workflows while consumption pricing charges for every retry loop. Those unchecked agent loops push developer token bills `5x` to `10x` higher unless teams redesign SDLC workflows and route routine tasks.
- **Add internal links**:
  - `/topics/llm-costs/` (LLM costs and latency hub)
  - `/tools/prompt-caching-calculator/` (model token & cache cost math)
  - `/blog/enterprise-ai-bill-rising-token-price-falling/` and `/blog/enterprise-ai-model-routing-cost-optimization/`
- **Entities**: `Gartner`, `McKinsey` matched cleanly.

### 4. `anthropic-takes-72-percent-dual-lab-enterprise-spend` (`business`)
- **Caps**: Title `67/70` | Desc `154/160` | Question `109/120` — **PASS**.
- **Patch-ready opener (48 words)**:
  > Enterprises commit `2x` larger contracts to Anthropic over OpenAI because production buyers prioritize predictable coding, agentic tool use, and cloud-commit burn-down over consumer chat adoption. Vertice's `250,000`-contract index shows Anthropic capturing `72%` of dual-lab enterprise spend, up from under `10%`, with `5x` more `USD 250,000+` annual deals.
- **Add internal links**:
  - `/topics/llm-costs/`
  - `/blog/aws-bundles-claude-agents-1-dollar-ergo-bedrock/` (cloud-commit & Bedrock angle)
  - `/blog/enterprise-ai-pricing-audit-seats-vs-tokens/` (seat vs token bundling)
  - `/tracker/`
- **Entities**: `Anthropic`, `OpenAI`, `Google`, `AWS` (4/4 cap hit cleanly).

### 5. `aws-bundles-claude-agents-1-dollar-ergo-bedrock` (`business`)
- **Caps**: Title `66/70` | Desc `155/160` | Question `110/120` — **PASS**.
- **Patch-ready opener (53 words)**:
  > Buying through AWS Bedrock makes sense when you need existing AWS commit burn-down, `Nitro v7` on-premises isolation, or two-tier routing with `USD 1/USD 3` Amazon Ergo (`65.4%` vs. Opus 5.5's `85.3%` on FMR-Bench). However, zero-fee Claude Managed Agents still bill for `AgentCore Runtime`, `S3`, `CloudWatch`, and `auto` permission-check tokens.
- **Add internal links**:
  - `/topics/llm-costs/`
  - `/blog/anthropic-takes-72-percent-dual-lab-enterprise-spend/`
  - `/blog/self-hosted-claude-managed-agents-enterprise/`
  - `/tools/prompt-caching-calculator/`
- **Entities**: `AWS`, `Amazon`, `Anthropic`, `NVIDIA` matched (`anthropic` matched first in URL — fix URL stripping).

### 6. `backpropagation-gradient-descent-teach-ai-weights` (`basics`)
- **Caps**: Title `64/70` | Desc `158/160` | Question `111/120` — **PASS** (desc 2 chars under cap).
- **Patch-ready opener (50 words)**:
  > Neural networks learn without human `if/else` rules by repeating two steps across millions of examples: **backpropagation** uses the chain rule to measure how much each weight contributed to a prediction error, and **gradient descent** nudges those weights slightly downhill—for example, a `0.03` learning rate instead of `1.0` chaos.
- **Add internal links**:
  - `/topics/ai-basics/` (How AI models work hub)
  - `/inference/` (Foundations track)
  - `/blog/why-ai-hallucinates-trained-to-guess/` and `/blog/lora-adapters-explained-freezing-base-weights/`
- **Entities**: `Google` matched; consider adding `PyTorch` to `entities.ts`.

### 7. `bel-0-llama-3-1-8b-fhe-encrypted-prompts-600x-cost` (`technical`)
- **Caps**: Title `65/70` | Desc `149/160` | Question `105/120` — **PASS**.
- **Patch-ready opener (51 words)**:
  > Belfort Labs' `Bel-0` evaluates Meta's `Llama 3.1 8B Instruct` weights directly on ciphertext using fully homomorphic encryption (FHE), matching plaintext within `0.028%` token drift without decrypting prompts. Running encrypted matrix math on eight NVIDIA B200 GPUs slows output to `~1.7` tokens/sec, driving `600x` hosting costs and a `513`-token cap.
- **Add internal links**:
  - `/blog/canary-tokens-llm-inference-prompt-theft-zdr/` (privacy & zero-data-retention inference)
  - `/blog/open-weight-vs-closed-api-total-cost-ownership/` (hosting cost math)
  - `/topics/llm-costs/`
- **Entities**: **Fix false positive** — `sec` in `` `~1.7` tokens/sec `` currently triggers `SEC` (`Q953944`).

### 8. `citi-1-5b-devin-claim-vendor-roi-attribution-gaps` (`business`)
- **Caps**: Title `64/70` | Desc `154/160` | Question `103/120` — **PASS**.
- **Patch-ready opener (52 words)**:
  > Vendor savings headlines diverge from audited CFO guidance because vendors multiply estimated developer hours saved, while CFOs count net P&L impact after severance, license fees, and insourcing shifts. Citigroup confirmed `14,000` engineers on Devin and a `30%` vendor-spend drop, whereas Cognition's `USD 1.5 billion` 2026 savings claim never appeared in Citi's transcript.
- **Add internal links**:
  - `/tracker/` (Enterprise AI Claim Tracker — primary home for claimed-vs-verified numbers)
  - `/blog/enterprise-ai-agent-roi/` and `/blog/klarna-ai-customer-service-graded-honestly/`
  - `/blog/54-percent-enterprises-fund-2027-ai-cutting-sga-staff/`
- **Entities**: Only `McKinsey` matched; add verified QIDs for `Citigroup` and `Cognition` if available on Wikidata.

### 9. `diffusion-models-paint-images-erasing-static-step-by-step` (`basics`)
- **Caps**: Title `63/70` | Desc `141/160` | Question `103/120` — **PASS**.
- **Patch-ready opener (49 words)**:
  > Diffusion image generators start from pure random noise—like television static—and repeatedly predict and subtract small layers of noise over `15` to `50` steps until a sharp picture emerges. Latent diffusion runs this loop on a compressed `64x64` sketchpad (`64x` smaller than `512x512` pixels) before decoding the final image.
- **Add internal links**:
  - `/topics/ai-basics/`
  - `/inference/` (Foundations track)
  - `/blog/why-ai-gives-different-answers-every-time/` (random seeds & sampling)
- **Entities**: `Hugging Face` matched cleanly.

### 10. `docker-sandboxes-cve-2026-136998-api-key-leak` (`technical`)
- **Caps**: Title `66/70` | Desc `143/160` | Question `102/120` — **PASS**.
- **Patch-ready opener (51 words)**:
  > `CVE-2026-136998` (`CVSS 8.2`) bypassed VM isolation at the host proxy layer in Docker Sandboxes `0.43.0`–`0.54.x`. When a user approved an agent kit, the proxy checked only whether a service binding existed, not the destination domain—letting updated kits redirect injected Anthropic, OpenAI, and GitHub keys to attacker-controlled endpoints.
- **Add internal links**:
  - `/topics/ai-agents/`
  - `/blog/anthropic-siren-agent-sandbox-escape-mitigation/`
  - `/blog/rethinking-claude-code-sandboxed-loops/` and `/blog/mcp-server-prompt-injection-security/`
- **Entities**: `Anthropic`, `OpenAI`, `Google` matched (fix URL-first match); add `Docker` once disambiguated.

### 11. `gguf-malware-supply-chain-attack-hijacks-agents` (`technical`)
- **Caps**: Title `65/70` | Desc `154/160` | Question `106/120` — **PASS**.
- **Patch-ready opener (50 words)**:
  > Even though GGUF weights cannot execute Python pickle code at load time, attackers appended a Windows RAT (`ollie`) after the final tensor—where GGUF loaders stop reading—and armed `tokenizer.chat_template` with Jinja2 directives. When run by an agent with shell access, model replies output PowerShell commands that unpack and execute `%TEMP%\d.exe`.
- **Add internal links**:
  - `/topics/ai-agents/`
  - `/blog/llm-quantization-explained-simply/` (GGUF format mechanics)
  - `/blog/mcp-server-prompt-injection-security/` (agent output-to-tool execution risks)
- **Entities**: `Hugging Face` matched cleanly.

### 12. `git-hooks-stop-coding-agents-faking-tests-packages` (`technical`)
- **Caps**: Title `59/70` | Desc `150/160` | Question `109/120` — **PASS**.
- **Patch-ready opener (50 words)**:
  > Deterministic `PreToolUse`, `PostToolUse`, `Stop`, and Git `pre-commit` hooks execute outside the model's context, blocking hallucinated package installs in `0.11s` and rejecting skipped tests before a commit lands. Unlike advisory `CLAUDE.md` rules, hooks cannot be talked around—provided a `PreToolUse` guard and server-side CI block `--no-verify`.
- **Add internal links**:
  - `/topics/ai-agents/`
  - `/blog/ai-agent-eval-harness-ci-cd/` and `/blog/claude-code-agents-md-loading/`
  - `/blog/coding-agent-diff-application-failure/`
- **Entities**: **0 matched entities** — consider adding `Git` / `GitHub` (`Q364`) or `Anthropic` (if Claude Code is linked to Anthropic in prose).

### 13. `hybrid-search-bm25-vectors-exact-lookups-explained` (`basics`)
- **Caps**: Title `70/70` (at exact cap) | Desc `145/160` | Question `104/120` — **PASS**.
- **Patch-ready opener (49 words)**:
  > Vector search matches meaning neighborhoods like "car" and "automobile," so arbitrary strings such as `INV-4092` or `E4021` have no synonym neighborhood and often miss. **Hybrid search** runs classical **BM25** keyword matching alongside dense vectors and merges both ranked lists via **Reciprocal Rank Fusion** (`1 / (60 + rank)`).
- **Add internal links**:
  - `/topics/ai-basics/`
  - `/blog/vector-embeddings-explained-simple/` and `/blog/what-is-rag-retrieval-augmented-generation/`
  - `/blog/rerankers-fix-ai-search-reading-candidates-side-by-side/` (the next stage after hybrid search)
- **Entities**: **Fix false positive** — `microsoft` only matched inside `learn.microsoft.com` URL.

### 14. `offline-search-simulators-4b-dr-tulu-2-rival-397b-qwen` (`technical`)
- **Caps**: Title `65/70` | Desc `158/160` | Question `106/120` — **PASS** (desc 2 chars under cap).
- **Patch-ready opener (51 words)**:
  > Allen AI trained `DR-Tulu2-4B` using pure reinforcement learning (`DPPO`) inside its offline `DR-Anything` search simulator, cutting rollout search wait from `186s` to `0.8s` and search API bills from `USD 4,548` to `USD 17.52`. Pairing a snippet `search` tool with a `grep`/`head` `webterminal` let `4B` score `49.3` vs. `Qwen3.5-397B`'s `50.2`.
- **Add internal links**:
  - `/topics/ai-agents/`
  - `/blog/stanford-cs329z-gepa-vs-grpo-distillation/` (GRPO & RL training)
  - `/blog/model-distillation-teacher-student-soft-labels/` and `/blog/bm25-to-agentic-rag-cs329z/`
- **Entities**: `Hugging Face` matched; add `Allen Institute for AI` (`Ai2`) to `entities.ts`.

### 15. `rerankers-fix-ai-search-reading-candidates-side-by-side` (`basics`)
- **Caps**: Title `62/70` | Desc `149/160` | Question `103/120` — **PASS**.
- **Patch-ready opener (51 words)**:
  > First-stage bi-encoder search compresses your query and each document into separate frozen vectors, losing word-level nuance and burying the exact answer at rank `#12`. A two-stage **cross-encoder reranker** reads the query and top `20`–`150` candidates side by side, avoiding `65`-hour full scans and cutting retrieval failures from `2.9%` to `1.9%`.
- **Add internal links**:
  - `/topics/ai-basics/`
  - `/blog/hybrid-search-bm25-vectors-exact-lookups-explained/` and `/blog/rag-chunking-size-overlap-ai/`
  - `/blog/what-is-rag-retrieval-augmented-generation/`
- **Entities**: `Anthropic`, `SEC` matched cleanly.

### 16. `sap-github-token-breach-ai-supply-chain-risk-buyers` (`business`)
- **Caps**: Title `62/70` | Desc `138/160` | Question `103/120` — **PASS**.
- **Patch-ready opener (49 words)**:
  > Even when customer business databases remain untouched, vendor GitHub token and code-signing breaches expose ERP buyers to tampered patches and malicious build artifacts. Following Project Granite's signing-key rotation and April's `500,000`-download/week SAP npm compromise, buyers must verify rotated certificates, CI/CD token hygiene, and repository-level build provenance before patching.
- **Add internal links**:
  - `/blog/4837-hijacked-github-accounts-harvest-ai-keys-ci/` (sibling GitHub token attack)
  - `/blog/enterprise-ai-subprocessor-security-breach/` and `/blog/java4shell-cve-2026-114938-sbom-blind-spot/`
  - `/inference/` (enterprise governance & procurement)
- **Entities**: **0 matched entities** — high-priority addition: verify and add `SAP SE` (`Q28733`*) to `entities.ts`.

### 17. `synthetic-data-trains-ai-without-model-collapse` (`basics`)
- **Caps**: Title `62/70` | Desc `136/160` | Question `105/120` — **PASS**.
- **Patch-ready opener (48 words)**:
  > Models degrade like a photocopy only when AI outputs *replace* human training data, erasing rare tail facts in a feedback loop called **model collapse**. Labs avoid collapse by **accumulating** curated synthetic examples alongside original human text and filtering outputs in verifiable domains like math and unit-tested code.
- **Add internal links**:
  - `/topics/ai-basics/`
  - `/inference/` (Foundations track)
  - `/blog/handshake-ai-rl-environments-frontier-data/` and `/blog/better-data-for-ai-agents-cs329z/`
- **Entities**: `Stanford` matched cleanly.

### 18. `thinking-tokens-reasoning-ai-scratchpaper-cost` (`basics`)
- **Caps**: Title `66/70` | Desc `143/160` | Question `107/120` — **PASS**.
- **Patch-ready opener (50 words)**:
  > Reasoning models pause to generate hidden **thinking tokens**—a private scratchpaper for planning steps and checking math before emitting a visible reply. Because hidden thinking tokens are billed at the output token rate, writing `6,000` thinking tokens for a `300`-token answer turns your bill into `6,300` tokens (`21x` higher).
- **Add internal links**:
  - `/topics/ai-basics/` and `/topics/llm-costs/`
  - `/blog/what-is-a-token-ai-billing/` and `/blog/test-time-compute-scaling-frontier/`
  - `/tools/prompt-caching-calculator/`
- **Entities**: `OpenAI`, `Anthropic`, `AWS` matched cleanly; **fix false positive** `amazon` matched only inside `docs.aws.amazon.com` URL.
