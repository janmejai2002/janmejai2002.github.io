# Website Wireframes & Service Positioning Brief

**Status:** Non-production content and interaction brief.  
**Prepared:** 29 November 2026.  
**Design authority:** `docs/DESIGN-SYSTEM.md`.

> These are architecture and copy recommendations, not an approved public rebrand or production implementation. Preserve the current brand, design tokens, routes, editorial workflow and checkout paths until separately approved.

## 1. Design principle

The site should feel like a coherent body of work by a technically credible practitioner, not a generic agency landing page and not a directory of unrelated side projects.

The current design system's Kintsugi metaphor, palette tokens, Inter/Newsreader typography, light/dark theme behaviour, performance constraints and accessibility rules remain authoritative. Reuse existing components and patterns; do not invent a new visual identity to make the architecture look different.

## 2. Proposed site navigation

Recommended labels to test in a non-production wireframe:

- **Journal** — home, articles, B-school archive and RSS.
- **Research** — AI claims tracker, red-team/evaluation work and published research.
- **Builds** — projects, products, MCPs, skills, tools and open-source repositories.
- **Services** — advisory and implementation engagements.
- **INFERENCE** — its own co-authored product area, subject to rights resolution.
- **About** — personal profile, verified work, education and contact.

Navigation should remain compact at mobile widths. The current site has Blog, BSchool, INFERENCE and About in the main nav. The /advisory/ and /products/ destinations already exist but are not exposed in that primary navigation. The next implementation should surface discoverability without renaming or deleting legacy routes.

## 3. Page wireframes

### A. Homepage — founder-led work index

**Hero**
- Janmejai Singh Minhas.
- Positioning: “I research, evaluate and build applied AI systems—and explain how they create practical value for people and organisations.”
- Four clear reader paths: Read / Research / Explore builds / Work together.
- Avoid a generic “AI consultant” headline and unsupported numerical claims.

**Current work**
- One current research signal with date and source links.
- One current build with repository/demo and technical write-up.
- One current applied-AI business explanation.

**Four work pillars**
1. Research & Evaluation — what is being tested and what the evidence says.
2. Systems & Tools — reproducible tools, MCPs, agents and workflows.
3. Journal & Briefing — explainers, business cases and technical notes.
4. Services — defined engagements with a specific buyer and scope.

**Proof and authorship**
- Only use evidence approved in the Proof-Point & IP Clearance Register.
- Separate individual contribution from team, employer, platform and co-author contributions.
- Show dates and links for time-sensitive statistics.

**Newsletter**
- One weekly briefing promise, not multiple overlapping newsletters.
- Signup only after provider, sender identity, consent copy, preference fields and unsubscribe workflow are approved.

**Footer**
- Author identity, GitHub, LinkedIn, RSS, contact, privacy/legal information when appropriate.
- Existing useful tools / tracker links remain findable.

### B. Journal — canonical editorial archive

- Featured current issue / article.
- Browsable article archive by subject and editorial department.
- B-school / interview-news archive remains a specialist branch, not a confusing second master brand.
- Each item has date, author, source/update trail and a clear reading audience.
- CTA matches the article: guide, tool, repository, newsletter or service briefing.
- Preserve the current Notion status authority, article IDs, publishing dates and editorial gates.

### C. Research — evidence and evaluation index

Sections:
- AI deployment claims and evidence grades.
- AI safety / adversarial testing.
- Deterministic evaluation and reliability engineering.
- Published academic research.
- Methodology, limitations, corrections and disclosures.

Every claim record should identify source, date, scope, measurement method, sample and status. Keep platform/employer relationships factual and avoid endorsement implications.

### D. Builds — systems, tools and products

Present each project as a reusable technical artefact. **Cordis** is a candidate flagship case study after security and proof review; it should demonstrate the end-to-end “research → build → adversarial test → publish evidence” loop. Do not publish its current headline benchmark numbers until the evidence register is cleared.

Present each project as a reusable technical artefact:
- Problem and intended user.
- What it does and what it does not do.
- Architecture and dependencies.
- Live demo / repository / installation path.
- Security, permissions, data handling and privacy boundary.
- Evaluation evidence, known limitations and version.
- Licence, support boundary, issue reporting and changelog.

Keep the public tools and open-source layer accessible. Paid packaging belongs on a specific product page only after ownership, customer demand, fulfilment and support obligations have been checked.

### E. Services — applied AI implementation and evaluation

