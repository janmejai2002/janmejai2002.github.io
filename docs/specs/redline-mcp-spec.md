# Redline MCP (`redline-mcp`) — Specification

- **Status:** Lean Spec v0.9 | **Surface Anchor:** `https://janmejai.in/hq/` (Redline tab)
- **Aesthetic:** Architectural Print Proof Sheet — warm paper ground (`#F5F6F2`), hairline section rules, signal tangerine (`#F2541B`) dwell margin marks, tabular section coordinates.
- **Core Loop:** Hands-free **Scroll + Talk** contextual feedback across any AI deliverable (pages on `janmejai.in`, `undorun.com/personal/`, Notion drafts, or HTML previews).

## 1. Problem & Grounding
Reviewers on mobile or desktop rarely stop to type CSS selectors. `redline-mcp` tracks viewport scroll and dwell time (`>= 900ms` center-intersection lock), binds spoken or typed notes to exact DOM/section coordinates, and emits structured patches ready for coding agents.

## 2. MCP Surface & Tools
- `redline.attach_target({ url, viewport: "390x844" | "1440x900" })` -> returns section index + `application/a2ui+json` proof surface.
- `redline.dwell_lock({ sectionId, scrollPct, durationMs })` -> locks active proof section in surface `dataModel`.
- `redline.capture_note({ tag, text, source: "voice" | "typed", sectionId })` -> appends anchored feedback item.
- `redline.export_brief({ format: "markdown" | "a2ui" })` -> generates 1-tap agent handoff brief (grounded in `janmejai.in/hq/`).

## 3. Dual Views (Personal + Enterprise)
- **Personal View:** Plain-language section label (`Hero · Wave 3A`), single dwell progress bar, Speak/Pin controls, and 1-tap Copy Brief.
- **Enterprise View:** Full DOM selector + scroll percentage + diff budget, multi-reviewer tag filters (`#ux`, `#bug`, `#copy`), and PR/Notion routing target.

## 4. Native `application/a2ui+json` v0.9 Contract
Every tool response streams standard A2UI v0.9 messages bound to `https://janmejai.in/hq/catalog.json`:
1. `createSurface` (`surfaceId: "redline-proof"`, `catalogId`)
2. `updateComponents` using `SurfaceCard`, `MetricRow` (dwell lock + section status), `ApprovalSwitch` (`dwellEnabled`, `voiceCapture`), and `LedgerTable` (captured notes)
3. `updateDataModel` (`path: "/focus"` and `path: "/notes"`)
4. **Client -> Agent `action`:** `capture_redline`, `pin_section`, `export_brief` carrying `{ surfaceId, sourceComponentId, timestamp, context: { sectionId, scrollPct, tag } }`.

```json
{ "version": "v0.9", "action": { "name": "pin_section", "surfaceId": "redline-proof", "sourceComponentId": "dwell-pin-btn", "context": { "sectionId": "hero-personal", "scrollPct": 24, "tag": "ux" } } }
```

## 5. Non-Goals & Guardrails
- Zero arbitrary HTML/JS execution in client renderers; notes render strictly as escaped text nodes.
- Never mutates production pages directly; outputs diff briefs or PR comments only.

## 6. Verification
- Verify `390x844` proof-sheet dwell lock (`900ms`) and `Copy Brief` markdown output in `https://janmejai.in/hq/`.
- Confirm all emitted action payloads validate against A2UI `v0.9` envelope and `catalog.json`.
