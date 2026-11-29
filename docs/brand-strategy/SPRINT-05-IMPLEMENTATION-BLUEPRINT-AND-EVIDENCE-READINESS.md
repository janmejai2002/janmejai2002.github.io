# Sprint 05 — Implementation Blueprint & Evidence Readiness

**Status:** Proposed implementation plan  
**Date:** 2026-11-29  
**Base:** Sprint 03 homepage experience/proof architecture; Sprint 04 visual direction and homepage copy  
**Scope:** Documentation only. This plan authorises no production changes.

## 1. Executive decision

Proceed with the **Editorial plate** direction as the visual system for the Janmejai personal hub. Preserve the existing Kintsugi identity and evolve its composition, hierarchy and editorial rhythm rather than replacing it. Borrow the strongest feature of **The workbench** direction: project cards must make evidence, contribution and maturity legible.

The next implementation should be a controlled homepage prototype on a feature branch, not a broad site redesign. Keep existing URLs, publishing workflows, content schemas, analytics and SEO infrastructure intact.

### Approved working hero

**I build AI systems for the real world.**

I research, build and evaluate applied AI systems—and explain what works, what breaks, and what it means for people and organisations.

This remains draft copy until the evidence and mobile layout gates in this document pass.

## 2. Outcomes and non-goals

### Outcomes
- Make the person and their applied-AI focus immediately understandable.
- Establish a distinctive editorial visual identity that feels continuous with Kintsugi.
- Show a small number of credible projects with clear personal contribution and inspectable evidence.
- Make Writing, Management & Careers, Projects and INFERENCE discoverable without making every section compete for attention.
- Improve mobile readability, navigation and calls to action.
- Preserve existing search equity, route behaviour, feed output and publishing operations.

### Non-goals
- No full site rebuild or framework migration.
- No new subdomains, domain cutover, DNS edits or GitHub Pages settings.
- No public launch of the Applied Intelligence Briefing or newsletter signup until a real delivery platform and cadence are ready.
- No paid services funnel or unsupported consulting claims.
- No INFERENCE checkout, pricing, paid promotion or licensing claims before written rights clearance.
- No deletion or renaming of legacy wAIbi-sabi routes or assets.
- No changes to Notion/Sheets/Gemini publishing automation.

## 3. Homepage information hierarchy

Use this order on desktop and mobile:

1. **Identity / hero** — name, working hero, one supporting sentence, primary action to Selected work, secondary action to Writing.
2. **Selected work** — three evidence-led project cards, each with a maturity label and one clear evidence link.
3. **Writing** — latest useful writing, framed under the editorial descriptor Applied Intelligence.
4. **Management & Careers** — a visible editorial vertical within Writing; retain all current `/news/*` routes.
5. **INFERENCE** — a distinct flagship product module, with institutional/research framing and a clear rights-safe status. Do not imply commercial availability.
6. **About / contact** — concise biography, current role/education only when accurate, and a direct contact path.

Navigation target: Home · Writing · Projects · INFERENCE · About. Keep contact secondary (About/footer). On narrow screens, use a compact accessible menu; do not hide the core identity or primary action behind a menu.

## 4. Visual system implementation rules

### Editorial plate
- Retain Kintsugi's existing design tokens, font assets, theme mechanism and recognizable seam/repair motif.
- Use a calm, high-contrast editorial canvas with deliberate negative space, restrained accent use and clear typographic hierarchy.
- Make the hero feel like a considered editorial title page, not a generic SaaS landing page.
- Use the repair/seam motif as a subtle structural device, not decoration on every component.
- Avoid gradients, glassmorphism, glowing AI imagery, stock robot imagery and excessive motion.

### Evidence-first project cards
Every card must include:
- Project name and plain-language problem.
- Maturity/status label (e.g. Research, Prototype, In use, Archived); choose only a truthful state.
- Personal contribution, stated precisely.
- One evidence destination: public repository, paper/DOI, demo, reproducible benchmark or clearly labelled write-up.
- Boundaries/limitations where a reader could otherwise overinterpret the claim.

