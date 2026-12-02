# Pipeline & Repairer Hardening Plan

**Date:** 2026-12-03  
**Scope:** Design and concrete patch plan to (1) eliminate Google Sheet column-shift and status-mismatch blind spots, and (2) harden the self-healing Repairer loop.  
**Constraint:** Design & patch plan only — no production code or workflow files modified yet.

---

## Executive Summary

The 2026-12-03 RCA (`docs/reentry/04-missing-domains-rca.md:5–7, 13–17`) showed how 15 valid `Drafts` rows sat unimported for 5 days because `Status` was `"Draft"` instead of `"Ready"`. Two structural gaps allowed that silence:

1. **Silent ingestion skips & unvalidated Sheet columns:** `site/scripts/sync-drafts.mjs:143–150` skips non-`Ready` or empty-`Draft` rows with only a `console.log`, and `.github/workflows/sync-news.yml:83` runs it with `|| true`. There is no detection for shifted columns (e.g., markdown leaking into `DocUrl` or `"Ready"` landing in `Radar Title`).
2. **Monitoring blind spots in the sweep:** `site/scripts/sweep-stuck-rows.mjs` (invoked by `.github/workflows/sweep-stuck.yml:53`) only checks Notion `Draft Ready`/`Approved` age (`>12h`) and global publish cadence (`CADENCE_HOURS = 30` at line 70). Because `Case Studies` and `Talks` kept publishing, global cadence stayed `ok` while `Technical`, `Business`, and `Basics` went silent for >48h.
3. **Repairer observability & latency bottlenecks:** `site/harness/registry.mjs:170` sets `expectBy: null` on `repairer` (so `gas/Conductor.js:306–308` never alerts if it misses a run), `repairer` only runs twice a day (`09:00, 19:00` IST) with a 4-attempt ceiling (`REPAIR.maxAttempts = 4` at `site/harness/registry.mjs:145`), `Repair Queue` lacks structured per-code/section hints, and there is no durable `Repair Log` tab or pre-flight schema check before Notion import.

---

## Part 1: Prevent Sheet Column-Shift & Status Mismatches Permanently

### 1.1 `site/scripts/sync-drafts.mjs` — Column-Shift Detection, Auto-Recovery & Loud Flagging

#### Current Gaps
- `readTab(tab)` (`site/scripts/sync-drafts.mjs:61–73`) only verifies that the first 3 registry column names exist in row 1 (`want.slice(0, 3).every((c) => headers.includes(c))` at line 71). It never checks tail columns (`DocUrl`, `Draft`, `Status`, `Radar Title`) or per-cell types.
- The ingestion loop (`site/scripts/sync-drafts.mjs:113–160`) checks `if (!r.Title || !r.Date) continue;` (line 115), then `if (r.Status && !/^ready$/i.test(r.Status))` (line 143), and `if (!r.Draft)` (line 147), logging `· skip ...` and moving on.
- `.github/workflows/sync-news.yml:83` executes `node scripts/sync-drafts.mjs --commit || true`, discarding any non-zero exit code.

#### Concrete Patch Plan

1. **Add `detectAndRepairRowShift(tab, row)` helper in `site/scripts/sync-drafts.mjs` (before line 113):**
   Validate column semantics for `Drafts`, `Case Studies`, and `Talks` (`SHEET.tabs[tab].columns` in `site/harness/registry.mjs:72–74`):
   - **Case A — `DocUrl` contains markdown, `Draft` is empty:**  
     If `!r.Draft` and `r.DocUrl` matches `/^(---|#|>|\s*\*\*Meta description)/m` (or `r.DocUrl.length > 300 && !/^https?:\/\//i.test(r.DocUrl)`):
     - **Auto-recover (in-memory)** if `Status` is empty or `Ready`/`Draft`: shift `Draft = r.DocUrl`, `DocUrl = ''`, and if `r.Status` looks like a `Radar Title` (not in `['Ready', 'Draft', 'Hold', 'Test']`) while `r['Radar Title']` is `'Ready'`, recover `Status = 'Ready'` and `Radar Title = r.Status`.
     - **Loudly flag:** Push a structured anomaly `{ tab, row: r._row, key, type: 'column-shift-recovered', detail }` to a `sheetAnomalies` array and emit `::warning::` annotation.
   - **Case B — `Status` / `Radar Title` swap or invalid `Status`:**  
     In `Drafts` (`SHEET.tabs.Drafts.columns` at `site/harness/registry.mjs:72`), if `r.Status` is non-empty and not in `/^(ready|hold|test)$/i` (for example `Status === 'Draft'`, or `Status` holds a long title while `r['Radar Title']` matches `/^ready$/i`):
     - If `r['Radar Title']` is `/^ready$/i` and `r.Status` is >15 chars (a shifted `Radar Title`), auto-recover `Status = 'Ready'` and `Radar Title = r.Status` (flagging `column-shift-recovered`).
     - If `r.Status` is `'Draft'` (the 2026-12-03 incident), **do not auto-promote** (per `docs/reentry/04-missing-domains-rca.md:27`, changing importer to accept `Draft` would erase `Hold`/park semantics). Instead, record `{ tab, row: r._row, key, title: r.Title, status: r.Status, type: 'status-mismatch' }` in `skippedRows`.
   - **Case C — Header mismatch in `readTab` (`site/scripts/sync-drafts.mjs:70–71`):**  
     Require **all** expected columns in `SHEET.tabs[tab]?.columns` (not just `.slice(0, 3)`) or emit `::error::` + `notify()` when a tab header drifts from `registry.mjs`.

