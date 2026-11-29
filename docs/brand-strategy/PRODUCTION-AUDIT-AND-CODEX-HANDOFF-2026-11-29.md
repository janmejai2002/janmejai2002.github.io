# Production Audit & Codex Handoff — 29 November 2026

**Repository:** `janmejai2002/janmejai2002.github.io`  
**Audited base:** `main` at `b7bd7594c51ac26d7bc000b83adc9410eb056f72`  
**Scope:** Read-only production/repository audit and implementation handoff.  
**Status:** Documentation only. No production code, DNS, GitHub Pages settings, payment settings, Notion records or merchant configuration changed.

> This document records evidence available from GitHub and public pages on 29 November 2026. It is not authorisation to deploy, change DNS, change merchant settings, enable checkout, alter public pricing or commercialise INFERENCE.

## 1. Repository identity — confirmed

The correct website repository is **`janmejai2002/janmejai2002.github.io`**, not `janmejai2002/inference-compendium`.

Evidence:
- Repository is public, Astro, default branch `main`, GitHub Pages enabled.
- PR #17 is in this repository and merged to `main`.
- PR #18 is in this repository and merged to `main`.
- Site source and deployment workflow live under `site/` and `.github/workflows/`.

Links:
- Repository: https://github.com/janmejai2002/janmejai2002.github.io
- PR #17: https://github.com/janmejai2002/janmejai2002.github.io/pull/17
- PR #18: https://github.com/janmejai2002/janmejai2002.github.io/pull/18

## 2. Deployment evidence — successful

PR #17 merge commit:
`b7bd7594c51ac26d7bc000b83adc9410eb056f72`

GitHub Actions run **Deploy to GitHub Pages**:
- Run: https://github.com/janmejai2002/janmejai2002.github.io/actions/runs/46217594635
- Trigger: push to `main`
- Head SHA: exact PR #17 merge commit above
- Build job: success
- Deploy job: success
- Close-loop job: success
- IndexNow job: success

The deploy job completed successfully. This establishes that GitHub Pages deployment workflow execution succeeded for the merge commit; it does not, by itself, establish that every live route, asset, browser interaction, custom domain or checkout flow is correct.

PR #18's PR-only validation:
- Run: https://github.com/janmejai2002/janmejai2002.github.io/actions/runs/46217150873
- Commerce guard and existing 17 regression tests passed.
- Astro built 169 pages.
- Build/design/generated-file checks passed.
- PR #18 itself does not deploy; the later Pages run above deployed the subsequent main merge commit.

## 3. PR #18 product-catalogue correction — merged, with a remaining separate product-page review

PR #18 title: `fix(site): label product actions as enquiries until checkout is live`.

The merged PR:
- Renamed catalogue checkout concepts to enquiry concepts.
- Replaced purchase/order labels and email templates with enquiry/availability language.
- Added a visible notice that prices are indicative and online payment is not enabled.
- Removed unsupported payment-provider and Merchant-of-Record claims from catalogue FAQs.
- Removed schema.org `Offer` / `InStock` claims from the enquiry-only catalogue.
- Reclassified CTA analytics from checkout to inquiry.
- Added a commerce-copy guard to the build.

**Important scope boundary:** PR #18 explicitly did not change the dedicated INFERENCE product page. Therefore do not infer that every INFERENCE CTA or claim was corrected by PR #18.

### Live INFERENCE page observation

Public page inspected:
https://janmejai2002.github.io/inference/

The page currently renders SKU prices and CTA labels including “Get the 2027 Edition”; the linked product actions are email enquiries, not an online checkout. The source `site/src/data/inference.ts` defines the INFERENCE CTA destinations as `mailto:` URLs, including the Full Edition USD enquiry at **US$49**.

The page also displays:
- A 7-day evidence-first refund guarantee.
- A 14-day 100% upgrade-credit statement.
- Delivery/access promises including PDF, private web reader and updates.
- Campus pricing and licensing statements.

These statements need a **human commercial/IP review** before checkout activation. Do not rewrite or remove them automatically. Reconcile each promise against actual fulfilment capability, co-author approval, content licence and refund process. The existing INFERENCE source metadata/licence conflict and co-author rights gate remain blocking issues in `docs/inference-hq/ROADMAP.md`.

Suggested Codex task: inspect the dedicated INFERENCE page and every CTA/FAQ/price/refund/licence statement; produce a claim-to-evidence matrix and a proposed copy diff only. Keep checkout disabled and preserve current content pending owner/co-author approval.

## 4. Domain migration — design exists; no cutover has occurred

Current public host observed:
`https://janmejai2002.github.io/`

Proposed domain:
`https://janmejai.in`

Existing runbook:
`docs/brand-strategy/JANMEJAI-IN-MIGRATION-RUNBOOK.md`

Important source findings:
- `site/astro.config.mjs` still sets `site: 'https://janmejai2002.github.io'`.
- `site/src/pages/llms.txt.ts` has a separately hardcoded site origin.
- `site/public/robots.txt` has a hardcoded sitemap origin.
- `.github/workflows/deploy.yml` hardcodes the old origin in IndexNow URL construction.
- `site/src/components/SEO.astro` derives canonical/OG/JSON-LD URLs from Astro's configured site; verify rather than rewrite unnecessarily.
- RSS and sitemap generation are tied to Astro site context/configuration.

The runbook records that this project uses a custom GitHub Actions Pages workflow. Follow its documented repository Pages setting and GitHub-generated domain-verification TXT process; do not assume a committed CNAME file alone configures a custom Actions deployment.

