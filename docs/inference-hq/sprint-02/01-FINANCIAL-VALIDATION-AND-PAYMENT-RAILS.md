# INFERENCE HQ Sprint 02 — Financial validation & payment rails

**Status:** Research memo; not a provider selection or legal/tax opinion  
**Research date:** 29 November 2026  
**Scope:** Validate payment-fee assumptions, global seller constraints, and the inputs required to make the financial workbook decision-grade.

## 1. Executive recommendation

Use a two-rail evaluation, not a premature one-provider commitment:

1. **India domestic checkout:** evaluate Razorpay first for INR and UPI. Its published pricing currently shows a 2.15% platform fee plus GST on the pricing page; other official Razorpay pages and FAQs still describe a 2% standard fee, so the exact rate and instrument-specific pricing must be confirmed in the account offer/contract before it is hard-coded.
2. **Global digital products:** run onboarding checks with both Dodo Payments and Paddle. Dodo publishes 4% + US$0.40 base pricing, with a separate India INR rate of 4% + US$0.15 plus international-payment fees; digital delivery and storefront features can add further charges. Paddle publishes 5% + US$0.50 per checkout transaction and acts as Merchant of Record. Obtain a written quote for the actual INFERENCE product mix and Indian seller entity before selecting.
3. **Do not plan around Lemon Squeezy for a new account.** It stopped accepting new sign-ups on 16 November 2026 and says it will stop processing transactions on 31 March 2027.
4. **Do not assume Stripe India self-serve onboarding.** New Indian Stripe accounts are invite-only. International payments require an eligible business entity and export onboarding; an individual cannot enable international payments under the published India guidance.

The lowest headline fee is not automatically the lowest total cost. Compare settlement, FX, chargebacks, tax treatment, payout fees, digital delivery, support, refund handling and payment success—not just the transaction percentage.

## 2. Provider comparison

| Provider | Published pricing / constraint | INFERENCE assessment | Decision |
|---|---|---|---|
| Razorpay | Pricing page currently shows 2.15% + GST; official UPI page describes a 2% standard platform fee and zero UPI MDR, while also saying platform fee applies. | Strong candidate for Indian INR/UPI checkout. Pricing page/offer inconsistency means quote/account dashboard governs. Not a global Merchant of Record substitute. | Request written pricing for UPI, domestic cards, international cards, refunds, settlement and Payment Links/Pages. |
| Dodo Payments | 4% + $0.40 standard; India INR line shows 4% + $0.15 plus international-payment fees. Additional fees can apply to PayPal, subscriptions, digital product delivery, storefront, etc. | Potential single global MoR rail with India-local methods; published pricing is more layered than headline rate. Verify India merchant onboarding, product acceptance, payout currency and total effective fee. | Shortlist for onboarding/quote; do not assume optional delivery charges are included in base. |
| Paddle | 5% + $0.50 per checkout transaction; acts as Merchant of Record and handles sales-tax/VAT collection/remittance for its transactions. | Strong global MoR comparison candidate for digital goods. Seller country and product acceptance still subject to its underwriting and supported-country rules. | Request approval for Indian business entity, ebook/compendium product and payout route. |
| Lemon Squeezy | 5% + $0.50 base with additional fees in some cases; no new sign-ups from 16 Nov 2026; processing ends 31 Mar 2027. | Not suitable for a new implementation now. | Exclude from new-provider shortlist. |
| Stripe India | Invite-only for new India accounts. International acceptance requires eligible entity/business and export onboarding; India guidance says individuals cannot accept international payments. | Not a dependable default path until invitation and eligibility are confirmed. | Treat as conditional, not baseline. |

## 3. Source links

