# Sprint 04 — Visual Direction Exploration

**Status:** Design exploration · 29 November 2026  
**Branch:** `docs/janmejai-visual-exploration-sprint-04`  
**Parent decision:** Sprint 02 brand architecture and Sprint 03 homepage experience specification.  
**Scope:** Two coherent visual directions, comparison and recommendation.  
**Not authorised:** Production CSS, assets, components, public copy, routes, domain, or deployment changes.

## 1. Design problem

The existing site has a strong, recognisable visual language: Kintsugi, dark plate, paper reading surfaces, gold repair seam, Inter/Newsreader typography, and a distinctive archive bowl. The current homepage, however, primarily introduces an applied-AI journal. The next version must make the founder and the work unmistakable without erasing the site's existing character.

The design should communicate:
- a real person with a clear point of view;
- technical depth without looking like a developer template;
- evidence and intellectual honesty rather than hype;
- editorial judgement and a coherent body of work;
- continuity with the existing Kintsugi identity.

## 2. Non-negotiable system constraints

Follow `docs/DESIGN-SYSTEM.md`:
- use existing CSS tokens; never add raw hex values in page/component CSS;
- Inter for titles/interface and Newsreader for prose/questions;
- preserve light and dark theme parity;
- use the shared gold implementation for live gold surfaces;
- honour reduced-motion settings;
- minimum 44px touch targets and no page-level horizontal scroll at 320px;
- no page-wide SVG filters, unnecessary client runtime or continuous animation;
- at most one crew character per screenful outside the homepage hero.

The new homepage should not require a new font, colour palette, animation framework or client-side application.

## 3. Direction A — Editorial plate

### Concept
A founder-led editorial cover. The hero is a confident, typographic statement on a restrained dark plate; the gold seam acts as the transition into a light, paper-like body where work and writing are presented with editorial clarity.

### Composition
- Compact name-led header.
- Large, left-aligned hero typography.
- A small, precise descriptor above the headline.
- One concise supporting paragraph.
- Two actions: selected work and writing.
- A restrained gold seam at the plate's lower edge.
- Project cards begin immediately below the seam, on paper.
- Editorial content is curated rather than presented as a raw feed.

### Visual character
- Quiet confidence; fewer decorative objects.
- More negative space around the founder's statement.
- Existing Kintsugi material remains recognisable.
- Gold is used sparingly at transitions and small markers.
- Project evidence and labels carry the visual hierarchy.

### Strengths
- Strong continuity with the current site.
- Clear founder identity and memorable first screen.
- Supports long-form writing and research.
- Can be implemented mostly with existing primitives.

### Risks
- The dark hero can dominate if its height or ornament is excessive.
- A large typographic hero can feel generic without specific, evidence-backed copy.
- The seam must not become an ornamental gimmick.

### Best use
Recommended if founder recognition, editorial authority and continuity are the primary goals.

## 4. Direction B — The workbench

### Concept
A modular, evidence-first homepage. The hero is more compact; a featured system or project becomes a visual proof object. The page feels like a carefully organised workbench rather than a publication cover.

### Composition
- Compact name-led header.
- Short founder statement in a two-column desktop layout.
- One side contains a restrained proof panel: selected project, system diagram or evidence label.
- A project index appears directly below.
- Writing is a second major module.
- Management & Careers and INFERENCE appear as clearly separated pathways.

### Visual character
- More visible structure, metadata and project status.
- Cards and dividers do more of the organisational work.
- Kintsugi seam becomes a small recurring marker rather than a large stage.
- A genuine diagram or screenshot may be used as the featured proof object.

### Strengths
- Makes technical work concrete quickly.
- Supports multiple project types and evidence states.
- Better for visitors who arrive to inspect capability rather than read.

### Risks
- Can drift into a generic SaaS/agency dashboard.
- The hero may become crowded with badges, stacks and metrics.
- Requires a strong, permissioned visual asset to avoid a fake product-dashboard effect.

### Best use
Recommended only if a verified project visual can be published and the portfolio becomes the dominant entry point.

## 5. Weighted decision matrix

Score 1 (weak) to 5 (strong). Weights reflect the approved strategy, not aesthetic preference.

| Criterion | Weight | A: Editorial plate | B: Workbench |
|---|---:|---:|---:|
| Founder identity clarity | 25% | 5 | 4 |
| Distinctive continuity with Kintsugi | 20% | 5 | 3 |
| Evidence and project legibility | 20% | 4 | 5 |
| Editorial authority | 15% | 5 | 3 |
| Mobile simplicity | 10% | 5 | 3 |
| Implementation/performance risk | 10% | 4 | 3 |
| **Weighted score** | **100%** | **4.65/5** | **3.75/5** |

## 6. Recommendation

**Advance Direction A — Editorial plate.**

It best expresses the founder-led architecture and preserves the strongest existing design equity. Borrow one element from Direction B: make the selected-work section unusually concrete and evidence-rich. Do not turn the hero into a dashboard.

The homepage should feel like a considered editorial cover that opens into a working portfolio.

## 7. Concrete visual system changes to explore later

These are design hypotheses, not production instructions:
- Replace anonymous journal-first hero language with founder identity and applied-systems positioning.
- Reduce the height and theatricality of the plate if it delays access to selected work.
- Keep one gold seam as the transition from statement to proof.
- Make project cards more typographic and evidence-led than decorative.
- Use status labels such as `Live system`, `Peer-reviewed research`, and `Public archive` only when supported.
- Move detailed stack, metrics and chronology to project/About pages.
- Retain archive bowl as a signature feature on Writing/archive pages rather than forcing it into every section of the homepage.

## 8. Validation questions

- Can a first-time visitor identify the person and what he builds in five seconds?
- Does the hero feel specific without unsupported claims?
- Does the first project section show evidence, not just attractive cards?
- Does the design remain recognisable as an evolution of the current site?
- Is the mobile version a complete experience rather than a compressed desktop?
- Does the design work without animation or WebGL?
- Is the reading experience calm in both themes?

## 9. Decision

**Recommended direction:** A — Editorial plate, with B's evidence-first project cards.

This direction can proceed to a high-fidelity layout specification after the hero copy and three project evidence records are approved. No production implementation is authorised by this document.
