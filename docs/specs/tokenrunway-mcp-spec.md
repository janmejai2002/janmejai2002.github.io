# TokenRunway MCP (`tokenrunway-mcp`) — Specification

- **Status:** Lean Spec v0.9 | **Surface Anchor:** `https://janmejai.in/hq/` (Runway tab & `surfaces.json`)
- **Aesthetic:** Swiss Aviation Flight Deck — high-contrast matte sage/obsidian instrument bezel, tabular numeric readouts, segmented fuel gauge ticks, unambiguous amber/red cap alerts.
- **Core Loop:** Real multi-account AI quota & token burn telemetry across active agent desks (`agy-a..d`, `claude-a`, `codex-a`), powering safe batch routing.

## 1. Problem & Grounding
Multi-agent fleets stall when a heavy model desk hits a hard quota wall mid-wave. Grounded in `janmejai.in/hq/surfaces.json` 7-day 3harness telemetry (`502` jobs, `83.4%` verify pass `226/271`, `83.3%` cache ratio, `288.3M` tokens offloaded), `tokenrunway-mcp` tracks verified per-job averages (`agy-a` `344k/job`, `agy-b/c/d` `350k-490k/job`, `claude-a` `2.79M/job` resets Dec 22, `codex-a` `4.66M/job` cap reached).

## 2. MCP Surface & Tools
- `runway.get_telemetry({ window: "7d" })` -> returns verified fleet totals and 6-desk per-job averages as `application/a2ui+json`.
- `runway.estimate_batch({ jobs: 5, desk })` -> computes batch token draw using real per-job averages and flags capped/limited desks.
- `runway.route_jobs({ jobs, priority: "cost" | "verify" })` -> recommends active desks (`agy-a..d`) and blocks routing to capped desks (`codex-a`).

## 3. Dual Views (Personal + Enterprise)
- **Personal View:** Simple flight-fuel gauge (`4 / 6 desks clear`), plain warning if a favorite assistant is capped or resetting soon, and 1-tap safe batch estimate.
- **Enterprise View:** Full 6-desk `LedgerTable` (`avg/job`, reset date, cap state), 7-day cache/verify efficiency metrics, and 5-job real-average token router dispatch.

## 4. Native `application/a2ui+json` v0.9 Contract
Tool responses emit `application/a2ui+json` v0.9 messages targeting `https://janmejai.in/hq/catalog.json`:
1. `createSurface` (`surfaceId: "solohq-runway"`, `catalogId`)
2. `updateComponents` using `SurfaceCard`, `RunwayGauge` (active desk capacity), `LedgerTable` (6-desk burn ledger), and `MetricRow` (5-job router verdict)
3. `updateDataModel` (`path: "/desks"` and `path: "/pool_pct"`)
4. **Client -> Agent `action`:** `route_token_batch` and `route_batch` carrying `{ desk, jobs, avgPerJob, estimatedTokens, deskStatus }`.

```json
{ "version": "v0.9", "action": { "name": "route_token_batch", "surfaceId": "solohq-runway", "sourceComponentId": "router-dispatch", "context": { "desk": "agy-a", "jobs": 5, "estimatedTokens": "1.72M" } } }
```

## 5. Non-Goals & Guardrails
- Verified telemetry only: zero synthetic consumer plan estimates (no fabricated ChatGPT Plus or Cursor Pro quotas).
- Routing recommendations never bypass desk cap flags; capped desks stay blocked until verified reset.

## 6. Verification
- Validate `surfaces.json` and `widget.json` contain all 6 verified desks and zero fake consumer plan entries.
- Confirm 5-job router accurately multiplies per-job averages (`agy-a` `1.72M`, `claude-a` `13.95M`, `codex-a` blocked).
