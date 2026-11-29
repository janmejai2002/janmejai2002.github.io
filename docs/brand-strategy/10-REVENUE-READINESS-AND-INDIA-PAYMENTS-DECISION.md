# Revenue Readiness, Checkout Audit & India-Based Payments Decision

**Status:** Research and source-code audit; no payment provider account connected and no website checkout changed.  
**Prepared:** 29 November 2026.  
**Reviewed site:** `main` at the public GitHub repository.  
**Purpose:** Separate service enquiries, manual invoicing and self-serve digital products so the site makes only promises that the current systems can fulfil.

> This is not tax, legal, accounting or payment-provider eligibility advice. Provider approval and tax treatment depend on the actual person/entity, activity, buyers, product, state, bank and transaction facts. Do not invent a company, GSTIN, IEC, address, business category or payout account.

## 1. Executive finding — live catalogue is inquiry-led, not checkout-enabled

The main branch's `site/src/data/products.ts` has product catalogue entries, INR/USD labels, prices, FAQ copy and CTA helper functions. However:
- the `CHECKOUT_URLS` map currently points the listed product identifiers to `mailto:` enquiry links;
- `getProductCheckoutUrl()` simply returns those mapped URLs;
- `site/src/data/inference.ts` has mailto targets for INR/USD tiers and comments that the Razorpay / global merchant-of-record URLs should be replaced with live links at launch;
- `getAdvisoryPackageHref()` creates a prefilled mailto enquiry, which is an appropriate route for a bespoke service but is not payment processing;
- no payment gateway SDK / API integration or live Payment Link / MoR URL was established by this source review.

Therefore the current website is a **catalogue + enquiry funnel**. It does not presently collect payments online through the listed product CTAs. A visible price is not a payment flow, successful transaction, tax invoice, digital entitlement or fulfilled purchase.

## 2. Material public-copy contradiction

The Products page FAQ asks “How do India (INR) and Global (USD) checkouts work?” and states:

> “Domestic Indian buyers check out in INR (supporting UPI, cards, and GST-compliant institutional invoices via Razorpay or direct invoice). International buyers pay in USD through Merchant-of-Record rails that handle VAT and sales-tax compliance automatically.”

This statement is inconsistent with the current `mailto:` CTA routing. The page implies a live, configured payment and tax workflow which the inspected source code does not implement.

Other FAQ copy says campus 50-seat / 200-seat packs combine INFERENCE with the B-School dossier and corporate workshops include INFERENCE cohort licences. Those statements are also rights-gated because the INFERENCE source metadata says “Free to share with attribution. Not for sale,” there is no root LICENSE file in the inspected repository and no signed co-author licence was identified.

### Recommended correction (draft only — not published)

Replace the generic INR/USD checkout FAQ with:

**How do I enquire about a product or engagement?**

“Choose the relevant option and send an enquiry. We’ll confirm availability, scope, final price, delivery method, payment options and any applicable taxes before accepting an order. Online card and UPI checkout is not currently enabled on this site.”

For the INFERENCE entry specifically, do not invite paid orders or imply licensing is available until the co-author rights issue is resolved. Keep any public description of free reading access accurate and do not describe paid tiers as available fulfilment.

For bespoke advisory packages, keep “Request a scope discussion” / “Enquire about this engagement”. A mailto enquiry is appropriate if the address is monitored and the response process is defined.

## 3. Segment the revenue model by transaction type

