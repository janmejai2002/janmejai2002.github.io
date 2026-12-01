# Performance, Accessibility & SEO Budgets (Lighthouse CI)

This repo gates static HTML builds with [`.lighthouserc.json`](../.lighthouserc.json) and [`.github/workflows/lighthouse.yml`](../.github/workflows/lighthouse.yml) using `@lhci/cli` (`0.14.x`) against `site/dist`. It complements the blocking gates in `site-check.yml` (`check-schema.mjs`, `lychee`, `html-validate`) without blocking deploys.

## Assertion Style

`.lighthouserc.json` uses a flat `ci.assert.assertions` object rather than `assertMatrix`.

- In `@lhci/cli@0.14.x`, flat `assertions` applies one uniform rule set across all collected URLs (whereas `assertMatrix` is for per-URL-pattern overrides and cannot be combined with top-level `assertions`).
- Category assertions use the `@lhci/utils` plural prefix (`categories:accessibility`, `categories:seo`, `categories:best-practices`, `categories:performance`), which maps directly to Lighthouse `lhr.categories[id].score`.

## Collected Routes & Run Count

Audits run against three representative routes from `site/dist`:

- `/` — composition-heavy home plate with WebGL grain canvas (`GrainField.astro`) and hero interactions.
- `/blog/kv-cache-explained/` — representative long-form article with self-hosted fonts, hero artwork, tables, and TL;DR plate.
- `/tracker/` — data-rich claims page with JSON-LD `ItemList`/`ClaimReview` schema.

`ci.collect.numberOfRuns` is set to `1` to keep shared GitHub runner time low across 3 URLs. Raising `numberOfRuns` (for example to `3`) lets Lighthouse CI compute median values and reduces single-run timing flake at ~3x the collection time.

## Budgets & Rationale

| Assertion | Budget | Level | Why |
|---|---|---|---|
| `categories:accessibility` | `>= 0.90` | `error` | Catch semantic, landmark, alt-text, and contrast regressions early without blocking on minor edge cases on day one. |
| `categories:seo` | `>= 0.95` | `error` | Enforces crawlability, meta tags, canonical URLs, and link hygiene alongside `check-schema.mjs`. |
| `categories:best-practices` | `>= 0.85` | `warn` | Flags console/browser issues and third-party script quirks without failing PRs while analytics scripts (`cloud.umami.is`, `clarity.ms`) settle. |
| `categories:performance` | `>= 0.70` | `warn` | Establishes a baseline for static HTML + self-hosted fonts before tuning, avoiding false failures from noisy CI CPUs. |
| `first-contentful-paint` | `<= 2500 ms` | `warn` | Tracks initial render speed across cold local static serving and self-hosted `@fontsource` loading. |
| `cumulative-layout-shift` | `<= 0.10` | `error` | Prevents layout jumps from fonts, images, or inline script initialization; deterministic enough to enforce as an error. |
| `total-blocking-time` | `<= 400 ms` | `warn` | Monitors main-thread script work (WebGL grain, theme/observer scripts, third-party analytics) without flaking on noisy runners. |

## Running Locally

Build the static site first, then run Lighthouse CI from the repository root:

```powershell
npm --prefix site run build
npx @lhci/cli autorun
```

On Windows PowerShell or Linux CI, `@lhci/cli` serves `site/dist` via its built-in HTTP server, runs headless Chrome, checks assertions, and writes raw LHR JSON and HTML reports to `.lighthouseci/` (do not commit `.lighthouseci/`).

## Known Flake Modes on Shared Runners

- **CPU/I/O variance (`numberOfRuns: 1`)**: Shared `ubuntu-latest` VMs experience noisy-neighbor CPU throttling, which causes run-to-run swings in `performance`, `first-contentful-paint`, and `total-blocking-time`.
- **Cold cache**: Each CI job starts with an empty browser cache and fresh local HTTP server, so font files and third-party analytics scripts are fetched cold on every run.
- **External network variance**: Production HTML includes Umami (`cloud.umami.is`) and Microsoft Clarity (`clarity.ms`) tags, whose network latency or third-party warnings can vary independently of repo changes.

## Tightening Budgets

Do not tighten a numeric threshold or promote a `warn` assertion to `error` on a guess. Only tighten a budget after **three consecutive green CI runs** have already passed at the stricter target value.
