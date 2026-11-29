# Coding-Agent Handoff — Brand & Platform Evolution

**Version:** 1.0 · **Date:** 29 November 2026  
**Status:** Planning / docs-only. `janmejai.in` has been purchased through Spaceship; no production rebrand, DNS change or website cutover has been approved.  
**Owner:** Janmejai Singh Minhas

> This file is the implementation brief for coding agents. It does not authorise a production deploy, domain change, rebrand, public copy replacement, checkout change, analytics credential change or publishing-engine rewrite.

## 1. Read first

Before acting, read:
1. AGENTS.md — project constitution and invariants.
2. docs/AGY-HANDOFF.md — current technical handoff (as required by AGENTS.md).
3. docs/HOW-IT-WORKS.md and docs/HARNESS-PLAN.md.
4. docs/DESIGN-SYSTEM.md — current design authority.
5. docs/brand-strategy/01-brand-platform-strategy.md — strategic context.
6. This file.

If any instruction conflicts, preserve the existing publishing / safety invariants in AGENTS.md. This handoff only adds the brand-platform scope; it does not replace the repository constitution.

## 2. Strategic north star

Build a founder-led, research-led applied intelligence platform around **Janmejai Singh Minhas**. The brand should connect:
- research and AI safety;
- the AI journal and weekly newsletter;
- skills, MCP servers, agents, tools and products;
- scoped implementation, evaluation, advisory and education services.

Positioning draft:

> I research, evaluate and build applied AI systems—and explain how they create practical value for people and organisations.

Working promise: **Research what matters. Test what works. Build what helps.**

The publication working title is **Applied Intelligence Briefing**; this is not yet a final public name. INFERENCE remains a flagship education product subject to written IP/licence clearance.

## 3. Explicitly not approved yet

Do not:
- change the live site name, wordmark, logo, page titles, canonical URLs or social metadata;
- remove wAIbi-sabi text or assets from production;
- rename repositories, folders, Notion databases, sheet tabs, Apps Script projects, Cloudflare resources or GitHub workflows;
- buy/register additional domains, transfer the purchased domain, change nameservers or edit DNS without an approved change plan and explicit owner approval;
- change DNS, GitHub Pages custom domain, SSL, sitemap host, Search Console / Bing properties or analytics IDs;
- create new public service/pricing claims or guarantee outcomes;
- publish case studies containing confidential employer/client material;
- change checkout links, payment provider settings, prices, licence text or fulfilment;
- change INFERENCE commercial status until co-author rights and source licence are reconciled;
- create or modify HubSpot CRM records unless the owner approves the exact records and fields;
- add a new email platform, pixel, analytics script or consent cookie without an approved integration design;
- weaken any existing editorial, build, human-approval or reconciliation gate.

No production code changes in this planning phase. Work from an isolated branch after receiving explicit implementation approval.

## 4. Current repository facts observed 29 Nov 2026

- Astro 5 static site in site/, GitHub Pages deployment from main.
- Existing public root: https://janmejai2002.github.io/.
- Owner confirmed purchase of `janmejai.in` through Spaceship on 29 Nov 2026. Checkout screenshot showed US$5.03 for a one-year registration and US$5.97 renewal; the owner confirmed the purchase. Treat those as checkout figures, not a substitute for account verification. The coding agent must verify lifecycle status, exact expiry, auto-renew, privacy/contact status and nameservers from the Spaceship account before planning changes. No DNS or site hosting change has been made.
- Existing navigation in site/src/layouts/Base.astro: Blog, BSchool, INFERENCE and About; RSS; footer links to blog, AI claims tracker and calculator.
- Main profile page: site/src/pages/about.astro.
- Portfolio page/data: site/src/pages/_projects.astro and site/src/data/projects.ts.
- SEO/schema: site/src/components/SEO.astro.
- Public site verification / analytics settings: site/src/seo.ts.
- Umami Cloud website ID is already present in site/src/seo.ts; SEO.astro loads the Umami Cloud script in production when that ID is set.
- Microsoft Clarity is also configured and conditionally loaded.
- RSS exists at /rss.xml; robots and sitemap already exist.
- Existing content operations are Notion-controlled and have automated research, drafting, validation and deployment routines. Follow AGENTS.md and current docs; do not assume obsolete workflow details from older docs.
- Current repo identity and wordmark still say wAIbi-sabi. This is intentional legacy state until a migration is approved.
- About page includes Amex, published-paper and Gray Swan claims. Some Gray Swan numeric/rank metrics appear inconsistent between About and Projects. Do not reproduce in new marketing copy until reconciled and dated.
- INFERENCE is co-authored. A source licence conflict (source book.yml says “Free to share with attribution. Not for sale.” while site product data includes paid editions) must be resolved in writing before commercial copy or checkout work.
- Do not imply Gray Swan endorsement.
- Validate every numerical claim before reusing it.

