# janmejai.in: how to work on this project

> Some `docs/` pages named below are not in this store. See `docs/README.md`.

## 1. System Identity & Architecture

- **Project**: `https://janmejai.in`, Janmejai Singh Minhas's own site: who they are (`/me/`), questions about AI answered (`/blog/`), business news, the INFERENCE library and the claims tracker. It was called wAIbi-sabi until 24 December 2026; file and skill names still say so.
- **Look and voice**: one look everywhere. Read `docs/DESIGN-SYSTEM.md` before touching a page and `docs/BRAND-VOICE.md` before writing one.
- **Engine**: Astro 5 (Static Site Generation), zero client runtime JS framework, Sharp for WebP optimization.
- **Local Workspace**: `C:\Users\Janmejai\janmejai2002.github.io` (`site/` contains web source).
- **Content engine (since 2026-11)**: five Gemini scheduled tasks + a Repairer, all writing to one Google Sheet. The Claude scheduled routines are retired.
- **Control Plane**: Notion (3 databases: Pipeline Radar, Article Production, Interview News Archive). Notion is the one authority for article status.
- **Deployment**: Push to `main` -> GitHub Actions (`deploy.yml`) -> GitHub Pages.

**Read `docs/HOW-IT-WORKS.md` first** (plain English), then `docs/HARNESS-PLAN.md` (design). Every rule (caps, tracks, sheet tabs, failure codes, repair limit) lives in **`site/harness/registry.mjs`**; after editing it run `node site/harness/generate.mjs`. Never hardcode a rule elsewhere.

---

## 2. Invariant Guardrails — Never Violate

1. **Approved is Human-Only**: no session or agent may set `Draft Status = Approved`. (`Interest Rating` is retired — the radar scores topics itself.)
2. **Never commit to `notion/approved-articles`**: The automated poll overwrites this branch from `main`. Commit post-merge edits to `main`.
3. **Hard Character Caps**:
   - Title: `max 70 chars`
   - Meta Description: `max 160 chars`
   - Reader Question: `max 120 chars`
   *(Do not relax caps in code; adjust content in Notion).*
4. **Artwork Rules**:
   - Sources in `site/assets-src/art/<slug>.svg` MUST use placeholder tokens (`{{paper}}`, `{{ink}}`, `{{mizu}}`...) and **never hardcoded hex codes**.
   - The site shows each drawing as dots, white on black with one amber part. How to draw one: `gemini/skills/waibi-artwork/SKILL.md`. What the build does with it: `docs/ARTWORK.md`.
   - `heroAlt` is mandatory when `heroImage` is set.
