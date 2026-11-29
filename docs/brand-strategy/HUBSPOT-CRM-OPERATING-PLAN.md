# HubSpot CRM Operating Plan

**Status:** Initial CRM configuration completed; commercial operations setup remains in progress.  
**Last inspected / updated:** 29 November 2026.  
**Portal:** WaibiSabi (Hub ID 248177645).  
**Goal recorded in HubSpot onboarding:** Manage Sales Pipeline.

> The two approved Deal configuration changes are complete. This document does not authorise changes to account defaults, CRM records, associations, imports, inboxes, meetings, messages, user invitations or automations.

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
| Deal pipeline | Default pipeline renamed/reconfigured to Applied AI Services |
| Deal property | Service line dropdown created |
| CRM records | 2 sample contacts, 1 sample company (“HubSpot”), 0 deals at the time of configuration |
| Onboarding goal | manageSalesPipeline (saved; goal status COMPLETE) |
| Overall onboarding | HubSpot still reports initial onboarding incomplete |

The two contacts and one company are HubSpot sample records. Preserve them; do not treat them as real prospects or delete them as part of onboarding.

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

## 4. Applied AI Services pipeline — saved

**Implementation status: completed after explicit owner approval.**

The existing default Deal pipeline (ID `default`) was renamed and reconfigured as **Applied AI Services** after explicit owner approval. HubSpot confirmed the write succeeded.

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

**Settings:** https://app-na2.hubspot.com/pipelines-settings/248177645/object/0-3/default

Do not repeat the pipeline setup task or create a second pipeline unless a future, explicit business need and subscription capability justify it. The HubSpot onboarding checklist may take time to reflect that the task was completed.

## 5. Service line Deal property — saved

The Deal dropdown property **Service line** was created after explicit owner approval.

| Option order | Dropdown value |
|---:|---|
| 1 | MCP & Integration |
| 2 | Agentic Workflow |
| 3 | AI Evaluation / Red Team |
| 4 | Strategy / Advisory |
| 5 | Workshop / Education |
| 6 | Product / Licensing |
| 7 | Other |

- Internal property name: `service_line`
- Property type: enumeration / dropdown select
- Group: Deal information
- Object: Deal (`0-3`)

**Settings:** https://app-na2.hubspot.com/property-settings/248177645/properties?type=0-3&action=edit&property=service_line

Do not recreate the property or alter its options without a separate reason and approval.

## 6. Account defaults to resolve before creating opportunities

### Currency
Current company currency is USD and no additional currencies are configured. The owner operates from India, so recommend considering INR as the home/company currency before creating the first deal, provided India is intended to be the primary reporting and pricing base.

The company currency is a reporting/account default, not a substitute for recording a buyer's actual transaction currency. Multiple-currency support and automatic conversion depend on the HubSpot subscription. The exact subscription tier was not established by this inspection; “STANDARD” is the connector's account type, not a verified subscription tier.

**Not changed.** Decide deliberately before creating the first deal. Reference: https://knowledge.hubspot.com/account-management/add-and-edit-your-account-currencies

### Timezone
Current HubSpot account timezone is US/Eastern. The owner's working timezone is Asia/Kolkata. Recommend changing HubSpot's account timezone to Asia/Kolkata before configuring meetings, follow-up tasks, reporting windows and automation schedules.

**Not changed.** This remains an owner decision. Reference: https://knowledge.hubspot.com/account-management/set-your-account-time-zone (verify the current in-product settings path before making a change).

### Portal name / brand
The portal is named WaibiSabi. Do not rename it to Janmejai or a future company brand until the legal/brand decision is complete.

## 7. Remaining onboarding sequence

1. Decide the home currency and account timezone before first opportunity entry.
2. Define only the minimal Contact properties needed for qualification; prefer existing standard properties first.
3. Connect the chosen professional inbox only after the mailbox is active, verified and deliberately selected.
4. Configure the meetings link after availability, duration, booking rules and timezone are confirmed.
5. Prepare a small set of factual sales email templates. Do not start sequences or automated sends.
6. Import verified business contacts only after deduplication, provenance and consent/source review.
7. Invite additional users only when the owner identifies collaborators, roles and available seats.
8. Create Deals only for actual opportunities, with linked Company/Contact where applicable.
9. Build a small reporting dashboard after real data exists. Do not report conversion rates or forecast performance before a meaningful sample exists.
10. Defer Prospecting Agent until ICP, offer, suppression rules, lawful basis, opt-out process and outbound messaging are approved.

The sales extension appears twice in HubSpot's onboarding checklist; treat it as one install task, not two separate pieces of work.

## 8. Governance and approval gates

- Reading records and inspecting schemas are read-only.
- Account defaults, CRM record create/update/delete, associations, imports, email connections, invites, messages and automation activation require explicit owner approval.
- Before CRM record writes, show object type, record ID (if updating), property, current value and proposed value; wait for approval.
- Do not overwrite user-entered data with inferred values.
- Never create test/sample prospects or deals in the live portal.
- Keep sample HubSpot records intact.
- Keep contact data business-relevant and minimise personal information.
- Do not enable Prospecting Agent or other automated outbound systems until audience/ICP, lawful basis, opt-out/suppression and message approval are defined.
- Do not change the successfully saved pipeline or Service line property merely to satisfy a stale onboarding checklist.

## 9. Completion ledger

| Item | State |
|---|---|
| HubSpot connection and portal inspection | Complete |
| Manage Sales Pipeline goal | Complete |
| Applied AI Services default pipeline | **Saved after owner approval** |
| Service line Deal dropdown | **Saved after owner approval** |
| CRM record changes | None; no records created/updated/deleted |
| Currency | Pending owner decision |
| Timezone | Pending owner decision |
| Contact property design | Pending |
| Inbox / sales extension | Pending mailbox and owner choice |
| Meetings link | Pending availability and scheduling rules |
| Email templates | Pending factual offer copy |
| Contact import / invites | Pending data and collaborator approval |
| Reporting dashboard | Deferred until real Deal data exists |
| Prospecting Agent / automations | Deferred pending ICP and outreach governance |

