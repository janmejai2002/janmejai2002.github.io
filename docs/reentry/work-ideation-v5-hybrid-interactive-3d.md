# `/work/` Hybrid Blueprint — Field Notes, Live Systems & Tactile Proof

**Status:** Design proposal for owner review; no page implementation yet  
**Target:** `https://janmejai.in/work/`  
**Prepared:** 2026-12-03  
**Scope:** Exactly seven entries: `cordis`, `deckpilot`, `3harness`, `Inference`, `Unstop MCP`, `The Blog Itself`, and `silentauction2026`.

This pass combines the quiet mechanism-and-constraint grammar from v2, the paper/ink field notes and five earths from v3, and v4's live status lead, spec-sheet index, and native expandable receipts. It adds project-specific interactions and a deliberately optional Blender art pipeline. The page should read as a working notebook, not a résumé or a product dashboard.

## 1. Evidence and naming decisions

On 2026-12-03, `https://api.github.com/repos/janmejai2002/silentauction2026` returned **404 Not Found**; `https://raw.githubusercontent.com/janmejai2002/silentauction2026/main/README.md` also returned **404**. This does not establish whether the repository is private, not yet created, renamed, or unavailable. Do not invent a description, event date, lot count, stack, status, or link for `silentauction2026`. Treat it as **unverified / awaiting public evidence** until a reachable README, repository, or owner-provided artifact can be inspected.

The older `silent-auction` project is a separate, documented artifact: XLRI's November 2025 catalogue, with 182 archived offerings and an inactive post-migration route (see `work-projects-dossier.md`). Do not transfer those facts to `silentauction2026`, present it as a renamed project, or label the 2026 project an archive. Its display slot can say `Evidence pending` in the review prototype; final public copy should wait for evidence.

The other six entries inherit facts from the project dossier and prior ideation documents. Their time-sensitive metrics, URLs, and availability should be rechecked immediately before implementation. A status label in the proposed page is an observation with a checked-at date, not a service-level promise.

## 2. Page idea and design grammar

**Page thesis:** *A small set of tools, books, and systems, described by the constraint that shaped them.*

Every entry follows one sentence of mechanism, one meaningful constraint, and quiet receipts. Give readers a fast index first, then the field notes that explain how each thing works. Avoid trophy numbers, self-congratulation, exaggerated live claims, and generic feature grids.

### Visual system

- Start with the site's dark plate and gold fracture, using the existing `--tldr-*` and `--gold` conventions. The plate contains a live-observation summary, one line of copy, and a small heartbeat mark that updates only when the page's status snapshot is current. No fabricated real-time telemetry.
- Return to `--paper` for the index and field notes. Use Newsreader (`--serif`) for the questions and Inter for titles, labels, and figures.
- Assign each entry one of the established earth tokens as an editorial index marker: Technical `--mizu`, Business `--ochre`, Basics `--plum`, Case Studies `--moss`, Talks `--hanko`. These five are a palette, not a claim that projects belong to the blog's publishing tracks. Reuse is intentional; no new accent colors.
- Draw small inline SVG plates as quiet diagrams: a mechanism, material study, or state transition. Source art uses placeholder tokens such as `{{paper}}`, `{{ink}}`, `{{mizu}}`, `{{gold}}`; generated output must honor light/dark themes. No embedded raster textures, full-page noise filters, or hand-coded hex colors.
- Use an editorial two-column specimen rail on wide screens and one column on narrow screens. Keep body text near the existing 40rem reading measure. On 320px screens, diagrams scroll within their own frame; controls remain at least 44px tall.
- Respect reduced motion. Motion shows a state change, then stops. No autoplay video, perpetual spin, scroll-jacking, or decorative cursor takeover.

### Page order

1. **Live plate:** `Work` / observation date / concise status such as `5 endpoints checked · 2 source or evidence entries` only when those counts are actually computed and checked. Include a visible stale/unknown state if checks fail.
2. **Opening copy:** `Tools, writing, and small systems built around a constraint.` Supporting line: `Each note names the mechanism, the limit it works within, and a place to inspect it.`
3. **Index at a glance:** Seven compact rows: name, state, mechanism phrase, primary artifact link. Rows jump to an entry; no client-side filtering required.
4. **Field notes:** Seven entries with one-line mechanism, constraint, a useful interaction/proof, and native `<details>` for specs, evidence dates, caveats, and secondary links.
5. **Earlier work / uncertain evidence:** Keep archived work distinct from current projects. Do not add the 2025 `silent-auction` project as an eighth entry. `silentauction2026` remains in the seven-slot plan but cannot receive factual public copy until evidence is available.
6. **Colophon:** Quiet links to `/about/`, `/status/`, GitHub, and relevant writing. No oversized social CTA strip.