Recommended family structure:
1. **MCP & Integration Sprint** — connect tools and data safely to AI clients; deliver a working integration, auth/security design, tests, docs and handover.
2. **Agentic Workflow Sprint** — automate one bounded business workflow with clear human approval points, measured baseline, evaluations and runbook.
3. **AI Evaluation & Red-Team Assessment** — threat model, adversarial test plan, failure ledger, prioritised fixes and retest.
4. **AI Strategy / Research Sprint** — build/buy/partner decision, use-case economics, architecture options and roadmap.
5. **Applied AI Workshops** — tailored practical sessions, exercises and follow-up playbook.
6. **AI Change Assurance Review (Cordis-assisted)** — a bounded review of an AI coding-agent / CI workflow, using Cordis as one additional test-integrity and mutation-testing signal plus human review. Activate only after the command-construction and PR token-isolation issues recorded in the Cordis review are resolved.

Each service detail page follows:
- Who it is for.
- Trigger / problem.
- What happens during the engagement.
- Deliverables.
- Out-of-scope items.
- Client inputs / access required.
- Security, privacy and NDA boundary.
- Acceptance criteria.
- Indicative timeline (only once delivery capacity has been validated).
- Enquiry / scoping path.

The current /advisory/ page already has substantial content for red-teaming, deterministic evaluation, engagement packages and an NDA/editorial firewall. Keep AI product red-teaming (LLM/RAG/tool workflows) distinct from AI code-change assurance (test integrity and CI behavior). Improve the architecture by reusing and clarifying it rather than duplicating its packages on a second page. Do not change existing prices, package details or claims as part of this wireframe.

### F. INFERENCE — standalone co-authored education product

Keep the existing identity and author attribution visible. The product's public-commercial future is blocked until the source metadata, missing formal licence file, author/contributor rights, third-party assets and website commercial terms are reconciled in writing with all relevant rights holders. The current site uses email inquiry links rather than live payment URLs; do not represent it as a self-serve checkout. The free-reading experience can be reviewed separately, but do not change access tiers, paid routes or licensing in this pass.

## 4. Service positioning: recommended first offers

### First commercial wedge: MCP & Integration Sprint

**Buyer:** startup / SME product or engineering lead who needs an AI client to work with an existing data source or business tool.

**Promise:** a bounded, documented integration whose permissions, failure modes and test coverage are explicit.

**Potential deliverables:** discovery/spec, server or connector implementation, authentication and authorisation model, input/output schemas, tests, deployment instructions, operating notes and handover.

**Non-goals:** broad enterprise transformation, unrestricted access to production systems, unsupported vendor guarantees, or autonomy beyond the agreed workflow.

### Second commercial wedge: Agentic Workflow Sprint

**Buyer:** operations / product / function leader with one repetitive workflow whose cost, latency or quality can be measured.

**Promise:** one workflow redesigned and implemented with explicit autonomy boundaries and human review where needed.

**Potential deliverables:** current-state process map, baseline, target-state workflow, integration/agent implementation, exception handling, evaluation set, human escalation points, runbook and handover.

**Non-goals:** automating an entire department, removing human accountability, or promising savings before measurement.

### Evaluation as a differentiator

The existing /advisory/ offer can be positioned as the evaluation layer that makes both implementation offers safer:
- baseline and target criteria;
- threat model and misuse cases;
- deterministic checks plus model-based assessment where appropriate;
- regression suite;
- failure severity and remediation;
- retest and evidence pack.

Do not overstate a "zero hallucination" or perfect-safety guarantee. State what was tested, on what version, under which conditions, and what remains untested.

## 5. Newsletter experience and provider gate

The signup component needs:
- clear weekly editorial promise;
- one email field plus optional interest preferences;
- explicit consent text and link to privacy information;
- double opt-in where selected provider supports it;
- confirmation, unsubscribe and preference management;
- source attribution and a minimal data-retention policy.

Do not build a provider-specific form before comparing exportability, India/global payment eligibility if monetisation is later planned, email authentication, cost at 1k/2.5k/10k subscribers, Notion automation and consent handling. Do not import scraped or unsolicited contacts.

## 6. Implementation acceptance criteria

Any future coding PR should:
- preserve every existing public route and article slug unless a redirect map is approved;
- preserve Notion editorial status authority and all harness gates;
- reuse the existing design system and check light/dark modes;
- work at 320px without horizontal page scroll;
- keep touch targets at least 44px;
- use existing SEO components and avoid duplicate analytics tags;
- preserve RSS, sitemap, robots, llms.txt and structured-data behaviour;
- demonstrate build/test success and include screenshot evidence for key responsive states;
- include route, canonical, link and accessibility checks;
- keep all changes off `main` until reviewed and separately authorised.

