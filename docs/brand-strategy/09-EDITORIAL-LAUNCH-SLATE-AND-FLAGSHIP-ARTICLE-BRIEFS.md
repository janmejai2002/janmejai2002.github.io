# Editorial Launch Slate & Flagship Article Briefs

**Status:** Proposed editorial programme; no content has been created or published.  
**Prepared:** 29 November 2026.  
**Publication:** Working title remains uncleared; use “Applied Intelligence Briefing” only as an internal descriptor for now.  
**Canonical site:** `janmejai.in` after the separately approved domain migration.

## 1. Editorial thesis

The publication should answer one question consistently:

> What changed in applied AI, how does it actually work, what does the evidence support, and what should a builder or decision-maker do next?

The author's differentiator is the combination of software-building, AI evaluation, business-management interpretation and documented first-hand experiments. The newsletter should show the author's work and judgement, not imitate a general AI news desk.

### Audience priority

1. Founders, CTOs, engineering/product leads and technical operators who are deploying AI systems.
2. Business leaders, consultants and managers evaluating operational value, risk and economics.
3. Researchers / builders interested in reliable agentic systems and AI evaluation.
4. B-school candidates as a separate adjacent audience, not the dominant voice of the flagship publication.

Keep the B-School interview-news archive and INFERENCE education product discoverable as specialist assets. Do not merge their editorial cadence into the main applied-AI briefing.

## 2. The first eight issues

The following is a recommended slate, not a promise to publish every article in exactly this order. A piece should ship only when its evidence and build artefacts are ready.

| Issue | Working headline / angle | Core thesis | Evidence / build needed | Relevant next step |
|---:|---|---|---|---|
| 0 | **Research what matters. Test what works. Build what helps.** | Introduce the practitioner's lens: connect technical change to operating decisions and show the evidence behind conclusions | Short founder note; links to existing research, tools and repositories; clear distinction between independent work and client/employer work | Subscribe, inspect selected work |
| 1 | **A green CI check can still hide a weakened test suite** | A passing test suite does not guarantee that the tests still exercise the intended behavior; AI-authored changes can alter the test as well as the implementation | Cordis minimal reproducible example, test before/after, exact current commit, threat model; do not use unverified benchmark headline claims; wait for CI security review before recommending GitHub Action installation | Read Cordis build notes; later AI Change Assurance Review |
| 2 | **What should an MCP server be allowed to do?** | Tool access is an authorisation boundary, not just a convenience interface; least privilege, explicit write consent and auditability matter | One working MCP integration/demo with read-only and write scopes, denied-operation tests, authentication diagram and secrets-redaction test | MCP & Integration Sprint |
| 3 | **A benchmark score is not a deployment business case** | Model benchmark performance, workflow success, business outcome and production reliability are different measurements | Primary-source benchmark comparison; define denominator, test harness, model/version, base rate and business outcome; use the public AI Claims Tracker only with dated source links | Inspect the public evidence tracker; evaluation engagement |
| 4 | **The real unit economics of an AI agent** | Token cost is only one part of workflow cost; retries, tool calls, failure recovery, human review, latency and exception rates matter | Transparent spreadsheet / calculator with assumptions and sensitivity analysis; distinguish measured from illustrative inputs | Try the prompt-caching calculator; agent workflow discovery |
| 5 | **When should you trust an LLM judge?** | Model-based evaluation can help scale qualitative review but is itself a system with bias, variance, calibration and adversarial failure modes | Small reproducible experiment comparing a human-labelled set, deterministic rules and model judges; publish rubric and disagreements | AI Evaluation / Red-Team Assessment |
| 6 | **Why the AI pilot stalls after the demo** | A demo proves an interface can work; production value depends on workflow ownership, data access, integration, evaluation, adoption and economics | Source-backed literature / survey review; separate vendor and consulting surveys from peer-reviewed or audited evidence; map claims to a deployment lifecycle | Strategy / Advisory Sprint |
| 7 | **The manager's operating model for agentic work** | The key management decision is not “where can we add an agent?” but “which tasks can be delegated, under what permission, with what escalation and accountability?” | A decision framework, one anonymised or synthetic workflow example, exception paths, human approval matrix and measurable outcomes | Agentic Workflow Sprint / workshop enquiry |

## 3. Publishable-now versus gated topics

### Can be prepared as a draft using existing public sources
- Issue 0 founder note, provided all credentials and project descriptions are accurate and current.
- Issue 3 benchmark literacy and evidence taxonomy, as a neutral explainer with correctly attributed primary sources.
- Issue 6 AI-pilot operating conditions, after primary-source review and cautious wording.
- Issue 7 agentic-work operating model, based on original framework and clearly labelled examples.

### Wait for additional evidence or engineering work
- Issue 1 Cordis case study: first resolve the shell `eval` risk, PR workflow token isolation, version drift and benchmark/citation corrections. A problem explainer can be drafted earlier, but do not promote Cordis as a trusted CI product yet.
- Issue 2 MCP integration walkthrough: use only a working, security-reviewed demo. Do not expose actual credentials, live Spaceship DNS records or client system details.
- Issue 4 calculator: validate formulas, labels and boundaries before presenting outputs as business advice.
- Issue 5 LLM judge comparison: requires a labelled set and documented evaluation method; do not state one judge is “more accurate” from anecdotal examples.

## 4. Issue structure

Use a recurring compact structure:
1. **The signal:** one dated change, finding or practical observation.
2. **The explanation:** the mechanism in plain language; include technical detail where it changes the decision.
3. **The implication:** what a builder / manager / buyer should do differently.
4. **The evidence:** primary links, method, sample, limitations and what is still unknown.
5. **The field note:** what the author built, tested or learned first-hand.
6. **The next action:** one link to a tool, full article, repo or relevant service.