- Razorpay pricing: https://razorpay.com/pricing/?preferred-country=IN
- Razorpay UPI pricing: https://razorpay.com/upi-payment-gateway-india/
- Dodo pricing: https://dodopayments.com/pricing.html
- Paddle pricing: https://www.paddle.com/pricing
- Paddle supported supplier countries: https://www.paddle.com/help/start/intro-to-paddle/which-countries-are-supported-by-paddle
- Paddle supported buyer countries: https://developer.paddle.com/concepts/sell/supported-countries-locales/
- Lemon Squeezy migration / closure: https://docs.lemonsqueezy.com/migration
- Lemon Squeezy fee details: https://docs.lemonsqueezy.com/help/getting-started/fees
- Stripe India onboarding: https://support.stripe.com/questions/moving-to-invite-only-in-india
- Stripe India international payments: https://support.stripe.com/questions/accepting-international-payments-from-stripe-accounts-in-india

## 4. Financial workbook corrections required

The Sprint 02 workbook is a planning model. Before using it for decisions:

- Keep the existing 2.36% India fee as a historical planning placeholder only; replace it with the exact Razorpay offer after onboarding. The current Razorpay pricing page indicates 2.15% + GST, which would be 2.537% including 18% GST on the platform fee if that exact rate applies to the transaction. Confirm whether GST on provider fees is input-tax-credit eligible for the seller.
- Do not use Dodo's 4% + $0.40 as a universal global rate. Add international surcharge, payment-method surcharge, optional digital delivery/storefront fees, subscription charges, payout/FX and any tax on provider fees as applicable.
- For Paddle, model 5% + $0.50 as the published baseline, then obtain seller-specific confirmation of any additional charges or exclusions.
- Separate payment-processing cost from provider fee GST, transaction tax collected from the buyer, income tax, and FX conversion. They are different ledger lines.
- Keep refund, chargeback, reserve and payout timing as separate inputs.
- Model INR and USD streams independently until actual settlement FX is available.
- Never apply co-author percentage to gross sales by default. Agreement must define the distributable base, allowable expenses, reserves, refunds/chargebacks, taxes, payout timing, and treatment of advisory revenue.

## 5. Actuals and data access status

No verified transaction ledger, provider settlement statement, refund ledger, analytics export, advertising account data, or signed co-author agreement was available in the inspected project context for this memo. Therefore:

- Actual revenue = **not supplied / not verified**, not zero.
- Actual traffic and conversion = **not supplied / not verified**, not zero.
- Refund/chargeback rates = **not supplied / not verified**.
- CAC and paid acquisition = **not supplied / not verified**.
- Co-author allocation = **not agreed in a signed document**.

Do not infer these from storefront prices, page views, strategy projections or code comments.

## 6. Required owner inputs before provider selection

1. Legal seller entity type and name (individual, sole proprietorship, LLP, company).
2. Whether the seller has GST registration and IEC, where applicable.
3. Which country/currency mix is expected (India, US, UK/EU, rest of world).
4. Whether INFERENCE is sold as PDF/download, private web-reader access, recurring subscription, or a combination.
5. Whether the compendium source and paid deliverables have cleared the co-author/IP/licence review.
6. Whether you prefer the lowest-cost processor with more compliance operations, or a higher-fee MoR that assumes more indirect-tax and buyer-support responsibilities.

## 7. Recommended validation sequence

1. Apply to / request written onboarding confirmation from Razorpay, Dodo and Paddle using the actual seller entity and product description.
2. Get exact fee schedules and settlement examples for a US$49 purchase, an INR 1,999 purchase and a refund/chargeback.
3. Confirm seller-of-record, GST invoicing, export documentation, tax forms, payout currency and settlement timelines with an Indian CA.
4. Select providers only after product rights and co-author agreement are signed.
5. Implement test-mode checkout, webhook signature verification, idempotent order creation, refund handling and protected file delivery.
6. Run end-to-end test purchases before changing production CTAs.

## 8. Scope guardrails

This memo does not select or activate a provider. No checkout links, API keys, DNS, secrets, production code, public prices, repository visibility or payment settings have been changed. Provider pricing and eligibility can change; retain the dated source links and obtain written confirmation before implementation.