Do not use vanity metrics, unqualified superlatives or unverifiable outcome claims. Do not present a technology list as proof.

### Theme, accessibility and motion
- Preserve working light/dark theme behaviour and user preference.
- Meet WCAG 2.2 AA contrast targets for text and interactive controls.
- Keyboard-operable navigation and visible focus states are mandatory.
- Respect `prefers-reduced-motion`; motion must never carry essential meaning.
- Maintain semantic heading order, descriptive link text, useful image alt text and touch targets suitable for mobile.

## 5. Project proof gate

The first homepage set should be limited to three candidates, subject to evidence review:

| Candidate | Minimum evidence before publication | Current treatment |
|---|---|---|
| Self-writing publishing system | Current architecture/workflow documentation; verified live workflow; exact human approval and publishing gates; clear statement of what is automated | Strong candidate after reconciling stale portfolio copy |
| Clinical computer-vision research | Exact paper titles/DOIs or public proceedings; author list; user's contribution; permission to show any non-public material | Candidate; verify authorship and claims |
| Interview News Archive / Management & Careers | Live archive count with an as-of date; definition of “vetted”; sampling method and correction policy | Candidate; remove unsupported count/quality claims until measured |

Do not feature the following as proof-led homepage cards until cleared:
- Frontier AI red-teaming rankings or “top X%” claims without public benchmark, date, scope and reproducible context.
- Amex/credit-risk work without written permission and a confidentiality review.
- PocketCloud performance claims without a public demo/repository, reproducible benchmark methodology and stated limitations.
- “0-Hallucination”, “100% source attribution”, “0ms latency” or “100% local sovereignty” claims unless rigorously defined and substantiated; absolute claims should normally be replaced with bounded, testable descriptions.

### Evidence record template

For every proposed public claim, record:
- Exact claim as it would appear on the site.
- Evidence URL or document reference.
- Evidence date / last verified date.
- User's role and contribution.
- Scope, baseline and measurement method for metrics.
- Permission/confidentiality status.
- Limitations and wording approved for publication.

A missing evidence item means the claim is omitted, not guessed.

## 6. Content and copy rules

- Use first person for work the user personally did; distinguish individual contribution from team or institution outcomes.
- Prefer concrete verbs and bounded claims over “revolutionary”, “world-class”, “industry-leading” or “zero hallucinations”.
- The hero should promise a focus, not imply that every project is production-ready.
- “Applied Intelligence” is an editorial descriptor, not a separate company or independent publication brand.
- “The Applied Intelligence Briefing” remains a future newsletter name; do not show a signup form until the platform, consent language, cadence and unsubscribe path are operational.
- Keep Management & Careers as a vertical under Writing and preserve legacy URLs.
- INFERENCE is a separate product identity; public copy must not imply sale or licensing while rights are unresolved.

## 7. Technical implementation constraints

Before touching code, inspect the current main branch and read:
- `AGENTS.md`
- `docs/HOW-IT-WORKS.md`
- `docs/HARNESS-PLAN.md`
- `docs/DESIGN-SYSTEM.md`
- Sprint 03 and Sprint 04 brand-strategy documents.

Implementation must:
- Remain within the existing Astro architecture and existing component conventions.
- Reuse existing tokens, fonts, theme utilities and shared components where practical.
- Avoid adding dependencies unless a concrete requirement cannot be met with the current stack.
- Preserve all current routes and route semantics, especially `/blog/*`, `/news/*`, `/inference/*`, `/about/`, `/tracker/`, `/tools/*`, RSS, sitemap, robots and `llms.txt`.
- Preserve Notion as article-status authority and all publishing schemas/automation.
- Preserve canonical metadata, Open Graph, structured data, RSS and sitemap behaviour.
- Keep third-party scripts and client-side JavaScript minimal.
- Avoid editing deployment workflow, DNS, Pages settings or domain configuration in the homepage implementation PR.