## 3. Live-status treatment

The top plate borrows v4's systems index but stays human-readable. Use three possible states per check: `responding`, `not checked`, `unavailable`. Show when the snapshot was produced and link to `/status/` for the blog pipeline. Do not imply that a successful HTTP response proves the entire product is healthy.

For static or local projects, report artifact state rather than inventing a heartbeat: `release available`, `source available`, `event archived`, or `evidence pending`. The seven-entry page summary must be generated from these explicit states; never hardcode `5 live` if a link has not been checked.

## 4. Blender 3D: bespoke artifacts within the page budget

Use Blender locally to make one small family of tactile illustrations: paper folios, clay tokens, ceramic plates, brass seams, or a restrained exploded model of a project's actual mechanism. 3D is an authored image, not a requirement to ship a renderer. Prefer pre-rendered assets; use live WebGL only for an interaction whose explanatory value cannot be achieved with a small SVG or sprite.

### Render and export recipe

- **Scene scale and geometry:** model in real-world meter units; apply transforms before export. Hero objects: target 8k–20k visible triangles; exploded system assemblies: target 20k–40k triangles total and no more than 8 named parts. Avoid subdivision levels in the runtime/export mesh. Rendered stills and sprites do not need runtime topology budgets, but keep the Blender scene organized and reproducible.
- **Materials:** matte paper/clay with restrained roughness variation; ceramic glaze only as a small highlight; brass only for the repair seam or a functional connector. Use theme-aware material variants sampled from the design tokens at render time. Light theme uses `--paper` as the world/surface reference and `--ink` for linework; dark theme uses the corresponding dark token values. Never bake a fixed cream background into a transparent asset.
- **Lighting:** one large soft key, one low-energy fill, and a weak rim. Neutral white balance; broad contact shadows; no bloom, film grain, or high-contrast metallic showroom lighting. Gold stays consistent with the site's existing shader/flat `--gold` treatment.
- **Still image master:** Blender Cycles or Eevee, transparent RGBA, 1200 × 900 px maximum for a project plate, 64–128 samples with denoising, OpenEXR master retained locally. Convert delivery images to AVIF/WebP at widths 720 and 1080 px, with explicit dimensions and `srcset`; provide a token-colored SVG or static WebP fallback. Keep an individual plate target under 120 KB and total initial `/work/` imagery under 400 KB compressed.
- **Spritesheets:** only for a specific explorable object. Render 8 or 12 evenly spaced frames, 480 × 480 each, transparent background. Export a lossless atlas master and WebP/AVIF frame strip(s), each frame addressable through CSS `background-position`; target under 180 KB per interaction on disk. One atlas per material/theme only if visual contrast requires it. `prefers-reduced-motion` and no-interaction state show the first complete frame. Scrubbing is driven by pointer/keyboard input, not page scroll.
- **GLB option:** use glTF 2.0 binary with Draco or Meshopt compression, KTX2/Basis textures, baked lighting, no animation rig unless needed, target <=40k triangles, <=2 materials, <=256 KB textures, <=700 KB GLB. Do not request or parse it at page load. A 44px `Inspect model` control loads a small custom element/module only after activation; keyboard controls, Escape to close, and a static poster remain available. If WebGL is absent or context creation fails, keep the poster and diagram.
- **Delivery:** generated files belong under the site's existing public/art conventions when implementation begins. Avoid adding a large binary source file to the page bundle. Record source `.blend`, render settings, export dimensions, and asset license/provenance in the eventual project record.

### Performance and accessibility budget

The art must not delay the first readable content. Reserve image dimensions to prevent layout shift; lazy-load below-fold images; preload at most one small hero image only if measured LCP benefits. Keep initial HTML useful with JavaScript disabled. Prefer native `<details>`, CSS hover/focus states, and inline SVG. Load no Three.js or GLB before an explicit user action. Measure the page on mobile: preserve site budgets **LCP < 2.5s** and **TBT < 400ms**. If the asset or interaction pushes either over budget, replace it with the static fallback. Reduced-motion users receive the fully composed end state, not an empty placeholder.

