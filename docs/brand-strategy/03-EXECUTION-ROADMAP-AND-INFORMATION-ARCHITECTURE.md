# Wider Project Execution Roadmap & Information Architecture

**Status:** Working execution plan for the founder-led platform; planning and documentation only.  
**Prepared:** 29 November 2026.  
**Scope:** Cross-project strategy, website architecture, domain readiness, editorial engine, products/services and commercial operations.

> The owner's instruction to begin wider project work authorises planning, research, review and documentation in the existing feature branch. It does not authorise a public rebrand, production code release, domain/DNS changes, analytics property changes, payment/licence edits, or publication of new commercial claims. Each release-sensitive action remains separately approval-gated.

## 1. Strategic operating model

Build one connected platform with the personal identity **Janmejai Singh Minhas** as the reputation anchor. The platform should connect four reinforcing engines:

1. **Research and publication:** applied-AI reporting, technical explainers, business cases, build notes, evaluation reports and a weekly briefing.
2. **Builds and products:** open-source repositories, MCP servers, agent skills, tools, compendiums and repeatable systems.
3. **Services:** scoped integration, workflow implementation, AI evaluation/red-teaming, strategy/research and workshops.
4. **Reputation and evidence:** published research, documented experiments, verified professional experience and permitted public work.

A candidate flagship build is **Cordis** (https://github.com/janmejai2002/cordis), an adversarial verifier for AI-generated code changes. It should anchor the Builds story only after its benchmark claims, publication version and CI security posture have been reviewed. See `06-CORDIS-PRODUCT-AND-PROOF-REVIEW.md`.

Working positioning:
> I research, evaluate and build applied AI systems—and explain how they create practical value for people and organisations.

Working promise:
> Research what matters. Test what works. Build what helps.

The platform should make the work visible and attributable to its creator. It should not imply the existence of a large consultancy, a separate legal entity, or institutional endorsement unless those facts become true and are authorised.

## 2. Current foundation in the repository

Repository inspection on 29 November 2026 confirms:
- Astro 5 static site, built from `site/`, deployed through GitHub Actions to GitHub Pages.
- Current public host: `https://janmejai2002.github.io/`.
- Current main navigation: Blog (`/`), BSchool (`/news/`), INFERENCE (`/inference/`) and About (`/about/`), plus RSS.
- Existing top-level destinations include `/blog/`, `/news/`, `/tracker/`, `/tools/prompt-caching-calculator/`, `/advisory/`, `/products/`, `/inference/`, `/about/`, `/rss.xml`, `/llms.txt` and `/status/`.
- The /advisory/ page already contains detailed B2B offer packages, proof-of-work, NDA/editorial-firewall language and a scoping form.
- The /products/ page already aggregates products, audience paths, pricing and ecosystem connections.
- The main top navigation does not currently expose /advisory/ or /products/.
- The main editorial system is Notion-controlled and automated. Notion remains the source of truth for article status; preserve all existing build, approval, repair and publishing gates.

Do not infer that `site/src/pages/_projects.astro` is a public route: Astro treats underscore-prefixed page files specially. Inspect route generation and deployment output before adding it to navigation.

## 3. Recommended information architecture

The architecture below is a proposal for labels and grouping, not a command to rename or remove routes.

| Navigation area | Main reader job | Existing destination(s) | Proposed role |
|---|---|---|---|
| Journal | Understand developments and learn applied AI | `/`, `/blog/`, `/news/`, `/rss.xml` | Main editorial archive; BSchool news remains a clearly labelled specialist stream |
| Research | Inspect evidence, evaluations and research notes | `/tracker/`, selected articles, About research section | Evidence hub, not an undated list of claims |
| Builds | See what has been built and reuse it | `/products/`, relevant GitHub repositories, `/tools/` | Products, systems, tools, open-source projects and build logs |
| Services | Commission a scoped piece of work | `/advisory/` | Applied AI systems, integration, workflow and evaluation engagements |
| INFERENCE | Use the co-authored education product | `/inference/` and its existing subroutes | Keep distinct and clearly co-authored; commercial status is rights-gated |
| About | Understand the practitioner and contact | `/about/` | Verified experience, authorship, research and public links |

### Route preservation rules

- Keep current public routes and article slugs stable for the first migration.
- Keep `/news/` available; a new Journal label must not erase its B-school interview-preparation purpose.
- Keep `/tracker/` and `/tools/prompt-caching-calculator/` accessible from Builds/Research or a persistent Tools index.
- Keep `/advisory/` and `/products/` live and testable even before changing top-level navigation.
- Keep `/inference/*` URLs intact until the rights and product decisions are settled.
- Build a route inventory from actual built output before implementing redirects. A source file alone does not prove a public route.
- Do not rename the repository, Notion databases, Sheet tabs, Apps Script projects or workflow names as part of the website IA work.

## 4. Homepage content hierarchy

The home page should operate as the hub of the ecosystem, not an unfiltered catalogue.

1. **Founder-led hero:** the name, the positioning sentence, and a small number of clear routes into the work.
2. **Current signal:** one featured research/briefing item with a date and primary-source trail.
3. **What I build:** two or three current systems/projects with live demos, repository links or technical write-ups.
4. **What I evaluate:** selected research, AI safety, claims analysis and evaluation work, each with scope and evidence.
5. **What I write:** selected explainers and business analyses for both technical and management readers.
6. **Work together:** concise service summary with defined outcomes and a relevant scoping path.
7. **Stay in the loop:** one weekly briefing promise and a transparent opt-in route, once a provider and consent workflow are selected.
8. **About / credentials:** concise proof points with links to the full evidence and clear role descriptions.

Do not create an oversized homepage with every product and article. Feature current proof, then route readers to the right archive or service page.

## 5. Brand architecture and naming gates

| Layer | Working identity | Current decision status |
|---|---|---|
| Master identity | Janmejai Singh Minhas | Strategic direction recommended; public rebrand not yet implemented |
| Domain | janmejai.in | Purchased by owner; registrar and DNS state still need read-only verification |
| Publication | Applied Intelligence Briefing | Working title only; naming/trademark/social clearance not completed |
| Education product | INFERENCE | Preserve as distinct co-authored product; rights/licence conflict blocks commercial expansion |
| Builds / products | Systems & Tools | Section descriptor, not a new legal brand |
| Services | Applied AI Systems & Evaluation | Descriptive service line; no new company/legal entity assumed |
| Legacy identity | wAIbi-sabi | Preserve current live identity until a separately approved transition |

Naming clearance sequence:
1. Confirm exact intended goods/services and target territories.
2. Search IP India trademark public search and AI/ML search for exact, phonetic and similar marks.
3. Search WIPO Global Brand Database and relevant target-market registers.
4. Search company names, web usage, GitHub, app stores, social handles and relevant publications.
5. Ask a trademark professional to assess confusion risk and classes before committing commercially.

An internet search or empty trademark search result is not legal clearance. Do not claim Applied Intelligence Briefing, INFERENCE or any proposed service label is available or protected.

## 6. Service focus and commercial sequence

The strategic service families are:
- MCP & Integration Sprint.
- Agentic Workflow Sprint.
- AI Evaluation & Red-Team Assessment.
- AI Strategy / Research Sprint.
- Applied AI Workshops.
- Cordis-assisted AI Change Assurance Review (conditional on CI security and evidence readiness; use existing CRM Service line taxonomy).

Recommended initial commercial focus: **MCP/integration and agent/workflow implementation, supported by evaluation and red-team capability as a differentiator.** The current /advisory/ page is already focused on red-teaming and deterministic evaluations, so the next step is to reconcile the offer catalogue and navigation—not to create a second overlapping services page.

Every offer page should explain:
- target buyer and problem;
- scope and deliverables;
- exclusions and non-goals;
- client dependencies and access requirements;
- data/security/confidentiality boundary;
- evaluation and acceptance criteria;
- typical timeline and change control;
- a concrete enquiry/scoping next step.

Do not change existing prices, claims, checkout paths or availability promises in this roadmap. Validate delivery capacity and commercial assumptions before any public update.

## 7. Newsletter and publication system

Recommended editorial structure:
- The Signal — source-verified developments.
- The Explanation — technical ideas and mental models.
- The Business Case — operational and economic implications.
- The Lab — builds, experiments and benchmarks.
- The Red Team — failure modes, risks and mitigations.
- Research Notes — papers, replication and emerging evidence.

Start with one weekly briefing that curates the strongest work already published on the site. The site remains the canonical archive; do not create a second high-maintenance editorial operation.

Newsletter provider selection remains pending. Evaluate:
- exportable subscriber data;
- double opt-in / clear consent and unsubscribe handling;
- segmentation by technical, business, research/safety and learning interests;
- RSS-to-email or simple weekly issue workflow;
- custom domain sending authentication (SPF, DKIM, DMARC);
- integration with the existing Notion content workflow;
- costs at 1k, 2.5k and 10k subscribers;
- payment and subscription eligibility for intended markets.

Do not connect a provider, import subscriber lists or send campaigns until the provider, consent model and sender identity are approved.

## 8. Dependency-driven execution plan

| Sequence | Workstream | Deliverable | Dependency / release gate |
|---:|---|---|---|
| 0 | Preserve current state | Existing PR #17 remains draft; no merge/deploy | Maintain safe branch and existing workflows |
| 1 | Evidence and IP clearance | Claim ledger and INFERENCE written-rights resolution | Written co-author/rights-holder agreement; public proof verified |
| 2 | Domain audit | Spaceship registrar/DNS snapshot, domain status and DNS baseline | OAuth read-only access or owner-provided account inspection; no DNS writes |
| 3 | Domain verification preparation | GitHub-generated TXT record and DNS change sheet | Exact value must be obtained from GitHub UI; never invent it |
| 4 | IA and copy system | Route map, homepage and services wireframes | Naming and proof-point gates; copy remains draft |
| 5 | Website implementation | Dedicated non-production branch and reviewable PR | Separate approval of implementation scope; build tests |
| 6 | Search/analytics continuity | New-domain Search Console/Bing property and measurement plan | Domain verification and cutover plan; preserve old properties |
| 7 | Newsletter operations | Provider recommendation, form/consent design, weekly issue format | User selects provider and sender identity |
| 8 | Service packaging | Validated offer briefs, scope sheets, proposal template | Delivery capacity, evidence and price validation |
| 9 | CRM activation | Currency/timezone, contact data model, inbox/calendar, dashboard | Specific owner approval for each configuration or data write |
| 10 | Launch / migration | Coordinated canonical/DNS cutover and post-launch evidence | Exact record diff approval, source PR approval, rollback readiness and separate production release approval |

## 9. Immediate next actions

Actions that can proceed in documentation/research now:
1. Complete the evidence/IP register.
2. Complete the website information architecture and page wireframes.
3. Update HubSpot documentation to record the two completed approved configuration changes.
4. Prepare a domain-audit checklist and exact GitHub Pages TXT-record retrieval steps.
5. Prepare a technical implementation brief for the coding agent, with existing routes and acceptance tests.

Actions that remain deliberately blocked:
- DNS, nameserver, GitHub Pages custom-domain, HTTPS and canonical-host writes.
- Public rebrand / navigation / copy / price changes.
- INFERENCE sales/licence or checkout changes.
- Public reuse of disputed or unverified performance metrics.
- New mailbox, newsletter provider or subscriber data migration.
- HubSpot account defaults, inbox, contacts, deals, invitations, messages or Prospecting Agent activation.

## 10. Success measures

Do not set vanity targets without a baseline. Capture a dated baseline first, then use:
- **Discovery:** search impressions/clicks, qualified referral visits, AI/search citations when measurable.
- **Engagement:** return readers, engaged sessions, tool usage, GitHub repository actions.
- **Relationship:** confirmed newsletter subscriptions, preference completion, source attribution and unsubscribe/spam rates.
- **Commercial:** qualified enquiries, discovery-to-proposal progression, win/loss reasons, realised revenue and delivery margin.
- **Delivery quality:** acceptance criteria met, on-time delivery, defects, rework and client-approved evidence.
- **Editorial quality:** original source coverage, factual corrections, first-hand experiments and repeat readership.

Never claim growth or conversion improvement until the before/after dataset exists.
