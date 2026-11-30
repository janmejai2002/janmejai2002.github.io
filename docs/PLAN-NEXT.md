# wAIbi-sabi — Next-Work Queue

## Where We Are

`https://janmejai.in` runs on Astro 5 and GitHub Pages across five auto-publishing Notion tracks
(141 `Published` rows; `site/scripts/doctor.mjs` reports 12 ok / 0 warn / 0 fail). Core hygiene
is deployed: `header.mjs`, `cadence.mjs`, SVG gate, `llms.txt` + `/llms-full.txt`, self-hosted
fonts, `github.io` purge, `/work/` placeholder, GCP cleanup (29 to 10), and green GSC + Bing
telemetry. Cloudflare DNS is active (`benedict`/`summer.ns.cloudflare.com`, Full (strict), AI Crawl
Control Search/Agent = Allow, Training = Disallow), the link and HTML gates are blocking in
`.github/workflows/site-check.yml`, and the weekly Gemini GEO probe is live.

## Top 10 Open Items (Ranked by Value / Risk)

| Rank | Item | Why it matters | Size | Dependencies |
|---|---|---|---|---|
| 1 | Unit tests for telemetry scripts | Prevents silent parsing or auth breakage in `search-telemetry.mjs` and `bing-telemetry.mjs` | S | None |
| 2 | Harden IndexNow routes & fallback | Ensures `/inference/**`, `/work/`, `/advisory/`, `/products/` and force-pushes reach Bing/Copilot | S | None |
| 3 | Static CI quality gates | Catches broken links, invalid HTML, JSON-LD regressions, and CWV drops before merge | M | None |
| 4 | Cloudflare SSL & AI Crawl Control | Enables Full (Strict) TLS and exposes Search/Agent vs Training crawler telemetry | S | Cloudflare DNS propagation |
| 5 | Weekly human telemetry summary | Turns raw GSC + Bing JSON artifacts into one weekly report a human actually reads | M | Telemetry workflows green |
| 6 | Deepen JSON-LD (`TechArticle`, `citation`, `sameAs`) | Strengthens entity grounding and `## Sources` attribution for AEO/GEO | M | Schema check in CI |
| 7 | GEO benchmark + Gemini probe | Establishes fixed-prompt citation tracking via free `GEMINI_API_KEY` (`google_search`) | M | `GEMINI_API_KEY` API-restricted |
| 8 | Expand internal link hubs | Connects `case-studies` and `talks` posts using real GSC query demand | M | 2–4 weeks GSC data |
| 9 | Specify claims-verification routine | Defines verify -> Sheet -> section rework -> redeploy before writing automation | M | Owner workflow sign-off |
| 10 | Polish & unpark `/work/` | Ships verified portfolio architecture page and removes `noindex` | L | Owner copy review |

## Execution Phases

### Phase A — This Week (No New Credentials)

Unblocked today using existing repo files and static keys.

- [ ] **Unit-test Search Console and Bing telemetry scripts.**
  - Files: `site/scripts/telemetry.test.mjs` (new file), `site/package.json` (testing `site/scripts/search-telemetry.mjs` and `site/scripts/bing-telemetry.mjs`)
  - Verify: `node --test site/scripts/telemetry.test.mjs`

- [ ] **Harden IndexNow path mapping and unusable `before` SHA fallback.**
  - Files: `.github/workflows/deploy.yml`, `site/scripts/indexnow.mjs` (add `/inference/**`, `/work/`, `/advisory/`, `/products/` and catch-up when `github.event.before` is missing, zero, or force-pushed)
  - Verify: `node site/scripts/indexnow.mjs --sitemap`