## 5. Seven project-specific interactions

Each interaction answers a question or exposes a proof. It should work with keyboard and touch, have a static no-JS baseline, and avoid claiming more than the underlying artifact proves.

| Project | Useful interaction / proof widget | Input and output | Fallback and guardrail |
|---|---|---|---|
| **cordis** | **Test mutation bench.** Let a visitor choose a small synthetic test change (remove assertion, skip test, replace condition with a tautology); show which Cordis gate is designed to flag it. | Select a mutation; diagram highlights anti-tamper, AST mutation, or edge-case replay and explains the expected signal. | Pre-rendered examples and a text explanation; no execution of user code in the browser. Label the benchmark synthetic and keep experimental language support caveats visible. |
| **deckpilot** | **Read-only signal path.** Toggle a deck/stem state in the existing browser simulator and trace the signal from controller to overlay/tablet while a `master.db: read-only` marker remains fixed. | Touch/keyboard toggles update the schematic and the existing Web Audio simulator state if its public API allows it. | Static signal diagram and existing simulator link. Do not imply a live rekordbox connection; no write operation is simulated as real. |
| **3harness** | **Dispatch topology.** Select a job stage and see how an isolated worker, required `verify_cmd`, independent reviewer, and human merge relate. | A six-step topology highlights one stage and its input/output; optionally show a scrubber over a fixed, anonymized example job. | Ordered HTML list and SVG remain complete without JS. Use no private job prompts, usernames, paths, or telemetry without a public source. |
| **Inference** | **Reader-to-print comparison.** Select a unit or one of the five free units; show its manuscript source path, web-reader location, and print/PDF artifact relation. | A simple chapter selector updates links and a three-part source → build → reader diagram. | Links and text list work without JS. Do not expose paid manuscript content beyond already public free units. |
| **Unstop MCP** | **Tool query planner.** Choose an opportunity type and an intent such as closing soon or by prize; map it to the relevant MCP tool and explain the returned record path. | A client-side, fixed sample maps intent → named tool → public search endpoint. | No API call by default and no claim that the endpoint is currently available. Link to source; show `source available / live endpoint unchecked` until smoke-tested. |
| **The Blog Itself** | **Pipeline heartbeat and repair trace.** Show a dated status snapshot for scheduled tasks, Sheet → Notion → gates → deploy, with an expandable example of a section-only repair. | Expand one stage or repair step to see its input, check, and output. Snapshot and `/status/` link are explicit. | Plain ordered pipeline plus timestamp. Never report real-time health from build-time data; stale snapshot becomes `not checked`. |
| **silentauction2026** | **Evidence map (provisional).** Once a public repo/README or owner-provided artifacts are verifiable, let visitors inspect the event flow and connect each displayed fact to its source. | Until evidence arrives, show only `Public repository and README could not be verified on 2026-12-03`; after verification, the widget can map catalogue → bid submission → event archive if confirmed by source. | No assumed auction, lot count, date, or architecture. Do not reuse the 2025 project's 182 lots. A plain evidence note replaces the widget before verification. |

## 6. Final copy and entry wireframe

### Ready-to-approve opening copy

**Kicker:** `Work / field notes`  
**Title:** `Things built around a constraint.`  
**Lead:** `A local test checker. A read-only DJ sidecar. A blog that checks its own work. Each note gives the mechanism, the limit, and a way to inspect it.`

This is intentionally one line of mechanism/context, then one line of scope. Keep the opening plate free of counts until status and project facts are verified at build time.

### Field note grammar

```text
No. 01                                       [earth marker] [observed state]
Project name · short artifact type
Question in Newsreader serif
One-line mechanism in plain language.
Constraint: the boundary the design keeps.
[small diagram / useful interactive proof]
Receipts: source · live/demo · package/paper · checked YYYY-MM-DD
<details>Specification, caveats, evidence, secondary links</details>
```

### Candidate restrained copy from existing dossier facts

These lines are for review and must be rechecked before public implementation:

- **cordis:** `Checks whether a passing test suite still tests the behavior it claims to test.` Constraint: `Runs deterministic Python checks without sending code to an LLM.`
- **deckpilot:** `Adds a control surface beside rekordbox while leaving its audio engine in charge.` Constraint: `The library snapshot is read-only; the public desktop source is not available.`
- **3harness:** `Runs coding jobs in separate local Windows accounts, then requires verification and a different reviewer.` Constraint: `A passing worker does not merge its own work.`
- **Inference:** `A versioned applied-AI manuscript compiled into a web reader and print PDFs.` Constraint: `Only the already-public free units appear in the reader.`
- **Unstop MCP:** `A Python MCP server that maps opportunity searches to Unstop's public search endpoint.` Constraint: `The former landing route redirects; describe it as source-only unless a live check changes.`
- **The Blog Itself:** `Astro pages are published through a Sheet, Notion, deterministic gates, and a live URL check.` Constraint: `A passing gate and a responding URL are distinct checks.`
- **silentauction2026:** No descriptive copy approved. `Public repository and README could not be verified on 2026-12-03.` Keep this as an editorial evidence note, not a product claim, until an authoritative artifact is available.

### Project Bank schema for implementation

Keep the data flat, typed, and evidence-aware. Store claims with provenance so a status or metric cannot quietly outlive its source. Do not encode a missing value as a plausible default.

```ts
export type WorkId =
  | 'cordis'
  | 'deckpilot'
  | '3harness'
  | 'inference'
  | 'unstop-mcp'
  | 'waibi-sabi'
  | 'silentauction2026';

export type WorkState =
  | 'responding'
  | 'release-available'
  | 'source-available'
  | 'archived'
  | 'evidence-pending'
  | 'not-checked';

export type Earth = 'mizu' | 'ochre' | 'plum' | 'moss' | 'hanko';

export interface EvidenceRef {
  label: string;
  href?: string;
  source: string;             // README path, API URL, artifact, or owner-provided record
  checkedAt: string;          // YYYY-MM-DD
}

export interface WorkProject {
  id: WorkId;
  name: string;
  kind: string;
  state: WorkState;
  earth: Earth;
  question: string;
  mechanism: string;          // One understated sentence
  constraint: string;         // One factual boundary, not a slogan
  interaction: 'mutation-bench' | 'signal-path' | 'dispatch-map'
    | 'reader-build-map' | 'query-planner' | 'pipeline-trace' | 'evidence-map';
  links: { label: string; href: string; kind: 'live' | 'source' | 'package' | 'read' | 'status' }[];
  evidence: EvidenceRef[];
  caveats: string[];
  checkedAt?: string;         // absent means unknown; never infer freshness
  art?: { poster: string; light?: string; dark?: string; model?: string };
}
```

Implementation rules: exactly these seven IDs; schema validation should reject unknown IDs and missing evidence for factual metrics. `evidence-pending` must not render a guessed mechanism, links, or counts. Link checks should distinguish an HTTP response from product health and should time out to `not-checked`. Keep project facts out of decorative copy, and retain each metric's source and date in its expandable receipt.

## 7. Interaction and delivery guardrails

- Astro 5 static HTML first; no client framework and no required JavaScript for reading, links, or receipts.
- Prefer `<details>` for specifications; use one small, page-scoped script only where a widget gains clear explanatory value.
- Inline SVG uses token placeholders and accessible `<title>`/`<desc>`; interactive diagrams expose equivalent text and keyboard operation.
- Status checks run as a bounded build-time snapshot or existing status feed, never as blocking browser requests to seven third-party origins.
- No analytics-only interaction, autoplay, infinite animation, scroll hijack, card hover that hides content, or unverified public metrics.
- Check light/dark themes, OS theme and toggle, 320px width, keyboard-only navigation, reduced motion, and 44px targets during implementation.
- Accept the design only when measured mobile LCP is under 2.5s and TBT under 400ms; remove the GLB interaction before compromising those budgets.

## 8. Review decisions to settle before coding

1. Provide the canonical public URL or README for `silentauction2026`, or confirm that the public entry should remain evidence-pending.
2. Confirm which Blender plate should be prototyped first; recommendation: the `3harness` dispatch topology, because its geometry explains the system and can be rendered as a static fallback.
3. Recheck all six existing project links and dated metrics before moving any copy into the live project bank.