## 8. Proposed implementation sequence

### Phase A — evidence and content inventory
1. Inspect current portfolio data and About copy against source evidence.
2. Reconcile stale descriptions of the publishing system with the actual current workflow.
3. Build a claim ledger using the template above.
4. Select only projects that pass the proof gate.
5. Confirm image rights, paper links, repository visibility and any institutional attribution.

**Exit gate:** no homepage project card contains an unsupported claim or unclear attribution.

### Phase B — isolated homepage prototype
1. Create a feature branch from current `main`.
2. Implement the new homepage composition only, using existing design tokens.
3. Reuse existing data/content structures where possible; do not change publishing schemas.
4. Keep legacy homepage content recoverable in Git history; do not delete assets/routes.
5. Add responsive desktop/tablet/mobile behaviour and accessible navigation.
6. Keep copy marked as draft until reviewed.

**Exit gate:** local build succeeds; no unintended route or content changes; desktop and mobile review completed.

### Phase C — validation
- Run `npm --prefix site run build`.
- Review changed-file list for scope creep.
- Check all existing routes and representative article/news pages.
- Check RSS, sitemap, robots, `llms.txt`, canonical and social metadata.
- Test keyboard navigation, focus, theme switching and reduced motion.
- Test mobile at narrow widths and with long project titles.
- Confirm no console errors, broken images or missing assets.
- Compare before/after performance; avoid regressions in LCP, CLS and INP.
- Verify that no workflow, secrets, environment variables, DNS or deployment settings changed.

**Exit gate:** attach test results and screenshots to the PR; no merge until the owner reviews the visual result and accepts the claims.

### Phase D — separate release and domain work
- Merge the homepage PR only after explicit owner approval.
- Verify GitHub Pages deployment and existing-host behaviour.
- Treat `janmejai.in` cutover as a separate, explicitly approved change with its own DNS/HTTPS/redirect checklist.
- Do not bundle the domain migration with visual redesign.

## 9. Acceptance criteria

The implementation PR is acceptable only when all are true:

- [ ] Homepage hierarchy matches Section 3.
- [ ] Editorial plate direction is recognisable and consistent with Kintsugi.
- [ ] Hero copy is reviewed and does not overstate production maturity.
- [ ] Every displayed project has a verified contribution statement and evidence link.
- [ ] Unsupported metrics and absolute claims are absent.
- [ ] Existing URLs and publishing workflows remain unchanged.
- [ ] Light/dark theme, keyboard navigation, focus and reduced-motion behaviour work.
- [ ] Mobile layout is readable and usable without horizontal overflow.
- [ ] Build passes and route/SEO/feed checks are documented.
- [ ] Changed-file scope is limited to approved homepage/design/content files.
- [ ] No DNS, Pages settings, payments, newsletter, rights or production cutover changes are bundled.
- [ ] Owner has reviewed screenshots and explicitly approved merge.

## 10. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Visual polish outruns proof | Evidence gate precedes public project claims |
| Homepage becomes a generic AI portfolio | Retain founder-led editorial identity and specific work |
| Existing content automation breaks | Freeze schemas/workflows; isolate homepage implementation |
| Legacy SEO routes regress | Route and metadata smoke tests before merge |
| Confidential work is exposed | Written permission and confidentiality review; omit if uncertain |
| INFERENCE is accidentally marketed as paid | Rights gate; no checkout or commercial claims |
| Domain cutover complicates debugging | Separate migration PR and explicit approval |

## 11. Immediate next actions

1. Review this blueprint and the merged Sprint 03/04 docs as one decision set.
2. Start Phase A: inspect the current project data, About page and actual publishing workflow documentation.
3. Produce a compact evidence ledger for the three candidate projects.
4. Only after the evidence ledger is reviewed, create the isolated homepage prototype branch.

**Decision requested:** approve this implementation sequence as the working plan. This document itself does not authorise production code changes.