- [x] **Wire static link and HTML gates into CI (now blocking, 2026-11-30).**
  - Files: `.github/workflows/site-check.yml`, `.htmlvalidate.json` (new), `site/scripts/check-html.mjs` (new), `site/package.json`
  - lychee args gained `--root-dir site/dist` (without it every root-relative link is an error); `continue-on-error` removed from both steps. html-validate runs through `npm run check:html` at a pinned `html-validate@^8.29.1` and skips the `/news/` archive listings (5.4 MB pages, >10 min) and Astro meta-refresh stubs.
  - Two documented relaxations only: `no-inline-style` off (per-item CSS custom properties are the design system) and `valid-id` relaxed (HTML5 allows digit-leading ids). Everything else was fixed at source: `scope` on table headers and `align`→`style` via `site/plugins/rehype-table-semantics.mjs`, raw `&`/`>` escaping via `site/plugins/rehype-escape-text.mjs`, dialog `aria-labelledby`, `type="submit"` close button, `<div>`-in-`<button>` fixed in `inference/read`, unique landmark names, `<title>` trimmed to 70 chars, `prefer-native-element`, missing `img src`.
  - Verify: `npm --prefix site run build`, `npm --prefix site run check:html`, `node site/scripts/check-schema.mjs`

- [x] **Deepen article JSON-LD (2026-11-30).**
  - Files: `site/src/components/SEO.astro`, `site/src/layouts/Post.astro` (`citation` array from `## Sources`, `["BlogPosting","TechArticle"]` for `track: technical`)
  - Not done: `Person.sameAs` — `about.astro` names Elsevier/Springer but carries no DOIs or ORCID; add the identifiers to the repo first or the agent must invent them.
  - Verify: `node site/scripts/check-schema.mjs`

- [x] **Create baseline GEO benchmark files (2026-11-30).**
  - Files: `docs/geo-benchmark-prompts.csv` (31 fixed prompts across the five tracks, `/tracker/`, `/inference/`), `docs/geo-citations.csv` (header only, append-only log)
  - Verify: `node -e "console.log(require('fs').readFileSync('docs/geo-benchmark-prompts.csv','utf8').trim().split('\n').length)"`

### Phase B — Needs the Telemetry We Just Wired

Consumes weekly JSON outputs from `.github/workflows/search-telemetry.yml` (Monday 06:00 UTC) and `.github/workflows/bing-telemetry.yml` (Monday 06:15 UTC), plus `GEMINI_API_KEY`.

- [ ] **Generate a weekly human-readable telemetry summary.**
  - Files: `site/scripts/telemetry-summary.mjs` (new file), `.github/workflows/search-telemetry.yml`, `.github/workflows/bing-telemetry.yml`
  - Verify: `node site/scripts/telemetry-summary.mjs --dry-run`

- [x] **Automate weekly Gemini `google_search` citation probe (2026-11-30).**
  - Files: `site/scripts/geo-probe.mjs` (new file), `.github/workflows/geo-probe.yml` (new file, Mondays 05:00 UTC), `docs/geo-citations.csv`
  - `--dry-run` validates the CSV and prints the plan with no network calls; the API key is never printed or echoed in the request URL. `--list-models` audits which models the key can call. The run fails loudly on a retired model, an auth error, or zero recorded rows.
  - **Blocker for the first data:** every grounded call returns `HTTP 429 … exceeded your current quota … check your plan and billing` on `gemini-3.8-flash`, `gemini-3.5-flash-lite` and the rest, while `--list-models` shows 49 callable models. The `GEMINI_API_KEY` project has no Search-grounding quota, so it needs billing enabled (or a key from a project that has grounding quota) before `docs/geo-citations.csv` can fill.
  - Verify: `node site/scripts/geo-probe.mjs --dry-run`

- [x] **Expand internal linking terms and topic hubs (2026-11-30).**
  - Files: `site/plugins/rehype-internal-links.mjs`, `site/src/data/topics.ts` (added `case-studies` and `talks` hubs, ~35 new cross-track terms, hub paths allowed as link targets)
  - Verify: `npm --prefix site run build`

- [ ] **Add Wikidata `about`/`mentions` `sameAs` links on top GSC-impression posts.**
  - Files: `site/src/components/SEO.astro`
  - Verify: `node site/scripts/check-schema.mjs`

### Phase C — Needs Owner Decisions

Blocked on manual dashboard actions, GCP ownership transfer, entitlement inventory, or editorial sign-off.

