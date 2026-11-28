# HubSpot CRM Operating Plan

**Status:** Discovery complete; configuration proposals awaiting owner approval.  
**Last inspected:** 29 November 2026.  
**Portal:** WaibiSabi (Hub ID 248177645).  
**Goal recorded in HubSpot onboarding:** Manage Sales Pipeline.

> This is an operating design, not authorisation to create/update CRM records, change account defaults, connect inboxes, import contacts, send communications, invite users, or change pipelines/properties.

## 1. Verified current state

The HubSpot connection is authenticated and usable for CRM read/write operations on standard Companies, Contacts and Deals. The current user's identity is Janmejai Singh; one active owner is configured.

| Setting | Observed value |
|---|---|
| Portal name | WaibiSabi |
| Account type (connector value) | STANDARD |
| Available seat type | core |
| Active owners | 1 (Janmejai Singh) |
| Account currency | USD |
| Account timezone | US/Eastern |
| Additional currencies | None configured |
| Deal pipeline | One default pipeline, “Sales Pipeline” |
| CRM records | 2 sample contacts, 1 sample company (“HubSpot”), 0 deals |
| Onboarding | Goal saved: manageSalesPipeline |

The two contacts and one company are clearly identified as HubSpot sample records. Preserve them; do not treat them as real prospects and do not delete them as part of onboarding.

No standalone LEAD object was returned by the accessible object-type discovery. Use Contacts with standard Lifecycle Stage and Lead Status, and Deals for qualified commercial opportunities. Do not assume a standalone lead object exists.

## 2. Business model to represent

The CRM should support a founder-led applied-AI practice with a media, product and research ecosystem. Initial commercial offer families:

1. MCP & Integration Sprint.
2. Agentic Workflow Sprint.
3. AI Evaluation & Red-Team Assessment.
4. AI Strategy / Research Advisory.
5. Workshops, education and institutional programmes.
6. Product / licensing opportunities (only when there is an actual commercial enquiry).

Primary initial customer segments: startups and SMBs, plus education/institutional buyers. Enterprise opportunities may be tracked, but should not be assumed to have short sales cycles.

Do not create a CRM deal for every newsletter subscriber, blog reader, GitHub star or general networking contact. Create a Deal only once a specific buying opportunity exists and there is a defined problem, potential scope or commercial next step.

## 3. Recommended CRM data model

### Companies
Use one Company per actual organisation. Prefer standard properties:
- name, domain, website, industry, country, numberofemployees;
- hs_ideal_customer_profile (Tier 1 / Tier 2 / Tier 3);
- hs_is_target_account;
- hubspot_owner_id.

Do not invent legal entities or create a “Janmejai AI company” record until the legal/business identity is actually established. An individual buyer can be a Contact without a Company association.

### Contacts
Use one Contact per real person, deduplicated by email where available. Prefer standard properties:
- firstname, lastname, email, phone, jobtitle, company;
- lifecyclestage;
- hs_lead_status;
- hs_buying_role;
- hs_analytics_source / hs_latest_source where populated by HubSpot.

Use lifecycle stage for broad relationship progression and Lead Status for sales follow-up status. Buying Role can distinguish champion, decision maker, budget holder, influencer and other stakeholders. Store only business-relevant information and consent/preferences where applicable; never collect sensitive personal data in CRM notes.

### Deals
One Deal per genuine commercial opportunity, associated to its Company and relevant Contact(s). Use standard:
- dealname, pipeline, dealstage;
- amount, currency (when supported/configured), closedate;
- dealtype, hubspot_owner_id;
- next activity / follow-up date (HubSpot-calculated from logged activities).

Suggested deal naming convention: `Organisation — Service line — Outcome`. For an individual, use `Contact name — Service line — Outcome`.

## 4. Proposed single sales pipeline

Use one pipeline first. Do not create separate pipelines for each service line; the sales motion is broadly the same, while a Deal property records what is being sold.

**Proposed pipeline label:** Applied AI Services.

| Order | Stage | Probability | Exit criterion |
|---:|---|---:|---|
| 1 | Qualified Opportunity | 10% | A real buyer and a plausible problem/opportunity have been identified; a Deal is justified |
| 2 | Discovery Scheduled | 20% | A discovery conversation is booked |
| 3 | Discovery Completed | 35% | Current workflow/problem, stakeholders and desired outcome are understood |
| 4 | Scope & Solution Defined | 50% | Deliverables, exclusions, dependencies and success criteria are agreed in principle |
| 5 | Proposal Sent | 70% | Written proposal / statement of work and commercial terms delivered |
| 6 | Commercial Review | 85% | Buyer is reviewing terms, procurement, legal or final approval |
| 7 | Closed Won | 100% | Agreement / purchase is confirmed |
| 8 | Closed Lost | 0% | Buyer declined, opportunity cancelled, or no decision after a documented close-out |

