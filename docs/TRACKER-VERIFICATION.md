# Tracker Claims Verification Pass

The tracker verification pass (`site/scripts/verify-claims.mjs`) re-checks every audited claim in `site/src/data/agent-tracker.ts` against its cited primary source(s) using Gemini with `google_search` grounding. Its goal is to catch source drift—changed figures, walked-back press releases, or dead links—before stale numbers discredit `/tracker/`.

## Core Rule: Observe Only, Never Auto-Edit

**Verification never auto-edits `site/src/data/agent-tracker.ts`.**

`verify-claims.mjs` only reads `CLAIMS` and writes a dated snapshot to `docs/tracker-verification/<YYYY-MM-DD>.json`. Earlier dated files are never modified; re-running on the same UTC date overwrites that date's JSON report (newest run wins). A human reviews the findings and decides what to update in `site/src/data/agent-tracker.ts` (and the backing autopsy post).

## What the Pass Does

For each selected claim:

1. Validates the claim schema (`id`, `who`, `claim`, `article`, and at least one valid `http(s)` source URL).
2. Sends one bounded question to Gemini with `google_search` grounding, passing the claim text, cited source labels and URLs, and backing article slug, plus a `systemInstruction` requiring the model to answer only from retrieved pages, quote the exact figure found, and return `UNVERIFIABLE` rather than guessing.
3. Resolves Google `vertexaisearch` grounding redirect URLs where possible to record the real `grounding_hosts`.
4. Writes `docs/tracker-verification/<YYYY-MM-DD>.json` with `{ generated, model, total, counts, claims }`.

## The Four Verdicts and What Each Obliges

| Verdict | Meaning | Required action |
|---|---|---|
| `supported` | Retrieved primary source(s) still support the exact claim and every figure matches. | No tracker edit needed (optionally update `reviewed` after human sign-off). |
| `drifted` | Primary source now reports a different figure, revised guidance, or contradictory wording. | **Fix the tracker row this week** (`claim`, `evidence`, `verdict`, `status`, and `reviewed` in `site/src/data/agent-tracker.ts`, plus the backing post if needed). |
| `unverifiable` | Grounded search could not confirm or refute the claim/numbers from retrieved pages. | **Either find a checkable primary source or drop the claim.** |
| `source_missing` | Cited primary source URL(s) are dead (404), unreachable, or missing. | **Drop the claim** (or replace with an authentic live filing/archive URL). |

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
