# Newsletter Platform & Publication Operating Model

**Status:** Research-backed recommendation; no platform account created or connected.  
**Prepared:** 29 November 2026.  
**Primary owned home:** `janmejai.in` (domain purchased; DNS / web migration not yet completed).  
**Editorial source of truth:** existing Notion workflow; website remains the long-term canonical public archive.

> Platform pricing and feature claims below are based on provider pages accessed 29 November 2026. Prices can change and are not quotations. Account-specific eligibility, plan limits and DNS requirements must be reconfirmed in-product before selection or setup.

## 1. Decision summary

**Recommended shortlist: Kit Free first; Buttondown as the minimalist alternative.**

Use a newsletter service for subscriber consent, sending, unsubscribe handling and deliverability. Keep the Astro website as the canonical publication archive and brand home. Start with one free weekly briefing, not a paid newsletter and not multiple mailing lists.

Why Kit Free is the current first choice:
- Up to 10,000 active subscribers at $0/month.
- Unlimited email broadcasts, forms and landing pages.
- Tags and segmentation on the free tier.
- API access, subscriber CSV export and embed forms for the existing Astro site.
- Verified sending-domain setup is documented by Kit; before DNS changes, confirm the exact sender-domain feature is available on the live free account.
- No need to pay for visual automations or sequences before the editorial cadence is proven.

