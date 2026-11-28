# INFERENCE HQ — Initial Repository Audit

**Audit type:** Source-level inspection via connected GitHub integration  
**Audit date:** 2026-11-29  
**Production repository:** `janmejai2002/janmejai2002.github.io`  
**Publishing repository:** `janmejai2002/inference-compendium`  
**Production baseline commit inspected:** `0b0dd6b15f7e1f74fd344524ab60ddd60b65d537`

## Scope actually inspected

Inspected repository tree, Astro configuration, deployment workflow, key INFERENCE storefront and data files, free reader/glossary/campus routes, product catalogue, advisory/product pages, strategy documents, test source and publishing repository metadata/book configuration.

This is not yet a reproducible local build, full security audit, full source-history audit, or live-browser/payment-provider verification. Those are explicit HQ-01 tasks.

## Architecture observed

- Astro 5 static site is built from `site/` and deployed to GitHub Pages.
- Main site repository: `janmejai2002/janmejai2002.github.io`.
- Separate publishing repository: `janmejai2002/inference-compendium`.
- INFERENCE public routes include storefront, free reader, glossary and campus licensing.
- The current storefront is static and has no identified production order-processing backend in the inspected repository.

## Findings

### Critical — public paid-source exposure
The publishing repository is public and contains the full manuscript source. The inspected `book.yml` states: "Free to share with attribution. Not for sale." This conflicts with the intended commercial sale and must be resolved with the co-authors and rights holder(s). Private migration is approved in principle but not executed. Repository privacy alone cannot recall existing forks, clones, downloads, caches or releases.

### Critical — checkout is not live
The inspected `site/src/data/inference.ts` uses mailto destinations as checkout placeholders. The current storefront therefore routes purchase intent to email rather than an automated payment flow. No production webhook, order ledger, automated paid fulfilment or refund workflow was identified in the inspected scope.

### High — legal/policy readiness
The inspected page inventory did not show dedicated terms, privacy, refund or digital-delivery routes. Verify the complete current route tree and any externally hosted policies before treating this as definitive. Policy and tax readiness must be reviewed by qualified professionals.

### High — lead capture
No working on-site subscriber capture and nurture implementation was identified in the inspected scope. Recheck all components, third-party embeds and live pages during HQ-01 before finalising this finding.

### High — analytics documentation drift
The strategy documents contain statements about duplicate Clarity injection and event counts that do not fully align with the inspected later code/commit history. Current analytics configuration, event delivery and live dashboard must be tested rather than inferred from old documentation.

### Medium — catalogue consistency
The inspected INFERENCE source defines current prices: ₹499/$19 domain track, ₹1,999/$49 Full Edition and ₹3,499/$79 Placement Accelerator. Older strategy documents contain different price proposals. The user's confirmed US$49 Full Edition price is now recorded in the HQ decision log. Other prices remain subject to approval.

## Existing strengths to preserve

- Astro static publishing architecture and GitHub Pages deployment.
- Separate storefront, free reader, glossary and campus landing page.
- Existing regression test source for 36 units, free/paid split, glossary mapping, SKU pricing and editorial voice.
- Existing product and advisory catalogue.
- Existing build/design checks and publishing automation.

## Verification limitations

Not yet performed:
- Local install, build, unit tests, harness and design checks.
- Live route crawl, HTTP status checks, canonical/structured data validation.
- Lighthouse/performance/accessibility testing.
- Dependency and secret scanning, permission review, webhook threat model.
- Full git-history/fork/release/assets review of public compendium.
- Actual Umami/Clarity dashboard and event verification.
- Payment provider onboarding or live transaction tests.

## Audit conclusion

The product and acquisition surface are materially more developed than the commerce and rights-control layers. The first blockers are rights/licence alignment and migration planning, followed by legal/provider readiness. Do not activate payment or run paid acquisition until the release gates in `ROADMAP.md` are met.


## HQ-01 verification update

### Reproducible build/test attempt
- The CI build contract is documented in `site/package.json`: `npm run build` runs the test-crew script, Node regression tests, Astro production build, post-build assertions, design checks and generated-harness consistency checks.
- GitHub Actions deployment uses Node 22, `npm ci`, then `npm run build` from `site/`; deploy runs only after build succeeds.
- A local clone/build was attempted from the audit environment but failed before checkout because outbound DNS/network access to `github.com` was unavailable. Therefore no local tests or build have been executed in this pass.
- The inspected baseline commit's combined status endpoint returned no status entries and the commit workflow-run lookup returned no runs. This is not evidence of a passing CI build; CI status remains unverified.

### Additional source-level observations
- Astro canonical site origin is `https://janmejai2002.github.io`; the site is configured as a GitHub Pages user site (root path, no project base path).
- Sitemap generation is configured through `@astrojs/sitemap`; the sitemap excludes `/status/` and adds last-modified metadata for blog/news routes.
- `SEO.astro` conditionally loads Umami Cloud and Microsoft Clarity in production when their IDs are configured. Actual runtime IDs, consent posture, dashboard receipt and event firing remain to be verified.
- `SEO.astro` emits canonical, Open Graph, Twitter card and JSON-LD metadata.
- `site/package.json` defines a compact direct dependency set and a lockfile; CI pins Node 22 but the local runtime has not been tested.
- The deployment workflow also has non-blocking IndexNow and Notion close-loop jobs after deployment.

### Current HQ-01 disposition
**Partially complete — source review only.** The build/test gate is understood, but execution and live-site verification remain blocked by the unavailable network in this environment. Do not mark HQ-01 complete until a reproducible CI run or local run is inspected and the public routes are checked.
