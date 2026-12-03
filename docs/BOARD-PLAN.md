<!-- 3harness:board:start -->
## Wave Board: wAIbi-sabi Blog & Brand Master Plan

Goal: Stabilize daily 5-track publishing, complete P2 owner unblocks via browser, brand-ideate & ship /work/ showcase, and execute P1/P3/P4 SEO-GEO growth roadmap for janmejai.in

### Wave 0: Wave 0: Immediate Git Sync & 3-Domain Pipeline Repair (P0) (`wave-0-ops-sync`) — active

- [x] **Investigate & fix 3 missing domains (Technical, Business, Basics) over last 3 days** (`card-3domains-rca`) — merged · files: `docs/reentry/04-missing-domains-rca.md` · job: `j_20261203-042031_a435`
- [ ] **Reconcile local main (9 commits) with origin/main (7 bot commits), run npm run build, push on approval** (`card-git-reconcile`) — ready · after: `card-3domains-rca`

### Wave 1: Wave 1: P2 Owner-Only Unblocks (GSC, GCP, W7, Identity) (`wave-1-owner-unblocks`) — planned
Depends on: `wave-0-ops-sync`

- [x] **P2 Owner Unblocks: GSC janmejai2002.github.io Full access, GCP project audit (gen-lang-client-0203288627, myprojkeys, iomt-healthband), Sheet Drafts Ready fix + Gemini Task prompt check** (`card-p2-browser-unblocks`) — verified

### Wave 2: Wave 2: /work/ Branding, Ideation, Bank Design & Showcase Build (`wave-2-work-branding`) — planned
Depends on: `wave-1-owner-unblocks`

- [x] **Research 7 /work/ projects (cordis, deckpilot, 3harness, Inference, Unstop MCP, Blog, Silent Auction) + GitHub/LinkedIn/papers dossier** (`card-work-dossier`) — merged · files: `docs/reentry/work-projects-dossier.md` · job: `j_20261203-042139_3fac`
- [x] **Branding-team ideation for /work/: positioning, trust/authenticity, 7 project showcases, layout & Project Bank maintenance model** (`card-work-ideation`) — merged · files: `docs/reentry/work-brand-ideation.md` · after: `card-work-dossier` · job: `j_20261203-042846_0857`
- [ ] **Code /work/ showcase & Project Bank (ONLY after owner approves work-brand-ideation.md), preview in browser before publishing** (`card-work-build`) — in_review · files: `site/src/data/projects.ts`, `site/src/pages/_projects.astro`, `site/src/pages/about.astro`, `site/src/pages/work.astro` · after: `card-work-ideation`

### Wave 3: Wave 3: In-Flight Content, CTR & Performance (P1) (`wave-3-content-geo-perf`) — active
Depends on: `wave-0-ops-sync`

- [x] **Insert answer-first opener batches 5-8 into blog markdown + verify build (sync-openers-to-notion --commit pending)** (`card-openers-5-8`) — merged · files: `site/src/content/blog/` · job: `j_20261203-042227_1a45`
- [x] **Build W2b notion.mjs set-copy + unit tests; apply CTR fixes from 2026-12-ctr-fixes.md** (`card-w2b-set-copy`) — merged · files: `site/scripts/notion.mjs`, `site/scripts/notion.test.mjs` · job: `j_20261203-042326_f925`
- [ ] **Mirror 66 inserted answer-first openers back to Notion (sync-openers-to-notion.mjs --commit)** (`card-sync-openers-notion`) — ready · files: `site/scripts/sync-openers-to-notion.mjs` · after: `card-openers-5-8`
- [ ] **Apply vetted CTR title/meta fixes via notion.mjs set-copy + single-slug regen (P2-P4 queries)** (`card-w2b-apply-ctr`) — ready · files: `docs/research/2026-12-ctr-fixes.md` · after: `card-w2b-set-copy`
- [ ] **Re-measure mobile Lighthouse on / and /blog/kv-cache-explained/ (verify TBT < 400ms, LCP < 2.5s post a1d4ae4/f010785)** (`card-lighthouse-recheck`) — ready

### Wave 4: Wave 4: Growth Engine — Clusters, Distribution, Outreach & GEO (P3) (`wave-4-growth-engine`) — planned
Depends on: `wave-1-owner-unblocks`, `wave-3-content-geo-perf`

- [ ] **Growth Engine (P3): W5 clusters (agent-security, harness-engineering, ai-unit-economics), W6 distribution workflow, W3 backlink outreach, W7 capture UI, W8 bi-weekly GEO pass** (`card-growth-w3-w8`) — planned
- [ ] **W5 SEO/GEO Cluster: expand /topics/agent-security/ (10 briefs, <=5/wk cap, internal links & Wikidata entities)** (`card-w5-cluster-agent-security`) — planned
- [ ] **W5 SEO/GEO Cluster: expand /topics/harness-engineering/ (8 briefs) & /topics/ai-unit-economics/ (8 briefs)** (`card-w5-cluster-harness-eng`) — planned
- [ ] **W3 GEO/Backlinks: run backlink-intelligence.mjs identify on audited claim candidates + TrackerWidget outreach** (`card-w3-backlink-outreach`) — planned · files: `docs/research/2026-12-claim-candidates.md`, `site/scripts/backlink-intelligence.mjs`
- [ ] **W6/W7/W8 Distribution & GEO: DISTRIBUTION-PLAYBOOK.md + workflow, W7 capture UI on /tracker/ & footers, bi-weekly GEO prompt benchmark (baseline 5/31 = 16%)** (`card-w6-w7-w8-geo`) — planned · files: `docs/geo-benchmark-prompts.csv`, `docs/geo-citations.csv`

### Wave 5: Wave 5: Telemetry, RSS/Sitemap & Harness Hardening (P4) (`wave-5-hardening`) — planned
Depends on: `wave-3-content-geo-perf`

- [ ] **Telemetry, RSS/Sitemap & Harness Hardening (P4): weekly telemetry checks, per-track RSS, sitemap lastmod, Umami decision, Sheets probe & Repair Log tab** (`card-hardening-p4`) — planned

<!-- 3harness:board:end -->
