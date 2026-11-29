# Proof-Point & IP Clearance Register

**Status:** Open risk register; evidence and rights decisions required before public reuse or commercial expansion.  
**Prepared:** 29 November 2026.  
**Purpose:** Prevent the website, publication and sales material from making unsupported claims or using co-authored material beyond documented rights.

> This register is an operational and research aid, not legal advice or a legal opinion. It records what repository files currently say; it does not decide ownership or rights.

## 1. INFERENCE: commercial rights conflict

### Repository evidence

The public repository root was inspected. It contains no root `LICENSE` file in the current directory listing. The `book.yml` field contains the plain-language text “Free to share with attribution. Not for sale.” and `seo.license_url` is blank. That is a recorded licence statement in project metadata, but the review did not find a separate linked legal licence instrument or a signed co-author agreement in the files inspected. Do not assume the metadata field, by itself, resolves ownership or commercial permissions.

The repository's `STATUS.md` identifies both Janmejai Singh Minhas and Chaitanya Sharma as co-creators and co-authors and records Chaitanya's write access to the repository. This establishes the public authorship / collaboration record, not the complete rights chain or contribution-by-contribution ownership.

The public repository `janmejai2002/inference-compendium` contains `book.yml` with these declarations:
- Title: INFERENCE.
- Edition: 2027 · Edition 1.0 (Release Candidate).
- Authors: Janmejai Singh Minhas and Chaitanya Sharma.
- Publisher: “Compiled by Janmejai Singh Minhas and Chaitanya Sharma”.
- Licence: **“Free to share with attribution. Not for sale.”**

The website product data currently contains commercial product descriptions, prices and purchase/inquiry CTAs:
- Individual domain track: ₹499 / $19.
- Full edition: ₹1,999 / $49.
- Placement Accelerator: ₹3,499 / $79.
- Campus packages are also offered through cohort / institutional inquiry paths.

The website's INFERENCE data identifies both Janmejai Singh Minhas and Chaitanya Sharma as co-authors. The repository's `STATUS.md` records both as co-creators and notes Chaitanya's write access to the repository.

### Payment and fulfilment reality

The current website code does not yet contain live payment-processing URLs for the INFERENCE SKUs:
- `site/src/data/inference.ts` comments that the Razorpay / global merchant-of-record URLs should be replaced with live links at launch.
- The current INR and USD CTA targets are `mailto:` inquiry links for the Individual Domain Track, Full Edition and Placement Accelerator.
- Campus tiers also route to email inquiries.
- The site describes private Web Reader access, watermarked A4 PDFs, update entitlements, flashcards, audio briefings and seat licensing, but the code review did not inspect a fulfilment / entitlement / receipt system proving those are provisioned automatically.

Therefore the current public page is a **priced inquiry catalogue**, not a verified self-serve checkout or payment/fulfilment system. Do not describe the SKUs as already transactable, promise automated delivery or create a paid HubSpot deal from a CTA click. This does not resolve the licence conflict; it simply identifies the current operational state from code.

### Why this is a release gate

The source licence text and the website's commercial positioning are inconsistent. This register does not determine who owns each right, whether other source materials carry third-party terms, or what the co-author intended. Do not infer that the site's checkout copy overrides the repository licence or that a co-author's GitHub access by itself grants commercial rights.

India's Copyright Act, 1957 includes a definition of “work of joint authorship” in Section 2(z), a first-ownership rule in Section 17 subject to statutory exceptions, and a written-licence provision in Section 30. These provisions make the actual authorship, contribution, employment / commissioning facts and the written permission chain important questions; they do not allow this desk review to decide the parties' legal rights. A copyright lawyer should assess the facts and draft / review the agreement before sale or licensing decisions.

