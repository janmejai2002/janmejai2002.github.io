# Tracker Claims Verification Pass

The tracker verification pass (`site/scripts/verify-claims.mjs`) re-checks every audited claim in `site/src/data/agent-tracker.ts` against its cited primary source(s) using Gemini with `google_search` grounding. Its goal is to catch source drift—changed figures, walked-back press releases, or dead links—before stale numbers discredit `/tracker/`.

## Core Rule: Observe Only, Never Auto-Edit

**Verification never auto-edits `site/src/data/agent-tracker.ts`.**

`verify-claims.mjs` only reads `CLAIMS` and writes a dated snapshot to `docs/tracker-verification/<YYYY-MM-DD>.json`. Earlier dated files are never modified; re-running on the same UTC date overwrites that date's JSON report (newest run wins). A human reviews the findings and decides what to update in `site/src/data/agent-tracker.ts` (and the backing autopsy post).

## What the Pass Does

For each selected claim:

1. Validates the claim schema (`id`, `who`, `claim`, `status`, `article`, and at least one valid `http(s)` source URL).
2. Sends one status-aware question to Gemini with `google_search` grounding, passing the circulating claim, the row's `status` (plus `verdict` and `evidence` context), cited source labels and URLs, and backing article slug. The model is instructed to answer only from retrieved pages and return a JSON object `{ "confirms": true | false | "unclear", "quote": "<exact sentence>", "reason": "<one sentence>" }`.
3. Classifies the verdict purely via `classifyVerdict(status, modelAnswer)`: `confirms: true` with a non-empty verbatim `quote` maps to `supported`; `confirms: false` with a `quote` maps to `drifted`; `"unclear"` or a missing/blank `quote` maps to `unverifiable`.
4. Resolves Google `vertexaisearch` grounding redirect URLs where possible to record the real `grounding_hosts`.
5. Writes `docs/tracker-verification/<YYYY-MM-DD>.json` with `{ generated, model, total, counts, claims }`.

## Verdicts Are Relative to Row Status

Every row in `site/src/data/agent-tracker.ts` carries a `status` (`holds`, `partly`, `walked back`, `unsupported`, or `mechanism open`). **Verification verdicts judge whether the primary source confirms our tracker row's assessment given that status**—not whether the primary source endorses the circulating headline claim.

For example, when a `walked back` row notes that GitLab revised a ~$20M figure down to ~$15M in a Form 8-K, finding that 8-K revision confirms our row (`confirms: true` → `supported`). Likewise, when an `unsupported` row notes that a primary post never states "70% faster" or "140,000 engineer-hours", confirming the absence of those figures in the primary post means `supported`.

| Row `status` | What `supported` (`confirms: true`) means | What `drifted` (`confirms: false`) means |
|---|---|---|
| `holds` | Retrieved primary source explicitly states the circulating claim and figure(s) as we state them. | Primary source contradicts the claim or reports materially different figures. |
| `partly` | Retrieved source supports the direction or core mechanism, but not the full magnitude, scope, or causal attribution. | Source either fully supports the circulating claim without caveat or fully refutes even the direction. |
| `walked back` | Retrieved primary source shows the retraction, correction, or revision we describe. | Primary source still stands by the original unrevised figure with no retraction/revision, or contradicts our described revision. |
| `unsupported` | Retrieved primary source indeed does **not** state or substantiate the circulating figure or causal claim. | Primary source actually **does** explicitly state and substantiate the circulating figure or causal claim. |
| `mechanism open` | Retrieved sources document the mechanism while the headline number or evaluation remains non-public/unverified. | Public source now publishes and verifies the full headline number/evaluation, or the mechanism itself is absent/refuted. |

## The Verdicts and What Each Obliges

| Verdict | Meaning | Required action |
|---|---|---|
| `supported` | Retrieved primary source(s) confirm our tracker row's assessment for its `status` (with an exact verbatim quote). | No tracker edit needed (optionally update `reviewed` after human sign-off). |
| `drifted` | Retrieved primary source(s) contradict our tracker row's `status` assessment (e.g., a figure changed, a caveat disappeared, or an `unsupported` figure is now directly stated). | **Fix the tracker row this week** (`claim`, `evidence`, `verdict`, `status`, and `reviewed` in `site/src/data/agent-tracker.ts`, plus the backing post if needed). |
| `unverifiable` | Model returned `"unclear"`, omitted a verbatim `quote`, returned unparseable output, or could not reach/verify the cited pages. | **Either find a checkable primary source or drop/clarify the claim.** |
| `source_missing` | Legacy count slot retained in the report JSON schema (`counts.source_missing`, currently `0` since unreachable sources classify as `unverifiable`). | **Drop the claim** (or replace with an authentic live filing/archive URL). |

## How to Run

The script imports TypeScript directly from `site/src/data/agent-tracker.ts`, so run it with Node 22+ `--experimental-strip-types --no-warnings`:

```bash
# Dry-run (validates all claims and prints the plan; no network calls or API key needed)
node --experimental-strip-types --no-warnings site/scripts/verify-claims.mjs --dry-run

# Verify a single claim by ID (requires GEMINI_API_KEY)
node --experimental-strip-types --no-warnings site/scripts/verify-claims.mjs --only=gitlab-duo-crr-walked-back

# Verify the first 5 claims with a custom model or delay
node --experimental-strip-types --no-warnings site/scripts/verify-claims.mjs --limit=5 --model=gemini-3.8-flash --delay-ms=4000

# Override the >60-claim cost guard when intentionally running a large batch
node --experimental-strip-types --no-warnings site/scripts/verify-claims.mjs --allow-large
```

### Automation (`.github/workflows/claims-verify.yml`)

- **Monthly schedule:** 1st of every month at `06:00 UTC` (runs all claims).
- **Manual dispatch:** `workflow_dispatch` defaults to `dry_run: true` and `limit: 5` (set `limit: 0` and `dry_run: false` to run all claims manually).
- **Commits:** Commits only `docs/tracker-verification/*.json` using `github-actions[bot]` without triggering a site deploy.

## Cost and Guardrails

- **Request volume:** 1 grounded Gemini `generateContent` call per claim (currently 45 claims = 45 requests per full monthly run), plus lightweight `GET` redirect checks for `vertexaisearch` grounding wrappers.
- **Rate pacing:** `--delay-ms` defaults to `4000` ms between claims. A full 45-claim grounded pass typically runs 15–30 minutes; the CI workflow uses `timeout-minutes: 45`.
- **Cost guard:** Batches exceeding **60 claims** are refused unless `--allow-large` is passed, and the estimated request count is always printed before any API call starts.
- **Key hygiene:** `GEMINI_API_KEY` is never logged or printed in error messages or URLs; all error paths redact secrets. Missing `GEMINI_API_KEY` (outside `--dry-run`) or checking zero claims exits with code `1`.