## 5. Work to do only after explicit approval

### P0 — migration plan (docs first, no production code)
Prepare a technical migration design for moving from GitHub Pages / github.io identity to an owner-controlled domain:
- destination domain and DNS provider;
- GitHub Pages custom-domain procedure and verification;
- HTTPS / certificate propagation;
- Astro.site, canonical URLs, sitemap, RSS, robots, llms.txt, structured data and absolute OG URLs;
- Search Console and Bing Webmaster verification/property continuity;
- Umami/Clarity site scope and whether analytics should be carried over or split;
- redirects from every old indexed route to an equivalent new route;
- internal links, image URLs, feeds, external links and social bios;
- rollback procedure and deployment smoke tests.

Acceptance criteria:
- every old public route maps to one destination or an intentional 404;
- no redirect chains or loops;
- canonical URLs point only to the new canonical host after cutover;
- sitemap and RSS validate on the new host;
- robots and crawler access are verified;
- Umami still records pageviews exactly once;
- old host remains accessible/redirecting as supported;
- no change to publishing state machines or editorial data.


### P1 — Spaceship MCP integration and domain audit (read first; no DNS writes)

The owner has purchased `janmejai.in` through Spaceship. Add a secure Spaceship integration to the coding-agent environment so domain state and DNS can be inspected reproducibly.

Official documentation:
- MCP endpoint: `https://mcp.spaceship.com/mcp`
- Official tools reference: https://www.spaceship.com/knowledgebase/spaceship-mcp/
- OAuth connection; access is granted through Spaceship's consent screen. The provider documents separate Read and Read and write permission choices. For this audit, choose **Read only**. Never put a Spaceship password, OAuth token, refresh token or API credential in Git, Notion, prompts, logs or committed MCP configuration.
- Spaceship's supported-apps page, updated 23 Nov 2026, lists ChatGPT, Codex, Cursor and other tested clients; Google Antigravity is not listed. Google Antigravity documents remote MCP over Streamable HTTP and OAuth/DCR, so the integration is plausible but must be tested, not assumed. Official sources: https://www.spaceship.com/knowledgebase/ai-apps-supported-by-spaceship-and-spacemail-mcp/ and https://antigravity.google/docs/ide-mcp.
- Antigravity's proposed local configuration is `mcpServers.spaceship.serverUrl = "https://mcp.spaceship.com/mcp"`; authenticate in Antigravity's MCP settings only if the server's OAuth flow is presented. Do not generate, invent or commit OAuth client credentials. Choose Spaceship's Read-only consent scope.
- Custom MCP connections in ChatGPT are currently documented for Business and Enterprise/Edu on web, not this owner's ChatGPT Go / Android surface. Use Antigravity as the first candidate client or use the Spaceship dashboard manually; do not promise that the current ChatGPT mobile app can host the connector.

Initial scope — READ ONLY:
1. Connect with Spaceship's **Read** permission only. If the selected client cannot limit scope to Read, do not connect it for this audit.
2. Read `domains_list` for `janmejai.in`; record lifecycle status, registration/expiry timestamps, auto-renew, privacy-protection state, nameservers, verification status and assigned contact IDs.
3. Read current DNS records with `dns_records_get`; export a dated baseline before proposing any edits.
4. Reconcile the returned data with the Spaceship dashboard/receipt. Report discrepancies; do not guess.
5. Produce a proposed DNS plan for GitHub Pages, including apex and `www`, HTTPS/certificate verification, canonical host, redirects, RSS/sitemap/robots and rollback. This plan is design-only at this stage.

High-risk actions requiring a separate, explicit owner approval for each change:
- `dns_records_save`, `dns_records_delete`, `domain_set_nameservers`, `domain_set_contacts`, and any other write-capable operation.
- `domain_register` is a money-spending, irreversible operation. Do not invoke it for `janmejai.in` or any other domain as part of this task.
- Do not purchase hosting, email, website-builder, marketplace or other add-ons through the integration.
- Do not change registrar contacts or transfer ownership to a future company until that entity exists and the owner approves the exact change.

Before any future DNS write, show the owner the exact record-level diff (current value → proposed value, type, host, TTL, purpose and rollback value) and wait for explicit approval. Never interpret “integrate Spaceship MCP” as authorisation to modify DNS.

