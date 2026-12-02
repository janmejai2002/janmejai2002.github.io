# `/work/` Brand Positioning & Architecture Ideation

**Prepared:** 2026-12-03  
**Target route:** `https://janmejai.in/work/` (`site/src/pages/work.astro`, currently `noindex: true` placeholder)  
**Source of truth:** [`docs/reentry/work-projects-dossier.md`](./work-projects-dossier.md) · [`docs/DESIGN-SYSTEM.md`](../DESIGN-SYSTEM.md)  
**Scope:** Strictly the 7 selected projects, Janmejai's verified credentials, and the long-term maintenance architecture for `/work/`.

---

## 1. Brand Positioning & Trust Architecture

### 1.1 The Core Positioning Thesis
Most technical portfolios fail in one of two ways: they read like an unverified résumé (claims without artifacts) or like a weekend hackathon graveyard (dead links, toy wrappers, zero operational rigor).

Janmejai's 7 selected projects share a rare, defensible through-line: **deterministic, zero-bloat systems that run without standing server bills and prove their own correctness.**

- **Not a prompt-wrapper builder:** Every AI-adjacent system here puts deterministic code at the verification boundary—AST hashing and mutation in `Cordis`, read-only SQLite snapshots in `DeckPilot`, mandatory `verify_cmd` exit-0 gates and cross-account review in `3harness`, and Node.js contract gates + live HTTP 200 reconciliation in `wAIbi-sabi`.
- **Not a notebook-only researcher:** The same builder who co-authored peer-reviewed medical imaging papers (*Elsevier ESWA*, *Springer MTAP*) and worked on credit risk modelling also ships signed Windows installers (`DeckPilot`), PyPI packages (`cordis-verify`), 150k-word commercial publications (`INFERENCE`), and zero-cost campus tooling (`Silent Auction`, `Unstop MCP`).

**Positioning statement (internal anchor):**
> *Applied AI & systems engineer building verifiable developer tools, autonomous pipelines, and zero-server-cost products—backed by live deployments, public repositories, and peer-reviewed research.*

### 1.2 The Four-Pillar Trust Architecture
To establish instant credibility with technical founders, engineering leads, recruiters, and B-school/product peers, `/work/` should anchor every claim in four verifiable layers:

1. **Live Production Surfaces (`HTTP 200` today):** Five of the seven projects have live, inspectable surfaces right now (`cordis.janmejai.in`, `deckpilot.janmejai.in`, `3harness.janmejai.in`, `janmejai.in/inference/`, and `janmejai.in` itself). Visitors can test an interactive PR diff inspector, a Web Audio 4-stem DJ simulator, or read 5 full units of `INFERENCE` without creating an account.
2. **Public Artifacts & Package Registries:** Verifiable code and releases on GitHub (`github.com/janmejai2002`, 99 public repos) and PyPI (`pypi.org/project/cordis-verify/`), plus SHA-256 checksums on `deckpilot-releases`. Where source code is private (`DeckPilot`, `3harness`), `/work/` states that plainly rather than pretending it is open source.
3. **Self-Referential Proof (The Site Is Project #6):** `janmejai.in` is itself an autonomous, gated publishing engine (`140` articles, `723+` business-news entries, `45` audited AI claims on `/tracker/`, `/status/` pipeline telemetry). Linking `/work/` directly to `/blog/how-this-blog-builds-itself/` and `/status/` turns the medium into proof.
4. **Academic & Institutional Grounding (Cross-Linked to `/about/`):** Rather than duplicating the résumé timeline or unpermitted employer details from the retired `_projects.astro` draft, `/work/` pairs shipped software with a compact **Credentials & Research Strip** linking to `/about/`, GitHub, LinkedIn, and the two peer-reviewed papers (once DOIs are supplied by the owner).

### 1.3 Tone & Voice Guardrails (Per `docs/DESIGN-SYSTEM.md`)
- **Plain, dry, specific.** Let measured numbers (`440` unit tests, `5/5` synthetic catches, `150,033` words, `92.8%` cached prompt tokens) and concrete failure modes do the persuading.
- **Sentence case everywhere.** No exclamation marks, no hype verbs ("unlock", "dive in", "revolutionize", "supercharge").
- **No new letter-spaced uppercase micro-labels.** `DESIGN-SYSTEM.md` explicitly retires new uppercase letter-spaced labels (`letter-spacing: .12em; text-transform: uppercase`) in favor of **sentence case, weight 600 or 700, minimum 13px on screen**. This must be respected in the new `/work/` CSS even though older drafts (`_projects.astro`) used uppercase pills.
- **Honest status labeling.** Clearly distinguish **Live** (active URL/package), **Private source · Public release** (`DeckPilot`, `3harness`), and **Open source · Archive** (`Unstop MCP`, `Silent Auction Website`) so no visitor hits a 404 or broken redirect expecting a live SaaS app.

---

## 2. Page Narrative & Layout Blueprint

The page follows the exact visual grammar of `about.astro` and `index.astro`: `<Base immersive={true}>` with a dark glazed ceramic hero plate (`.pg-plate`), a deterministic kintsugi gold fracture edge (`plateEdge('work-janmejai')` + `.pg-edge`), and a `--paper` body below.

### 2.1 Section-by-Section Wireframe & Copy Direction

```
┌─────────────────────────────────────────────────────────────────────────┐
│ [HEADER / NAV] (from Base.astro)                                        │
├─────────────────────────────────────────────────────────────────────────┤
│ SECTION 1: DARK CERAMIC HERO PLATE (.pg-plate)                          │
│  [Hanko]: Shipped work                                                  │
│  [H1 - Inter 800]: Systems that verify themselves before they ship.     │
│  [Lede - Newsreader/Inter]: Seven shipped builds across developer       │
│  verification, multi-agent orchestration, audio hardware, and           │
│  autonomous publishing—built with zero standing server bills.           │
│  [Plate Links]: GitHub (99 repos) · LinkedIn · /about/ · /status/       │
└──────────────────────╲╱╲╱╲╱╲╱ (Gold .pg-edge fracture) ╲╱╲╱╲╱╲╱─────────┘
│                                                                         │
│ SECTION 2: PROOF-OF-WORK & CREDENTIALS STRIP (.statband)                │
│  [5 live surfaces] [440 tests · Cordis] [140 articles · wAIbi-sabi]     │
│  [150k words · INFERENCE] [2 peer-reviewed papers -> /about/]           │
│                                                                         │
│ SECTION 3: TIER FILTER BAR (CSS/tiny inline JS, sentence-case pills)    │
│  [All (7)] [Flagship systems (5)] [Tools & archive (2)]                 │
│                                                                         │
│ SECTION 4: FLAGSHIP SYSTEMS (5 Cards — 2-column asymmetric or stacked)  │
│  1. Cordis (cordis-verify)          [--mizu]   PyPI + Live + GH         │
│  2. 3harness                        [--indigo] Live + Built-site repo   │
│  3. wAIbi-sabi (This site)          [--ochre]  Live + /status/ + GH     │
│  4. INFERENCE (2027 Edition)        [--plum]   Live + Free reader + GH  │
│  5. DeckPilot                       [--moss]   Live + Win64 releases    │
│                                                                         │
│  Each Flagship Card anatomy:                                            │
│   ├─ Header: Status badge (sentence case, >=13px) + Domain tag + Title  │
│   ├─ Positioning hook (1–2 lines, Newsreader serif or crisp sans)       │
│   ├─ Inline SVG Architecture Diagram (token-colored, light/dark safe)   │
│   ├─ Problem -> Mechanism -> Concrete Proof (3 compact rows)            │
│   └─ Verified Links + Stack pills (min 44px touch targets)              │
│                                                                         │
│ SECTION 5: FOCUSED TOOLS & CAMPUS ARCHIVE (2 Compact Cards)             │
│  6. Unstop MCP                      [--mizu]   Open source · Python MCP │
│  7. Silent Auction Website          [--hanko]  Archive · Zero-backend   │
│                                                                         │
│ SECTION 6: OPERATING INVARIANTS (3x2 grid, adapted from _projects.astro)│
│  How these 7 systems stay reliable:                                     │
│   01. Deterministic gates at the boundary                               │
│   02. Zero standing server cost                                         │
│   03. State barriers over prose instructions                            │
│   04. Independent review before merge                                   │
│   05. Read-only / non-destructive integration                           │
│   06. Live-edge HTTP verification                                       │
│                                                                         │
│ SECTION 7: ACADEMIC & EXTERNAL TRUST ANCHOR (Compact footer band)       │
│  Peer-reviewed publications (Elsevier ESWA, Springer MTAP) +            │
│  Competitive red-teaming (Gray Swan Arena) + link to /about/            │
└─────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Visual & Interactive Affordances (Astro 5 / Zero-JS-First)
To respect `DESIGN-SYSTEM.md` performance and motion rules:
1. **Kintsugi Plate & Gold Seam (`plateEdge('work-janmejai')`):** Reuses the exact `plateEdge` + `.pg-edge` SVG polyline pattern from `about.astro` with a unique seed (`'work-janmejai'`), keeping visual continuity across top-level pages.
2. **Build-Time Inline SVG Architecture Mini-Diagrams:** Each of the 5 flagship cards gets a clean, 3-to-5-node horizontal flow diagram rendered as inline SVG at build time using CSS custom properties (`var(--ink)`, `var(--paper)`, `var(--border)`, `var(--mizu)`, `var(--ochre)`, etc.). Zero hardcoded hex codes, zero runtime JS, automatic dark-theme support, and horizontal scroll containment (`overflow-x: auto`) at `320px`.
3. **Native `<details>` Architecture Drawer:** Instead of cramming 300 words into every card, each flagship card shows the **Hook + Problem + 3 Key Metrics + Links** up front, with a native `<details class="arch-drawer">` ("Inspect architecture & engineering lessons") that expands smoothly with zero JS.
4. **Minimal-JS Filter Pills:** If tier filtering (`All (7)` / `Flagship systems (5)` / `Tools & archive (2)`) is included, use a tiny inline script (<25 lines) toggling `hidden` / `aria-selected`, or pure CSS radio tabs—zero framework overhead.
5. **Single Crew Cameo:** Per `DESIGN-SYSTEM.md` ("At most one character per screenful, outside the homepage hero"), place at most one `<Crew who="tsugi" mood="..." />` in the Operating Invariants or Archive section, never on every project card.

---

## 3. Deep Showcase Plan for Each of the 7 Projects

### 3.1 `Cordis` (`cordis-verify`)
- **Tier & Accent:** Flagship #1 · `--mizu` (Technical)
- **Positioning Hook:** Deterministic verification for AI-authored pull requests—catching weakened tests, AST mutants, and boundary bugs before `pytest` exit `0` fools your CI.
- **What Problem It Solves:** Coding agents (Claude Code, Cursor, Codex, Devin) optimize for making test suites pass, which can lead to deleted assertions, `@pytest.mark.skip`, mocking the function under test, or overfitting a single happy path while leaving boundary bugs alive.
- **Architecture & Visual Idea (Inline SVG Diagram):**
  `Git diff` → `Gate 1: BLAKE2b AST test anti-tamper` → `Gate 2: Diff-scoped AST mutation` → `Gate 3: Differential edge-case fuzzing` → `Pass / Block PR` (annotated: *0 LLM tokens · pure Python stdlib*).
- **Concrete Proof & Metrics to Highlight:**
  - `v0.4.1` live on PyPI (`dependencies = []` on Python 3.11+, zero code egress)
  - `440` unit tests passing (`python -m unittest discover -s tests -q`, verified 2026-12-01)
  - `5/5` caught on the 5-archetype synthetic benchmark (`128.34 ms`), vs `0/5` for standard `pytest`/coverage and `1/5` for SWE-bench Fail-to-Pass
  - Upstream PR receipts: `anthropics/anthropic-sdk-python#2053` and `567-labs/instructor#2878` (consolidated into merged `#2912`)
  - Interactive PR diff inspector live on `cordis.janmejai.in`
- **Verified URLs & Links to Include:**
  - Live interactive site: `https://cordis.janmejai.in`
  - GitHub repository: `https://github.com/janmejai2002/cordis`
  - PyPI package: `https://pypi.org/project/cordis-verify/`
- **Owner Flags / Gaps:**
  - Reconcile `README.md` / site copy mentioning `v0.4.0` wheel fixture caveat against `v0.4.1` on PyPI.
  - Keep synthetic benchmark (`5/5`) clearly labeled as synthetic, and keep TypeScript/Go/Rust checks labeled lexical/experimental per `06-CORDIS-PRODUCT-AND-PROOF-REVIEW.md`.

---

### 3.2 `3harness`
- **Tier & Accent:** Flagship #2 · `--indigo` (Infra / Systems)
- **Positioning Hook:** Parallel, OS-isolated coding-agent pool on Windows—so four agents never fight over one git working tree, and no agent can approve its own work.
- **What Problem It Solves:** Running coding agents serially in one shared working tree creates a queue, mixes unfinished edits, exhausts a single account's quota, and lets the author agent declare "done" without independent verification.
- **Architecture & Visual Idea (Inline SVG Diagram):**
  `Orchestrator (17 MCP tools)` → `Isolated OS Users (agy-a..d) + Git clones` → `Mandatory verify_cmd (exit 0)` → `Cross-account Reviewer (never author)` → `Human merge`.
- **Concrete Proof & Metrics to Highlight:**
  - Measured local telemetry across `87` jobs on Windows 11 (`3harness stats --days 7 --pretty`, 2026-11-30):
    - `12.0M` tokens kept off the main account
    - `92.8%` prompt tokens served from cache
    - `94.4%` gated jobs verified (`51/54`)
    - `5m 19s` average job duration
  - `17` MCP tools (`pool_accounts`, `pool_dispatch`, `pool_review`, `pool_merge`, etc.) + local telemetry dashboard (`Agent`, `Office`, `Capacity` views)
  - Actively powers multi-worker development on `janmejai2002.github.io` and `cordis`
- **Verified URLs & Links to Include:**
  - Live product site: `https://3harness.janmejai.in`
  - Public built-site repo: `https://github.com/janmejai2002/3harness-site` (explicitly labeled *Built marketing site; CLI/MCP source private during beta*)
- **Owner Flags / Gaps:**
  - Confirm whether CLI/MCP source remains private during beta or will be linked to a public repo before `/work/` launches.
  - Keep internal bug notes (`docs/strategy/3HARNESS-IMPROVEMENT-NOTES.md`) strictly off `/work/`.

---

### 3.3 `The Blog Itself` (`wAIbi-sabi` / `janmejai.in`)
- **Tier & Accent:** Flagship #3 · `--ochre` (Autonomous Content & Control Plane)
- **Positioning Hook:** A self-publishing, self-healing technical journal where five Gemini tasks research and draft, deterministic Node.js gates enforce every contract, and a live HTTP 200 check closes the loop.
- **What Problem It Solves:** Personal technical blogs either go silent when manual writing stops, or degrade into unverified AI slop when automated without hard character caps, primary-source rules, and live-edge verification.
- **Architecture & Visual Idea (Inline SVG Diagram):**
  `5 Gemini Tasks` → `Google Sheet (Inbox)` → `Apps Script Conductor (15m poll)` → `Notion Control Plane + Node.js Gates` → `Astro 5 Build + GH Pages` → `close-loop.mjs (HTTP 200 -> Published)` (with bounded `Repair Queue`, max `4` attempts).
- **Concrete Proof & Metrics to Highlight:**
  - `140` published articles (`site/src/content/blog/*.md`) with Wikidata JSON-LD and Light/Dark WebP artwork
  - `723+` MBA business-news entries (`/news/`)
  - `45` audited AI vendor claims (`/tracker/`) verified by `claims-verify.yml`
  - `12` GitHub Actions workflows + `/status/` live pipeline telemetry
  - `$0` standing server cost (static GitHub Pages + Sheets + Apps Script + GH Actions)
- **Verified URLs & Links to Include:**
  - Live site: `https://janmejai.in`
  - Architecture deep dive: `https://janmejai.in/blog/how-this-blog-builds-itself/`
  - Live pipeline status: `https://janmejai.in/status/`
  - Claim tracker: `https://janmejai.in/tracker/`
  - GitHub repository: `https://github.com/janmejai2002/janmejai2002.github.io`
- **Owner Flags / Gaps:**
  - `how-this-blog-builds-itself.md` has a 161-char meta description queued for trim (`docs/reentry/02-planned-work-and-roadmap.md`).
  - Decide whether `/tracker/` and `/news/` stay highlighted inside this card (recommended) or get mini callout links in the proof strip.

---

### 3.4 `INFERENCE` (2027 Edition · v1.0)
- **Tier & Accent:** Flagship #4 · `--plum` (Publication & Knowledge Product)
- **Positioning Hook:** A 150,033-word Applied AI Compendium for Business & Placements—compiled as versioned Markdown-as-Code with 178 primary sources and 5 free units online.
- **What Problem It Solves:** MBA candidates preparing for Consulting, Finance, Product, Marketing, Operations, and HR interviews get generic prompt advice instead of unit economics (Indic tokenizer tax, KV cache math), India-specific regulation (DPDP Act 2023, RBI FREE-AI, SEBI guardrails), and structured case frameworks.
- **Architecture & Visual Idea (Inline SVG Diagram):**
  `Markdown Chapters + YAML TOC/Sources/Glossary` → `Node 20+ Verification + Headless Chrome A4 PDF` → `Astro 5 Storefront + Free Web Reader (/inference/read/)`.
- **Concrete Proof & Metrics to Highlight:**
  - `150,033` words across `36` units (Parts 0–IX) and `7` domains
  - `178` verified primary sources, `116` glossary terms, `34` vector diagrams, `84` media cards
  - `5` full units readable free online right now (`/inference/read/`) + interactive glossary (`/inference/glossary/`)
  - Co-authored by **Janmejai Singh Minhas** and **Chaitanya Sharma**
- **Verified URLs & Links to Include:**
  - Storefront: `https://janmejai.in/inference/`
  - Free Web Reader: `https://janmejai.in/inference/read/`
  - Interactive Glossary: `https://janmejai.in/inference/glossary/`
  - Campus Licensing: `https://janmejai.in/inference/campus/`
  - Manuscript & PDF pipeline repo: `https://github.com/janmejai2002/inference-compendium`
- **Owner Flags / Gaps:**
  - Checkout links currently use `mailto:janmejai2002@gmail.com` pending Razorpay / Dodo Payments integration.
  - Paid manuscript repo (`inference-compendium`) is slated to move private and co-author agreement with Chaitanya Sharma is pending—update the repo link on `/work/` if `inference-compendium` becomes private before `/work/` ships.

---

### 3.5 `DeckPilot` (`v1.0.1` Windows x64)
- **Tier & Accent:** Flagship #5 · `--moss` (Desktop Hardware Sidecar)
- **Positioning Hook:** A read-only Windows HUD and LAN tablet companion for Pioneer DDJ-FLX4 DJs—adding 4-deck telemetry, Pro Stems pad mapping, and bass-clash coaching without touching rekordbox's audio engine.
- **What Problem It Solves:** Entry-level Pioneer DDJ-FLX4 ($299) users on rekordbox 7 hit a capability cliff where 4-deck control, dedicated stem pad layers, and live harmonic/bass-clash coaching are gated behind $1,599 hardware or $15/month subscriptions.
- **Architecture & Visual Idea (Inline SVG Diagram):**
  `DDJ-FLX4 Hardware MIDI` + `rekordbox master.db (0 writes, read-only snapshot)` → `DeckPilot Win64 Sidecar HUD (Live Mix Coach + Ed25519 License)` → `LAN Browser Companion (4-digit PIN, Safari/Chrome)`.
- **Concrete Proof & Metrics to Highlight:**
  - `v1.0.0` (`30.99 MB`) and `v1.0.1` (`31.02 MB`) signed Windows x64 releases with published SHA-256 checksums on GitHub (`2026-11-30`)
  - Strictly `0` live writes to rekordbox `master.db` + Playing-Deck Load Lock
  - Interactive Web Audio 4-stem simulator live on `deckpilot.janmejai.in`
  - Ed25519-signed `DP-PRO` offline-capable licensing (2-PC activation, 14-day gig grace)
- **Verified URLs & Links to Include:**
  - Live product site & simulator: `https://deckpilot.janmejai.in`
  - Public releases & SHA-256 repo: `https://github.com/janmejai2002/deckpilot-releases` (explicitly labeled *Public installer releases; source private*)
- **Owner Flags / Gaps:**
  - Confirm what internal stack details (desktop runtime, LAN server, checkout backend) can be disclosed publicly.
  - Confirm measurement setup before repeating the `1.4 ms` MIDI latency or `3.2 ms` LAN latency claims on `/work/`.

---

### 3.6 `Unstop MCP`
- **Tier & Accent:** Focused Tools & Archive #1 · `--mizu` (Open Source · Python MCP)
- **Positioning Hook:** A 12-tool Model Context Protocol server that turns Unstop's public opportunity feed into a zero-API-key query interface for Claude Desktop and Claude Code.
- **What Problem It Solves:** Students and job seekers tracking hackathons, case competitions, internships, and scholarships on Unstop have to click through paginated browser filters instead of querying deadlines, prize pools, and eligibility directly from their AI assistant.
- **Architecture & Visual Idea:** Compact badge + 3-node micro-flow (`Claude Desktop / Code (stdio or SSE)` → `FastMCP Server (12 tools, httpx)` → `Unstop Public Search API (0 API keys)`).
- **Concrete Proof & Metrics to Highlight:**
  - `12` MCP tools (`search_competitions`, `find_by_prize`, `find_closing_soon`, `get_opportunity_details`, etc.) across `5` opportunity types
  - Single-file `server.py` (`25 KB`) + `smoke_test.py` + `render.yaml` for one-click Render SSE deployment
  - `1` community fork on GitHub; MIT licensed
- **Verified URLs & Links to Include:**
  - GitHub repository: `https://github.com/janmejai2002/unstop-mcp`
  - *(Do NOT link `janmejai2002.github.io/unstop-mcp/`, which redirects to `/blog/what-is-mcp-model-context-protocol/`.)*
- **Owner Flags / Gaps:**
  - Decide whether to keep `/work/` pointing strictly to the GitHub repo (recommended) or restore a dedicated demo/docs route.
  - Run `smoke_test.py` against Unstop's public API as of Dec 2026 if we want to label the endpoint "verified live".

---

### 3.7 `Silent Auction Website` (XLRI Vintage Edition)
- **Tier & Accent:** Focused Tools & Archive #2 · `--hanko` (Campus Build · Archive)
- **Positioning Hook:** A zero-backend, vintage-ledger auction catalogue powered entirely by static HTML/CSS/JS, published Google Sheets CSVs, and pre-filled Google Forms.
- **What Problem It Solves:** Campus charity and club silent auctions need a mobile-friendly live catalogue with bid tickers and lot submission without paying for a database, auth system, or SaaS auction vendor.
- **Architecture & Visual Idea:** Compact badge + 3-node micro-flow (`Google Forms (Pre-filled Lot ID)` → `Google Sheets CSV Feeds` → `Static HTML/JS + AutoAnimate Ledger`).
- **Concrete Proof & Metrics to Highlight:**
  - `182` archived auction offerings preserved in `data/archive-offerings.json`
  - Shipped for a real XLRI campus event (Nov 2025) with live bid ticker, total-raised counter, search/sort, and dual `LIVE` / `ARCHIVE` modes at `$0` hosting cost
- **Verified URLs & Links to Include:**
  - GitHub repository: `https://github.com/janmejai2002/silent-auction`
  - *(Do NOT link `janmejai2002.github.io/silent-auction/`, which 301s to a 404 on `janmejai.in/silent-auction/`.)*
- **Owner Flags / Gaps:**
  - Decide whether to host an archive snapshot under `janmejai.in/silent-auction/` (or Vercel/CF Pages) or frame it strictly as an open-source repo archive.
  - Add a `README.md` to `silent-auction` and confirm if final funds-raised or bidder count metrics can be shared.

---

## 4. The "Project Bank" Maintenance Model

To prevent `/work/` from decaying into a 20-card wall or accumulating stale drafts like `_projects.astro`, separate **all projects** (the bank) from **what renders on `/work/`** (the curated shelf).

### 4.1 Structured Data Schema: `site/src/data/projects-bank.ts`
Replace `site/src/data/projects.ts` with a typed `projects-bank.ts` containing every project as a structured record:

```ts
export type ProjectTier = 'flagship' | 'tool' | 'archived' | 'incubating';
export type ProjectStatus = 'live' | 'private-source-public-release' | 'open-source' | 'archived';

export interface BankProject {
  id: string;                 // e.g. 'cordis', '3harness', 'waibi-sabi'
  name: string;
  tier: ProjectTier;          // Only 'flagship' and 'tool' render on /work/
  order: number;              // Explicit display order
  status: ProjectStatus;
  accent: 'mizu' | 'ochre' | 'plum' | 'moss' | 'hanko' | 'indigo';
  hook: string;               // 1-2 sentence positioning hook
  problem: string;
  mechanism: string;
  metrics: { value: string; label: string; verifiedAt: string }[];
  stack: string[];
  links: { label: string; href: string; kind: 'live' | 'repo' | 'package' | 'docs'; external?: boolean }[];
  diagramNodes?: string[];    // Renders build-time inline SVG flow
  lessons?: string[];         // Shown inside native <details> drawer
  lastVerified: string;       // ISO date YYYY-MM-DD
}
```

### 4.2 Inclusion & Rotation Rules
1. **Hard cap on `/work/`:** Maximum **7–8 active projects** (`tier === 'flagship' | 'tool'`). Today: `5` flagship + `2` tools = `7` total.
2. **Promotion gate (`incubating` → `tool` / `flagship`):** A project enters `/work/` only when it has **(a)** a public artifact (live URL, PyPI/npm package, or public GitHub repo with README), **(b)** at least one verifiable metric or test receipt, and **(c)** no confidential employer/client data.
3. **Archival rule (`flagship` / `tool` → `archived`):** When a new flagship ships and `/work/` would exceed 8 items, the oldest or least-maintained item flips to `tier: 'archived'`. Archived items drop off the main `/work/` grid (and can optionally appear in a collapsed 1-line "Earlier builds" `<details>` list at the foot of `/work/`).
4. **Retire `_projects.astro`:** Once `/work/` ships, delete or archive `site/src/pages/_projects.astro` and `site/src/data/projects.ts` so there is one canonical portfolio data file.

### 4.3 Quarterly Review & Automated Link-Rot Checks
- **Quarterly human review (15 min):** Check `lastVerified` dates, refresh live counts (e.g., `INFERENCE` units, `wAIbi-sabi` articles, `Cordis` PyPI version), and decide if any `incubating` build is ready to swap in.
- **Build-time / CI check (`site/scripts/check-work-links.mjs` or `check-build.mjs`):**
  - Assert `projects-bank.ts` has `<= 8` active (`flagship` + `tool`) items.
  - Assert every `verifiedAt` / `lastVerified` date is present.
  - On CI or `npm run doctor`, run `HEAD` / `GET` checks on all `links` marked `kind: 'live'` or `'package'` to catch `404`s or accidental redirects (like the `silent-auction` and `unstop-mcp` 301s caught during this dossier).

---

## 5. Roadmap & Pre-Publish Checklist

### Phase 1 — Owner Decisions (Before Coding)
Review the flagged gaps in Section 3 and confirm:
1. **DOIs & ORCID:** Supply DOI URLs for the Elsevier (*ESWA*) and Springer (*MTAP*) papers + ORCID iD + personal Gray Swan profile URL (if available) for `/about/` and the `/work/` trust strip.
2. **Private-source disclosures:** Confirm what stack/latency details can be shared for `DeckPilot` (`1.4 ms` / `3.2 ms` measurement context) and `3harness` (beta private-source framing).
3. **Repo & link fixes:**
   - `Cordis`: Reconcile `v0.4.0` vs `v0.4.1` text.
   - `INFERENCE`: Confirm `inference-compendium` repo visibility timeline (public vs private).
   - `Unstop MCP` & `Silent Auction`: Confirm whether `/work/` links strictly to GitHub repos, or if you want to restore live demo/archive routes under `janmejai.in`.
   - `Silent Auction`: Add a `README.md` and confirm any final event metrics (₹ raised / bidders).

### Phase 2 — Implementation (In `site/`)
4. Create `site/src/data/projects-bank.ts` with the 7 verified projects and strict TypeScript types.
5. Build `site/src/pages/work.astro` using `<Base immersive={true}>`, `.pg-plate` + `plateEdge('work-janmejai')`, `.statband`, token-colored inline SVG diagrams, native `<details>` architecture drawers, and sentence-case typography (`>= 13px`, zero hardcoded hex).
6. Retire `site/src/pages/_projects.astro` and `site/src/data/projects.ts` (or confirm removal).
7. Add a link/cap sanity check to `site/scripts/check-build.mjs` (or a dedicated check script).

### Phase 3 — Verification & Launch
8. Run `cd site; npm run build` and verify zero Astro, HTML-validate, or design-check errors.
9. Preview `http://localhost:4321/work/` in both **Light** and **Dark** themes at `320px` (mobile), `768px` (tablet), and `1280px` (desktop), verifying `prefers-reduced-motion` and 44px touch targets.
10. Remove `noindex={true}` from `site/src/pages/work.astro`, verify `sitemap.xml` includes `/work/`, commit to `main`, and verify live `https://janmejai.in/work/` returns `HTTP 200`.