| Revenue stream | Current site mechanism | Appropriate near-term route | What must be true before activation |
|---|---|---|---|
| MCP & Integration Sprint | Mailto enquiry | Discovery → scoped proposal / SOW → invoice / payment link | Actual provider account approval, exact contracting party, bank settlement, scope, IP, security and tax treatment |
| Agentic Workflow Sprint | Mailto enquiry | Discovery → baseline → scoped SOW → invoice / payment link | Same as above; define workflow autonomy and client controls |
| AI Evaluation / Red Team | Mailto enquiry | Scope discussion → NDA / rules of engagement → SOW → invoice | Written testing authorisation, permitted environment, data controls, liability, scope, payment setup |
| Strategy / Advisory | Enquiry | Fixed-scope memo / advisory SOW → invoice | Legal contracting party, scope and tax review |
| Workshops | Enquiry | Institutional proposal / PO / invoice | Actual deliverable and capacity; remove INFERENCE cohort material until rights clear |
| B-School AI & Business Interview Dossier | Product price and enquiry route | Hold self-serve checkout; validate content rights, completeness, fulfilment and support | Confirm rights to source excerpts, archive, curation, notes, data and derivative content; functioning delivery / refund workflow |
| Enterprise AI Claims & Autopsy Pack | Product price and enquiry route | Pilot as a scoped paid research deliverable only after rights / methodology review | Evidence, update policy, content licence, delivery system and claim substantiation |
| INFERENCE | Priced tiers and mailto enquiry | No new paid sale / fulfilment promise until written co-author licence and legal review | Rights, licence URL, authorship/contributions, third-party assets, permitted paid distribution, payment and fulfilment |
| Cordis | MIT-licensed open-source package / GitHub Action | Open-source adoption; later paid implementation / assurance service after security remediation | Current Action and CI workflow security review, release/version consistency, reproducible evidence and clear service boundaries |

Do not create a HubSpot Deal for a reader, subscriber or casual product-page visitor. A real enquiry can become a Deal only when there is a genuine commercial opportunity and next action. Use the completed Service line property and Applied AI Services pipeline.

## 4. India payment-provider research (29 Nov 2026)

### A. Razorpay — best first evaluation for domestic services and INR

Razorpay publishes a specific freelancer / individual route for consultants, teachers and other professionals and advertises Payment Links for taking payments from customers without building an online checkout. It also says individual / unregistered applicants can be reviewed subject to the actual KYC and business category, rather than making incorporation or GSTIN a blanket prerequisite.

