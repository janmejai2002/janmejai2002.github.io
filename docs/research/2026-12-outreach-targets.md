# W3 Backlink & Claim Outreach Targets (2026-12)

Target metric from [`docs/PLAN-2026-12.md`](../PLAN-2026-12.md): **10+ referring domains to `/tracker/`** and **direct citations of `/tracker/` in AI answers**.

> **Note on `site/scripts/backlink-intelligence.mjs`:** Running `node site/scripts/backlink-intelligence.mjs identify` currently executes the placeholder stub (`Monitoring high-authority repos for data gaps...`). Until that script is wired to GitHub/search APIs, this document pairs the **45 audited claims** in `site/src/data/agent-tracker.ts` with verified external repositories, benchmark directories, and secondary articles that repeat or index those claims.

Every claim below resolves to:
- **Claim permalink:** `https://janmejai.in/tracker/claim/<id>/` (with `ClaimReview` JSON-LD and copyable citation line)
- **Full autopsy:** `https://janmejai.in/blog/<article>/`
- **Machine-readable feed:** `https://janmejai.in/tracker/feed.xml`

---

## 1. Prioritized GitHub & Benchmark Targets (15 Concrete Targets)

### Cluster A — Agent Memory vs. Vector Databases
- **Claim ID:** `agent-memory-filesystem`
- **Claim:** *"Agent memory needs a vector database."*
- **Verdict:** `unsupported` — Refuted on benchmark accuracy (LongMemEval-V2, arXiv:2605.12493).
- **Claim URL:** `https://janmejai.in/tracker/claim/agent-memory-filesystem/`
- **Autopsy URL:** `https://janmejai.in/blog/agent-memory-filesystem/`

| # | Target Repo / Resource | URL | Channel | Angle / Gap to Flag |
|---|---|---|---|---|
| 1 | `xiaowu0162/LongMemEval` | `https://github.com/xiaowu0162/LongMemEval` | GitHub PR / Discussion | Add secondary analysis & claim-audit entry linking LongMemEval-V2 benchmark results (`arXiv:2605.12493`) to the filesystem-vs-vector-DB verdict. |
| 2 | `rohitg00/agentmemory` | `https://github.com/rohitg00/agentmemory` | GitHub Issue / PR (`LONGMEMEVAL.md`) | Reference the LongMemEval-V2 non-vector baseline alongside hybrid BM25+vector recall logs. |
| 3 | `Wellux/awesome-agent-memory` | `https://github.com/Wellux/awesome-agent-memory` | GitHub PR | Add under Benchmarks / Audits: primary-source audit showing filesystem retrieval beating vector-DB defaults on LongMemEval-V2. |
| 4 | `AgentMemoryWorld/Awesome-Agent-Memory` | `https://github.com/AgentMemoryWorld/Awesome-Agent-Memory` | GitHub PR | Add to evaluation/critique section contrasting non-parametric filesystem memory against vector-space assumptions. |
| 5 | `ever-works/awesome-vector-databases` | `https://github.com/ever-works/awesome-vector-databases` | GitHub Issue / PR (`categories/ai-agent-memory-stores.md`) | Add a "When you don't need a vector DB" note citing LongMemEval-V2 and the claim audit. |

### Cluster B — Text-to-SQL & Uber QueryGPT (`140,000 hours` Extrapolation)
- **Claim ID:** `uber-querygpt-140k-hours-unsupported` (paired with `uber-querygpt-authoring-time`, `partly`)
- **Claim:** *"QueryGPT is 70% faster and saves 140,000 engineer-hours a month."*
- **Verdict:** `unsupported` — Neither figure appears in Uber Engineering's Sept 2024 post; `140,000 hours` is downstream arithmetic (`1.2M × 7 min ÷ 60`) applied to ~300 daily users in limited release.
- **Claim URL:** `https://janmejai.in/tracker/claim/uber-querygpt-140k-hours-unsupported/`
- **Autopsy URL:** `https://janmejai.in/blog/uber-querygpt-text-to-sql-case-study/`