Acceptance criteria:
- OAuth is handled by the client credential store and no secret appears in repository files, logs or screenshots.
- A read-only audit of `janmejai.in` is captured with timestamp and source.
- A proposed GitHub Pages DNS/cutover/rollback plan is documented but not applied.
- No DNS records, nameservers, contacts, renewals, subscriptions, billing or domain ownership are changed.
- The MCP connection can be disabled/revoked cleanly.

Spacemail MCP (`https://mcp.spacemail.com/mcp`) is out of scope until the owner chooses and activates a mailbox. Do not connect it or start a mailbox trial as part of this domain task.

### P0 — janmejai.in GitHub Pages migration (design complete; no implementation authorised)

The owner has purchased `janmejai.in` through Spaceship. A detailed runbook now exists at `docs/brand-strategy/JANMEJAI-IN-MIGRATION-RUNBOOK.md`. Read it before touching the domain or site host. It records the current Astro 5 + GitHub Actions architecture, hardcoded old-host references, GitHub Pages verification sequence, required DNS record plan, source updates, analytics/search continuity, acceptance tests and rollback.

Key implementation observations:
- The repo deploys via a custom GitHub Actions workflow; GitHub says the branch-publishing CNAME file is not used for custom Actions workflows. Configure the repository's Pages custom-domain setting instead; do not rely on a committed CNAME file.
- Verify the domain through GitHub profile Pages settings using the exact TXT record GitHub generates before configuring DNS.
- Target canonical host is `https://janmejai.in`; configure apex A records and a `www` CNAME only after the verification and repository-setting steps.
- Source updates include `site/astro.config.mjs`, `site/src/pages/llms.txt.ts`, `site/public/robots.txt` and hardcoded IndexNow URL origins in `.github/workflows/deploy.yml`. SEO/OG/JSON-LD and RSS mostly derive from Astro.site/context.site.
- Keep current page routes, article content, editorial state machine, existing analytics IDs, and `wAIbi-sabi` visible identity unchanged during a domain-only migration.
- Preserve old Search Console/Bing/OpenSEO properties and analytics history while adding new-domain measurement.

No DNS, repository Pages setting, production source, search property or analytics change has been made. Each write/cutover action needs separate explicit owner approval.

### P1 — information architecture proposal
Propose (do not implement yet) a top-level IA such as:
- Journal (articles and archives)
- Briefing (newsletter archive / signup)
- Research (papers, AI safety, Gray Swan evidence)
- Builds (MCPs, skills, agents, tools and GitHub projects)
- Services (MCP/integration sprint, agent workflow sprint, AI evaluation/red-team, advisory/research, workshops)
- INFERENCE (flagship educational product)
- About / Work with Janmejai

Keep existing high-value URLs stable where possible. Create a route inventory and redirect map before any slug migration.

### P1 — homepage and services wireframes
Prepare non-production wireframes and copy proposals for:
- founder-led homepage with clear “what I do / what I've built / what you can read / work with me” choices;
- latest newsletter issue / signup;
- featured builds and evidence links;
- services overview and scoped offer pages;
- case-study format with evidence, role, constraints, outcome, limitations and permission;
- footer/contact and professional social links.

Do not make the homepage a generic “AI agency” page. The publication and research must remain prominent.

### P2 — newsletter integration design
Compare and recommend a provider only after requirements gathering:
- exportable first-party subscriber list;
- double opt-in / consent and unsubscribe handling;
- segments for technical, business, research/safety and learning interests;
- RSS-to-email and weekly issue flow;
- SPF, DKIM and DMARC for sending domain;
- automation integration with current Notion editorial pipeline;
- cost at 1k / 2.5k / 10k subscribers;
- India eligibility for paid subscriptions, if relevant.
No new email vendor or subscriber data migration until approved.

### P2 — analytics bridge design
Umami Cloud tracking is already in site source. Design a secure read-only bridge:
- base API: https://api.umami.is/v1;
- use an API key stored in a secret manager (Cloudflare Worker secret or comparable);
- allowlist required read endpoints and fields only;
- fetch aggregate daily statistics, pageviews, referrers and event summaries only;
- never expose raw visitor records, IPs, identifiers or secret-bearing debug output;
- rate-limit, cache, log errors without logging credentials;
- define retention and a small data dictionary;
- decide whether aggregate output goes to Google Sheets for Windsor.ai ingestion or to a private reporting endpoint/MCP;
- test against the existing Umami website ID before scheduling.
Do not request the key in chat. The owner must add it to the secret manager.