- [x] **Activate Cloudflare SSL and AI Crawl Control (2026-11-30).**
  - Zone active on `benedict`/`summer.ns.cloudflare.com`. Encryption mode set to **Full (strict)** (was Full). AI Crawl Control: **Search = Allow, Agents = Allow, Training = Disallow**. `janmejai.in` + `www` proxied (Cloudflare anycast), `cordis` DNS-only (GitHub Pages), `deckpilot` DNS-only (Vercel); all four serve 200.
  - Bot Preference Sync was switched **off** after it prepended a `Google-Extended: Disallow` group that contradicted the repo's `robots.txt`; the edge policy still enforces Training = Disallow and `robots.txt` stays the git source of truth.
  - Verify: `curl -I https://janmejai.in/`

- [ ] **Resolve remaining non-deleted GCP projects.**
  - Files: `docs/gcp-cleanup-2026-11-30.md` (request `abhipriyab5@gmail.com` to delete or transfer `iomt-healthband`; audit `gen-lang-client-0203288627` and `myprojkeys`)
  - Verify: `gcloud projects list --format="table(projectId,name)"`

- [ ] **Inventory Google free-tier and AI Pro entitlements.**
  - Files: `docs/google-entitlements.md` (new file documenting Gemini scheduled-task quotas vs `GEMINI_API_KEY` limits)
  - Verify: `node -e "if(!require('fs').existsSync('docs/google-entitlements.md'))process.exit(1)"`

- [ ] **Polish `/work/` portfolio copy and bring the real page live.**
  - Files: `site/src/pages/_projects.astro`, `site/src/data/projects.ts`, `site/src/pages/work.astro` (remove `noindex` placeholder once approved)
  - Verify: `npm --prefix site run build`

- [ ] **Specify the claims-verification routine before coding it.**
  - Files: `docs/CLAIMS-VERIFICATION.md` (new file; reference `site/src/data/claims.ts`, `site/harness/registry.mjs`) covering verify claims -> Sheet -> section rework -> redeploy
  - Verify: `node -e "if(!require('fs').existsSync('docs/CLAIMS-VERIFICATION.md'))process.exit(1)"`

### Phase D — Later / Speculative

Backlog items to revisit after Phases A–C land cleanly.

- [ ] **Decide Umami Cloud Hobby vs self-hosted Umami for Radar feedback.**
  - Files: `site/src/seo.ts`, `docs/SEO-AEO-GEO-PLAN.md`
  - Verify: `node -e "console.log(/UMAMI_WEBSITE_ID/.test(require('fs').readFileSync('site/src/seo.ts','utf8')))"`

- [ ] **Build out `backlink-intelligence` and `TrackerWidget` outreach workflow.**
  - Files: `site/scripts/backlink-intelligence.mjs`, `site/src/components/TrackerWidget.astro`
  - Verify: `node site/scripts/backlink-intelligence.mjs identify`

- [ ] **Cap RSS payload, add per-track feeds, and scope `<language>`.**
  - Files: `site/src/pages/rss.xml.js`
  - Verify: `npm --prefix site run build`

- [ ] **Add sitemap `lastmod` for `/inference/read/*`, `/tracker/`, `/topics/*` and review redirect stubs.**
  - Files: `site/astro.config.mjs`
  - Verify: `npm --prefix site run build`

## Pool Dispatch (`3harness`)

All unattended GitHub Actions dispatched from this queue must use non-expiring credentials only (service account JSON, static IndexNow key, API keys) — never OAuth user refresh tokens or browser-UI scrapers.