Relevant first-party references:
- [Razorpay freelancer / individual payments](https://razorpay.com/freelancer-individual-business/)
- [Razorpay KYC and document checklist](https://razorpay.com/blog/minimum-documents-payment-gateway-onboarding-india/)
- [Razorpay Payment Links and international payments information](https://razorpay.com/accept-international-payments/)
- [Razorpay payment-link setup documentation](https://razorpay.com/docs/payments/payment-links/)

**Fit:** domestic Indian one-off services after actual account approval; Payment Links can be created after a proposal is agreed rather than building a custom checkout. A future product page could link to a verified Payment Link only after the exact product/price, refund policy and fulfilment are ready.

**Constraints:** provider KYC and category approval still apply. International payment acceptance is a separate activation with its own eligible business / individual methods, purpose code and documentation. Do not assume that domestic UPI activation automatically enables overseas card or USD settlement. Do not claim GST-compliant invoicing unless the contracting supplier is appropriately registered and has a valid process. “No GST required by the gateway” is not the same as “no statutory GST obligation”.

### B. Stripe India — do not use as the base-case plan

Stripe's official help pages state:
- new Stripe accounts in India are invite-only;
- only a selected set of businesses are currently supported, with a focus on international expansion;
- for India Stripe accounts, Stripe's international payments guidance says a valid IEC is required, the account must be active, and individuals cannot accept international payments.

Sources:
- [Stripe India invite-only policy](https://support.stripe.com/questions/moving-to-invite-only-in-india)
- [Stripe India international payment conditions](https://support.stripe.com/questions/accepting-international-payments-from-stripe-accounts-in-india)

**Fit:** contingent on invitation and business eligibility; not a dependable launch assumption. Do not choose Substack paid subscriptions or a product build that depends on a new Stripe India account being available.

### C. Dodo Payments — potential digital-goods MoR only, not consulting

Dodo's own Merchant Acceptance Policy describes itself as a Merchant of Record for digital-first products and welcomes SaaS / AI products, digital goods, templates, plugins and apps. It explicitly prohibits manual digital services where the value is predominantly human labour (including consulting, custom development, coaching and freelancing). It lists e-books and written digital publications as a category that often requires review. Its merchant-acceptance country policy lists India and says individual eligibility is determined by the country issuing the government ID used for verification.

Sources:
- [Dodo Merchant Acceptance Policy](https://docs.dodopayments.com/miscellaneous/merchant-acceptance)
- [Dodo eligible merchant countries](https://docs.dodopayments.com/miscellaneous/accepted-countries-and-territories)

**Fit:** could be evaluated for a future genuinely digital product (not a bespoke service), after rights, content value and fulfilment are clear and Dodo has confirmed the exact product category.

**Not suitable:** MCP implementation, agentic workflow consulting, red-team advisory or custom research work whose value is predominantly human services. Do not repackage a consulting engagement as a digital product to evade policy. Do not submit INFERENCE while its “Not for sale” licence declaration remains unresolved.

### D. Paddle — software / app option, not pure consulting

Paddle says it works with software businesses anywhere except the unsupported-country list; India is not on that list. Its acceptable-use policy prohibits human services not related to a software offering, including pure consulting/advisory. Paddle charges 5% + $0.50 per checkout transaction on its public pay-as-you-go pricing.

Sources:
- [Paddle supported countries](https://www.paddle.com/help/start/intro-to-paddle/which-countries-are-supported-by-paddle)
- [Paddle Acceptable Use Policy](https://www.paddle.com/help/start/intro-to-paddle/what-am-i-not-allowed-to-sell-on-paddle)
- [Paddle pricing](https://www.paddle.com/pricing)

**Fit:** worth evaluating only if Cordis becomes a clearly defined software product / SaaS offer and the seller passes account verification. Do not assume that an open-source MIT-licensed CLI automatically qualifies as a paid software product, or that a service wrapped around it can be charged through Paddle. Ask Paddle to confirm the exact commercial model before building integration.

### E. Avoid new Lemon Squeezy integration

Lemon Squeezy announced on 16 November 2026 that it had closed new store signups and will stop processing payments on **31 March 2027**. It is not an option for a new build.

Sources:
- [Lemon Squeezy wind-down announcement](https://www.lemonsqueezy.com/blog/saying-goodbye-to-lemon-squeezy)
- [Lemon Squeezy migration timeline](https://docs.lemonsqueezy.com/migration)

## 5. Recommended payment architecture

Do not try to force all revenue into one provider. Use separate rails by transaction category.

1. **Bespoke services (near term):** manually quote and contract; then invoice / payment link through an approved Indian provider. For domestic work, evaluate Razorpay's freelancer/individual route first. For international services, confirm the actual eligibility and purpose-code route with the provider and a CA/bank before offering a payment method.
2. **Digital products (later):** use a MoR only for products that the provider explicitly accepts and that the owner has the legal right to sell. Dodo is not appropriate for manual consulting; Paddle is software-focused and excludes pure human services.
3. **Newsletter:** keep it free initially; don't launch paid subscriptions until provider and India payout eligibility, tax and fulfilment are confirmed.
4. **INFERENCE:** no payment integration, paid listing CTA, cohort licence or paid fulfilment until written co-author rights and legal review.
5. **Cordis:** open-source adoption first; consider a software-based paid tier only after technical safety, licensing, support, distribution and vendor approval are known. A human-led Code Assurance Review remains a normal service and should use the service invoicing route.

This architecture avoids provider-policy mismatch and reduces the need to create a complicated commerce system before a repeatable product exists.

## 6. GST / invoice governance

The current site statement that all domestic buyers receive “GST-compliant institutional invoices” must not be published as an unconditional promise. GST registration and invoicing obligations depend on the legal person making the supply, supply type, aggregate turnover, place of supply, interstate / export treatment and statutory exceptions. Payment-provider onboarding requirements and tax-law requirements are separate.

Before issuing a tax invoice or representing a price as GST-inclusive / GST-exclusive:
- establish who is the contracting supplier (individual/proprietor/entity);
- ask a Chartered Accountant to assess current GST registration and supply treatment for the actual services / digital products and customer locations;
- establish the correct invoice, receipt, export, LUT / IEC, withholding and accounting process where applicable;
- use only the supplier's accurate legal name, registration number and business details;
- state taxes accurately and only where there is a legal basis.

Do not use an outdated FAQ or the payment gateway's KYC form as tax advice. Do not register a company, GSTIN or foreign entity solely to unlock a checkout provider without professional advice.

## 7. Proposed public catalogue wording

### Product enquiries
“Choose a product or package to enquire. We’ll confirm the final scope, availability, delivery method, payment options and applicable taxes before accepting an order. Online checkout is not currently enabled.”

### Service enquiries
“Tell me about the workflow or AI system you want to build or evaluate. We’ll review fit, define the scope and success criteria, and send a proposal before any work begins.”

### International enquiries
“International engagements are handled by proposal and agreed payment method after country, service scope, invoicing and payment eligibility have been confirmed.”

These are draft copy suggestions only. Do not publish the wording automatically; review it alongside the rights-gated products and the actual enquiry address.

## 8. Next actions in dependency order

| Order | Task | Owner / dependency | State |
|---:|---|---|---|
| 1 | Correct the inaccurate checkout FAQ and remove unsupported claims about working Razorpay / MoR checkout | Owner approval for a small public-copy PR | Blocked pending release approval |
| 2 | Separate bespoke-service enquiry CTAs from self-serve product CTAs in the content model | Engineering PR after CTA taxonomy is approved | Not implemented |
| 3 | Confirm contracting supplier identity and invoicing / GST treatment with a CA | Owner + professional accountant | Pending |
| 4 | Evaluate Razorpay individual/freelancer KYC for domestic INR Payment Links | Owner account application / KYC | Not started |
| 5 | Confirm provider path for international service invoices | Provider + bank/CA + exact business status | Pending |
| 6 | Review each digital SKU's ownership, content rights, value, fulfilment, refund/support and update obligations | Product owner / co-authors / legal review as relevant | Pending |
| 7 | Ask Dodo / Paddle to approve the precise product model before engineering integration | Only after item 6 is cleared | Deferred |
| 8 | Build product checkout and entitlement automation only once a provider account, product status and fulfilment process are approved | Engineering | Deferred |
| 9 | Add payment reconciliation and HubSpot Deal/payment status process | After the provider integration and the first genuine transaction | Deferred |

No payment account, bank account, GST, IEC, invoice, checkout link, API credential, product licence, or website payment route was created or changed in this research pass.

## 9. Implementation follow-through — 29 November 2026

A separate reviewable source-code PR has been opened:
- [PR #18 — label product actions as enquiries until checkout is live](https://github.com/janmejai2002/janmejai2002.github.io/pull/18)
- Branch: `fix/product-enquiry-not-checkout`
- Scope: align the product catalogue copy, CTA semantics, data model and structured metadata with email-based enquiry routing; remove unsupported claims about live payment rails, GST-compliant invoicing and INFERENCE bundled licences; add a commerce guard to the production build.
- Verification workflow: `.github/workflows/site-check.yml`, read-only `contents: read`, pull-request-only, no deployment.

The PR is separate from this documentation branch and remains unmerged. Its final-head GitHub Actions run (#2) passed on 29 November 2026: commerce guard, 17 harness tests, 169-page Astro build, build/design assertions and generated-file checks. It does not create payment links, change prices, alter the dedicated INFERENCE product page, or resolve the co-author licence. Merge only after the full quality-gate run on its final head is successful and the owner reviews the diff.
