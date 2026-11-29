# Sprint 03 — Implementation and Acceptance Plan

**Status:** Handoff specification · 29 November 2026  
**Purpose:** Convert the approved brand architecture and Sprint 03 experience decisions into a safe, reviewable implementation sequence.

## 1. Current repository baseline

The site is an Astro 5 static site with a zero-client-framework approach and GitHub Actions deployment. The current homepage is still the wAIbi-sabi applied-AI journal experience, with a Kintsugi plate, animated claim stage, article archive and editorial crew. The current project catalogue is in `site/src/data/projects.ts`.

The repository constitution says:
- read `docs/HOW-IT-WORKS.md` and `docs/HARNESS-PLAN.md` before architecture changes;
- `docs/DESIGN-SYSTEM.md` governs visual implementation;
- Notion is the article-status authority;
- do not commit to `notion/approved-articles`;
- do not relax publishing gates or change content automation contracts;
- do not commit or push unless the owner asks.

This sprint therefore creates documentation only.

## 2. Recommended implementation phases

### Phase A — Evidence and copy lock
- Resolve the project-proof backlog in `SPRINT-03-PROJECT-PROOF-AND-CLAIM-AUDIT.md`.
- Confirm the About biography and selected credentials.
- Select one featured article and two supporting pieces.
- Approve final hero copy and project-card language.
- Complete name/handle/trademark checks before public use of working editorial labels.

**Exit gate:** no unsupported public claims remain in proposed homepage content.

### Phase B — Visual exploration
Produce two restrained visual directions that both evolve Kintsugi:
- **Direction A: Editorial plate.** Founder identity, a reduced Kintsugi plate/seam and generous paper-like reading space.
- **Direction B: Workbench.** A more modular project-first layout, with a small gold repair motif and editorial typography.

Evaluate both against:
- founder identity clarity;
- distinctiveness and continuity with current site;
- readability in light/dark themes;
- mobile performance;
- accessibility and reduced-motion;
- ability to reuse components across Writing and Projects.

Do not generate a third unrelated visual system. Choose one direction based on the criteria, not subjective novelty alone.

### Phase C — Feature-branch implementation
- Create a separate feature branch from current `main`.
- Build the homepage and shared navigation only after the copy/design gates are met.
- Keep existing article routes and archive paths intact.
- Preserve current Astro content collections and publishing scripts.
- Reuse existing tokens and components; any design-system changes must be documented.
- No new JS framework or large client bundle.

### Phase D — Verification
- `npm --prefix site run build`
- Run existing design checks and content/harness tests.
- Test 320, 390, 768, 1024 and 1440px.
- Test light/dark mode and OS preference.
- Test keyboard navigation, focus, contrast, reduced motion and screen-reader landmarks.
- Verify existing blog/news/inference/tools/tracker/RSS/sitemap/robots/llms routes.
- Verify article publishing still produces expected paths and metadata.
- Compare performance and page weight against the current homepage.

### Phase E — Review and release
- Open a PR with screenshots at desktop and mobile widths.
- Include changed-file inventory and explicit no-touch list.
- Report build/test evidence and known limitations.
- Do not merge, deploy or change DNS/Pages settings without explicit owner approval.
- Domain cutover remains a separate release.

## 3. Acceptance criteria

### Experience
- A first-time visitor can identify the person, primary work and next action in five seconds.
- The hero leads with applied AI systems building/evaluation.
- Selected work appears before the editorial feed.
- The editorial platform is called Applied Intelligence; nav says Writing.
- Management & Careers remains discoverable and subordinate to the main positioning.
- INFERENCE remains a distinct product pathway and rights-gated.
- Services are not promoted as an agency offer without proof and scope.

### Evidence
- Every homepage metric has a source, definition and date.
- Every project has a clear maturity label.
- Employer/client claims are permissioned and confidentiality-safe.
- Research items link to primary publication records.
- Project-card contribution wording is precise.

### Design and engineering
- Kintsugi evolves rather than disappears.
- Existing design tokens, fonts, themes and performance rules are respected.
- No horizontal scroll at 320px; touch targets at least 44px.
- Reduced motion and keyboard access work.
- No new heavy runtime or unnecessary dependency.
- Existing routes, content automation and deployment contracts remain intact.

## 4. Explicit no-touch list

- DNS records and Spaceship nameservers.
- GitHub Pages custom-domain setting.
- Canonical domain, redirects and CNAME.
- Production site code on `main`.
- Notion databases, Google Sheets schemas and Apps Script.
- Scheduled Gemini tasks, GitHub Actions workflow contracts and secrets.
- Newsletter provider, subscriber data and email sending.
- Payment/checkout or INFERENCE monetisation.
- Public copy and social handles.

## 5. Handoff checklist

- [ ] Evidence backlog resolved.
- [ ] Hero and project copy approved.
- [ ] One featured article chosen.
- [ ] Visual direction selected.
- [ ] Desktop/mobile wireframes approved.
- [ ] Route and automation compatibility reviewed.
- [ ] Feature branch created.
- [ ] Build and regression tests pass.
- [ ] PR includes before/after screenshots and test evidence.
- [ ] Owner explicitly approves merge and release.
