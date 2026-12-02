# Planned Work & Roadmap (Ordered Checklist)

Synthesized from [docs/PLAN-2026-12.md](file:///C:/Users/Janmejai/janmejai2002.github.io/docs/PLAN-2026-12.md), [docs/PROGRESS-2026-12-01.md](file:///C:/Users/Janmejai/janmejai2002.github.io/docs/PROGRESS-2026-12-01.md), [docs/PLAN-NEXT.md](file:///C:/Users/Janmejai/janmejai2002.github.io/docs/PLAN-NEXT.md), and [docs/AGY-HANDOFF.md](file:///C:/Users/Janmejai/janmejai2002.github.io/docs/AGY-HANDOFF.md).  
*(Note: 0 open GitHub PRs and 0 open GitHub issues as of 2026-12-03.)*

---

## P0 — Immediate Git & Verification Sync (Do First)

- [ ] **Reconcile local `main` with `origin/main`:**
  - `cd C:\Users\Janmejai\janmejai2002.github.io`
  - `git pull --rebase origin main` (brings in the 7 bot commits from `2026-12-01`–`12-02` underneath the 9 local commits).
- [ ] **Run tests & full build gate before pushing:**
  - `node --test site/scripts/sync-openers-to-notion.test.mjs`
  - `cd site; npm run build` (runs regression tests + Astro build + `check-build` / `check-design` / harness).
- [ ] **Push the 9 local commits** (`git push origin main`) once build passes and owner approves pushing.

---

## P1 — Finish In-Flight Content & Sync Work (Days 1–3 of `PLAN-2026-12.md`)

- [ ] **Insert opener batches 5–8 into blog markdown:**
  - Review and apply `docs/research/2026-12-openers-batch{5,6,7,8}.md` into `site/src/content/blog/*.md` (mirroring the pattern of batches 1–4).
- [ ] **Mirror applied openers back into Notion:**
  - Dry-run first: `node site/scripts/sync-openers-to-notion.mjs --dry-run`
  - Apply with `--commit` so future Notion re-renders do not overwrite the new openers.
- [ ] **Build W2b (`notion.mjs set-copy` + single-slug regeneration):**
  - Add `notion.mjs set-copy <page-id> --title/--meta` (enforcing 70/160/120 caps, refusing `Draft Status = Approved`, dry-run by default) + single-slug re-render + `publish-article.mjs --check <id>`.
  - Apply the vetted fixes from `docs/research/2026-12-ctr-fixes.md` to capture clicks on queries already ranking P2–P4 (`uber text to sql`, `ai temperature`, `mcp`).
- [ ] **Re-measure Lighthouse on `/` and `/blog/kv-cache-explained/`:**
  - Verify whether `a1d4ae4` and `f010785` hit the target (`TBT < 400 ms`, `LCP < 2.5 s`).

---

## P2 — Owner-Only Unblocks (~15 min total, from `PLAN-2026-12.md` & `PLAN-NEXT.md`)

- [ ] **GSC historical property access (W1):**
  - Open Google Search Console → `https://janmejai2002.github.io/` → Settings → Users and permissions → add the `GSC_SA_JSON` service account email as **Full** (so `search-telemetry.mjs` stops returning 0 rows).
- [ ] **Decide W7 owned-audience channel:**
  - Choose Buttondown (email), WhatsApp channel, or Telegram for the "one claim audited per week" capture component.
- [ ] **Editorial & identity sign-offs:**
  - Review `/work/` portfolio copy (`site/src/pages/_projects.astro`, `site/src/data/projects.ts`) to remove the `noindex` placeholder in `site/src/pages/work.astro`.
  - Supply DOIs / ORCID for `about.astro` so `Person.sameAs` can be enriched beyond LinkedIn + GitHub.
- [ ] **GCP cleanup & entitlements (`PLAN-NEXT.md` Phase C):**
  - Ask `abhipriyab5@gmail.com` to delete or transfer `iomt-healthband`; audit `gen-lang-client-0203288627` and `myprojkeys`.
  - Document Google free-tier / AI Pro entitlements in `docs/google-entitlements.md`.

---

## P3 — Active Growth Workstreams (`PLAN-2026-12.md`, Days 4–30)

- [ ] **W5 — Cluster depth (8–10 spokes per hub):**
  - Expand content around the 3 defensible NotebookLM clusters: `/topics/agent-security/` (10 briefs), `/topics/harness-engineering/` (8 briefs), `/topics/ai-unit-economics/` (8 briefs). Cap at ≤5 posts/week.
- [ ] **W6 — Distribution engine:**
  - Create `docs/DISTRIBUTION-PLAYBOOK.md` and `.github/workflows/distribution-reminder.yml` (on publish, open an issue with syndication + community + cross-link checklist).
- [ ] **W3 outreach (`backlink-intelligence.mjs`):**
  - Run `node site/scripts/backlink-intelligence.mjs identify` to find repos/posts citing audited vendor claims, and prepare outreach + `TrackerWidget` placement.
- [ ] **W7 — Launch owned-audience capture:**
  - Add the single capture component on `/tracker/` and post footers once W2/W3 traffic justifies it.
- [ ] **W8 — Bi-weekly manual GEO pass:**
  - Run `docs/geo-benchmark-prompts.csv` manually across ChatGPT, Perplexity, Gemini, and Claude; log results in `docs/geo-citations.csv`.

---

## P4 — Backlog / Later (`PLAN-NEXT.md` Phase D & `AGY-HANDOFF.md` §6)

- [ ] **Telemetry & schema polish:**
  - Verify `search-telemetry.yml` / `bing-telemetry.yml` weekly Monday runs commit `docs/telemetry/YYYY-MM-DD.md` cleanly.
  - Cap RSS payload, add per-track feeds, scope `<language>` (`site/src/pages/rss.xml.js`).
  - Add sitemap `lastmod` for `/inference/read/*`, `/tracker/`, `/topics/*` (`site/astro.config.mjs`).
  - Decide Umami Cloud Hobby vs self-hosted Umami (`site/src/seo.ts`).
- [ ] **Harness & repair-loop hardening (`AGY-HANDOFF.md` §6):**
  - Measure Gemini's Sheets read limit (`site/harness/fixtures/probe-*.txt`).
  - Add repair-stall alert (queue row with no Outbox row by 11:00 / 21:00) and code-owned `Repair Log` tab.
  - Consider making `G-SOURCES` (< 3 sources) blocking once writer prompts stabilize.
  - Rewrite `site/src/content/blog/how-this-blog-builds-itself.md` for non-technical readers (when owner says go; drop meta description from 161 to ≤ 160 chars).