2. **Add `preFlightSheetSchema(r, tab, defaults)` before `importDraft` (`site/scripts/sync-drafts.mjs:151–157`):**
   - Verify `r.Date` matches `/^\d{4}-\d{2}-\d{2}$/`, `r.Track` maps to a valid `TRACKS[].notion` value (`site/harness/registry.mjs:47–53`), and `r.Draft` parses via `parseDraft(r.Draft, defaults)` (`site/scripts/import-draft.mjs:28`) with non-empty `body` (>100 chars).
   - If pre-flight fails (e.g., unrecoverable column shift leaving `Draft` unparseable), record in `sheetAnomalies`, emit `::error::`, and skip `importDraft` rather than creating a broken Notion page.

3. **Surface anomalies via `notify()` & exit status (`site/scripts/sync-drafts.mjs:319–323`):**
   - Import `notify` from `./notify.mjs` (`site/scripts/notify.mjs:52`).
   - If `sheetAnomalies.length > 0` (when `--commit` is set), send one batched `notify('Sheet column shift / schema anomaly', ...)` alert with tab, row numbers, and keys.
   - Remove `|| true` from `.github/workflows/sync-news.yml:83` (or keep `continue-on-error: true` on the step while letting `sync-drafts.mjs` exit non-zero only on fatal API/header errors, not individual row skips, matching `publish-article.mjs:437`).

---

### 1.2 `site/scripts/sweep-stuck-rows.mjs` — Eliminate the Monitoring Blind Spot

*(Note: `.agy-task.md` refers to `sweep-stuck.mjs`; the actual script in the repository is `site/scripts/sweep-stuck-rows.mjs`, invoked by `.github/workflows/sweep-stuck.yml:53`.)*

#### Current Gaps
- **Notion-only visibility:** `sweep-stuck-rows.mjs:36–46` only queries Notion `PRODUCTION_DS` for `Draft Ready` and `Approved` rows. It never reads the Google Sheet (`Drafts`, `Case Studies`, `Talks`, `Repair Outbox`), so skipped Sheet rows (like the 15 `Status = "Draft"` rows) are invisible.
- **Aggregate cadence masks per-track starvation:** `sweep-stuck-rows.mjs:70–93` computes `newestPublishMs(published)` across all tracks combined. A daily `Case Studies` or `Talks` post keeps `cadenceH < 30`, hiding a multi-day outage in `Technical`, `Business`, or `Basics`.
- **No GitHub Issue escalation:** `sweep-stuck-rows.mjs` calls `notify()` (`lines 85, 128`) and exits `0` (`line 138`), whereas `open-issues.mjs` only runs in `publish-from-notion.yml` for `needs-human.json`.

#### Concrete Patch Plan