Official references:
- [Copyright Act, 1957 — joint authorship definition (IP India)](https://copyright.gov.in/Copyright_Act_1957/chapter_i.html)
- [Copyright Act, 1957 — Section 17 (first owner, IP India)](https://ipindia.gov.in/acts/copyright-act-1957/section-14-6)
- [Copyright Act, 1957 — Section 30 (licence in writing, IP India)](https://ipindia.gov.in/acts/copyright-act-1957/section-30-4)

Official references:
- [Copyright Act, 1957 — Section 30 (IP India)](https://ipindia.gov.in/acts/copyright-act-1957/section-30-4)
- [IP India Copyright FAQ](https://ipindia.gov.in/pages/copyright/learn/faqs)

### Required written agreement checklist

Prepare an agreement among all relevant authors / rights holders that addresses:
1. Who owns copyright in the book, chapters, diagrams, glossary, source notes, code, design system, name and derivative materials.
2. Which author may publish the work online, distribute PDFs, print copies and offer paid editions.
3. Whether individual tracks, full editions, bundles, audio, flashcards, institutional/cohort and corporate licences are permitted.
4. Whether rights are exclusive or non-exclusive, territories, language, term and permitted channels.
5. Revenue share, cost allocation, tax/invoicing responsibility and payment schedule.
6. Attribution, author ordering, publisher/imprint wording and use of names/biographies.
7. Who may edit, update, translate, create derivative works and approve new editions.
8. Treatment of third-party figures, datasets, excerpts, software, fonts and other incorporated material.
9. Existing readers, recipients, purchasers or institutions and how they are treated.
10. Refunds, warranties, support obligations, liability, indemnity, termination and post-termination distribution.
11. Repository access, branch protections, release authority and handling of future contributions.
12. Governing law, dispute resolution and independent legal review.

**Release rule:** do not introduce new paid tiers, change current licence text, change checkout or payment handling, make fresh commercial promises, or represent the commercial conflict as resolved until the rights holders have agreed in writing and the agreement has been reviewed. This register does not direct an immediate takedown or alteration of existing public pages; that is a separate decision with legal advice.

## 2. Gray Swan: reconcile the proof before marketing reuse

### What the repository currently says

| Surface | Current claim | Evidence issue |
|---|---|---|
| `site/src/pages/about.astro` | `#352` “Gray Swan global rank”; 36 unique model breaks; 414 attack submissions | No leaderboard name, denominator, date or snapshot is shown beside the public stat |
| `site/src/data/projects.ts` | 36 unique breaks; `#59` “Global Rank (Indirect Injection)”; `#85` “Global Rank (Q1 2026)” | The category / period labels differ from the About page's unqualified overall rank |
| `site/src/data/products.ts` | Gray Swan `#352` and 36 breaks as advisory proof | Uses the overall-rank claim in a commercial context; confirm current scope before reuse |
| `site/src/pages/advisory/index.astro` | `#352` global rank, 36 unique breaks, 414 submissions | Commercial proof panel should match the dated, documented source |

These may represent distinct leaderboards, time windows or metric types rather than a single numerical contradiction. The current repository presentation does not make the distinctions sufficiently clear. Do not collapse them into one “global rank”, infer a stable percentile, or imply endorsement by Gray Swan.

### Evidence required

For each public rank / count, preserve:
- exact leaderboard name and category;
- rank, total participant count / denominator, and the platform's own ranking definition;
- measurement date and time window;
- count type (submissions, accepted findings, unique breaks, validated model failures, etc.);
- account/profile URL and screenshots or exports showing the relevant state;
- any terms restricting publication or use of platform marks.

Until that evidence is reconciled, the safest public bio language is a non-quantified description of adversarial testing experience, provided that the participation and wording are authorised. Any refreshed numerical claims require a dated footnote and a link to permitted evidence.

## 3. Other public proof points to verify

| Claim family | Public surface | Required verification before reuse |
|---|---|---|
| American Express | About, Projects, advisory | Verify exact role, time period, permitted public description and confidentiality. Describe personal work only; never imply AmEx endorsement or expose internal model names, data, documents or metrics. |
| Published research | About / CV | Cross-check paper titles, publisher pages, author names, publication status, impact metric source and date. Avoid calling a journal metric a paper-level impact score. |
| Academic status | About | Verify programme label, cohort and status are current for the publication date. |
| MARG ERP / other prior roles | About / CV | Reconcile dates, title, scope and any quantified outcomes to source evidence and employer disclosure permissions. |
| Project performance figures | Projects and product pages | Distinguish tested measurements, illustrative examples, estimates and aspirations. Publish method, baseline, sample, evaluation version and date. |
| “Zero hallucination” / “zero-hallucination” | About / advisory / product copy | Avoid absolute guarantees. Specify the evaluation scope and measured failure rate, or use a narrower description such as source-linked retrieval / deterministic citation checks only when substantiated. |
| Large user, document or savings counts | Product / service pages | Keep a claim ledger with source, timeframe, methodology, permission and accountable owner. |

### B-School news / interview archive volume

A programmatic read of the current `main` branch `site/src/data/news.json` on 29 November 2026 returned **708 entries**; the latest item date in that file was 28 November 2026. The product data's 708-story dossier reference therefore matches the current archive row count, although “verified” or “vetted” describes quality and needs its own review protocol.

The project portfolio data still displays **603+** case studies in its interview-news archive card. This is a stale count relative to the current 708-entry JSON source. Do not silently update public copy during this planning pass; add the mismatch to the next approved content-maintenance PR. When updating it, label the metric as an archive entry count and attach an as-of date rather than implying all 708 stories are independently vetted.

## 4. Claim ledger format

For every quantitative or affiliation claim that will be used in the About page, Projects, products, services, LinkedIn or newsletter, record:

| Field | Required value |
|---|---|
| Claim ID | Stable identifier |
| Exact wording | Exact approved sentence |
| Claim type | Role / affiliation / metric / outcome / testimonial / publication |
| Evidence source | Primary link, statement or record |
| Scope | Dataset, project, leaderboard, business unit or sample |
| Measurement period | Start/end date or snapshot date |
| Method | Calculation, benchmark, evaluation protocol or source method |
| Attribution | What the owner did vs team / platform / employer |
| Disclosure permission | Public, anonymised, NDA-bound, restricted |
| Limitation | Known uncertainty, exclusions, sample size |
| Approval | Owner / employer / collaborator / platform approval if required |
| Last checked | Date |

## 5. Naming and trademark clearance register

Working names that still need screening:
- **Applied Intelligence Briefing** — working publication title only.
- **INFERENCE** — product mark with a common-word collision and existing rights issue.
- **wAIbi-sabi** — legacy identity; transition recommendation only.
- **Applied AI Systems & Evaluation** — descriptive service line, not a claimed exclusive brand.

Suggested process:
1. Run exact, phonetic, spelling-variant and conceptual searches in [IP India's trademark public search](https://ipindia.gov.in/trade-marks-before-you-apply-search-existing-trademarks).
2. Search relevant goods/services and likely Nice classes based on actual use; have a trademark professional choose the classes rather than filing mechanically.
3. Search the [WIPO Global Brand Database](https://www.wipo.int/en/web/global-brand-database/index) and national registers in target markets.
4. Check company names, publications, websites, software repositories, app stores and social platforms.
5. Obtain professional advice on similarity, prior rights, ownership, filing strategy and territorial coverage.

IP India provides public trademark search services. WIPO explains that searches should cover identical and similar marks and the relevant goods/services; an empty search result is not confirmation of availability. See [WIPO search-before-filing guidance](https://www.wipo.int/en/web/madrid-system/how_to/search/index).

## 6. Do not publish / change until cleared

- Do not rewrite the INFERENCE licence, paid tiers or checkout routes.
- Do not claim that INFERENCE is commercially licensed until the agreement exists.
- Do not turn Gray Swan category ranks into a generic global rank.
- Do not imply endorsement by AmEx, Gray Swan, XLRI, publishers or other organisations.
- Do not use confidential client / employer material as a case study.
- Do not convert an illustrative figure into a measured result.
- Do not claim trademark availability based on a basic web search.

