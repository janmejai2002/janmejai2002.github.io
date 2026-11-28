# INFERENCE HQ — Roadmap and Deliverables

**Current phase:** 0 — Baseline, rights and migration design  
**Release posture:** Not ready for paid launch  
**Rule:** No production code or configuration changes until the relevant gate is explicitly approved.

## Phase 0 — Baseline and decisions (in progress)

### HQ-01: Complete technical baseline
- [ ] Clone/build the production website using the repository's documented Node version and lockfile.
- [ ] Run the full test, build, design and regression harness; retain logs and environment details.
- [ ] Inspect every INFERENCE route, all payment CTA variants, analytics events and link destinations.
- [ ] Verify live deployed pages against source and record route/status checks.
- [ ] Inspect the full publishing repository licence, history, release assets, branches and GitHub Pages settings.
- [ ] Reconcile stale monetisation/analytics strategy documents against current code.
**Exit:** reproducible baseline report with pass/fail results, gaps and exact commit SHA.

### HQ-02: Co-author rights and commercial agreement
- [ ] Draft agreement for review by both co-authors and qualified counsel.
- [ ] Define ownership/licence of manuscript, figures, brand, derivative works and future editions.
- [ ] Define revenue share, fee/tax/refund/ad-spend waterfall, payout cadence, records and audit rights.
- [ ] Define update obligations, approval rights, pricing/discount authority, withdrawal, buyout and dispute handling.
**Exit:** signed agreement and clear written authority to commercialise and migrate the paid content.

### HQ-03: IP migration plan (design only)
- [ ] Inventory public repo content, history, tags, releases, Pages deployments, forks and external copies.
- [ ] Define private paid-source repository, access roles, backup and recovery.
- [ ] Define public free-edition repository/content sync with allowlist-only publication.
- [ ] Define how public history and cached/forked copies are handled; making a repository private does not retract copies already cloned or downloaded.
- [ ] Define SEO-preserving route and redirect approach for any affected URLs.
- [ ] Define CI checks preventing paid files, PDFs and source assets from entering public builds.
**Exit:** reviewed migration runbook, rollback plan and content classification approved by both co-authors. No migration in Phase 0.

## Phase 1 — Legal, provider and product readiness

### HQ-04: Legal and commercial readiness
- [ ] Draft and review terms, privacy, refund/cancellation and digital-delivery policies.
- [ ] Confirm seller/entity details, tax treatment, invoice requirements and export documentation with an Indian CA/legal adviser.
- [ ] Confirm provider eligibility, restricted-business rules, settlement, dispute and refund processes.
**Exit:** approved policies and provider onboarding readiness.

### HQ-05: SKU and fulfilment specification
- [ ] Confirm deliverables, formats, update period, access duration and support promise for every SKU.
- [ ] Confirmed Full Edition global price: US$49.
- [ ] Validate all INR prices, other USD prices, campus tiers and upgrade-credit terms.
- [ ] Define licence/entitlement matrix and refund/revocation behaviour.
**Exit:** single approved product catalogue and fulfilment specification.

## Phase 2 — Commerce design and implementation (after gates)

### HQ-06: Commerce architecture and threat model
- [ ] Compare Razorpay for India and Dodo Payments as proposed global Merchant of Record; retain Lemon Squeezy as a possible alternative subject to current eligibility and fees.
- [ ] Specify signed webhook verification, idempotency, order state machine, refund events and reconciliation.
- [ ] Specify customer/order/entitlement data model, access controls, retention and backups.
- [ ] Specify private object storage, short-lived download links, watermarking and delivery email.
- [ ] Threat-model forged webhooks, replay, link sharing, enumeration, leaked secrets and accidental public exposure.
**Exit:** reviewed architecture, cost model and threat model.

### HQ-07: Commerce implementation
- [ ] Build isolated backend and staging environment.
- [ ] Implement checkout handoff, webhook verification, idempotent orders and entitlement creation.
- [ ] Implement refund/revocation, receipts, customer support lookup and audit trail.
- [ ] Implement secure fulfilment and private reader only if approved by SKU specification.
**Exit:** automated integration tests and successful end-to-end staging purchases/refunds for each provider and SKU.

## Phase 3 — Acquisition, analytics and launch

### HQ-08: Lead capture and nurture
- [ ] Select a privacy-appropriate email provider and define consent language.
- [ ] Create lead magnet and segmentation; implement confirmation/unsubscribe.
- [ ] Write and test nurture sequence and suppression rules.
**Exit:** verified consent, delivery, unsubscribe and conversion tracking.

### HQ-09: Measurement
- [ ] Define event taxonomy: landing, lead, product view, checkout start, purchase, refund, delivery, activation and upgrade.
- [ ] Verify attribution across blog/news/product routes and checkout return.
- [ ] Create a small weekly funnel/revenue dashboard with bot filtering and privacy controls.
**Exit:** test events reconcile to provider orders and refunds.

### HQ-10: Launch and growth experiments
- [ ] Run closed beta with permissioned feedback and testimonial approvals.
- [ ] Test support, refund and delivery before public launch.
- [ ] Launch organically first; paid acquisition only after conversion and contribution-margin gates are agreed.
**Exit:** launch checklist signed off; first cohort reconciled; support and incident process active.

## Immediate next deliverables

1. Finish HQ-01 with reproducible build/test and live-route verification.
2. Produce HQ-02 co-author agreement issue list and review draft.
3. Produce HQ-03 migration inventory and zero-leakage migration plan.
4. Resolve SKU/fulfilment specification before provider configuration.

## Release gates

No live paid checkout until HQ-02, HQ-03, HQ-04, HQ-05 and HQ-06 are approved. No public launch until HQ-07 through HQ-09 pass staging acceptance and HQ-10 launch checks are signed off.
