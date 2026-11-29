# Sprint 05 — portfolio evidence and permissions audit

**Status:** internal review document; not public copy.  
**Scope:** claims currently present in `site/src/data/projects.ts` and `site/src/pages/about.astro`.  
**Rule:** absence of evidence in this repository is not proof a claim is false. It means the claim is not yet safe to publish as a quantified or independently verifiable statement.

## Decision summary

| Area | Current public claim | Evidence / risk observed in repository | Recommended treatment |
|---|---|---|---|
| Publishing system | Seven scheduled Claude/Gemini routines; human rating gate; 31+ live articles; 100% human-gated | Contradicted by current operating docs and live article: five scheduled Gemini content tasks plus a separate Repairer; five tracks publish without human approval. | Corrected in PR #28. Recheck article count before retaining any count. |
| Red teaming | 36 unique breaks; top 15% globally; ranks #59 and #85 | Project data provides no dated leaderboard snapshots, profile URLs, evaluation definitions, model/version scope or reproducible case log. | Hold rankings and exact counts until evidence bundle exists. Consider a qualitative, bounded description only if work samples can be shared safely. |
| Interview news archive | 600+/603+ “vetted” case digests; daily sync | Live route exists, but no dated count, counting method, definition of “vetted”, duplicate policy or audit sample is attached to the project card. | Replace “vetted” with neutral “entries” and publish a dated count only after reproducible inventory. Keep route and feature description. |
| Amex credit-risk work | Production systems; model improvements; “0-Hallucination”; 100% source attribution | Employer/internal model details and performance claims may be confidential or non-public. No written permission or public artefact is recorded here. “Zero hallucination” is an absolute claim that cannot be inferred from source attribution. | Do not publish project-level internal details, metrics, screenshots, architecture or employer endorsement without written permission. If permitted, use a narrow first-person skills summary with no sensitive data. |
| Clinical computer vision | Peer-reviewed Elsevier/Springer research; 96% accuracy; impact factors; ~20 interns | About page names two venues and papers but does not include DOI links, complete citation metadata, authorship position/contribution, dataset/split protocol or dated impact-factor source. Team leadership and intern count are separate claims needing records. | Verify each paper against publisher/DOI; state exact personal contribution and co-author role. Remove impact factor from project card; it is not evidence of paper quality. Retain performance metrics only with paper/table and evaluation protocol. |
| PocketCloud | Local WebAssembly edge engine; 0ms cloud latency; 100% local sovereignty; NPU acceleration | No public repository/demo, supported device matrix, reproducible benchmark, threat model or definition of “zero cloud dependency” is linked in project data. “0ms” is misleading as a latency claim. | Keep as active research only if there is a demonstrable prototype. Replace absolute metrics with bounded architecture description and measured local benchmarks once published. |
| About-page career metrics | Alps 50k+ docs / 40% reduction; MARG 98% accuracy / 95% time savings; DIC 25+ team / ₹45L / 5,000 participants; NTU 97% forecast accuracy | These are résumé-style quantified claims without public citations in the current page source. Employer/client attribution and project permissions may apply. | Cross-check against CV, offer/fellowship letters, project reports and permission. Use ranges or qualitative summaries where exact proof or permission is unavailable. |
| Competitions | Top 14/400, top 640/11,701, top 32/268, 5,700+ | No result pages, certificates or dated official announcements linked. | Keep only after evidence; distinguish individual rank from team rank and campus finalist from national finalist. |

## Evidence packet required before publishing strong claims

For each project, keep a private evidence packet with:

1. **Identity:** project name, dates, organisation, public/private status.
2. **Contribution:** what Janmejai personally designed, implemented, led or evaluated; distinguish team output.
3. **Artefact:** public repository, DOI, official result page, redacted demo, benchmark or approved case-study document.
4. **Metric definition:** numerator, denominator, sample size, test split, baseline, date, measurement method and limitations.
5. **Permission:** written permission for employer/client names, screenshots, internal systems, datasets, unpublished work and co-author material.
6. **Public wording:** claims that can be independently checked, with links and dates.

## Specific verification checklist

### Red teaming
- Export dated Gray Swan profile/leaderboard evidence showing the account, challenge, rank, leaderboard scope and date.
- Define “unique break” and provide a redacted case inventory with model/version, attack class, reproducibility status and responsible disclosure status.
- Separate platform rank from a broad “global” percentile; do not infer top 15% from rank without the leaderboard denominator and ranking rules.
- Confirm that public disclosure does not violate platform terms or disclose unsafe exploit details.

### News archive
- Count canonical published records from the source of truth, not UI cards or a stale static number.
- Define what qualifies as a case digest and what “vetted” means. If there is no documented human review, do not use “vetted”.
- Record the count date and duplicate/exclusion rules.

### Clinical publications
- Retrieve publisher landing pages and DOI metadata for each named paper.
- Match exact title, authors, venue, publication date and volume/pages.
- Confirm personal author position and contribution statement.
- Tie every accuracy figure to a specific dataset, split and table in the paper.
- Remove journal impact-factor numbers from the portfolio unless there is a clear, dated and authoritative reason to include them.

### Employer and client work
- Check employment/engagement terms and obtain written permission before naming the organisation alongside non-public project detail.
- Never expose internal manuals, model specifications, proprietary documents, prompts, screenshots, customer data, risk thresholds or model performance.
- Avoid “production” if the work was a prototype, internship deliverable or internal experiment not deployed to users.
- Avoid absolute reliability terms such as “zero hallucination”.

### PocketCloud
- Link a public repository and runnable quick-start.
- State exact hardware, OS, runtime and module versions.
- Publish benchmark methodology and measured distributions (p50/p95), not “0ms”.
- Define what is local, what can call a network, what happens offline, and what telemetry exists.
- Document security boundaries and known limitations before claiming sovereignty.

## Publication rule

Until the evidence packet exists, the website should prefer:
- precise scope over impressive adjectives;
- contribution over borrowed team outcomes;
- dated measurements over evergreen counters;
- “prototype”, “research” or “demonstration” over “production” when appropriate;
- explicit limitations over absolute claims.

This audit does not authorise a live copy change. Each public edit should be a separate, reviewable PR after the owner confirms evidence and permissions.
