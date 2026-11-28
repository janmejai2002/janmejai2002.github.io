# INFERENCE HQ — Risk Register

| ID | Risk | Severity | Mitigation / gate | Status |
|---|---|---|---|---|
| R-01 | Paid manuscript remains in a public repository | Critical | Co-author-approved private migration, allowlisted free sync, public-build leak tests, backup and rollback | Open |
| R-02 | Existing licence metadata says free to share with attribution / not for sale | Critical | Establish rights and replace/clarify licence only with authority of all rights holders and counsel | Open |
| R-03 | Repository privacy cannot retract existing forks, clones or downloads | High | Inventory forks/releases/history; assume copies may persist; consider legal notice and versioned commercial edition | Open |
| R-04 | No automated payment/fulfilment backend identified | Critical | Provider approval, verified webhooks, idempotent order state machine, staging E2E tests | Open |
| R-05 | Co-author commercial terms not yet documented as signed agreement | Critical | Execute agreement before sales, migration or licensing representations | Open |
| R-06 | Legal, tax, GST/export and refund treatment unverified | High | Indian CA and legal review; provider underwriting; accurate policies and invoices | Open |
| R-07 | Public build could accidentally include paid content after repo split | Critical | Allowlist-only sync; CI denylist/content classification; inspect generated artifact | Open |
| R-08 | Payment webhooks may be forged, replayed or duplicated | High | Signature verification on raw body, timestamp/replay controls, idempotency keys, event ledger | Open |
| R-09 | Private download links or reader entitlements may be shared/abused | High | Short-lived signed URLs, buyer watermarking, entitlement checks, rate limits and support recovery | Open |
| R-10 | Strategy docs and code have drifted on pricing/analytics | Medium | HQ decision log and source-of-truth catalogue; scheduled documentation reconciliation | Open |
| R-11 | Lead capture/consent and nurture are not verified | High | Audit live forms; explicit consent, unsubscribe, retention and deliverability tests | Open |
| R-12 | Custom-domain migration may disrupt SEO or checkout return URLs | Medium | Route inventory, canonical/redirect plan, staging validation and Search Console monitoring | Open |
| R-13 | Single-person operational dependency for support, fulfilment and content updates | Medium | Runbooks, access recovery, backup owner and documented incident procedure | Open |

## Stop-ship conditions

Any unresolved R-01, R-02, R-04, R-05 or R-07 blocks public paid launch. R-06 blocks provider activation until reviewed. Do not treat a successful payment redirect as proof of payment; only a verified provider event may grant entitlement.
