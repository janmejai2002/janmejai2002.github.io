# INFERENCE HQ — Decision Log

This file records explicit decisions. Proposals and unresolved questions belong in the roadmap or risk register, not here.

| ID | Decision | Status | Date | Notes |
|---|---|---|---|---|
| D-001 | Both co-authors intend to commercially sell INFERENCE | Confirmed by user | 2026-11-29 | User reports agreement with Chaitanya. Written agreement still required before sales. |
| D-002 | Migrate paid manuscript/source to a private repository | Approved in principle | 2026-11-29 | Migration design and access/backup/redirect plan must be approved before execution. Public source remains exposed until migration is completed. |
| D-003 | Global Full Edition price remains US$49 | Confirmed | 2026-11-29 | Retain current storefront price. This does not approve all taxes, discounts, fees or other SKU prices. |
| D-004 | No production code/configuration changes during this phase | Confirmed | 2026-11-29 | Documentation-only baseline on a feature branch; no merge/deployment. |
| D-005 | Preserve existing Astro/GitHub Pages publishing architecture unless evidence supports change | Working architectural principle | 2026-11-29 | Commerce services may be separate from the static editorial site. |

## Decisions still required

- Co-author agreement: copyright allocation, commercial licence, revenue waterfall, payout schedule, cost approvals, updates, derivative works, dispute and exit provisions.
- Exact rights/licensing terms and replacement licence metadata for public and private repositories.
- India payment provider selection and account eligibility; global Merchant of Record selection and underwriting.
- Remaining SKU prices, campus price/seat bands, refund/cancellation rules and discount authority.
- Whether paid access is PDF-only, private web reader, or both for each SKU.
- Buyer identity, account/login and customer support model.
- Tax/GST/export classification and invoicing approach, confirmed by an Indian CA.
- Domain and hosting choices for commerce endpoints and private content delivery.
- Analytics consent/privacy and retention policy.

## Decision protocol

Record each accepted decision with an ID, date, owner/approver, rationale, consequences and affected systems. A decision that changes a confirmed item requires an explicit superseding entry; do not silently edit history.


## Decision implementation boundary

The 2026-11-29 approvals are business direction and planning authority only. They do not authorise:
- changing public repository visibility;
- deleting, relicensing or rewriting public manuscript history;
- publishing a replacement copyright/licence notice;
- transferring ownership or assigning rights;
- initiating checkout, collecting payment or delivering paid files.

Those actions require the relevant co-author signatures, counsel review where appropriate, and a separate explicit implementation go-ahead.