| Item (> S) | 3harness Role | Claimed Files | `verify_cmd` |
|---|---|---|---|
| Static CI quality gates (M) | `builder`, then `qa` | `.github/workflows/site-check.yml`, `site/package.json`, `.htmlvalidate.json`, `site/scripts/check-schema.mjs`, `.lighthouserc.json` | `npm --prefix site run build` |
| Deepen JSON-LD (M) | `builder` | `site/src/components/SEO.astro`, `site/src/layouts/Post.astro`, `site/src/pages/about.astro` | `npm --prefix site run build; node site/scripts/check-schema.mjs` |
| Baseline GEO artefacts (M) | `researcher`, then `qa` | `docs/geo-benchmark-prompts.csv`, `docs/geo-citations.csv` | `node -e "if(require('fs').readFileSync('docs/geo-benchmark-prompts.csv','utf8').trim().split('\n').length<26)process.exit(1)"` |
| Weekly telemetry summary (M) | `builder` | `site/scripts/telemetry-summary.mjs`, `.github/workflows/search-telemetry.yml`, `.github/workflows/bing-telemetry.yml` | `node --test site/scripts/telemetry.test.mjs; node site/scripts/telemetry-summary.mjs --dry-run` |
| Weekly Gemini GEO probe (M) | `security`, then `builder` | `site/scripts/geo-probe.mjs`, `.github/workflows/geo-probe.yml`, `docs/geo-citations.csv` | `node site/scripts/geo-probe.mjs --dry-run` |
| Expand internal link hubs (M) | `researcher`, then `builder` | `site/plugins/rehype-internal-links.mjs`, `site/src/data/topics.ts` | `npm --prefix site run build` |
| Claims-verification spec (M) | `researcher` | `docs/CLAIMS-VERIFICATION.md` (read-only: `site/src/data/claims.ts`, `site/harness/registry.mjs`) | `node -e "if(!require('fs').existsSync('docs/CLAIMS-VERIFICATION.md'))process.exit(1)"` |
| Polish & unpark `/work/` (L) | `builder`, then `qa` | `site/src/pages/_projects.astro`, `site/src/data/projects.ts`, `site/src/pages/work.astro` | `npm --prefix site run build` |

## Do Not Do

- Do not re-add `site/public/CNAME` (GitHub Pages custom domain lives in repository Settings -> Pages; Actions deploys via artifact).
- Do not weaken publish gates or relax `CAPS` in `site/harness/registry.mjs` or `site/scripts/check-build.mjs`.
- Do not set `Draft Status = Approved` from any agent or routine; `Approved` is human-only.
- Do not commit to `notion/approved-articles` (the poll overwrites it from `main`).
- Do not commit `NOTION_TOKEN`, `GSC_SA_JSON`, `BING_WEBMASTER_API_KEY`, `BING_WEBMASTER_API_KEY_2`, `GEMINI_API_KEY`, or service-account JSON keys.
- Do not put expiring OAuth refresh tokens or consumer-UI scrapers into CI workflows.
- Do not proxy `cordis` or `deckpilot` subdomains in Cloudflare.
- Do not enable Cloudflare Bot Preference Sync again while `site/public/robots.txt` is maintained in git: it prepends a `Google-Extended: Disallow` group that contradicts the repo policy.
- Do not add html-validate rule relaxations beyond `no-inline-style` (design tokens are CSS custom properties) and `valid-id` relaxed (HTML5 allows digit-leading ids). Fix the markup instead.
- Do not reword prompts in `docs/geo-benchmark-prompts.csv` mid-series.

## Daily Publish Cadence Risks & Alarms

- **Silent Gemini writer/Sheet stall:** A scheduled Gemini task misses its window or stops appending rows, leaving Notion empty with no failure code. Caught by `gas/Conductor.js` (`checkRunsDaily_` vs `TASKS[].expectBy`), `site/scripts/doctor.mjs` (`cadence` via `site/scripts/lib/cadence.mjs`), and `.github/workflows/sweep-stuck.yml` (`site/scripts/sweep-stuck-rows.mjs`, 30h `CADENCE_HOURS` alert).
- **Poll or GitHub cron throttling:** `sync-news.yml` or `publish-from-notion.yml` lags, leaving `AUTO_TRACKS` rows in `Draft Ready` / `Approved`. Caught by `gas/Conductor.js` 15-minute `dispatchIfNew_` wake-up, `sweep-stuck-rows.mjs` (`STALE_HOURS = 12`), and `doctor.mjs` `unattended-stuck`.
- **Unconvertible Notion blocks or repeated repair loops:** Unsupported blocks or stubborn gate errors stall a draft. Caught by `site/scripts/publish-article.mjs`, `site/scripts/quarantine-build.mjs`, `site/scripts/open-issues.mjs` (`needs-human` after `REPAIR.maxAttempts = 4`), `site/scripts/flag-pipeline-failure.mjs`, and `doctor.mjs --deep`.
- **Post-merge deploy or Notion reconciliation lag:** A post lands on `main` without going live or getting marked `Published`. Caught by `site/scripts/close-loop.mjs` in `.github/workflows/deploy.yml` and `doctor.mjs` (`live-routes`, `production-blocked-reason`).
