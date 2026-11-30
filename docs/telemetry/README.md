# Search Telemetry Reports

Weekly search performance summaries for `janmejai.in` and the historical `janmejai2002.github.io` property.

## Why Reports Are Committed Here

An artifact-only CI report is not measurement. GitHub Actions artifacts expire, sit outside git history, and cannot be inspected by humans or agents reading the repository. Committing each weekly `YYYY-MM-DD.md` summary (and its sibling `YYYY-MM-DD.json`) to `docs/telemetry/` makes search visibility auditable in git and ties every content or CTR change to before/after numbers.

## Baseline Fixtures (`docs/telemetry/baseline/`)

`docs/telemetry/baseline/` holds the 2026-11-30 Bing Webmaster API snapshots used as offline fixtures and for dry-run verification:

- `2026-11-30-bing-github-io.json` — 94-day Bing report for `https://janmejai2002.github.io/` (185 impressions, 6 clicks, 120 distinct queries, 25 distinct pages).
- `2026-11-30-bing-janmejai.in.json` — Bing report for `https://janmejai.in/` (0 impressions, 0 clicks at domain cutover).

No Google Search Console baseline JSON is committed because on 2026-11-30 the service account could only see `sc-domain:janmejai.in`, which had 0 rows.

## How the Weekly Report Is Generated

1. **Automated CI runs (Mondays UTC):**
   - `.github/workflows/search-telemetry.yml` (06:00 UTC) runs `site/scripts/search-telemetry.mjs`, uploads `site/reports/search-telemetry.json` as an artifact, runs `node site/scripts/telemetry-summary.mjs`, and commits `docs/telemetry/YYYY-MM-DD.{md,json}`.
   - `.github/workflows/bing-telemetry.yml` (06:15 UTC) runs `site/scripts/bing-telemetry.mjs`, uploads `site/reports/bing-telemetry-*.json` as an artifact, runs `node site/scripts/telemetry-summary.mjs`, and commits `docs/telemetry/YYYY-MM-DD.{md,json}`.
2. **Summary script (`site/scripts/telemetry-summary.mjs`):**
   - Reads the newest `*bing*.json` per property and newest `*search-telemetry*.json` in `--dir` (default `site/reports`). If one engine is missing, the script records that it was absent instead of failing; it exits `1` only when both inputs are missing.
   - Supports `--dir=<path>`, `--out=<path>` (default `docs/telemetry`), `--date=YYYY-MM-DD` (default today UTC), and `--dry-run` (prints Markdown to stdout without writing files).
   - **Week-over-week deltas via sibling `.json`:** Each run writes `docs/telemetry/YYYY-MM-DD.json` alongside `docs/telemetry/YYYY-MM-DD.md` containing the structured engine and combined totals. Comparing against the most recent earlier `YYYY-MM-DD.json` avoids brittle Markdown table parsing.

Run a local dry run against the baseline fixtures:

```powershell
node site/scripts/telemetry-summary.mjs --dry-run --dir=docs/telemetry/baseline
```

### Aggregate vs breakdown

Google Search Console withholds query-level rows (`dimensions: ['query']`) on low-volume properties and omits rare anonymized queries from breakdowns, so an empty query response does not mean zero traffic. `site/scripts/search-telemetry.mjs` therefore sends an aggregate query (`dimensions: []`, `rowLimit: 1`) alongside the `dimensions: ['query']` breakdown for each candidate property: report `totals` come from the aggregate response, a property counts as having data when aggregate impressions exceed zero, and when totals are non-zero while the query breakdown is empty, the report notes that Google withheld query-level detail instead of warning about zero traffic.

## How to Read "Ranking but Invisible"

The **Ranking but Invisible** table lists every query with:

- **Average impression position `<= 10`** (already appearing on page 1), **and**
- **`clicks === 0`** across the reporting window,

sorted by impressions descending. These queries do not need new articles — the site already ranks on page 1. Zero clicks on a page-1 ranking points to a title, meta description, or opening-answer mismatch against what the searcher wanted, making these rows the cheapest traffic fixes in the repository.