### P3 — product and offer documentation
Create product templates for MCP servers, skills and agents:
- user / buyer and problem statement;
- supported use cases and explicit non-goals;
- installation and example;
- security/privacy model and permissions;
- evaluation/test evidence and known limitations;
- supported versions and compatibility;
- changelog, licence, support policy and issue reporting;
- free vs paid boundary and usage-based costs;
- upgrade and removal instructions.

Create service proposal templates with scope, deliverables, dependencies, exclusions, acceptance criteria, security, timeline, price logic, change control and handover.

## 6. Coding workflow and quality gates

- Use a dedicated feature branch; no direct commit to main.
- Never work on notion/approved-articles.
- Preserve all registry-defined article caps, artwork tokens, human approval rules and close-loop assertions.
- For any SEO/content migration, preserve article publication dates and authorship; do not manufacture dates, authors or structured data.
- Run existing build, harness and doctor checks required by AGENTS.md.
- Inspect all generated diffs, routes, canonicals, RSS, sitemap and redirects.
- Include a rollback note for any deployment-sensitive change.
- Open a draft PR with evidence and explicit unresolved questions. Do not merge or deploy without owner approval.
- Do not delete legacy brand assets or files until the migration has had an agreed observation period and rollback window.

## 7. Owner inputs the coding agent must not invent

- final domain and purchase confirmation;
- final publication name and approval to use it publicly;
- final service rates / prices / commercial terms;
- client names, testimonials and case-study permissions;
- reconciled Gray Swan figures and supporting evidence;
- co-author IP/licence agreement for INFERENCE;
- chosen newsletter vendor and approved sender domain;
- Umami API secret and secret-manager access;
- final company/legal entity name, GST/business registration and applicable legal advice;
- permission to change any live deployment, domain or public brand element.

## 8. Definition of done for a branding implementation

A migration is only ready for release when:
1. brand architecture and copy are approved by the owner;
2. chosen domain and legal searches are completed immediately before registration;
3. redirect and canonical migration is tested;
4. all routes, feeds, structured data and social preview cards are checked;
5. email/analytics integrations are consent-compliant and do not double-track;
6. evidence/metrics are reconciled and confidential work remains protected;
7. existing publication pipeline still passes its safety gates;
8. owner explicitly approves merge and deployment.

## 9. Task ownership split

**ChatGPT / strategy and operations lane**
- research market, naming, domain, SEO and newsletter platforms;
- develop positioning, offers, pricing logic and content strategy;
- maintain this handoff and decision log;
- build non-production documents, checklists, measurement plans and outreach material;
- run read-only analytics and connector checks;
- identify approvals and dependencies.

**Coding-agent lane**
- inspect repository and implement only approved technical tasks;
- build layouts/pages/components/integrations/redirects;
- add tests and documentation;
- report touched files, tests, risks and rollout/rollback;
- make no unapproved brand/legal/business decisions.

**Owner**
- decides brand/domain, gives credentials through secret managers, approves legal/IP and pricing, validates personal claims and client permissions, and authorises merges/deployments.

## 10. HubSpot setup context

The HubSpot portal is connected and its onboarding goal is `manageSalesPipeline`. Two explicitly approved configuration changes have been completed:
- The default Deal pipeline (`default`) is now **Applied AI Services**, with the eight approved stages and probabilities.
- The Deal dropdown **Service line** exists with the seven approved options; internal name `service_line`.

The write tools confirmed both settings were saved. No CRM records were created, updated, deleted or associated. The two sample contacts and the sample company were preserved. Do not recreate or overwrite the saved pipeline/property. Read `docs/brand-strategy/HUBSPOT-CRM-OPERATING-PLAN.md` before further HubSpot work. Currency, timezone, inbox, meetings, contacts/imports, invitations, communications and automations remain separate decisions / approval gates.

## 11. Immediate coding-agent queue

No production implementation is authorised yet. Start with the following non-destructive tasks after the owner approves the relevant scope:
1. Connect the official Spaceship MCP in the selected coding-agent environment using OAuth and read-only access; audit `janmejai.in` and document its current registrar/DNS state. Do not write DNS or contact changes.
2. Produce the GitHub Pages custom-domain migration design, DNS record plan, redirect inventory and rollback plan.
3. New navigation / homepage wireframe.
4. Services page wireframe and copy skeleton for the five offer families.
5. Newsletter page / archive wireframe.
6. Product detail-page template for MCP / skill listings.
7. Test plan for SEO, RSS, sitemap, schema, redirects and analytics deduplication.

Do not start these tasks until the owner approves the brand direction and scope.