1. **Per-track 48h starvation check in `site/scripts/sweep-stuck-rows.mjs` (extending lines 70–93):**
   - Import `TRACKS` from `../harness/registry.mjs` (`site/harness/registry.mjs:47–53`) and reuse `newestPublishMs` / `hoursSince` from `./lib/cadence.mjs:25–45`.
   - Set `TRACK_STALE_HOURS = Number(process.env.TRACK_STALE_HOURS ?? 48)`.
   - For each track in `TRACKS.map((t) => t.notion)`:
     - Count Notion rows in `Draft Ready` or `Approved` for that track (`readyCount`).
     - Compute `trackHours = hoursSince(newestPublishMs(published.filter((p) => p.properties.Track?.select?.name === track)))`.
     - If `readyCount === 0 && trackHours > TRACK_STALE_HOURS`, add `{ track, readyCount, hoursSincePublish: Math.round(trackHours) }` to `starvedTracks`.
   - Alert via `notify('Track publishing stalled (>48h)', ...)` and open/update a deduplicated GitHub issue (see item 3 below).

2. **Google Sheet skipped-row & repair-stall audit in `site/scripts/sweep-stuck-rows.mjs`:**
   - Reuse `readTab` (extracted from `site/scripts/sync-drafts.mjs:61–73` into `site/scripts/lib/sheet.mjs`, or imported) to inspect `Drafts`, `Case Studies`, and `Talks` alongside Notion `PRODUCTION_DS` (`byKey`).
   - Flag any Sheet row with `Title && Date` whose `sheetKey(tab, r.Date, r.Title)` is **not** in Notion `PRODUCTION_DS` and whose `Status` is non-empty and not `Hold` / `Test` (e.g. `Status === 'Draft'`), or whose `Draft` is empty / shifted, especially if `Date` is >12h old.
   - Emit exact counts per tab/status (e.g., `Drafts: 15 skipped (Status="Draft")`) to stdout, `notify()`, and the GitHub issue body.

3. **Open/deduplicate a `pipeline-alert` GitHub Issue from `sweep-stuck-rows.mjs` & `.github/workflows/sweep-stuck.yml`:**
   - Grant `issues: write` permission in `.github/workflows/sweep-stuck.yml:23–25` and pass `GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}`, `GITHUB_REPOSITORY: ${{ github.repository }}`, and `GOOGLE_SHEET_ID: ${{ vars.GOOGLE_SHEET_ID }}` to `node scripts/sweep-stuck-rows.mjs` (`lines 45–53`).
   - In `sweep-stuck-rows.mjs`, if `starvedTracks.length > 0` or `sheetSkipped.length > 0` (and `!dryRun` with `GITHUB_TOKEN` present):
     - Query open issues with label `pipeline-alert` (mirroring `site/scripts/open-issues.mjs:35–42`).
     - Open one issue (or comment if already open for the same condition) listing the starved tracks, hours since last publish, and skipped Sheet rows with their `Sheet Key`, `Row`, `Track`, and `Status`.

---

## Part 2: Make the Repairer Better

### 2.1 Current Repairer Bottlenecks

Tracing the loop across `site/harness/registry.mjs`, `gas/Conductor.js`, `gemini/TASK-PROMPTS.md`, `site/scripts/sync-drafts.mjs`, and `site/scripts/publish-article.mjs` reveals five concrete bottlenecks:

1. **Silent Repairer schedule misses (`site/harness/registry.mjs:170`, `gas/Conductor.js:306–308`):**  
   `TASKS` defines `{ name: 'repairer', label: 'Repairer', at: '09:00, 19:00', model: 'Argon', expectBy: null }`. Because `expectBy` is `null`, `checkRunsDaily_()` (`gas/Conductor.js:307`) skips the Repairer completely. If the Gemini Repairer stops running while `Repair Queue` is non-empty, no alert fires.
2. **Slow retry cadence (`2×/day` + 4-attempt cap):**  
   With `REPAIR.maxAttempts = 4` (`site/harness/registry.mjs:145`) and runs only at `09:00` and `19:00` IST, a draft that takes 3–4 attempts (or gets a refusal) takes **2 full days** before shipping or escalating to `needs-human`. Additionally, `gemini/TASK-PROMPTS.md:197` caps each run at `at most 3 per run`, compounding backlog delays.