The six named editorial departments (The Signal, The Explanation, The Business Case, The Lab, The Red Team and Research Notes) are an editorial taxonomy. A single issue should not contain six forced sections. One strong thesis plus 2–3 useful supporting elements is preferable to an overloaded digest.

## 5. Editorial acceptance rubric

Before a draft is marked ready for human approval, it must satisfy:

### Originality
- Has one clear thesis rather than a collection of paraphrased headlines.
- Adds an explanation, a decision framework, an experiment or a useful synthesis.
- Distinguishes the author's original contribution from outside source material.
- Does not republish or lightly rewrite an existing article/news item.

### Evidence
- Every material external factual claim has a primary source or an explicit reason why a secondary source is needed.
- Dates, model versions, benchmark harnesses, denominators and data periods are included where relevant.
- Vendor claims are labelled as vendor claims; marketing announcements are not presented as independently measured outcomes.
- Hypothetical values and scenarios are labelled “Illustrative”.
- No unsupported global rank, performance rate, customer savings or quality guarantee.
- Corrections are dated and transparently recorded.

### Technical / business usefulness
- Explains who is affected and why the change matters.
- Gives a practical next step, decision rule, test or example.
- Shows costs, risks and trade-offs rather than only benefits.
- Identifies where human review, permission and escalation are required.

### Legal / confidentiality / ownership
- No client, employer, institutional or platform-confidential material.
- No implied endorsement from AmEx, Gray Swan, XLRI, tool vendors or other organisations.
- INFERENCE co-authored material is not repurposed into paid or derivative content until rights are cleared.
- All images, figures, code excerpts and third-party assets have an identified permission / licence basis.
- Sponsored content is labelled and separated from independent editorial findings.

## 6. Operating workflow (Notion remains status authority)

Do not create a new editorial database or replace the current pipeline. Map the following concepts to existing Notion structures only after inspecting the current database schema and property options.

1. **Candidate:** source / idea, audience, why-now, proposed thesis.
2. **Researching:** primary sources collected, claims ledger, open questions, source-quality notes.
3. **Outline:** one thesis, sections, intended artefacts and target reader.
4. **Draft:** prose and figures; source references attached.
5. **Evidence review:** every number, date, quote, attribution and link checked.
6. **Editorial review:** clarity, originality, balance, disclosure, CTA and voice.
7. **Approved:** only the authorised human owner can set this state; agents must never promote status.
8. **Published:** canonical site URL, issue ID, date and email send record.
9. **Update / correction:** dated reason, affected claim and corrected page / issue.

GitHub holds versioned article code and technical documents. Notion remains the source of truth for editorial status. The email platform is a delivery and subscriber-consent system only. The Astro site is the canonical archive. HubSpot tracks genuine commercial opportunities, not general readership.

## 7. Distribution plan

- **Owned site:** full canonical article / issue, stable URL, structured metadata and RSS.
- **Email:** concise briefing that points back to the owned site.
- **LinkedIn:** 1–2 short original insights that point to the canonical article; no copy-paste duplication of the entire article.
- **GitHub:** release notes, technical readme or benchmark artifact for build-led topics.
- **Community / B-school channels:** only where the topic is genuinely relevant; do not spam groups or treat membership as newsletter opt-in.

Use the same article ID and canonical URL across channels. Track source attribution with UTM parameters, but do not create multiple URL versions that compete as canonicals.

## 8. Conversion and monetisation mapping

| Editorial subject | Primary conversion goal | Avoid |
|---|---|---|
| Cordis / test integrity | GitHub use, feedback, later scoped code-assurance assessment | Unsupported 100% detection, “all AI bugs caught”, or premature GitHub Action recommendation |
| MCP and permissions | Integration discovery call / scoping request | Generic consultation CTA or claims of secure-by-default without a threat model |
| Benchmark literacy / claims analysis | Evidence tracker readership and evaluation project | Vendor pay-to-play or paid verdicts |
| Agent economics / caching | Tool engagement and workflow discovery | Presenting illustrative savings as measured customer ROI |
| AI evaluation and red-team | Qualified technical assessment enquiries | Certification, complete safety or zero-hallucination guarantees |
| Management operating model | Strategy sprint or practical workshop enquiry | Using INFERENCE proprietary/co-authored content as a paid workshop before rights clearance |
| B-School news archive | Separate dossier / institution enquiry only after product and rights validation | Mixing student interview-prep content into the main applied-AI newsletter by default |

## 9. First 60-day execution plan

### Weeks 1–2: editorial foundation
- Confirm the publication title after naming screen.
- Draft Issue 0.
- Create a claims/evidence checklist and a reusable issue template in the existing editorial workflow.
- Prepare one canonical archive page pattern on paper; no site code changes yet.

### Weeks 3–4: first substantive issue
- Choose Issue 3 or Issue 6 if Cordis security remediation is not complete.
- Publish only after human approval and website domain / canonical setup is stable.
- Send to an explicitly opted-in seed group; do not import CRM contacts.

### Weeks 5–6: technical differentiator
- Prepare Issue 1 or Issue 2 only after the relevant engineering and security gates are met.
- Include source files, methods, reproducible demo and known limitations.
- Ask a small number of relevant readers for qualitative feedback, not endorsements.

### Weeks 7–8: learn from evidence
- Review actual delivery, bounce, unsubscribe, click and qualified-enquiry data.
- Refine topic mix, headline clarity, issue length and CTA.
- Do not optimise based solely on email open rates.
- Decide whether to keep cadence weekly or shift to fortnightly to protect quality.

No publication, campaign, subscriber import or external communications are authorised by this plan.