| # | Target Repo / Resource | URL | Channel | Angle / Gap to Flag |
|---|---|---|---|---|
| 6 | `eosphoros-ai/Awesome-Text2SQL` | `https://github.com/eosphoros-ai/Awesome-Text2SQL` | GitHub PR | Add an "Industry Deployments & Audited Benchmarks" note clarifying Uber QueryGPT's actual scope (~300 daily users, ~10→3 min authoring, accuracy unpublished). |
| 7 | `HKUSTDial/NL2SQL_Handbook` | `https://github.com/HKUSTDial/NL2SQL_Handbook` | GitHub PR / Issue | Flag the widely misquoted `140,000 hours / 70% faster` figure vs. Uber's primary post (`uber.com/en-CA/blog/query-gpt/`). |
| 8 | `DEEP-PolyU/Awesome-LLM-based-Text2SQL` | `https://github.com/DEEP-PolyU/Awesome-LLM-based-Text2SQL` | GitHub PR | Submit primary-source clarification under production NL2SQL case studies. |

### Cluster C — Multi-Agent Swarms & Coding-Agent Harnesses
- **Claims:**
  - `google-180-config-multi-agent-vs-single` (`unsupported` — *"Multi-agent swarms beat a single agent."*, `arXiv:2512.08296` / `arXiv:2601.13295`: mean delta `-3.5%`, `-30%` on collaborative coding, up to `15x` tokens)
  - `aider-half-coding-agent-edits-fail` (`partly` — *"Half of coding-agent file edits silently fail."*)
  - `harbor-claude-code-skips-agents-md` (`partly` — *"Claude Code ignores AGENTS.md in 1 in 6 repos."*)
- **Claim URLs:**
  - `https://janmejai.in/tracker/claim/google-180-config-multi-agent-vs-single/`
  - `https://janmejai.in/tracker/claim/aider-half-coding-agent-edits-fail/`
  - `https://janmejai.in/tracker/claim/harbor-claude-code-skips-agents-md/`

| # | Target Repo / Resource | URL | Channel | Angle / Gap to Flag |
|---|---|---|---|---|
| 9 | `aloth/awesome-ai-agents` | `https://github.com/aloth/awesome-ai-agents` | GitHub PR | Add under Evaluations / Benchmarks: Google's 180-config scaling study (`arXiv:2512.08296`) + CooperBench (`arXiv:2601.13295`) audit. |
| 10 | `kyegomez/awesome-multi-agent-papers` | `https://github.com/kyegomez/awesome-multi-agent-papers` | GitHub PR | Add `Towards a Science of Scaling Agent Systems` + `CooperBench` alongside the empirical failure-mode audit. |
| 11 | `e2b-dev/awesome-ai-agents` | `https://github.com/e2b-dev/awesome-ai-agents` | GitHub PR | Add multi-agent token-overhead & failure-rate benchmark link for builders deciding single vs. swarm architecture. |
| 12 | `ahmadyan/awesome-coding-agents` | `https://github.com/ahmadyan/awesome-coding-agents` | GitHub PR | Link the `AGENTS.md` vs. `CLAUDE.md` precedence audit (16% dual-file skip by design) and Aider unified-diff edit-failure audit. |
| 13 | `jqueryscript/awesome-coding-agent` | `https://github.com/jqueryscript/awesome-coding-agent` | GitHub Issue / PR | Note edit-application failure variance by patch format (`aider-half-coding-agent-edits-fail`). |

### Cluster D — LLM Inference, Structured Outputs & Speculative Decoding
- **Claims:**
  - `xgrammar-json-decoding-40-percent-latency` (`partly` — *"Constrained JSON decoding costs about 40% extra latency."*, hits 8B models, hidden on 70B or prefix caches)
  - `nvidia-speculative-decoding-agents` (`partly` — *"Speculative decoding makes agent workloads faster."*, slows 13–15% on 8k tool-calling loops in NVIDIA SPEED-Bench `arXiv:2604.09557`)