5. **Gates, not reviewers**: all five tracks publish automatically (owner's decision, 2026-11-11; `TRACKS[].auto` in the registry). The gates are the only safety net, so never weaken one; fix the content or the rule's false positive.
6. **Closed-Loop Reconciliation**:
   - `close-loop.mjs` verifies the live URL serves HTTP 200 with content before marking the Notion row `Published`.
7. **Self-healing loop**: a failed draft goes to `Needs Revision` with `Failure Codes`; the Conductor puts it in the Sheet's `Repair Queue`; the Gemini Repairer appends a fix to `Repair Outbox`; `sync-drafts.mjs` applies it. After `REPAIR.maxAttempts` (4) a GitHub issue labelled `needs-human` is opened. When asked to fix such an issue: edit the Notion page, run `node site/scripts/publish-article.mjs --check <id>`, set `Draft Ready`.
8. **Sheet tabs**: agents only append; `Status` and `Repair Queue` are code-owned. See `gemini/skills/waibi-sheet-contract/sheet.md`.

---

## 3. Essential Commands & Tooling

```powershell
# Development server (http://localhost:4321)
npm --prefix site run dev

# Full production build + verification assertions (check-build.mjs)
npm --prefix site run build

# Generate Light & Dark WebP article hero images
npm --prefix site run images

# Pipeline healthcheck & diagnostic sweep
npm --prefix site run doctor
# Or with node directly:
node site/scripts/doctor.mjs

# Code knowledge graph navigation (codemap on PATH)
codemap analyze C:\Users\Janmejai\janmejai2002.github.io
codemap query <file> C:\Users\Janmejai\janmejai2002.github.io

# Harness
node site/scripts/publish-article.mjs --check <notion-page-id>   # every gate on one draft
node site/scripts/sync-drafts.mjs                                # Sheet → Notion dry run (--commit to apply)
node site/harness/generate.mjs                                   # regenerate gas/Registry.js + Gemini skill files
node site/harness/notion-schema.mjs                              # add any new harness properties to Notion
cd gas; clasp -u waibi push -f                                   # deploy the Conductor (Apps Script, personal Google login)

# Token-cheap Notion CLI (replaces schema-heavy Notion MCP)
node site/scripts/notion.mjs radar
node site/scripts/notion.mjs covered
```

---

## 4. Associated Skills

The following skills are configured in `.agents/skills/` and global config:
- `blog-os`: The complete system map, 5 tracks, Notion databases, and gotchas.
- `blog-publish`: Publishing manual, dry-runs, PR lifecycle, and close-loop.
- `blog-artwork`: How article drawings become dots, and how to check one.
- `blog-routines`: Scheduled routines reference, crons, token cost models.
- `seo-topic-research`: Grounded SEO opportunity research protocol.
- `archify`: Architecture, workflow, and lifecycle interactive diagram generation.

---

## 5. System Architecture Visualizations

- **Architecture diagram spec**: `docs/architecture.json`
- **Rendered interactive HTML**: `docs/wAIbi-sabi-architecture.html`

---

## 6. Authority Engine (Added 2026-11-17)

- **Controller MCP**: `mcp/waibi-controller` handles autonomous orchestration (Notion/Sheets ↔ NotebookLM ↔ Firecrawl).
- **Backlink Intelligence**: `site/scripts/backlink-intelligence.mjs` autonomously discovers citation opportunities in technical repositories.
- **Tracker Widget**: Embeddable asset (`site/src/components/TrackerWidget.astro`) for external site backlink generation.

---

## 7. Current handoff

Before doing any work, read `docs/AGY-HANDOFF.md` (current state and first tasks, 2026-11-11), then `docs/HOW-IT-WORKS.md`. For site design, `docs/DESIGN-SYSTEM.md` overrides older docs. For brand voice and positioning, follow `docs/BRAND-VOICE.md`; for INFERENCE's paced Google indexing waves, follow `docs/INFERENCE-INDEXING.md`. Do not commit or push unless the owner asks in the conversation.

## Resume protocol (OpenCode) — read this first

When the user says "resume", "resume working", or opens this project with no specific ask:
run this before proposing anything.

1. `git status -sb` and `git log --oneline -10`. If behind origin, `git pull --ff-only` first.
2. Read `PROGRESS.md` (this file) then `PLAN.md` / current phase docs.
3. Reply in <=6 lines: last thing done, what is in flight, next action. Then act.

### Standing mission (as of 2026-11-30)
The blog must auto-publish daily from Notion. It has NOT been landing daily. Investigate the
pipeline, not just the symptom:
- Workflows: `.github/workflows/{publish-from-notion,sync-news,sweep-stuck,site-check,deploy}.yml`
- Check: cron schedules and last run conclusions (`gh run list`), Notion status/date filters,
  `sweep-stuck` behaviour, and whether deploys succeed after publish.
- Site is served from `https://janmejai.in` (custom domain, set in `site/astro.config.mjs`).
  Domain migration branch `migration/janmejai-in-custom-domain` is already merged into `main`.

### Verify before claiming done
`cd site && npm run build` (runs the regression checks, astro build, build+design checks).
Never report success without its real output.

### How to work here
Delegate implementation to the `3harness` pool: `pool_accounts` -> `pool_dispatch` with explicit
`files` claims and `verify_cmd`. Keep this session for investigation, review, and merging.
Content/SEO analysis is research, not code — do that here, dispatch only the writing.
