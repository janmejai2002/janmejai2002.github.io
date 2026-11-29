# janmejai.in — Website Information Architecture

**Status:** Review draft · Sprint 02 · 29 November 2026  
**Purpose:** Organise the personal-brand hub without breaking existing URLs, editorial automation or SEO.  
**Non-goal:** This is not approval to implement routes, rename sections or change production content.

## 1. IA principles

1. The homepage should quickly answer who Janmejai is, what he works on, what proof exists, and where a visitor should go next.
2. Organise around visitor intent—not internal project history.
3. Use one domain and paths initially; avoid premature subdomains.
4. Preserve all existing public URLs and automated publishing contracts.
5. Keep editorial, product, portfolio and service content distinct but connected.
6. Every major page should have one primary action and a clear secondary path.
7. Do not surface unfinished, unsupported or rights-blocked offers as purchasable.

## 2. Proposed top-level navigation

**Home · Writing · Projects · INFERENCE · About**

Contact is a quiet secondary action in the footer/About page, not a competing primary navigation item at launch. Under Writing, use topic pathways including **Applied Intelligence** and **Management & Careers**. The latter is the B-school/news vertical; it is not a separate master brand.

## 3. Proposed route map

| Proposed destination | Purpose | Existing route relationship | Primary visitor action |
|---|---|---|---|
| / | Personal-brand home and ecosystem overview | Existing homepage; preserve | Explore a relevant work stream |
| /about/ | Biography, focus, experience and contact context | Existing route; preserve | Contact / view profile |
| /writing/ | Editorial index across AI, management and learning | New editorial landing concept; preserve /blog/* and add only after route inventory | Read / subscribe |
| /writing/applied-intelligence/ | Applied AI analysis, explainers, research notes and build learnings | Editorial taxonomy; not a new brand domain | Explore applied AI |
| /writing/management-careers/ | B-school, management and career intelligence | Existing /news/ content must remain reachable | Browse coverage |
| /writing/bschool/ | B-school news and interview preparation archive | Existing /news/ content must remain reachable | Browse coverage |
| /projects/ | Curated project and product portfolio | Existing project data/pages to be audited | Open a project |
| /tools/ | Utilities and interactive resources | Preserve existing /tools/* routes | Use a tool |
| /inference/ | INFERENCE product landing page | Existing route; preserve | Explore product details / enquiry only |
| /research/ | Research, evaluation and AI safety work | New concept; create only when content is ready | Read evidence |
| /contact/ | Contact routes and professional enquiries | New concept or anchor to About | Send an enquiry |

### Compatibility-first route policy

The route map is conceptual. Before implementation:
- inventory all current routes, redirects, inbound links and sitemap entries;
- preserve /blog/*, /news/*, /inference/*, /about/, /tracker/, /tools/*, /rss.xml, /llms.txt, /robots.txt and sitemap endpoints;
- do not move article slugs or content IDs;
- if a new alias is introduced, retain the old URL as a working route or implement a tested path-preserving redirect;
- do not rename Notion databases, sheet tabs, workflow inputs or content schemas as part of a site IA change.

## 4. Page hierarchy and content modules

### Home
1. Name and concise positioning.
2. Short proof-led introduction.
3. Three clear pathways: Writing, Projects, INFERENCE.
4. Selected work with status labels and evidence.
5. Current focus / latest writing.
6. Quiet services/contact invitation, if approved.
7. Footer with About, contact, social profiles and legal/policy links when available.

### Writing
- Editorial landing page with clear topic taxonomy.
- AI / applied intelligence.
- B-school / management.
- Tutorials and explainers.
- Research notes and opinions, clearly labelled.
- Newsletter subscription only after provider, consent and privacy copy are confirmed.
- Keep RSS and existing blog URLs functional.

### Projects
Each project should show problem and intended user; Janmejai's role and collaborators; what was built and current status; stack/architecture where useful; evidence; known limitations and next step. Do not invent metrics or imply production use for a prototype.

### INFERENCE
- Product purpose and intended learner.
- What is included, with current edition/version and update date.
- Sample / preview and learning outcomes.
- Authorship and attribution.
- Transparent availability and enquiry route.
- No checkout, price or licence promise until rights and fulfilment gates are closed.

### About / Contact
- Short professional biography.
- Current focus and credible experience.
- Selected affiliations only when verified and permissioned.
- Contact pathways with spam/privacy considerations.
- Resume/profile links where current and approved.

## 5. Content model

| Type | Core fields |
|---|---|
| Article | title, summary, date, topic, author, canonical slug, status |
| Project | name, problem, role, status, stack, evidence, links, last verified |
| Product | name, audience, version, contents, authorship, availability, rights status |
| Research item | question, method, findings, limitations, source/evidence, date |
| Service | problem, scope, deliverables, exclusions, proof, enquiry path |

The existing Notion/Sheets publishing pipeline remains authoritative for its current content types. Any new schema requires impact analysis and explicit approval.

## 6. Discovery and cross-linking

- Articles link to relevant projects or tools only where there is a real connection.
- Projects link to technical write-ups and relevant demos.
- INFERENCE links to educational writing and samples.
- About links to selected proof, not an exhaustive timeline.
- Every page has breadcrumbs or a clear route back to its parent.
- Use related-content blocks sparingly; relevance beats volume.

## 7. SEO and migration constraints

- Domain migration is a separate technical release; do not combine it with a content restructure.
- Keep page titles, descriptions, dates, article slugs and structured-data entity identities stable during the domain-only move.
- Canonicals, RSS, sitemap, robots, llms.txt and IndexNow must agree on the new origin after cutover.
- Preserve the old GitHub Pages host and historical search properties during transition.
- Verify redirects and route parity before changing navigation.
- Do not add duplicate analytics tags or replace existing analytics IDs as part of IA work.

## 8. Strategic decisions and implementation gates

- Editorial umbrella: **Applied Intelligence**, endorsed by Janmejai; no separate publication brand at launch.
- Newsletter: **The Applied Intelligence Briefing**, one weekly free edition after cadence and email platform are validated.
- Navigation: **Writing**.
- B-school coverage: **Management & Careers** vertical within Writing; preserve /news/* routes.
- Keep INFERENCE separate from the general projects portfolio.
- Keep /research/ as a future route until it has enough distinct, evidence-backed material.
- Contact remains a secondary pathway, initially on About/footer; create /contact/ only if a dedicated workflow becomes useful.
- The /writing/ taxonomy is a future IA target, not a reason to move content during the domain-only migration.

**Acceptance for Sprint 02:** owner review of the hierarchy, route compatibility principles and primary navigation. No routes or production code changed.
