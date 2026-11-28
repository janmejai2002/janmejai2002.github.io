# INFERENCE HQ — Target Architecture (Proposed)

**Status:** Design proposal only; not implemented or approved for production.

## Design goals

- Preserve the static Astro/GitHub Pages editorial site.
- Keep paid source and paid deliverables out of public Git history and build artifacts.
- Keep provider secrets and buyer data out of the public repository.
- Use provider-confirmed payment events as the only source of paid entitlement.
- Minimise recurring cost and operational complexity.
- Support India INR and global USD sales with transparent reconciliation.

## Proposed logical components

1. **Public site (existing):** Astro/GitHub Pages for wAIbi-sabi, public INFERENCE landing pages and explicitly free content.
2. **Private source repository (planned):** canonical paid manuscript, release assets and build inputs; restricted to authorised collaborators.
3. **Allowlisted publishing pipeline (planned):** exports only approved free units/assets into the public site; CI verifies no paid source or release files appear in public output.
4. **Checkout providers (proposed):** Razorpay for India INR; Dodo Payments as global Merchant of Record candidate, with Lemon Squeezy as a possible fallback. Selection is subject to current eligibility, underwriting, fee, payout, tax and contract review.
5. **Commerce API (planned):** Cloudflare Worker or equivalent backend for provider integration and customer operations.
6. **Order/entitlement database (planned):** D1 or equivalent durable store with unique provider event IDs, order IDs, SKU, buyer, amount/currency, payment/refund state, licence and entitlement.
7. **Private asset storage (planned):** R2 or equivalent private object store. No public bucket for paid PDFs.
8. **Delivery (planned):** transactional email provider and short-lived download links; optional gated web reader only where SKU promises require it.
9. **Analytics (existing, needs verification):** Umami and Clarity configuration in the public site; add privacy-aware funnel events after checkout design.

## Payment-to-entitlement invariant

A browser return URL, query parameter, screenshot or client-side event must never grant access. Only a verified, authenticated provider webhook (or a separately reconciled provider API confirmation) can transition an order to paid and create an entitlement. Processing must be idempotent and auditable. Refund/chargeback events must update access according to the published policy.

## Security and reliability requirements

- Verify provider signatures against the raw request body.
- Enforce timestamp tolerance and replay protection where supported.
- Persist provider event IDs and make handlers idempotent.
- Validate SKU, variant, currency and amount against server-side configuration.
- Never trust price, SKU or buyer identity supplied only by the browser.
- Store secrets in the backend provider's secret manager, never Git.
- Keep object storage private; use short-lived signed URLs and rate limits.
- Apply per-buyer watermarking where technically and legally appropriate.
- Minimise buyer data, restrict access, define retention and backup/restore.
- Log state transitions without logging payment credentials or unnecessary personal data.
- Test successful, failed, duplicate, delayed, refunded and disputed payments.

## Open architecture decisions

- Final provider(s), eligibility and payout route.
- D1 versus another database and operational backup strategy.
- PDF-only versus gated reader per SKU.
- Email provider and deliverability setup.
- Customer login, licence recovery and support process.
- Custom domain and API hostname.
- Data retention, privacy notice and analytics consent.

## Explicit exclusions

This document does not authorise repository visibility changes, domain/DNS changes, provider onboarding, secrets creation, production deployment, or any live payment/fulfilment operation.
