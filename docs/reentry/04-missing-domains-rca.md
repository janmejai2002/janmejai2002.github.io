# Missing publishing tracks RCA — 2026-12-03

## Finding

The Technical, Business and Basics publishing gap is upstream of the publisher. The Article Writer has produced rows in the Google Sheet, but those rows are stamped `Status = Draft`. The Sheet-to-Notion importer intentionally accepts only blank/`Ready` statuses; it skipped the rows, so they never became Notion `Draft Ready` pages for the publisher to gate and ship. This is an input-contract mismatch in the active Gemini task execution (or its deployed prompt), not a track filter, build, deployment, Apps Script Registry, or GitHub Actions failure in this checkout.

The task prompt in this repository already says `Status "Ready"` (`gemini/TASK-PROMPTS.md`, lines 107–117). The live 2 December Sheet sync nevertheless logged `Status is "Draft"` for every one of 15 rows dated 28 November through 2 December, including three newly dated rows on each of 1 and 2 December. That proves the production task output did not follow the checked-in prompt. The available evidence does not expose Gemini's scheduled-task configuration or its Runs tab, so it cannot distinguish a stale deployed prompt from the scheduled task model ignoring the instruction.

## Evidence

- **Tracks are all configured for automatic publishing.** `site/harness/registry.mjs:47–54` sets `auto: true` for Technical, Business, Basics, Case Studies and Talks. `AUTO_TRACKS` is derived from that array. `gas/Registry.js` was generated from the same registry and was current in the successful 2 December publisher run (the build log reports `harness: generated files up to date`).
- **Publisher filter is deliberate.** `site/scripts/publish-article.mjs:92–104` queries human-approved pages plus `Draft Ready` pages for every `AUTO_TRACKS` value. It does not filter Technical, Business or Basics out. The gate is run after selection.
- **Importer contract explains the drops.** `site/scripts/sync-drafts.mjs:143–150` logs and skips any nonempty Sheet `Status` other than `Ready`, then imports accepted drafts. Its header comments (lines 8–12) document this contract. The checked-in Article Writer instruction says to append `Status "Ready"` (`gemini/TASK-PROMPTS.md:107–117`).
- **Live sync evidence:** GitHub Actions run [46981397957](https://github.com/janmejai2002/janmejai2002.github.io/actions/runs/46981397957), 2026-12-02 22:05 UTC, completed successfully. Its `Sync Article drafts from Google Sheets to Notion` log printed 15 skip lines, all `Status is "Draft"`: 3 rows each dated 2026-11-28, 11-29, 11-30, 12-01 and 12-02. Examples include `DR-20261202-86b908` (“Offline Search Simulators Let 4B DR Tulu 2 Rival 397B Qwen Agents”), `DR-20261202-f7364b` (“54% of Enterprises Fund 2027 AI Budgets by Cutting SG&A Staff Early”), and `DR-20261202-92057a` (“Diffusion Models Paint AI Images by Erasing Static Step by Step”). The same run reported `0 new draft(s), 0 repair(s) applied, 0 refused, 0 stale row(s) re-checked` and refreshed Notion counts to **147 production rows, 0 in flight, 0 Draft Ready, 0 Approved**.
- **Publisher consequently had no eligible work:** run [46981488808](https://github.com/janmejai2002/janmejai2002.github.io/actions/runs/46981488808), 2026-12-02 22:06 UTC, completed successfully with `Nothing to publish` and an empty manifest (`auto: []`, `reviewed: []`). The earlier same-day run [46923483418](https://github.com/janmejai2002/janmejai2002.github.io/actions/runs/46923483418) also logged `Nothing to publish`.
- **The automation can still publish:** recent unattended commits on GitHub main include `3e54615` (2026-12-01, `agent-benchmark-design-cs329z`), `0f77055` (2026-12-01, `instacart-agentic-ml-modeling-griffin-autopsy`), `7595c91` (2026-12-02, `ai-agent-safety-camel-cs329z`) and `b4c2057` (2026-12-02, `stripe-payment-method-factory-evals-autopsy`). These demonstrate successful unattended publish/build/deploy flow while no writer-track page was eligible. GitHub runs for publish and sync-news on those dates completed successfully; no publishing code change in the inspected history switched off the three writer tracks.
- **Sweep did not detect this condition:** run [46802680026](https://github.com/janmejai2002/janmejai2002.github.io/actions/runs/46802680026), 2026-12-02 03:27 UTC, succeeded and said `No unattended row has been ready longer than 12h. Pipeline looks healthy.` Since the writer rows were never marked Ready in the Sheet and never imported, the existing stale-ready check had nothing to alert on. This is a monitoring blind spot, not the trigger for the missing articles.
- **Status snapshot age/limits:** the checked-in and GitHub-main `site/src/data/status.json` snapshot is generated at 2026-12-02 00:51 UTC and reports 145 production rows, with 0 in flight, 0 Draft Ready and 0 Approved; track totals are Technical 36, Business 29, Basics 24, Case Studies 29, Talks 27. The later 22:05 sync log is fresher (147 rows) but does not print its per-track status breakdown. These aggregate track totals are not daily publication counts.
- **Actual published articles:** GitHub main contains Technical (`anthropic-siren-agent-sandbox-escape-mitigation.md`), Business (`google-workspace-mcp-mandate-scaled-billing.md`) and Basics (`why-ai-hallucinates-trained-to-guess.md`) articles on 2026-11-30. Thus the claimed gap is specifically 2026-12-01 and 12-02 (and onward until recovery), not all three dates 11-30 through 12-02. The 1–2 December publisher commits above are Case Studies; none of the observed publisher commits in that interval is Technical, Business or Basics.
- **Recent relevant repo history:** `b938c80` (2026-11-11) explicitly added Technical and Business to automatic publishing; `3705320` (2026-08-27) added unattended track publishing; `056ba74` and `5c5d011` (2026-11-30) refactored the metadata header parser. `git log -n 30` and path history show no later change disabling the three tracks. The live run head was `b4c2057a04372be6e1372eae118e854a0038e399`.
- **Notion/Sheet counts available:** the 2026-12-02 sync log proves 0 Draft Ready and 0 Approved in Notion and 15 skipped source rows; the status snapshot gives the per-track production totals above. Neither the public status snapshot nor the workflow output exposes current per-track Draft/Needs Revision/Repair Queue counts. No Notion or Sheet mutation was made during this investigation.

## Root cause and scope

The current daily writer input contract is broken at the point Gemini appends Sheet rows: it writes `Draft` where the current prompt and importer contract require `Ready`. The importer then parks those rows by skipping them; because there are no new pages, the publisher's correctly configured `Draft Ready` query returns zero. This directly accounts for the missing Technical, Business and Basics articles on 1–2 December. It does not establish whether Gemini's scheduled task used an old prompt or failed to follow the current one; inspect the Gemini task's deployed prompt and the Sheet `Runs` rows to tell those apart.

The checked-in prompt, importer, publisher query and registry agree with one another. Changing the importer to accept arbitrary `Draft` statuses would erase the existing `Hold`/park mechanism and could publish rows that were not handed off as ready, so no code change is justified by this evidence. Apps Script deployment is not on the failing path: Sheet rows reached the sync workflow, which parsed and skipped them for the explicit status reason. Publisher builds/deploys also succeeded for eligible Case Studies.

## Recovery steps

1. In Gemini Scheduled Tasks, open the active **Article Writer** task and compare its deployed instructions with `gemini/TASK-PROMPTS.md`, section 3. Restore the append instruction exactly: `Status "Ready"`; do not use `Draft`. Confirm the task appends one `Runs` row with `ok`/`partial`/`failed` and reports any skipped track.
2. In the Google Sheet `Drafts` tab, identify the 15 affected rows from the 2 December sync log and confirm which are intended for release. For valid completed drafts, correct their Status cells from `Draft` to `Ready` (the importer only reads; it will not repair those rows). Leave intentionally parked rows unchanged. This is an owner-side Sheet action; it was not performed here.
3. Dispatch **Sync news archive** (`sync-news.yml`) once to import the now-Ready drafts. Confirm the logs report imported drafts and their Notion pages are `Draft Ready`; the per-article gates will run when **Publish from Notion** is dispatched immediately afterwards. Failed gate checks should remain `Needs Revision` and enter the established repair flow.
4. Verify Technical, Business and Basics publish commits and successful deploy runs, then confirm the live URLs. Check the next Gemini run's `Runs` row and the sync log for absence of `Status is "Draft"` skips.

## Files and live run references

- `site/harness/registry.mjs:47–54`
- `site/scripts/publish-article.mjs:92–104`
- `site/scripts/sync-drafts.mjs:143–157`
- `gemini/TASK-PROMPTS.md:107–117`
- `.github/workflows/sync-news.yml:78–90`
- Runs: [sync 46981397957](https://github.com/janmejai2002/janmejai2002.github.io/actions/runs/46981397957), [publish 46981488808](https://github.com/janmejai2002/janmejai2002.github.io/actions/runs/46981488808), [sweep 46802680026](https://github.com/janmejai2002/janmejai2002.github.io/actions/runs/46802680026).

## Update (2026-12-03 — Live Sheet & Gemini Task Inspection)

Live browser inspection of `gemini.google.com/scheduled` and `wAIbi-sabi News Feed` (`Drafts` tab, `gid=1864505634`) pinpointed the exact mechanism behind the `Status = "Draft"` skips:

- **Gemini Scheduled Task (`Draft daily wAIbi sabi articles`, Daily 4:00 AM):** The Plan prompt already explicitly specifies `DocUrl (empty) | Draft (full markdown) | Status "Ready" | Radar Title`.
- **Google Sheet `Drafts` tab (`1-UcD-C4My_Zp4aH3n-5dB3JQNtDN_MSAK6vTCPt8LY0`):** Starting **`2026-11-28` through `2026-12-03` (18 rows total: 15 from Nov 28–Dec 2 + 3 from Dec 3)**, columns **D–H are shifted**:
  - **Col D (`DocUrl`):** Contains the full article markdown + Sources + Artwork brief + SVG (instead of empty).
  - **Col E (`Draft`):** Empty (`""`).
  - **Col F (`Status`):** `"Draft"`.
  - **Col G (`Radar Title`):** `"Ready"`.
  - **Col H (unlabeled):** Contains the actual Radar Title.
- **Next recovery action:** Shift columns D–H back into E–G (`Col D = ""`, `Col E = markdown+SVG`, `Col F = "Ready"`, `Col G = Radar Title`, `Col H = ""`) for those 18 rows in `Drafts`, tighten the Gemini Scheduled Task prompt to forbid omitting `DocUrl` (`""`), and trigger `sync-news.yml` followed by `publish-from-notion.yml`.
