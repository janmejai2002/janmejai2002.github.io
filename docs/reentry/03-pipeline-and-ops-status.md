# Pipeline & Ops Status

**Checked:** 2026-12-03 (via public GitHub REST API for `janmejai2002/janmejai2002.github.io` and `raw.githubusercontent.com`)

---

## 1. Standing Mission Health: Daily Auto-Publish (`Notion → janmejai.in`)

**Status: HEALTHY & PUBLISHING DAILY.**  
While away on 2026-12-01 and 2026-12-02, unattended tracks published automatically to `main` and deployed to GitHub Pages:

| Date (UTC) | Commit | Article / Action |
|---|---|---|
| 2026-12-01 08:22 | `3e54615` | `Publish from Notion: agent-benchmark-design-cs329z` |
| 2026-12-01 08:37 | `f85b57f` | `Record tracker claims verification (2026-12-01)` |
| 2026-12-01 20:23 | `0f77055` | `Publish from Notion: instacart-agentic-ml-modeling-griffin-autopsy` |
| 2026-12-02 00:52 | `1002e77` | `Sync news archive and pipeline status from Notion (728 entries)` |
| 2026-12-02 01:48 | `7aa5596` | `Record tracker claims verification (2026-12-02)` |
| 2026-12-02 08:22 | `7595c91` | `Publish from Notion: ai-agent-safety-camel-cs329z` |
| 2026-12-02 20:38 | `b4c2057` | `Publish from Notion: stripe-payment-method-factory-evals-autopsy` |

---

## 2. Recent GitHub Actions Workflow Runs

Latest observed runs per workflow on `main`:

| Workflow | Latest Run ID | Status / Conclusion | Trigger | Created At (UTC) |
|---|---|---|---|---|
| `publish-from-notion.yml` | `46981488808` | completed / **success** | `workflow_dispatch` | `2026-12-02T22:06:24Z` |
| `publish-from-notion.yml` | `46965178660` | completed / **success** | `workflow_dispatch` | `2026-12-02T20:36:20Z` |
| `publish-from-notion.yml` | `46937152395` | completed / **success** | `schedule` | `2026-12-02T18:14:06Z` |
| `sync-news.yml` | `46981397957` | completed / **success** | `workflow_dispatch` | `2026-12-02T22:05:53Z` |
| `sync-news.yml` | `46965093421` | completed / **success** | `workflow_dispatch` | `2026-12-02T20:35:52Z` |
| `sync-news.yml` | `46936958161` | completed / **success** | `schedule` | `2026-12-02T18:13:25Z` |
| `deploy.yml` | `46965539575` | completed / **success** | `workflow_dispatch` | `2026-12-02T20:38:19Z` |
| `deploy.yml` | `46840716449` | completed / **success** | `workflow_dispatch` | `2026-12-02T08:22:42Z` |
| `deploy.yml` | `46782603234` | completed / **success** | `workflow_dispatch` | `2026-12-02T00:52:45Z` |
| `sweep-stuck.yml` | `46802680026` | completed / **success** | `schedule` | `2026-12-02T03:27:28Z` |
| `claims-verify.yml` | `46787514207` | completed / **success** | `schedule` | `2026-12-02T01:28:39Z` |
| `lighthouse.yml` | `46582748151` | completed / **success** | `workflow_dispatch` | `2026-12-01T05:24:43Z` |
| `geo-probe.yml` | `46579399557` | completed / **success** | `workflow_dispatch` | `2026-12-01T04:56:57Z` |
| `site-check.yml` | `46466039592` | completed / **success** | `workflow_dispatch` | `2026-11-30T16:48:03Z` |
| `search-telemetry.yml` | `46493934888` | completed / **success** | `workflow_dispatch` | `2026-11-30T19:19:24Z` |
| `bing-telemetry.yml` | `46427085784` | completed / **success** | `workflow_dispatch` | `2026-11-30T13:18:32Z` |

---

## 3. Open PRs, Issues & Notion Queue Snapshot

- **Open Pull Requests:** **0** (no reviewed-track `notion/approved-articles` PRs waiting).
- **Open Issues:** **0** (no `needs-human` repair issues raised).
- **Notion snapshot** (from live `site/src/data/status.json` on `origin/main`, generated `2026-12-02T00:51:16.827Z`):
  - **Pipeline Radar:** `127` total (`108` `Radar Idea`, `3` `Drafting`, `15` `Published`; `91` unrated; newest idea `2026-12-01T21:51:00.000Z`).
  - **Article Production:** `145` total at snapshot time (`0` `inFlight`, `0` `draftReady`, `0` `approved`; tracks: Technical 36, Business 29, Basics 24, Case Studies 29, Talks 27; newest draft `2026-12-01`), plus 2 additional articles published later on `2026-12-02` (`7595c91`, `b4c2057`).

---

## 4. Current Blockers & Items Needing Human Attention

1. **Git divergence on local `main`:** Local `main` (`ad690a8`, 9 commits) and `origin/main` (`b4c2057`, 7 bot commits) diverged after `269662b`. Rebase local `main` onto `origin/main` before pushing.
2. **GSC historical data blind spot:** `search-telemetry.mjs` still only sees `sc-domain:janmejai.in` (0 rows). The service account in `GSC_SA_JSON` needs **Full** access added to `https://janmejai2002.github.io/` in Google Search Console.
3. **Local CLI auth notes (this machine/session):**
   - `gh` CLI is not authenticated in this shell (`gh auth login` needed for CLI commands; public GitHub REST API was used here).
   - `node site/scripts/doctor.mjs` requires `NOTION_TOKEN` in the environment to complete Notion checks (not available in this sandboxed worker run).
4. **Owner editorial / product decisions pending:**
   - `/work/` portfolio copy review (`site/src/pages/_projects.astro`).
   - `Person.sameAs` academic identifiers (DOIs/ORCID) in `site/src/pages/about.astro`.
   - W7 audience capture channel decision (Buttondown vs WhatsApp vs Telegram).