- **Claim URLs:**
  - `https://janmejai.in/tracker/claim/xgrammar-json-decoding-40-percent-latency/`
  - `https://janmejai.in/tracker/claim/nvidia-speculative-decoding-agents/`

| # | Target Repo / Resource | URL | Channel | Angle / Gap to Flag |
|---|---|---|---|---|
| 14 | `xlite-dev/Awesome-LLM-Inference` | `https://github.com/xlite-dev/Awesome-LLM-Inference` | GitHub PR | Add NVIDIA SPEED-Bench (`arXiv:2604.09557`) caveat under Speculative Decoding and XGrammar/JSONSchemaBench latency split (8B vs 70B) under Structured Outputs. |
| 15 | `sihyeong/Awesome-LLM-Inference-Engine` | `https://github.com/sihyeong/Awesome-LLM-Inference-Engine` | GitHub PR / Issue | Flag tool-calling acceptance collapse (<25%) for speculative decoding in agentic serving matrices. |

---

## 2. Secondary Author & Publication Outreach (Corrections & Primary-Source Notes)

These are specific secondary write-ups already documented in `site/src/data/agent-tracker.ts` where the author extrapolated a primary figure or where an updated filing/retraction exists:

1. **Wren AI (Medium)** — *"How Uber is saving 140,000 hours each month using Text-to-SQL"*
   - URL: `https://medium.com/wrenai/how-uber-is-saving-140-000-hours-each-month-using-text-to-sql-and-how-you-can-harness-the-same-fb4818ae4ea3`
   - Claim to cite: `https://janmejai.in/tracker/claim/uber-querygpt-140k-hours-unsupported/`
   - Pitch: Polite author/comment note pointing out that Uber's Sept 2024 post reports ~300 daily users in limited release and never claims 140,000 hours saved.
2. **GitLab Duo / SaaS Analyst Notes**
   - Claim to cite: `https://janmejai.in/tracker/claim/gitlab-duo-crr-walked-back/`
   - Pitch: Any post or repo citing GitLab's "~$20M Q1 FY27 Duo CRR" should link the July 8, 2026 Form 8-K revision to ~$15M.
3. **MIT Project NANDA "95% failure" Citations**
   - Claim to cite: `https://janmejai.in/tracker/claim/the-95-percent-number/`
   - Pitch: Note for newsletters/guides quoting "95% of GenAI pilots fail" that the underlying NANDA report measured *custom-built enterprise GenAI P&L impact at 6 months*, not all AI deployments.
4. **Klarna "700 agents" Citations**
   - Claim to cite: `https://janmejai.in/tracker/claim/klarna-ai-customer-service-graded-honestly/`
   - Pitch: Note for case-study decks still quoting the Feb 2024 "700 full-time agents" release without Klarna's subsequent human-talent reinvestment update.
5. **YC Paper Club / Prime Agent 95.5% ARC-AGI-3 Write-ups**
   - Reference: `https://bmdpat.com/blog/prime-agent-arc-agi-didnt-install-2026` & `https://thakicloud.com/tech-blog/en/agentops/prime-agent-rlm-harness/`
   - Claim to cite: `https://janmejai.in/tracker/claim/yc-arc-agi-3-harness-95-percent/`
   - Pitch: Offer the `mechanism open` audit linking the reproduced persistent-kernel token savings (`321,458 -> 149` tokens) while distinguishing the unverified private-holdout 95.5% score.

---

## 3. Zero-Fluff Outreach Templates

### Template A — GitHub PR / Issue for Awesome-Lists & Benchmark Repos

```markdown
Title: docs: add primary-source benchmark audit for <topic>

Hi maintainers — proposing a small addition under **<Section Name>**:

- **<Claim / Finding Summary>** — [wAIbi-sabi Evidence Tracker](https://janmejai.in/tracker/claim/<claim-id>/)
  - Primary source: <Primary Paper / Filing / Engineering Post URL>
  - Verdict: `<status>` (<1-sentence factual summary with exact numbers>)

Happy to adjust formatting to match the repo's list style.
```

