# Deslop MCP (`deslop-mcp`) — Specification

- **Status:** Lean Spec v0.9 | **Surface Anchor:** `https://janmejai.in/` + `site/scripts/check-design.mjs`
- **Aesthetic:** Japanese Metrology QC — crisp off-white inspection card, vernier hairline ticks, pass/fail stamped tolerances (`#1D6F4B` / `#F2541B`), zero decorative flourish.
- **Core Loop:** Deterministic Playwright + typography anti-slop QC gate before any page or wave ships to `janmejai.in` or `undorun.com`.

## 1. Problem & Grounding
LLM-generated UIs regress silently on mobile overflow, generic font stacks, render-blocking stylesheets, contrast, and banned AI-slop copy. `deslop-mcp` wraps headless Chromium checks + `janmejai.in` typography/design rules (`check-design.mjs`, `check-build.mjs`) into a deterministic pass/fail MCP gate.

## 2. MCP Surface & Tools
- `deslop.audit_url({ url, viewports: ["390x844", "1440x900"] })` -> runs deterministic DOM/layout/font/console probes and returns `application/a2ui+json`.
- `deslop.check_typography({ url, ruleset: "waibi-sabi" | "solohq" })` -> measures heading scale ratio, line length (`ch`), tabular numerals, and render-blocking external font links.
- `deslop.gate_diff({ beforeUrl, afterUrl })` -> compares pass/fail deltas and blocks release on horizontal overflow (`scrollWidth > clientWidth`) or console errors.

## 3. Dual Views (Personal + Enterprise)
- **Personal View:** Binary Pass/Fail stamp (`0 overflow`, `0 console errors`, `instant offline fonts`), plain fix summary per failed check.
- **Enterprise View:** Metrology tolerance ledger across viewports (`390x844`, `1440x900`), exact failing selectors, CLS/LCP budgets, and `ApprovalSwitch` release override audit.

## 4. Native `application/a2ui+json` v0.9 Contract
Tool responses emit `application/a2ui+json` v0.9 messages targeting `https://janmejai.in/hq/catalog.json`:
1. `createSurface` (`surfaceId: "deslop-qc"`, `catalogId`)
2. `updateComponents` using `SurfaceCard` (QC certificate header), `RunwayGauge` (pass tolerance meter), `LedgerTable` (viewport x probe matrix), and `ApprovalSwitch` (gate lock)
3. `updateDataModel` (`path: "/checks"` and `path: "/verdict"`)
4. **Client -> Agent `action`:** `rerun_audit`, `inspect_selector`, `approve_gate` with `{ surfaceId, sourceComponentId, timestamp, context }`.

```json
{ "version": "v0.9", "updateDataModel": { "surfaceId": "deslop-qc", "path": "/verdict", "value": { "overflowPx": 0, "consoleErrors": 0, "status": "PASS" } } }
```

## 5. Non-Goals & Guardrails
- Deterministic probes only: never uses subjective LLM "vibes" scoring to pass a failing layout constraint.
- Read-only against target URLs; emits diagnostic JSON and gate verdicts without editing source files directly.

## 6. Verification
- Run headless Chrome at `390x844` on target build output (`site/dist/hq/index.html`) asserting `0` console errors and `0` horizontal overflow.
- Cross-check `npm --prefix site run build` (`check-build.mjs` + `check-design.mjs`) passes with exit code `0`.
