# CTR Fixes Dry-Run Audit Report (2026-12)

Audit of `docs/research/2026-12-ctr-fixes.md` against the live markdown files in `site/src/content/blog/`, `site/scripts/notion.mjs` (`validateCopyCaps`, `parseSetCopyArgs`, `setCopy`), and the registry caps in `site/harness/registry.mjs` (`title: 70`, `description: 160`, `question: 120`).

> **Scope note:** `NOTION_TOKEN` was not used and `--commit` was not run. Cap validation and argument parsing were executed locally against `site/scripts/notion.mjs`; live Notion `Draft Status` and block contents were not queried.

---

## Key Audit Findings

1. **All 8 proposed head fields pass registry caps (70 / 160 / 120) and `SEO.astro` HTML-escaping.**
   - Every proposed `title` is free of apostrophes (`'`), so raw length equals HTML-escaped length (`&#39;` expansion = 0).
   - Tightest margins: Fix 2 `title` is `69/70` and `meta` is `160/160`; Fix 7 `meta` is `159/160`.
2. **All 8 live `.md` files already have matching frontmatter (`title`, `description`, `question`).**
   - Comparing `docs/research/2026-12-ctr-fixes.md` against `site/src/content/blog/*.md` shows `title`, `description`, and `question` in frontmatter already match the proposed strings verbatim across all 8 files.
   - If Notion has not been updated yet, run the `set-copy` commands below (first as dry-run without `--commit`, then with `--commit` and `--regen` if needed) so Notion stays in sync with the repo.
   - Note: `notion.mjs set-copy` enforces `assertCopyEditableStatus(draftStatus)` and refuses rows whose `Draft Status` matches `/approv/i` (such as `Approved` or `Pending Approval`).
3. **Body TL;DR opening bullets still differ in the live `.md` files (not handled by `set-copy`).**
   - `notion.mjs set-copy` only updates Notion's `Name` (title), `Meta description:` line in the opening callout, and `Reader Question` property. It does **not** edit the first bullet under `## Executive TL;DR`.
   - In particular, **Fix 4** (`claude-model-tiers-opus-sonnet-haiku.md`) still opens with *"The engineer obsessing over 'should I use Opus or Haiku' is often optimizing the wrong variable..."* instead of answering whether Sonnet can reuse a Haiku prompt cache, and **Fix 6** (`feynman-technique-prompt-engineering-mental-models.md`) still opens with *"Prompt engineering's job moved between 2023 and 2026..."* instead of the four-step Feynman loop. Those body edits must be applied separately in Notion and the `.md` files.

---

## Cap Validation & Live Frontmatter Audit Table

| # | Slug | Notion Page ID | Title (raw / esc / cap 70) | Meta (len / cap 160) | Question (len / cap 120) | `validateCopyCaps` | Live `.md` Frontmatter | Live TL;DR Bullet 1 |
|---|---|---|---|---|---|---|---|---|
| 1 | `uber-querygpt-text-to-sql-case-study` | `3c9ced67-050a-8131-a173-f662a3a1394d` | 68 / 68 / 70 | 149 / 160 | 94 / 120 | PASS | Matches proposed | Differs (pre-fix copy) |
| 2 | `what-is-temperature-in-ai` | `3ceced67-050a-81bd-a31a-f83afc2265b4` | 69 / 69 / 70 | 160 / 160 | 84 / 120 | PASS | Matches proposed | Differs (pre-fix copy) |
| 3 | `mcp-stateless-spec-2026-migration-guide` | `3c7ced67-050a-81d6-bf44-efd702510d15` | 67 / 67 / 70 | 149 / 160 | 90 / 120 | PASS | Matches proposed | Differs in phrasing |
| 4 | `claude-model-tiers-opus-sonnet-haiku` | `3ceced67-050a-81c8-8273-f675890db674` | 63 / 63 / 70 | 157 / 160 | 88 / 120 | PASS | Matches proposed | Differs (answer absent) |
| 5 | `mckinsey-outcome-based-pricing-billable-hour` | `3c9ced67-050a-81a0-8f82-d6e32e3d873a` | 68 / 68 / 70 | 158 / 160 | 100 / 120 | PASS | Matches proposed | Differs in phrasing |
| 6 | `feynman-technique-prompt-engineering-mental-models` | `3c7ced67-050a-81f5-9284-c435c7a9b6f8` | 68 / 68 / 70 | 155 / 160 | 95 / 120 | PASS | Matches proposed | Differs (answer buried) |
| 7 | `block-ai-champions-program-goose` | `3c8ced67-050a-81dc-a451-d9810ff0adab` | 64 / 64 / 70 | 159 / 160 | 100 / 120 | PASS | Matches proposed | Differs in phrasing |
| 8 | `agent-memory-filesystem` | `3c6ced67-050a-812e-8606-dd7db630d0b1` | 60 / 60 / 70 | 157 / 160 | 97 / 120 | PASS | Matches proposed | Differs in phrasing |