**Do not make DNS or GitHub Pages setting changes in this Codex task.** First obtain a read-only Spaceship DNS baseline and exact GitHub-generated TXT verification value. Preserve MX, SPF, DKIM, DMARC, CAA and unrelated records. Any DNS change requires a record-level before/after diff, rollback value and separate explicit owner approval.

## 5. Notion publishing workflow — failure requires diagnosis

A scheduled `Publish from Notion` run failed on the same merge SHA:
- Run: https://github.com/janmejai2002/janmejai2002.github.io/actions/runs/46218708283
- Event: schedule
- Conclusion: failure
- Head SHA: `b7bd7594c51ac26d7bc000b83adc9410eb056f72`

The available Actions jobs endpoint returned zero jobs for this run, so the failure cause is **not established** by this audit. Do not assume it is a Notion token issue, article build failure or production deployment failure. Inspect the run's annotations/logs in GitHub Actions and classify the failure before changing workflow logic or secrets.

The separate Pages deployment's `close-loop` job succeeded. That does not prove the scheduled publisher workflow is healthy.

## 6. Codex work queue — recommended order

### P0 — reproduce and verify the deployed baseline (read-only)
1. Read `AGENTS.md`, `docs/AGY-HANDOFF.md`, `docs/brand-strategy/CODING-AGENT-HANDOFF.md`, `docs/brand-strategy/JANMEJAI-IN-MIGRATION-RUNBOOK.md`, and `docs/inference-hq/ROADMAP.md`.
2. Confirm current `main` SHA before any work.
3. Reproduce the documented Node 22 / npm-lockfile build from `site/`; run the repository's documented checks without changing generated files.
4. Capture route/status smoke tests for `/`, `/inference/`, `/inference/campus/`, `/about/`, `/blog/`, `/news/`, `/rss.xml`, `/robots.txt`, `/sitemap-index.xml`, and `/llms.txt`.
5. Check representative static assets, mobile viewport rendering, internal links, console/network errors and canonical metadata.
6. Compare public output with the exact deployed commit and record any cache/crawl discrepancy.

**Acceptance:** reproducible report with commit SHA, commands, exit codes, route results and limitations. No code changes.

### P0 — diagnose scheduled publisher failure
1. Inspect run `46218708283` details, annotations and logs.
2. Identify whether the workflow failed before job creation, during checkout/install, Notion API access, article generation, build/quarantine or GitHub write/dispatch.
3. Determine whether the failure is transient or reproducible.
4. Propose the smallest safe fix and tests; do not modify secrets or re-run until the cause and intended action are clear.

**Acceptance:** root cause supported by log evidence, or explicitly marked unresolved if logs are unavailable. No speculative secret rotation.

### P1 — dedicated INFERENCE page commercial-claim audit
1. Trace every visible price, CTA, refund promise, upgrade credit, private-reader promise, update promise and campus licence claim to source and actual fulfilment.
2. Verify the current `mailto:` routing and analytics semantics.
3. Reconcile with `docs/inference-hq/ROADMAP.md`, `docs/brand-strategy/10-REVENUE-READINESS-AND-INDIA-PAYMENTS-DECISION.md`, source `book.yml`, and written co-author permission.
4. Produce a claim/evidence/status matrix and proposed copy changes.
5. Keep all payment CTAs enquiry-only until written rights, provider eligibility, fulfilment and legal gates are passed.

**Acceptance:** no unsupported checkout, refund, tax, licensing or delivery claims; changes remain proposed pending owner/co-author approval.

### P1 — custom-domain migration readiness
1. Re-read the existing migration runbook.
2. Perform source-wide search for `janmejai2002.github.io` and inventory every occurrence by purpose.
3. Check GitHub Pages settings and deployment custom-domain state read-only where available.
4. Obtain a read-only DNS zone baseline from Spaceship; do not request write permission.
5. Prepare a record-level DNS diff and rollback plan only after the baseline is known.
6. Prepare a separate source-change PR only after the owner approves the migration implementation.

**Acceptance:** complete inventory, exact verified TXT instruction, DNS baseline, route/redirect plan and rollback. No DNS, Pages setting or production source changes.

### P2 — commerce integration design (not implementation)
Keep provider status explicit:
- Razorpay merchant account/KYC approval: owner-reported approved.
- Razorpay international payment activation: unverified; screenshot showed a ₹5,00,000 international transaction limit, which is not proof of activation.
- Paytm Business product/feature activation: unknown.
- Digital-publication business-category acceptance: unverified.
- No live payment API, payment link, webhook, order database or fulfilment system is authorised.

Codex may prepare a provider-neutral checkout threat model and sandbox architecture only after rights, seller identity, tax, product terms and provider eligibility are reconciled. Never put merchant secrets in Git, prompts or this report.

## 7. Non-negotiable constraints

- Documentation and read-only investigation first.
- No production source/config changes, deployment, DNS edits, Pages custom-domain changes, merchant-dashboard changes or live transactions.
- No changes to pricing, refund terms, public claims, product licences or INFERENCE rights.
- No changes to Notion, HubSpot, newsletter providers, analytics IDs, search properties or email settings.
- Do not commit secrets, tokens, customer data, registrant contact details or payment information.
- Preserve existing editorial approval gates and all `AGENTS.md` invariants.
- Every implementation proposal must include tests, acceptance criteria, rollback and explicit approval gates.

## 8. Audit limitations

This is a connector/API and public-page audit, not a full browser QA session. The audit did not:
- inspect the owner's private GitHub Pages settings UI;
- inspect Spaceship account/DNS records;
- access private Notion data or merchant dashboards;
- complete real payment, email-delivery or customer fulfilment tests;
- verify every page at desktop/mobile breakpoints;
- establish the root cause of the scheduled publisher failure.

Record these as open verification items rather than treating them as passed.
