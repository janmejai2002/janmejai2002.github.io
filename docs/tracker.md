# AI Deployment Claims Tracker (`/tracker/`)

The evidence tracker (`site/src/data/agent-tracker.ts`) is the single source of truth for audited AI deployment claims across `/tracker/`, `/tracker/claim/<id>/`, `/tracker/feed.xml`, the homepage cracked-claim teaser (`site/src/pages/index.astro`), and the derived share-card view (`site/src/data/claims.ts`).

## Data Schema

Each entry in `CLAIMS` (`TrackerClaim` in `site/src/data/agent-tracker.ts`) has the following fields:

| Field | Type | Required | Description |
|---|---|---|---|
| `id` | `string` | Yes | Stable kebab-case slug used for `/tracker/#<id>` anchors, `/tracker/claim/<id>/` permalinks, and citations (e.g. `gitlab-duo-crr-walked-back`). |
| `who` | `string` | Yes | Organization, study, or speaker making or associated with the claim. |
| `claim` | `string` | Yes | The assertion as it circulated in the wild. |
| `evidence` | `string` | Yes | Concise summary of what primary filings, benchmarks, or disclosures actually show. |
| `verdict` | `string` | Yes | Short human-readable verdict label. |
| `status` | `ClaimStatus` | Yes | Controlled enum: `'holds'` \| `'partly'` \| `'walked back'` \| `'unsupported'` \| `'mechanism open'`. |
| `reviewed` | `string` | Yes | ISO 8601 date (`YYYY-MM-DD`) when the entry was last checked against primary sources. |
| `article` | `string` | Yes | Slug of the backing published autopsy post under `site/src/content/blog/<slug>.md`. |
| `sources` | `readonly (readonly [string, string])[]` | Yes | Array of `[label, url]` pairs copied from the backing post's `## Sources` section. |
| `subject` | `string` | Optional | Short cue label for the homepage cracked-claim plate. |
| `teaserClaim` | `string` | Optional | Compact one-line claim for the homepage plate if `claim` is longer. |
| `mend` | `string` | Optional | One-sentence finding displayed when the homepage plate cracks open. |
| `seam` | `number` | Optional | Percentage width (`0–100`) where the gold fracture crosses the homepage teaser line. |

Derived exports in `site/src/data/agent-tracker.ts`:
- `CLAIM_STATUSES` — ordered tuple of the five valid `ClaimStatus` values.
- `LAST_REVIEWED` — latest `reviewed` date across all entries in `CLAIMS`.
- `STATUS_COUNTS` — counts grouped by `ClaimStatus`.
- `claimsNewestFirst()` — shallow copy of `CLAIMS` sorted by `reviewed` descending.

## Checklist: Adding or Updating a Claim

Never ship a tracker claim without a **checkable primary or named source URL**. If a post's `## Sources` section cites a primary filing or survey only via a secondary report, use the exact URL cited in `## Sources` (never invent a URL) and state the citation chain in `evidence`.

1. **Backing post slug (`article`)**: Confirm `site/src/content/blog/<slug>.md` exists and is published (`draft` is not `true`).
2. **Primary source URL (`sources`)**: Copy one or more checkable `https://` URLs directly from that post's `## Sources` section.
3. **Stable ID (`id`)**: Choose a unique, descriptive kebab-case identifier (`^[a-z0-9-]+$`) and never rename it once published (it is the permalink).
4. **Verdict & status (`status`, `verdict`)**: Pick one of the five `ClaimStatus` enum values (`holds`, `partly`, `walked back`, `unsupported`, `mechanism open`) and pair it with a specific human-readable `verdict`.
5. **Reviewed date (`reviewed`)**: Set today's ISO date (`YYYY-MM-DD`). `LAST_REVIEWED` updates automatically.
6. **Verify locally**: Run `npm --prefix site run build`, `npm --prefix site run check:html`, and `node site/scripts/check-schema.mjs` from the repository root.

## Citation Format

Every `/tracker/claim/<id>/` page exposes a copyable citation line in this exact format:

```text
Minhas, J.S. — wAIbi-sabi evidence tracker, claim <ID>, accessed YYYY-MM-DD.
```