3. **Opaque failure context in `Repair Queue` (`gas/Conductor.js:97–123`):**  
   - `notes` (`line 105`) only surfaces the single `latest` Outbox row (`Attempt`, `Changed`, `Not Fixed`), hiding earlier attempts and *why* a refusal happened beyond a generic `'REFUSED by the publishing system, see Blocked Reason.'` (`line 109`).
   - `Repair Queue` columns (`site/harness/registry.mjs:91`) have `Blocked Reason` as free-form text and `Playbook` as generic per-code instructions, without structured machine-readable hints (e.g. target character counts, exact disallowed sections, or which code caused the previous refusal).
   - In `full` mode (`gas/Conductor.js:121`), `draft.slice(0, 49000)` silently truncates drafts exceeding Google Sheets' 50k cell limit, which can corrupt `## Artwork SVG` or `## Sources` at the bottom of long articles.
4. **No durable `Repair Log` tab:**  
   `Repair Queue` and `Status` are `owner: 'code'` tabs that `writeTab_()` (`gas/Conductor.js:379–386`) clears and rewrites every 15 minutes. Once a repaired article publishes or escalates, its per-attempt history (queued time, Outbox arrival time, `verifyRepair` verdict, churn metrics, refusal reason) is lost from the Sheet.
5. **No pre-flight schema validation before Notion archive-and-recreate (`site/scripts/sync-drafts.mjs:254–261`):**  
   `sync-drafts.mjs` runs `verifyRepair` (`line 223`) only if `prevDraft` exists (`line 222`); if `prevDraft` is missing, it logs `applying unverified` (`line 245`) and calls `importDraft(..., { replace: page.id })`, which can archive a valid Notion page and replace it with a broken/empty one. Even when `prevDraft` exists, `sync-drafts.mjs` does not validate Outbox row schema (`Attempt` integer, non-empty `Title`, valid `PATCHES: n` count vs `Repair Patches` rows) before burning an attempt.

---

### 2.2 Concrete Upgrades

#### Upgrade 1: Add a `Repair Log` Tab (`owner: 'code'` / append-style audit trail)
- **Registry (`site/harness/registry.mjs:85–97`):**  
  Add `Repair Log` to `SHEET.tabs`:
  ```js
  'Repair Log': {
    owner: 'code',
    columns: ['Timestamp', 'Key', 'Attempt', 'Event', 'Codes', 'Verdict', 'Churn', 'Detail'],
  },
  ```
  Run `node site/harness/generate.mjs` (`site/harness/generate.mjs:1–13`) to propagate to `gas/Registry.js` and `gemini/skills/waibi-sheet-contract/sheet.md`.
- **Conductor (`gas/Conductor.js:70–131`):**  
  Instead of `clearContents()`, append transitions (e.g., `QUEUED`, `OUTBOX_SEEN`, `ESCALATED_HUMAN`) deduplicated by `Key|Attempt|Event` so the owner and Repairer have a persistent audit trail of every attempt's latency and outcome.

#### Upgrade 2: Repair-Stall Alert in `gas/Conductor.js` & `site/harness/registry.mjs`
- **Registry (`site/harness/registry.mjs:170`):**  
  Set `expectBy: '11:00'` (or check both `09:00` and `19:00` windows) on `TASKS` for `repairer`.
- **Conductor (`gas/Conductor.js:295–316` and `tick()` at `line 48`):**  
  Add `checkRepairStalls_()` inside `tick()` (or `mirrorNotion_()`):
  - If `queue.length > 0` and any queued row has been waiting in `Repair Queue` for `> 6 hours` without a matching `(Key, Next Attempt)` row in `Repair Outbox` (or if `Repair Outbox` has an unpicked row for `> 2 hours` without `sync-news.yml` advancing `Repair Attempts` in Notion), fire `notify_('Repair loop stalled', ...)` (rate-limited via `PROPS` to once per 6 hours).

#### Upgrade 3: Structured Failure-Code Hints in `Repair Queue`
- **Registry (`site/harness/registry.mjs:89–92`):**  
  Extend `Repair Queue` columns with `Hints` (JSON or structured key-value lines):
  ```js
  'Repair Queue': {
    owner: 'code',
    columns: ['Key', 'Title', 'Track', 'Next Attempt', 'Mode', 'Failure Codes', 'Blocked Reason', 'Playbook', 'Previous Notes', 'Hints', 'Current Draft'],
  },
  ```