Probability values are provisional forecasting priors, not historical conversion rates. Recalibrate after sufficient real opportunities have moved through the pipeline.

### Pipeline implementation gate

The portal currently exposes one default deal pipeline. HubSpot's current documentation says free tools support zero custom pipelines, while Starter and above support custom pipelines. Creating/editing pipelines requires Edit property settings permission. If custom pipelines are unavailable, editing the existing default pipeline would affect all users of that pipeline. Do not edit the default pipeline until the owner explicitly approves that exact change.

Reference: https://knowledge.hubspot.com/object-settings/set-up-and-customize-pipelines

## 5. Proposed custom property

Create only one custom Deal property initially:

| Object | Label | Type | Options |
|---|---|---|---|
| Deal | Service line | Dropdown select | MCP & Integration; Agentic Workflow; AI Evaluation / Red Team; Strategy / Advisory; Workshop / Education; Product / Licensing; Other |

Rationale: makes revenue and pipeline reports segmentable by offer without requiring multiple pipelines.

Do not add custom Contact or Company properties until actual qualification workflow shows a need. Use existing standard Lifecycle Stage, Lead Status, Buying Role, Industry, ICP Tier and Target Account first.

## 6. Account defaults to resolve before creating opportunities

### Currency
Current company currency is USD and no additional currencies are configured. The owner operates from India, so recommend changing the home/company currency to INR **before creating deals**, provided India is intended to be the primary reporting and pricing base. HubSpot's September 2026 guidance says the company currency can be edited in all accounts; the default is used for new deals and deal totals. In free tools, existing deal Amount values do not automatically convert when the company currency is changed. There are currently zero deals, so this is the cleanest time to decide.

Multiple currencies require Starter, Professional or Enterprise. The portal's exact subscription tier was not established by this inspection; “STANDARD” is the connector's account type, not a verified subscription tier.

References:
- https://knowledge.hubspot.com/account-management/add-and-edit-your-account-currencies
- https://knowledge.hubspot.com/account-management/add-and-edit-your-account-currencies?tab=tab-crm

### Timezone
Current HubSpot account timezone is US/Eastern. The owner's working timezone is Asia/Kolkata. Recommend changing HubSpot's account timezone to Asia/Kolkata before configuring meetings, follow-up tasks, reporting windows and automation schedules. Do not change without approval.

### Portal name / brand
The portal is named WaibiSabi. Do not rename it to Janmejai or a future company brand until the owner makes a legal/brand decision. The future company does not yet exist in confirmed records.

## 7. Safe onboarding sequence

1. Confirm company currency and timezone (proposed: INR and Asia/Kolkata).
2. Decide pipeline strategy: create a custom pipeline if subscription permits; otherwise explicitly approve editing the default pipeline.
3. Create the one Deal property “Service line”.
4. Connect the chosen professional inbox only after the domain mailbox is activated and verified; no inbox connection now.
5. Configure the meetings link only after availability, time zone and booking rules are confirmed.
6. Import verified business contacts only after a deduplication and consent/source review.
7. Create deals only for actual opportunities, with linked Company/Contact where applicable.
8. Build a small reporting dashboard after real data exists. Do not report conversion rates or forecast performance before a meaningful sample exists.

Defer:
- Prospecting Agent / automated outreach until ICP, offer, suppression rules and messaging are approved.
- Bulk imports, marketing email subscriptions, sequences and contact enrichment until consent/legal basis and data quality are clear.
- Team invites until the user identifies collaborators and roles.
- Tickets / support pipelines until a customer-support process exists.
- CRM automations until at least one full manual sales cycle has been tested.

## 8. Governance and approval gates

- Reading records and inspecting schemas are read-only.
- Pipeline changes, property creation, account defaults, CRM record create/update/delete, associations, imports, email connections, invites, messages and automation activation require explicit owner approval.
- Before CRM record writes, show object type, record ID (if updating), property, current value and proposed value; wait for approval.
- Do not overwrite user-entered data with inferred values.
- Never create test/sample prospects or deals in the live portal.
- Keep sample HubSpot records intact unless the owner explicitly requests cleanup.
- Keep contact data business-relevant and minimise personal information.
- Do not enable Prospecting Agent or other automated outbound systems until audience/ICP, lawful basis, opt-out/suppression and message approval are defined.

## 9. Next owner decisions

The recommended defaults are:
- Company currency: INR (approve / choose another).
- HubSpot account timezone: Asia/Kolkata (approve).
- Pipeline: Applied AI Services with the stages above.
- If HubSpot cannot create a custom pipeline: edit the one existing default Sales Pipeline using the same stages (requires explicit approval).
- Create the one Deal dropdown property “Service line” above (requires explicit approval).

No pipeline, property, currency, timezone, record or inbox changes have been made in this discovery pass.