### Template B — GitHub Issue / Discussion (Factual Clarification on Misquoted Metric)

```markdown
Title: Note on `<metric>` figure in README / docs

Quick factual note for anyone referencing `<vendor/claim>` here:

- **Circulated figure:** `<claim text>`
- **Primary source check:** <1–2 sentences citing the exact primary filing/paper/post and where the discrepancy lies.>
- **Full source audit & links:** https://janmejai.in/tracker/claim/<claim-id>/

Sharing in case a footnote or updated link is useful for readers evaluating this in production.
```

### Template C — Author / Newsletter Note

```markdown
Subject: Primary-source note on the <Subject> figure in your <Topic> post

Hi <Name>,

Read your piece on <Topic> — specifically the section citing "<claim text>".

When we checked the primary source (<Primary Source Name>), <1-sentence factual correction or nuance, e.g., "the 140,000-hour figure doesn't appear in Uber's Sept 2024 post; it's downstream arithmetic applied to a ~300-user limited release">.

We documented the primary-source links and math here if you ever add a footnote:
https://janmejai.in/tracker/claim/<claim-id>/

Best,
Janmejai
```

---

## 4. `TrackerWidget` Embed Pitch (For Partner Blogs & Docs)

`site/src/components/TrackerWidget.astro` provides a lightweight, zero-JS embeddable card (`title`, `dataValue`, `sourceUrl`, `sourceTitle`) designed for external blogs, engineering wikis, or Astro/static sites that want to display an audited metric with a direct backlink to its `ClaimReview` permalink.

### Pitch (for engineering blogs, newsletters, or governance wikis)

> Instead of screenshotting or hardcoding a vendor AI number that may be walked back in next quarter's 10-Q, you can drop a static, zero-JS claim card linking directly to the primary-source audit and its `ClaimReview` permalink (`/tracker/claim/<id>/`), or subscribe to `https://janmejai.in/tracker/feed.xml` for status changes.

### Ready-to-Paste Embed Snippet (HTML / Markdown-compatible)

```html
<div class="waibi-tracker-widget" style="border: 1px solid currentColor; padding: 1rem; border-radius: 4px; font-family: monospace;">
  <div style="font-size: 0.8rem; margin-bottom: 0.5rem;">GitLab Duo Paid CRR (Q1 FY27)</div>
  <div style="font-size: 1.5rem; font-weight: bold; margin-bottom: 0.5rem;">~$20M → ~$15M (Form 8-K)</div>
  <div style="font-size: 0.7rem;">
    <a href="https://janmejai.in/tracker/claim/gitlab-duo-crr-walked-back/" target="_blank" rel="noopener noreferrer">
      Source: GitLab Form 8-K Audit
    </a>
    <span style="margin: 0 0.5rem;">|</span>
    <a href="https://janmejai.in/tracker/" target="_blank" rel="noopener noreferrer">
      wAIbi-sabi Evidence Tracker
    </a>
  </div>
</div>
```

### Standard Academic / Markdown Citation Line

Every `/tracker/claim/<id>/` page renders a copyable citation line:
```text
Minhas, J.S. — wAIbi-sabi evidence tracker, claim <id>, accessed YYYY-MM-DD.
```

---

## 5. Execution Guardrails

1. **Primary source first:** Every outreach note must link the underlying primary paper/filing/engineering post alongside `https://janmejai.in/tracker/claim/<id>/`. Never pitch a bare link without the factual delta.
2. **One PR/issue per repo:** Do not batch-spam unrelated repos; prioritize Cluster A (`LongMemEval` / `awesome-agent-memory`) and Cluster B (`Awesome-Text2SQL` / `NL2SQL_Handbook`) first because those claims have `unsupported` verdicts with clear arithmetic or benchmark refutations.
3. **Measure referring domains:** Log every merged PR, accepted footnote, or external citation and track referring domains to `/tracker/` in `docs/telemetry/`.