- **Conductor (`gas/Conductor.js:97–123`):**  
  Populate `Hints` deterministically from `pr.Findings` (`parseFindings_(pr.Findings)` at `line 196`) and `CAPS` (`site/harness/registry.mjs:29–40`):
  - Target caps: e.g., `G-TITLE: current=78, max=70 (cut 8 chars)`, `G-META: current=174, max=160 (cut 14 chars)`.
  - Allowed sections: list the exact `Section ID` and `Heading` values the Repairer is permitted to touch (`scope: 'section'` vs `'article'`).
  - Refusal context: if `rejected.includes(Number(latest.Attempt))`, extract the exact refusal reason from `Blocked Reason` (e.g., `changed unflagged section "Conclusion"`) instead of the generic `'see Blocked Reason'` (`line 109`).
  - Guard against 49,000-char truncation (`line 121`): if `draft.length > 49000` in `full` mode, log a warning in `Hints` and prefer `sections` mode whenever possible.

#### Upgrade 4: Pre-Flight Schema & Sanity Validation Before Notion Import (`site/scripts/sync-drafts.mjs` & `site/scripts/lib/repair.mjs`)
- **Validate Outbox rows before consuming an attempt (`site/scripts/sync-drafts.mjs:172–183`):**
  - Check `Key` format (`/^(DR|CS|TK|RT)-\d{8}-[0-9a-f]{6}$/`), `Attempt` is a positive integer `=== done + 1` (flagging out-of-order attempts instead of silently skipping), and `Draft` is non-empty.
  - When `patchCount(r.Draft) !== null` (`line 206`), verify every matching `Repair Patches` row has a non-empty `Text` and valid `Section ID` format (`/^S\d+-[0-9a-f]{6}$/`) before `applyPatches`.
- **Never apply unverified repairs (`site/scripts/sync-drafts.mjs:244–246`):**  
  If `prevDraft` is missing (`!prevDraft`), still run `gateSheetDraft(nextDraft, gateDefaults(p, r.Title))` (`site/scripts/lib/gate.mjs:45`) and verify `next.findings` introduces no new blocking codes compared to `rowCodes` before calling `importDraft(..., { replace: page.id })`.
- **Reject empty/truncated drafts (`site/scripts/lib/repair.mjs:81–116`):**  
  In `verifyRepair()`, add a guard: if `words(nextDraft) < 100` or `wordsRemoved > words(prevDraft) * 0.5` (unless `G-LENGTH` is present), refuse the repair so a truncated cell from `gas/Conductor.js:121` can never overwrite a full article in Notion.

#### Upgrade 5: Faster Retry Cadence
- **Gemini Repairer schedule (`site/harness/registry.mjs:170`, `gemini/TASK-PROMPTS.md:184`):**  
  Increase Repairer frequency from `2×/day` (`09:00, 19:00` IST) to `4×/day` (e.g. `06:00, 11:00, 16:00, 21:00` IST) and raise the per-run cap in `gemini/TASK-PROMPTS.md:197` from `3` to `5` rows.
- **Immediate Conductor → GitHub dispatch:**  
  `gas/Conductor.js:260–279` already watches `Repair Outbox` and `Repair Patches` (`owner: 'agent'`) and dispatches `sync-news.yml` within 15 minutes of a new Outbox row. Combined with `sync-news.yml:130–133` dispatching `publish-from-notion.yml` right after `sync-drafts.mjs`, a 4×/day Repairer schedule cuts worst-case 4-attempt resolution from **48 hours to ~20 hours** while keeping `REPAIR.maxAttempts = 4` unchanged.

---

## Verification & Rollout Checklist (For Implementation Phase)

1. Edit `site/harness/registry.mjs` (new `Repair Log` tab, `Hints` column on `Repair Queue`, `expectBy` on `repairer`), then run `node site/harness/generate.mjs`.
2. Update `site/scripts/sync-drafts.mjs`, `site/scripts/lib/repair.mjs`, `site/scripts/sweep-stuck-rows.mjs`, `.github/workflows/sweep-stuck.yml`, `.github/workflows/sync-news.yml`, and `gas/Conductor.js`.
3. Add unit tests in `site/harness/regression.test.mjs` covering:
   - `DocUrl` markdown spill auto-recovery and `Status = "Draft"` skip reporting.
   - Per-track 48h starvation detection in `cadence` / `sweep-stuck-rows`.
   - `verifyRepair` truncation guard (`wordsRemoved > 50%`) and unverified-draft preflight.
4. Run `cd site; npm run build` (which runs `generate.mjs --check`, tests, Astro build, and `check-build.mjs`) and `clasp -u waibi push -f` in `gas/`.