Official sources:
- [Kit Free plan](https://help.kit.com/en/articles/16627071-the-kit-free-plan)
- [Kit pricing](https://kit.com/pricing)
- [Kit embedded forms / opt-in forms](https://kit.com/pricing)
- [Kit verified sending domain](https://help.kit.com/en/articles/2502558-verify-your-domain-to-optimize-your-deliverability)
- [Kit CSV subscriber export](https://help.kit.com/en/articles/2502489-how-to-export-subscribers-in-kit)

**Do not activate Kit yet.** The sender identity, mailbox, consent copy, privacy information and domain cutover need to be resolved first. The provider has not been selected by the owner.

## 2. Current platform comparison

| Platform | Current public plan / features | Strengths | Trade-offs for this project |
|---|---|---|---|
| **Kit** | Free up to 10,000 subscribers; unlimited broadcasts, forms, landing pages, tags/segments and API; automation sequences / visual automation on paid Creator plan (pricing page shows $33/month, $390 billed annually at 1,000 subscribers) | Best free capacity + audience segmentation + API; form embeds can be placed on Astro | Free tier lacks sequences, visual automations, RSS campaigns and Kit MCP; Creator Network is enabled by default but can be switched off; verify sending-domain eligibility within the account |
| **Buttondown** | First 100 active subscribers free; rich text/Markdown editor, custom sending domain and hosted archives included; tags/segmentation +$9/mo; analytics +$9/mo; RSS-to-email +$9/mo; custom-domain archive +$29/mo | Writer-centric, minimal, privacy-oriented; custom sender domain included from the free tier; very easy fit for a publication that lives elsewhere | Free subscriber allowance is small; segmentation and analytics are separate paid add-ons; exact subscriber-based pricing beyond 100 depends on calculator |
| **beehiiv** | Launch $0 up to 2,500 subscribers, unlimited sends, basic newsletter/site, analytics and API (excluding Send API); Scale $43/month, $517 billed annually, adds automations, advanced analytics, digital products, webhooks and 0% platform take rate on paid subscriptions | Strong newsletter growth, recommendations, ad network and digital products when audience is larger | Website and custom-domain descriptions in the pricing/help pages distinguish publication domain and email sending domain; the custom-domain help flow is labelled paid plans. Do not assume branded sending is available free. Paid Scale is premature for one weekly issue |
| **Ghost(Pro)** | Starter $18/month billed annually; Publisher $29/month billed annually; newsletter + website, custom domain on site; Publisher has paid subscriptions, advanced analytics, custom fields; custom sending domain is Publisher or higher | Owned content/member model, strong fit for a dedicated publication with first-party website/archive | Duplicates the Astro site's website/archive role; introduces a second publishing CMS; Starter lacks some advanced publication features; Publisher adds recurring cost |
| **Substack** | Free publishing at no monthly platform fee; 10% fee on paid subscription revenue plus payment processing; $50 one-time custom domain fee | Reader discovery/network and very low setup friction | Paid subscriptions are Stripe-dependent. Substack's October 2026 policy says India creators who already connected Stripe may continue, but new India-based creators who have not connected Stripe cannot create a Stripe account through Substack and must request an invite. Tax collection/remittance is also not handled for India-based publishers in the same way as some other regions |

Official pricing / docs:
- [Buttondown pricing](https://www.buttondown.com/pricing)
- [Buttondown custom sending domain](https://docs.buttondown.com/sending-from-a-custom-domain)
- [beehiiv pricing](https://www.beehiiv.com/pricing)
- [beehiiv custom-domain rules](https://www.beehiiv.com/support/article/14492990172823-how-to-use-a-custom-domain-for-your-publication)
- [Ghost(Pro) pricing](https://ghost.org/pricing/)
- [Ghost exports](https://ghost.org/help/exports/)
- [Ghost custom sending domains](https://ghost.org/help/custom-sending-domains/)
- [Substack pricing](https://support.substack.com/hc/en-us/articles/360037607131-How-much-does-Substack-cost)
- [Substack supported countries for paid subscriptions](https://support.substack.com/hc/en-us/articles/360041314672-Are-there-any-countries-or-geographies-where-payments-aren-t-supported-on-Substack)

## 3. India-specific monetisation constraint

Do not choose Substack, beehiiv or Kit on the assumption that paid subscriptions will be immediately available through Stripe India.

Stripe's official support page states that **new Stripe accounts in India are invite-only** and only a select set of businesses, with international expansion focus, are currently supported. Stripe also states that individuals cannot accept international payments through an India Stripe account and that an IEC is required for international transactions. Substack's own India policy says existing India-based creators with a connected Stripe account may continue to use paid subscriptions, but creators who have not connected Stripe cannot create a new Stripe account via Substack and should request a Stripe invitation.

Official references:
- [Stripe: accounts are invite-only in India](https://support.stripe.com/questions/moving-to-invite-only-in-india)
- [Stripe: opening an account in India](https://support.stripe.com/questions/details-needed-to-create-an-account-with-stripe-in-india)
- [Stripe: international payments from India](https://support.stripe.com/questions/accepting-international-payments-from-stripe-accounts-in-india)
- [Substack: India payment availability](https://support.substack.com/hc/en-us/articles/360041314672-Are-there-any-countries-or-geographies-where-payments-aren-t-supported-on-Substack)

**Recommendation:** keep the newsletter free during audience validation. Monetise the attention through relevant service enquiries and later, clearly separate products or workshops whose IP, delivery and payment rails are actually cleared. Revisit paid newsletter subscriptions only after the legal/business structure, provider payment eligibility, tax treatment and fulfilment are established. Do not create a foreign entity or Stripe Atlas setup just to unlock a newsletter paywall without proper legal/accounting advice.

## 4. Publication architecture

### Owned site remains canonical

- Canonical article / issue URL: `https://janmejai.in/...` once domain cutover is completed.
- Newsletter provider sends the email and manages subscription status, opt-out and delivery.
- Each issue should exist as a full, accessible Astro page on the site (or a public article linked from the email). Avoid an archive that lives only on the provider.
- Newsletter signup forms are embedded on Astro pages; do not redirect every reader to a third-party publication homepage.
- RSS remains available. The email provider should not be the source of truth for article approval or publication status.
- Keep Notion's existing article status authority; the newsletter should consume only published/approved article data via the current workflow, never promote drafts or pending content.

### One publication, several reader interests

Start with one weekly briefing. Use optional interest tags rather than separate newsletters:
- Applied AI for business and strategy.
- Engineering, agents and systems.
- AI evaluation, safety and reliability.
- Research and learning.

Keep preferences optional. Do not force a reader into a persona or ask for organisation, job title or phone number on the first signup.

## 5. Proposed issue format

**Working publication title:** Applied Intelligence Briefing (not cleared; see naming note below).

Possible issue anatomy:
1. **The Signal** — what changed, dated and linked to primary sources.
2. **The Explanation** — how the technology or system works.
3. **The Business Case** — who is affected, economics, operating implications and trade-offs.
4. **The Lab** — first-hand experiments, builds or benchmarks with methods and limits.
5. **The Red Team** — failure modes, risks, security, and what could go wrong.
6. **Research Notes** — paper / dataset / benchmark reading notes.

An issue should not be forced to include all six sections. Lead with one central thesis, then include the strongest two or three supporting pieces. End with one useful next step: try a tool, read the full piece, inspect the repository, or enquire about a service.

## 6. Signup, consent and deliverability requirements

### Form design
- Required field: email.
- Optional field: first name.
- Optional preferences: the four interest areas above.
- No phone number, company size, job title or detailed profiling in the first form.
- Explain the content, cadence and sender clearly before submission.

### Consent and list hygiene
- Use explicit opt-in; store signup timestamp, source page/form, consent wording/version, preference state and confirmation status.
- Prefer a confirmation email / double opt-in when supported.
- Clearly provide unsubscribe and preference controls in every send.
- Never import scraped emails, campus WhatsApp groups, CRM contacts or event attendee lists without a valid basis and appropriate permission.
- Keep operational/service contacts in HubSpot separate from newsletter subscribers unless the person expressly subscribes.
- Do not treat a business card, an event attendance, a LinkedIn connection or an email exchange as newsletter consent.
- Maintain a suppression list and honour opt-outs; do not re-import suppressed addresses.

### Sender identity / DNS
- First establish a professional mailbox or alias with a reply-handling policy. Do not invent a sender address before mail hosting exists.
- Candidate sender address can be a branded address on `janmejai.in`; confirm that the mailbox can receive replies and route support.
- Authenticate with SPF, DKIM and DMARC. Obtain exact records from the chosen provider's setup screen; never guess DNS values.
- Read the current Spaceship DNS zone first. Preserve existing MX/TXT/SPF/DKIM/DMARC records and merge SPF requirements rather than creating duplicate SPF TXT records.
- Consider isolating newsletter sending on a subdomain after checking provider requirements and mailbox/reply routing. Do not add a sending subdomain or publish records until the domain audit and sender-provider decision are complete.
- Warm the sending identity with a consistent, low-volume, opted-in audience. Do not blast a stale contact list.

## 7. Editorial and operating cadence

Recommended cadence: **one issue each week**, with manual approval before every send.

Weekly operating cycle:
1. Select one important change, problem or build result from the existing editorial queue.
2. Verify primary sources and source dates.
3. Draft the central thesis and 2–3 supporting sections.
4. Add a first-hand lab note or practical management implication where available.
5. Fact-check all numbers, quotes and product claims; separate observed data, vendor claims, estimates and opinion.
6. Link to the canonical site articles, research notes or GitHub repository.
7. Review the issue in a test send, including mobile rendering, links, alt text, sender and unsubscribe.
8. Owner approves; then send.
9. Record send date, campaign ID, list segment, delivered, bounce, unsubscribe and click metrics. Treat opens as a noisy proxy, not an exact reader count.
10. Archive the final issue on Astro after it is approved and sent.

If research workload or delivery schedule makes weekly quality difficult, send a short “field note” issue rather than filler. Consistency matters; a missed week is better than sending unverified claims.

## 8. Monetisation sequence

### Stage 1 — free audience + service funnel
- Use the briefing to earn repeat attention and trust.
- One context-relevant CTA per issue: integration sprint, workflow sprint, evaluation/red-team assessment or a free tool/repository.
- Make commercial links clearly commercial; do not blur sponsored content and research verdicts.
- Measure qualified enquiries and conversations, not merely subscriber count.

### Stage 2 — sponsorship (only after audience fit is demonstrated)
- Create a media kit only after 6–8 issues have produced actual delivery and engagement data.
- Define audience composition from optional declared preferences and real analytics; do not invent demographic claims.
- Offer clearly labelled sponsorship placements, never paid verdicts, paid research grades or guaranteed editorial coverage.
- Publish a sponsorship disclosure and preserve editorial independence.
- Do not enable ad networks or sponsorship marketplace features before audience quality and advertiser fit have been reviewed.

### Stage 3 — separate products / paid research
- Consider paid research dossiers, templates, technical toolkits or courses only where there is a clear product, fulfilment process, licence and support boundary.
- Cordis may later support a developer-assurance service / paid product only after security and evidence release gates.
- INFERENCE commercial tiers remain blocked until co-author rights and a formal licence are resolved.
- The existing B-School interview dossier's 708-story count should be framed as an archive-entry count with an as-of date, not automatically as 708 “verified” stories without a quality audit.
- Do not add a newsletter paywall to solve a payment/fulfilment problem that has not been designed.

## 9. Working-title screen

An exact-phrase web search for **“Applied Intelligence Briefing”** returned existing Edge Analytics pages using the phrase as a labelled briefing / case-study section. This is not a trademark clearance result, but it shows that the phrase is already in use and is relatively descriptive rather than distinctive.

Keep it as an internal concept only. Before adopting a public title:
1. Search exact, similar, phonetic and conceptual marks with IP India and WIPO.
2. Search the web, newsletter platforms, domains, social handles, app stores and publications.
3. Check relevant classes / territories with a trademark professional.
4. Prefer a distinctive publication mark attached to the owner's personal identity, with “applied AI and business” as a descriptive subtitle.

Do not file or publish a final name solely because a quick web search returns few exact matches.

## 10. Decisions / implementation gates

| Item | Current status |
|---|---|
| Newsletter platform | Kit Free recommended; not selected or connected |
| Publication title | Applied Intelligence Briefing is a working label, not cleared |
| Canonical archive | Astro site; preserve existing route/Notion workflow |
| Sender mailbox | Not established / not verified |
| Sending domain | Pending mailbox and provider selection |
| DNS authentication | No records changed; exact provider records required |
| Signup form | Draft requirements only; not implemented |
| Consent wording / privacy page | Pending review |
| Cadence | One manually approved weekly briefing recommended |
| Paid subscriptions | Deferred; Stripe India onboarding constraints apply |
| Sponsorship | Deferred until audience and engagement data exist |
| Subscriber import | None; do not import without explicit subscription consent |