---

## Ready-to-Run `notion.mjs set-copy` Commands

Each command below was validated with `parseSetCopyArgs` and `validateCopyCaps` in `site/scripts/notion.mjs`. Run without `--commit` first (dry-run, requires `NOTION_TOKEN` in environment), then append `--commit` (and optionally `--regen`) to apply.

### Fix 1 — `uber-querygpt-text-to-sql-case-study`

```powershell
node site/scripts/notion.mjs set-copy 3c9ced67-050a-8131-a173-f662a3a1394d `
  --title "Uber text to SQL: how QueryGPT picks the tables before it writes SQL" `
  --meta "Uber text to SQL in production: QueryGPT routes each question to 7 vetted tables and 20 sample queries, cutting query authoring from 10 minutes to 3." `
  --question "What did Uber's QueryGPT actually build for text to SQL, and how accurate is it in production?"
```

### Fix 2 — `what-is-temperature-in-ai`

```powershell
node site/scripts/notion.mjs set-copy 3ceced67-050a-81bd-a31a-f83afc2265b4 `
  --title "What is temperature in AI? Randomness, and why 0 is not deterministic" `
  --meta "AI temperature scales how randomly a model picks each token. At 0 it always takes the likeliest token, yet identical prompts can still return different answers." `
  --question "What does AI temperature actually change, and is temperature 0 really deterministic?"
```

### Fix 3 — `mcp-stateless-spec-2026-migration-guide`

```powershell
node site/scripts/notion.mjs set-copy 3c7ced67-050a-81d6-bf44-efd702510d15 `
  --title "MCP sessions removed: mcp-session-id is gone in the 2026-07-28 spec" `
  --meta "MCP sessions are removed in the 2026-07-28 spec: no Mcp-Session-Id header, no initialize handshake. What breaks, and the migration steps that matter." `
  --question "Did the 2026-07-28 MCP spec remove sessions entirely, and what does mcp-session-id become?"
```

### Fix 4 — `claude-model-tiers-opus-sonnet-haiku`

```powershell
node site/scripts/notion.mjs set-copy 3ceced67-050a-81c8-8273-f675890db674 `
  --title "Can Sonnet use a Haiku prompt cache? What actually carries over" `
  --meta "Prompt caches are keyed to one model, so switching from Haiku to Sonnet starts cold. What carries over, what does not, and what the 5-minute clock costs you." `
  --question "If I switch from Haiku to Sonnet, can Sonnet reuse the prompt cache Haiku already wrote?"
```

### Fix 5 — `mckinsey-outcome-based-pricing-billable-hour`

```powershell
node site/scripts/notion.mjs set-copy 3c9ced67-050a-81a0-8f82-d6e32e3d873a `
  --title "McKinsey ends billable hours? What the 25% outcome-based shift means" `
  --meta "A quarter of McKinsey's fees now come from outcome-based pricing, not hours. What the contract contains, where attribution breaks, and what buyers should ask." `
  --question "McKinsey is moving off billable hours — what actually replaced them, and what does the contract say?"
```

### Fix 6 — `feynman-technique-prompt-engineering-mental-models`

```powershell
node site/scripts/notion.mjs set-copy 3c7ced67-050a-81f5-9284-c435c7a9b6f8 `
  --title "The Feynman loop in a prompt: four steps, run as a prompting pattern" `
  --meta "The Feynman Technique as a prompt loop: explain it simply, find where the explanation goes vague, then prompt at that gap. With consulting and HR examples." `
  --question "How do I run the Feynman technique as a loop inside a prompt instead of a one-shot explanation?"
```

### Fix 7 — `block-ai-champions-program-goose`

```powershell
node site/scripts/notion.mjs set-copy 3c8ced67-050a-81dc-a451-d9810ff0adab `
  --title "Block Goose AI champions: did the program make engineers faster?" `
  --meta "Block gave 50 engineers 30% of their week to make repos agent-ready. AI-authored code rose 69%, and the later layoff-linked productivity claims do not hold up." `
  --question "Block gave 50 engineers time to make repos agent-ready — did Goose adoption actually speed teams up?"
```

### Fix 8 — `agent-memory-filesystem`

```powershell
node site/scripts/notion.mjs set-copy 3c6ced67-050a-812e-8606-dd7db630d0b1 `
  --title "Agent memory benchmark: files beat retrieval, 69.3% vs 48.5%" `
  --meta "LongMemEval-V2 put agent-memory designs head to head: pure retrieval averaged 48.5%, a coding agent reading plain files 69.3%, a documented filesystem 72.5%." `
  --question "Is a filesystem all an agent needs for memory, or does retrieval actually beat it on a benchmark?"
```
