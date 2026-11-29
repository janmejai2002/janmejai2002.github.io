# Sprint 03 — Editorial and Content Architecture

**Status:** Information design recommendation · 29 November 2026  
**Purpose:** Define how Writing, Applied Intelligence, Management & Careers, Projects and INFERENCE work together without breaking current routes or publishing automation.

## 1. Brand and navigation model

- **Master identity:** Janmejai Singh Minhas.
- **Navigation label:** Writing.
- **Editorial descriptor:** Applied Intelligence.
- **Editorial promise:** Research, explanation and field notes on how AI systems work, where they are useful, what can go wrong, and what builders and organisations should do next.
- **Vertical:** Management & Careers, including B-school news and interview intelligence.
- **Newsletter name:** The Applied Intelligence Briefing (future product; do not promise cadence until reliable).
- **Separate product:** INFERENCE, rights-gated.

The editorial descriptor is not a separate masthead or company. Departments are categories, not brands.

## 2. Content model

### Applied Intelligence departments

| Department | Reader question | Content shape |
|---|---|---|
| Signals | What changed, and why does it matter? | Selective, sourced brief with consequence and caveat |
| Explainers | How does this concept/system actually work? | Technical or conceptual walkthrough |
| Business & Management | What does adoption change for organisations? | Decision analysis, economics, operating-model implications |
| Build Notes | What did the experiment reveal? | Implementation notes, architecture, failures and trade-offs |
| Evaluation & Safety | How do we know it works, and where does it fail? | Benchmarks, tests, red-team/evaluation reports |
| Research Notes | What does the evidence actually say? | Paper review, replication, synthesis and limitations |

### Management & Careers vertical

Keep it within Writing, with a distinct landing/filter view:
- business and industry developments relevant to management learners;
- B-school and placement/interview intelligence;
- functional lenses (consulting, finance, product, operations, marketing);
- question-led case digests and interview prompts.

The existing archive's actual taxonomy must be preserved until a separate content inventory confirms whether it maps cleanly to the proposed labels. Do not rename existing Notion properties, Sheet tabs, track IDs or route slugs in this sprint.

## 3. Recommended route model (future-facing only)

| User-facing destination | Proposed route | Current-state rule |
|---|---|---|
| Writing landing | `/writing/` | New route only after implementation approval |
| Applied Intelligence | `/writing/applied-intelligence/` | Future route; preserve `/blog/*` |
| Management & Careers | `/writing/management-careers/` | Future landing; preserve `/news/*` |
| Projects | `/projects/` | Inspect existing route before changing |
| About | `/about/` | Preserve |
| INFERENCE | `/inference/*` | Preserve product routes |
| Tools | `/tools/*` | Preserve |
| Tracker | `/tracker/` | Preserve |
| RSS | `/rss.xml` | Preserve feed URL and feed semantics |

These are information-architecture proposals, not a route migration order. Keep existing canonical URLs until a route/backlink inventory, redirect plan and explicit release approval exist.

## 4. Editorial metadata: recommended display layer

A future display layer may expose:
- department;
- reader intent (learn, decide, build, evaluate);
- content format (analysis, explainer, field note, research review, case digest);
- publication/update date;
- author and contributor;
- source list and correction/update note.

Do not add or rename Notion/Sheets fields in this sprint. First map current frontmatter, Notion databases, Sheet tabs and automation contracts. If the current schema cannot support a display facet, derive it at build time only when deterministic and non-destructive; otherwise defer.

## 5. Newsletter: The Applied Intelligence Briefing

Recommended first issue structure:
1. One lead idea and why it matters.
2. Three carefully selected signals with primary-source links.
3. One practical build/evaluation note.
4. One useful action, question or resource.

Operating rules:
- one weekly free newsletter only after the publishing cadence is demonstrably sustainable;
- no paid tiers or multiple segmented newsletters at launch;
- choose provider only after consent, privacy, data export, deliverability, suppression/unsubscribe, and India-specific commercial/payment requirements are reviewed;
- never silently add existing readers to an email list;
- do not add a subscription form before the provider, privacy notice and explicit consent mechanism are ready.

## 6. Editorial quality rules

- Original synthesis and first-hand implementation detail should be the differentiator.
- Signals should be selected for consequence, not volume.
- Separate reporting from opinion and inference.
- Distinguish research result, prototype, production deployment and personal hypothesis.
- Link primary sources and disclose limitations.
- Corrections should be visible and dated.
- Do not claim a piece was human-reviewed if the actual workflow does not support it.
- Do not imply the entire archive has one uniform editorial verification level.

## 7. Homepage editorial module

Recommended module:
- one featured article with a clear reader question;
- two or three recent pieces across distinct departments;
- one route to browse all Writing;
- a quiet Management & Careers entry.

Do not show six equal department tiles or a long feed. Editorial curation should make the best work legible.

## 8. Migration safety

Before implementing any new route or category:
1. inventory current routes and internal links;
2. inventory frontmatter and content collections;
3. map Notion databases and Sheet tab contracts;
4. map RSS, sitemap, robots and `llms.txt`;
5. identify backlinks and indexed URLs;
6. design redirects and canonical rules;
7. test the publishing workflow against old and new paths;
8. ship route changes separately from domain cutover.

## 9. Open decisions for a later sprint

- Exact route and landing-page structure after inventory.
- Whether Management & Careers is a subpath or a section/filter on `/writing/`.
- Newsletter provider and launch threshold.
- Whether article department is stored in frontmatter or derived.
- Newsletter issue cadence and ownership.
