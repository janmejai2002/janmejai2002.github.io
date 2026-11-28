# INFERENCE HQ Sprint 01 — Acquisition Funnel

**Status:** Funnel design only; no forms, pixels, email provider or production routes changed.

## 1. Funnel objective

Turn existing wAIbi-sabi attention into permission-based leads, then qualified product purchases or institutional conversations—without weakening the editorial trust of the blog.

The site already has useful discovery surfaces: five blog tracks, a B-school news/interview archive, the INFERENCE storefront and reader, glossary, product catalogue, tracker and prompt-caching calculator. The current source-level audit found product CTA events in the product catalogue, but did not verify a functioning subscriber capture and nurture system.

## 2. Funnel map

`Search / social / referral` → `relevant article or news page` → `contextual sample / lead magnet` → `consented email subscriber` → `segmented nurture` → `product page` → `hosted checkout` → `verified payment` → `secure delivery` → `feedback / referral / upgrade`

Parallel B2B route:

`Faculty / club / PlaceCom / corporate referral` → `campus page` → `qualified enquiry` → `discovery call` → `written proposal` → `purchase order / invoice` → `cohort activation` → `renewal / workshop`

## 3. Lead magnet strategy

Create one flagship lead magnet before creating multiple competing downloads:

**Working title:** *The Applied AI Business Briefing: 7 Questions Every Manager Should Ask Before Deploying AI.*

Proposed contents:
1. Business problem and measurable value.
2. Data readiness and access.
3. Model choice and capability limits.
4. Evaluation and failure modes.
5. Human oversight and operating workflow.
6. Security, privacy and governance.
7. Unit economics and post-launch monitoring.

It should be a genuinely useful standalone asset, not a disguised sales brochure. The co-authors should approve the material and confirm rights before publication.

Secondary magnets can be built later from the existing glossary, prompt-caching calculator or selected public sample units.

## 4. Page-level routing

| Entry surface | Reader intent | Recommended next step |
|---|---|---|
| Basics articles | Build foundational understanding | Free briefing / sample |
| Business articles | Evaluate value, ROI and adoption | Relevant INFERENCE sample / Full Edition |
| Case Studies | Learn from real deployments and failures | Full Edition / Enterprise Claims Pack |
| Technical articles | Architecture, evaluation and implementation | Technical sample / Full Edition / qualified advisory |
| Talks | Deeper learning and discussion | Newsletter / sample |
| B-school news archive | Interview, placement and MBA relevance | Dossier / Placement Accelerator / relevant INFERENCE units |
| Glossary | Resolve a concept quickly | Related free unit, then Full Edition |
| Tracker / caching calculator | Practical AI evaluation and cost intent | Relevant research or advisory CTA, not generic book CTA |

Editorial pages should use contextual, low-frequency CTAs. Do not insert intrusive popups into every article.

## 5. Email sequence (draft specification)

Send only after clear opt-in, with sender identity, privacy notice, unsubscribe and suppression handling.

| Timing | Subject / purpose | Content | CTA |
|---|---|---|---|
| Immediately | Your Applied AI Business Briefing | Deliver promised asset; explain what INFERENCE is | Read a free unit |
| Day 2 | AI projects fail before the model does | Problem framing, data and workflow | Explore relevant chapter |
| Day 4 | From demo to measurable business value | Evaluation, costs and operating metrics | View Full Edition |
| Day 7 | Choose your learning path | Role-based paths for MBA, PM, engineer, manager | Domain Track or Full Edition |
| Day 10 | What is inside the Full Edition? | Exact contents, sample pages, FAQ and honest limitations | Get Full Edition ($49 global) |

For B2B contacts, use a separate enquiry/response workflow rather than adding them to a consumer marketing sequence without consent.

## 6. Segmentation

Use explicit self-selection or observed first-party page context; avoid sensitive profiling.

- MBA / B-school candidate
- AI engineer / technical practitioner
- Product / business leader
- Faculty / club / institution
- Enterprise / procurement / research

Keep a simple segment field and source/UTM metadata. Allow users to change preferences and unsubscribe easily.

## 7. Event taxonomy

Use a consistent event schema; do not send email addresses, names or other personal data to analytics.

| Event | Trigger | Useful properties |
|---|---|---|
| `inference_sample_view` | Free sample opened | unit_id, source_page |
| `lead_form_view` | Lead form visible | form_id, page_type |
| `lead_optin_success` | Consent-based signup confirmed | form_id, segment, source |
| `product_view` | Product details viewed | sku, currency |
| `checkout_start` | Hosted checkout initiated | sku, currency, source |
| `purchase_verified` | Server confirms provider payment | sku, currency, order cohort |
| `refund_verified` | Provider refund confirmed | sku, currency |
| `b2b_inquiry_submit` | Institutional form submitted | seat_band, organisation_type |
| `b2b_proposal_sent` | Proposal sent (CRM, not public browser) | deal_stage |
| `b2b_deal_won` | Contract/payment reconciled | seat_band, currency |

Purchase and refund events must be reconciled with provider records, not fired solely from a browser thank-you page.

## 8. Measurement and experiments

First establish a 2–4 week organic baseline before setting numerical targets. Track:
- qualified landing sessions;
- sample engagement;
- lead conversion and confirmed opt-ins;
- email delivery, clicks, unsubscribes and complaints;
- product-page conversion;
- checkout completion;
- verified net revenue and contribution;
- B2B enquiry-to-proposal and proposal-to-win.

Initial experiments:
1. Contextual CTA vs generic footer CTA.
2. Lead magnet headline and value proposition.
3. Sample-unit landing page vs direct storefront entry.
4. Role-specific product page framing.
5. B2B preview pack vs generic campus enquiry.

Change one major variable per experiment and document the decision. Do not buy traffic until checkout and attribution are reliable.

## 9. Privacy and editorial firewall

- Keep the blog's cookieless editorial promise intact.
- Do not add retargeting pixels across all editorial pages as a shortcut.
- Explain what data the form collects and why.
- Store consent records and provide unsubscribe.
- Set retention and deletion procedures.
- Do not add scraped contacts to marketing lists.
- Separate paid product promotion from independent editorial analysis.

**Acceptance gate:** funnel is not launch-ready until consent capture, email delivery/unsubscribe, provider checkout, webhook-confirmed purchase, fulfilment and refund flows have been tested end-to-end.
