# Sprint 03 — Project Proof and Claim Audit

**Status:** Evidence triage · 29 November 2026  
**Purpose:** Decide which projects can credibly support the founder homepage and identify claims that need substantiation before public promotion.

## 1. Audit principle

A homepage is a trust surface. It should show fewer projects with stronger proof rather than more projects with impressive but weakly supported metrics.

Every project must distinguish:
- **Status:** live, published research, active research, prototype, production, archived.
- **Role:** personally built, co-built, led, researched, contributed or studied.
- **Evidence:** public URL, paper/DOI, repository, benchmark record, dated screenshot or permissioned case study.
- **Claim scope:** what can be said publicly without exposing confidential information or overstating causality.

This document audits the current repository's project catalogue. It does not independently validate external publications, rankings, employment claims or live counts.

## 2. Recommended homepage proof set

### 1. The publishing system behind this site
**Why it leads:** It is inspectable, directly demonstrates applied AI systems thinking, and links the founder's editorial output to a real operating system.

**Current catalogue title:** “This site — a self-writing blog OS.”  
**Current catalogue status:** Live / flagship.  
**Current source of truth:** `site/src/data/projects.ts`, cross-checked against `AGENTS.md` and `docs/HOW-IT-WORKS.md`.

**Required correction before public reuse:** The project catalogue contains stale descriptions. It refers to seven scheduled Claude Code & Gemini Spark routines, a single human rating dropdown gating publication, and old Notion fields. Current `AGENTS.md` describes five Gemini scheduled tasks plus a Repairer, a Google Sheet as shared inbox, Notion as article-status authority, and automatic publishing tracks with explicit gates. `docs/HOW-IT-WORKS.md` describes the current workflow in more detail. Do not copy the old project description into the new homepage.

**Safe story direction:** A static Astro publishing platform connected to a research/drafting/repair workflow, with deterministic validation, human-owned status authority and post-deploy URL verification. Describe only components that remain current.

**Proof to gather:** current workflow diagram; current build/deploy workflow; public repository; a recent successful publish/reconciliation example with private IDs redacted; build/test evidence. Avoid claiming zero-cost or reliability percentages without a dated cost and run-history basis.

### 2. Peer-reviewed clinical computer vision research
**Why it belongs:** It demonstrates depth beyond current AI tooling trends and gives the portfolio a research foundation.

**Current catalogue title:** “Deep Learning for Clinical Computer Vision & Bio-Imaging.”  
**Current catalogue status:** Published.  
**Current catalogue claims:** Elsevier/Springer publication, ocular/radiological diagnosis, team leadership and ~20 interns.

**Proof required before homepage publication:**
- exact paper titles, author order and contribution;
- DOI/publisher landing pages;
- publication year and venue;
- precise distinction between published work and exploratory pancreatic/COVID projects;
- permission to describe team size and leadership role.

**Safe story direction:** Lead with the specific peer-reviewed work that can be linked and verified. Keep unpublished or separate projects in a clearly labelled research portfolio section. Do not use journal impact factor as a proxy for the quality or impact of the user's individual contribution.

### 3. Interview News Archive / Management & Careers
**Why it belongs:** It makes the management education and B-school intelligence vertical tangible and links the founder's technical and management interests.

**Current catalogue title:** “Interview News Archive — MBA Business Intelligence.”  
**Current catalogue status:** Live archive.  
**Current catalogue claim:** 603+ vetted case digests, five MBA tracks, daily cloud feeder sync.

**Proof required:**
- current live archive URL and accessible sample;
- current record count, dated at audit time;
- operational definition of “vetted” (avoid if no human/editorial verification);
- number and names of current categories;
- current automation status and failure handling.

**Safe story direction:** “A searchable business-news and interview-preparation archive for management learners” with a live link and dated record count once measured. Avoid the word “vetted” unless the quality-control process supports it.

## 3. Projects to hold back from homepage lead

| Project | Why hold back | What unlocks publication |
|---|---|---|
| Frontier AI Red Teaming & Jailbreak Defense | Current catalogue includes exact break counts and leaderboard ranks that need dated, independently inspectable evidence and careful scope. | Public profile/benchmark links, date, evaluation definition, model/scope limitations, permission to publish details. |
| Credit Risk Variable Engineering & Model RAG | Appears to describe employer/internal financial-risk work. High confidentiality and attribution risk; catalogue includes claims such as “0-Hallucination” and 100% source attribution. | Written permission, public-safe case study, exact personal role, no proprietary data/process disclosure, independently supportable outcome. |
| PocketCloud Sovereign Edge Engine | Active research; claims such as “0ms Cloud Latency” and “100% Local Sovereignty” are absolute and need a defined benchmark and reproducible public demo. | Public repository/demo, architecture note, reproducible benchmark, device/runtime scope, honest limitations. |

These projects are not rejected. They are excluded from the first homepage proof set until evidence and permissions meet the bar.

## 4. Claim hygiene matrix

| Claim type | Homepage treatment |
|---|---|
| “Production” | Use only where the system is actually deployed in a production environment and scope can be described. |
| “Published” | Link the paper and use exact bibliographic details. |
| “Top X% / rank #N” | Include benchmark name, category, date and public verification. |
| “100% / zero hallucination / 0ms” | Avoid absolute language unless the metric is rigorously defined and reproducible; prefer bounded claims. |
| “603+ entries” | Date-stamp and re-count from the live archive before publication. |
| Employer/client project | Publish only within permission and confidentiality boundaries. |
| Team leadership | State the actual role and team scope; do not imply sole authorship. |
| AI automation | Name what is automated and what human/system gates remain. |

## 5. Project-card content schema

Each selected project card should contain:

1. **Title** — short and specific.
2. **Type/status** — e.g. Live system, Peer-reviewed research, Public archive.
3. **Problem** — one sentence describing the real need.
4. **Contribution** — what Janmejai personally did.
5. **Evidence** — one link or dated metric, never an unsupported superlative.
6. **Boundary** — prototype vs production; public vs private; individual vs team contribution.
7. **Action** — inspect project, read case study, view paper or open archive.

Avoid technology-stack laundry lists on the homepage. Put detailed stack and architecture on the project page.

## 6. Evidence collection backlog

- [ ] Replace stale self-writing-blog project narrative with current system description.
- [ ] Attach current architecture diagram and one recent end-to-end workflow trace.
- [ ] Add DOI/publisher links and exact citation metadata for clinical publications.
- [ ] Confirm current live archive count and define quality-control term.
- [ ] Collect public benchmark evidence for red-teaming claims.
- [ ] Review all employer-related language for confidentiality and permission.
- [ ] Publish reproducible PocketCloud demo/benchmarks before using absolute performance claims.

## 7. Recommendation

Use the three recommended projects as the design placeholders, but do not publish numerical claims until the evidence backlog is closed. The homepage should show the *kind* of work and its proof boundary, not manufacture certainty from the existing catalogue.
