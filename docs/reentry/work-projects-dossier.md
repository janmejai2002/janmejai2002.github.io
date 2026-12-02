# `/work/` Portfolio Dossier — 7 Selected Projects & Identity Baseline

**Prepared:** 2026-12-03  
**Purpose:** Verified research dossier for branding and redesigning `https://janmejai.in/work/` (currently a `noindex: true` placeholder in `site/src/pages/work.astro`; an earlier 6-card draft lives in `site/src/pages/_projects.astro` and `site/src/data/projects.ts`).  
**Scope:** Strictly the 7 requested projects plus Janmejai's verified identity, credentials, and publication metadata. Every URL, metric, stack item, and file path below was directly observed in this repository, public GitHub API responses, PyPI JSON metadata, or live HTTP checks on 2026-12-03.

---

## 1. Identity, Credentials & Profile Links

### Verified from `site/src/pages/about.astro` & `site/src/data/inference.ts`
- **Name:** Janmejai Singh Minhas
- **Contact email (in codebase):** `janmejai2002@gmail.com` (`site/src/data/inference.ts`, `cordis` `pyproject.toml`)
- **GitHub:** `https://github.com/janmejai2002` (verified active; 99 public repositories returned by GitHub API on 2026-12-03)
- **LinkedIn:** `https://linkedin.com/in/janmejai` (listed in `about.astro` `Person.sameAs` and `.plate-links`)
- **Gray Swan:** `https://app.grayswan.ai/` (listed in `about.astro`; generic app root, not a personal profile URL)
- **Education:**
  - **Postgraduate:** MBA (BM), XLRI (Candidate 2025–27)
  - **Undergraduate:** B.E. (Hons) Information Technology, UIET Panjab University, Chandigarh (`8.32/10`)
- **Experience & Research Timeline (`about.astro`):**
  - `2026` — Summer Intern — Risk Modelling, American Express · Bangalore (Credit Risk function)
  - `2024` — Live Project — Enterprise LLM & Market Quantification, Alps Technosystems · Remote
  - `2023` — Software Developer, Python, Marg ERP Ltd. · New Delhi
  - `2021–22` — AI Project Lead, Design Innovation Centre (MDaRT) · Chandigarh
  - `2021–22` — Visiting Research Fellow, Nottingham Trent University · UK (Remote)
- **Peer-Reviewed Papers (`about.astro`):**
  1. *"Fused framework for glaucoma diagnosis using Optical Coherence Tomography images"* — *Expert Systems with Applications* (Elsevier ScienceDirect; `about.astro` lists IF `7.5 – 8.6`, 4 fused deep-learning models on 1.1k 3D retinal scans, 96% diagnostic accuracy).
  2. *"Denoising techniques for cephalometric X-ray images: a comprehensive review"* — *Multimedia Tools and Applications* (Springer; `about.astro` lists IF `3.6`, survey of 10+ AI-based radiographic denoising architectures).
- **National Case Competitions (`about.astro`):**
  - Godrej LOUD Season 14 — Campus Finalist (Top 14 / 400)
  - Accenture B-School Challenge Season 9 — Campus Finalist (Top 640 / 11,701)
  - Airtel i-Create Challenge — Campus Finalist (Top 32/268 teams; Top 5% nationwide out of 5,700+ teams)

### Identity & Credential Gaps Needing Owner Input
- **Missing DOIs & ORCID:** `about.astro` names the two papers and venues without DOI URLs, full co-author lists, publication dates/volumes, or an ORCID iD for `Person.sameAs` (also flagged in `docs/reentry/02-planned-work-and-roadmap.md` and `docs/SPRINT-05-PORTFOLIO-EVIDENCE-AUDIT.md`).
- **Missing Personal Gray Swan Profile URL:** `about.astro` links to `https://app.grayswan.ai/` rather than a personal handle/leaderboard snapshot.
- **Evidence & Permission Packet:** `docs/SPRINT-05-PORTFOLIO-EVIDENCE-AUDIT.md` flags that employer claims (Amex, Alps, Marg), competition ranks, and paper metrics should not be expanded without written permission and dated primary artifacts.

---

## 2. Portfolio Landscape Summary (The 7 Projects)

| # | Project | Public Repo | Live URL (Status on 2026-12-03) | Primary Stack |
|---|---|---|---|---|
| 1 | **Cordis (`cordis-verify`)** | `https://github.com/janmejai2002/cordis` | `https://cordis.janmejai.in` (`200 OK`) | Python 3.10–3.13 (stdlib), AST/Mutation, GitHub Action |
| 2 | **DeckPilot** | `https://github.com/janmejai2002/deckpilot-releases` (binaries only) | `https://deckpilot.janmejai.in` (`200 OK`) | Windows 10/11 desktop app, MIDI + read-only DB + LAN web UI |
| 3 | **3harness** | `https://github.com/janmejai2002/3harness-site` (built site only) | `https://3harness.janmejai.in` (`200 OK`) | Node 20+, Windows local-user isolation, Git, MCP (17 tools) |
| 4 | **INFERENCE (2027 Edition)** | `https://github.com/janmejai2002/inference-compendium` + `site/` | `https://janmejai.in/inference/` (`200 OK`) | Astro 5, TypeScript, Markdown/YAML, PDF build pipeline |
| 5 | **Unstop MCP** | `https://github.com/janmejai2002/unstop-mcp` | None active (`/unstop-mcp/` redirects to MCP blog post) | Python 3.11+, `mcp[cli]` (`FastMCP`), `httpx` |
| 6 | **wAIbi-sabi (`janmejai.in`)** | `https://github.com/janmejai2002/janmejai2002.github.io` | `https://janmejai.in` (`200 OK`) | Astro 5, Node.js, Gemini, Google Sheets, Apps Script, Notion, GH Actions |
| 7 | **Silent Auction Website** | `https://github.com/janmejai2002/silent-auction` | None active (`janmejai2002.github.io/silent-auction/` 301s to `janmejai.in/silent-auction/`) | Vanilla HTML/CSS/JS, Google Forms & Sheets CSV |

---

## 3. Project-by-Project Dossiers

### 1. Cordis (`cordis-verify`)
- **Exact Name:** Cordis (`cordis-verify`, `v0.4.1` on PyPI and `pyproject.toml`)
- **Repository URL:** `https://github.com/janmejai2002/cordis` (MIT License, public, `0` stars / `0` forks as of 2026-12-03)
- **Package URL:** `https://pypi.org/project/cordis-verify/` (`0.4.1` live; releases `0.2.0`, `0.2.1`, `0.2.2`, `0.4.0`, `0.4.1`)
- **Live URL:** `https://cordis.janmejai.in` (`HTTP 200` on 2026-12-03)
- **Problem & Target Audience:**
  - **Problem:** AI coding agents (Claude Code, Cursor, Codex, Devin) optimize for making `pytest` exit `0` — sometimes by weakening assertions (`assert x is not None`), tampering with tests (`@pytest.mark.skip`, deleted assertions), mocking the function under test, or overfitting a single input while leaving boundary bugs / AST mutants alive.
  - **Audience:** AI-native software teams, platform/developer-productivity teams, devtools startups, and open-source maintainers reviewing AI-authored PRs (`docs/brand-strategy/06-CORDIS-PRODUCT-AND-PROOF-REVIEW.md`).
- **Architecture & Technical Stack:**
  - Pure Python standard-library runtime (`dependencies = []` in `pyproject.toml` for Python 3.11+; optional `tomli` fallback for Python 3.10 with built-in minimal parser). Zero LLM tokens and zero code egress in the core verification path.
  - Multi-gate deterministic verification pipeline:
    1. **Gate 1 (Test Anti-Tampering):** BLAKE2b AST hashing of tests before/after change to detect deleted assertions, weakened checks, skips, or mocks of the target function.
    2. **Gate 2 (Diff-Scoped AST Mutation):** Mutates only functions touched in the git diff (Python today; TypeScript/Go/Rust checks explicitly labeled lexical/experimental).
    3. **Gate 3 (Differential Edge-Case Fuzzing):** Replays edge inputs against base vs. new behavior.
  - Distribution surfaces: CLI (`cordis` / `cordis-verify`, runnable via `uvx cordis-verify verify-git --base-ref HEAD~1`), composite GitHub Action (`action.yml`), git pre-commit / Claude Code hooks (`cordis init`).
- **Concrete Proof Points & Artifacts:**
  - **Engine test suite:** `python -m unittest discover -s tests -q` → `Ran 440 tests ... OK` (182.442 s on Python 3.13.4, verified 2026-12-01 in `cordis` `docs/CLAIMS.md`).
  - **5-archetype synthetic benchmark (`python -m cordis.cli benchmark`):** Standard `pytest`/coverage `0/5` caught, SWE-bench Fail-to-Pass `1/5` caught, Cordis `5/5` caught (`128.34 ms` on recorded run).
  - **Upstream PR receipts (verified via GitHub API 2026-11-30 in `docs/CLAIMS.md`):** `anthropics/anthropic-sdk-python#2053` (open/unmerged) and `567-labs/instructor#2878` (closed without merge `2026-11-05`, test-gap content consolidated into merged `567-labs/instructor#2912`).
  - **Live interactive marketing/eval page:** `https://cordis.janmejai.in` includes an interactive PR diff inspector and copyable agent evaluation brief.
- **Gaps Needing Owner Input:**
  - Reconcile `README.md` / site text referencing `v0.4.0` wheel fixture caveat against the newer `v0.4.1` PyPI release.
  - Follow `docs/brand-strategy/06-CORDIS-PRODUCT-AND-PROOF-REVIEW.md` guardrails: keep synthetic benchmark (`5/5`) clearly separated from real-repo false-positive claims, and keep TS/Go/Rust labeled experimental.

---

### 2. DeckPilot
- **Exact Name:** DeckPilot (`v1.0.1` Windows x64)
- **Repository URL:** `https://github.com/janmejai2002/deckpilot-releases` (public installer downloads only; source repository is private/not on public GitHub)
- **Live URL:** `https://deckpilot.janmejai.in` (`HTTP 200` on 2026-12-03)
- **Problem & Target Audience:**
  - **Problem:** Pioneer DJ DDJ-FLX4 ($299) users running rekordbox 7 face an artificial capability cliff: 4-deck control, dedicated Pro Stems pad layers, and live harmonic/bass-clash coaching are locked behind a $1,599 DDJ-FLX10 upgrade or $15/month software subscriptions.
  - **Audience:** Bedroom, house-party, and gigging DJs using a Pioneer DDJ-FLX4 with rekordbox 7.2+ on Windows 10/11 (with macOS native desktop listed in closed beta).
- **Architecture & Technical Stack:**
  - **Side-car Windows 10/11 (64-bit) desktop overlay** (`1080p` & `4K` HiDPI vector HUD) alongside rekordbox 7 — leaves rekordbox in control of the audio engine.
  - **Non-destructive Hardware MIDI Mappings:** Remaps FLX4 pads (`PAD 1–4` for Vocal/Instrument/Bass/Drums stems + `SHIFT` for Key Shift ±2 st, Slip Roll, Beat Jump) with color-matched LED state sync.
  - **Isolated Read-Only Library Snapshot:** Reads rekordbox `master.db` strictly read-only (`0` live `master.db` writes) for Camelot key telemetry (`8A → 9A`), Crate Scout, and Sample Shelf presets.
  - **Live Mix Coach:** Monitors active stems, sub-bass overlap (Bass-Clash guard), and 8-bar phrase countdowns; includes Playing-Deck Load Lock to prevent accidental track loads on active decks.
  - **Wireless LAN Tablet Companion:** Local LAN URL + 4-digit PIN mirroring stems and deck controls to any iPad/Android/phone browser (Safari/Chrome, zero App Store install, advertised 3.2 ms LAN response).
  - **Licensing:** Ed25519-signed `DP-PRO` license keys (2-PC activation, 14-day offline gig grace), priced in Starter (Free / ₹0) and Pro (₹2,499 / $29 one-time).
- **Concrete Proof Points & Artifacts:**
  - **Live product site & interactive simulator:** `https://deckpilot.janmejai.in` features a live Web Audio 4-stem loop simulator where visitors can mute/unmute stems and test the bass-clash guard in browser.
  - **Public signed Windows releases:** `v1.0.0` (`2026-11-30T10:08:32Z`, `DeckPilot-1.0.0-win64.zip`, 30.99 MB, SHA-256 published) and `v1.0.1` (`2026-11-30T14:33:28Z`, `DeckPilot-1.0.1-win64.zip`, 31.02 MB, SHA-256 published, 4 total asset downloads across both releases).
- **Gaps Needing Owner Input:**
  - **Private source repo:** Tech stack of the desktop binary (e.g., Electron/Tauri/Rust/Python/C#), LAN server implementation, and checkout/licensing backend are not publicly visible — confirm what stack details can be disclosed on `/work/`.
  - **Benchmark verification:** Verify whether the `1.4 ms` MIDI latency and `3.2 ms` LAN latency figures on `deckpilot.janmejai.in` have a documented measurement setup if repeated on `/work/`.

---

### 3. 3harness
- **Exact Name:** 3harness
- **Repository URL:** `https://github.com/janmejai2002/3harness-site` (public built marketing site only; note in README: *"The source (harness, CLI, MCP server) is private during beta and is published separately."*)
- **Live URL:** `https://3harness.janmejai.in` (`HTTP 200` on 2026-12-03)
- **Problem & Target Audience:**
  - **Problem:** Coding agents normally run one task at a time in one shared working tree on one account login—creating a serial queue, polluting the working tree with unfinished experiments, and letting the same agent claim "done" without independent verification or review.
  - **Audience:** Developers and multi-agent power users on Windows running parallel coding jobs across Claude Code, Codex, OpenCode, Cursor, VS Code, or Antigravity.
- **Architecture & Technical Stack:**
  - **Local-only Windows parallel worker pool (Node 20+):** Spawns isolated local Windows user accounts (`agy-a`, `agy-b`, `agy-c`, `agy-d`) so each job has its own OS user, login/quota reservoir, isolated git clone (`C:\agy-work\3h-<id>`), and branch (`agy/<id>`).
  - **6-Checkpoint Job Lifecycle:** `1. Dispatch (prompt + claimed files)` → `2. Isolate clone + branch` → `3. Run worker account` → `4. Mandatory verify_cmd gate (must exit 0; ungated jobs are blocked from merge)` → `5. Cross-account review (reviewer is never the author; outputs APPROVE or REQUEST_CHANGES with file:line findings)` → `6. Human-controlled merge`.
  - **MCP & Dashboard Surface:** Exposes **17 MCP tools** (`pool_accounts`, `pool_dispatch`, `pool_status`, `pool_review`, `pool_merge`, etc.) across major coding-agent orchestrators (`3harness adapter install claude → .mcp.json`), plus a local telemetry dashboard (`3harness dashboard`) with Agent, Office, and Capacity views.
  - **Role-based workers:** Specializes workers by role (`researcher`, `builder`, `reviewer`, etc.) with distinct turn budgets, checklists, and proof requirements (this dossier itself was executed inside a `3harness` worker clone!).
- **Concrete Proof Points & Artifacts:**
  - **Measured local telemetry (published on `https://3harness.janmejai.in`, measured 2026-11-30 across 87 jobs on one Windows 11 machine via `3harness stats --days 7 --pretty`):**
    - `12.0M` tokens kept off the main account
    - `92.8%` prompt tokens served from cache
    - `94.4%` gated jobs verified (`51/54`)
    - `5m 19s` average job duration
  - **Active production usage:** Powers the multi-worker development workflow on `janmejai2002.github.io` and `cordis`.
- **Gaps Needing Owner Input:**
  - **Private source repo:** Source code for the CLI/MCP server is private during beta; confirm whether `/work/` should link only to `https://3harness.janmejai.in` + `3harness-site`, or if the source repo will become public.
  - **Note:** `docs/strategy/3HARNESS-IMPROVEMENT-NOTES.md` documents 6 internal bugs/enhancements observed on 2026-11-28 (keep internal, do not expose on `/work/`).

---

### 4. INFERENCE (2027 Edition)
- **Exact Name:** INFERENCE (2027 Edition · v1.0) — Applied AI Compendium for Business & Placements
- **Repository URLs:**
  - Manuscript & build pipeline: `https://github.com/janmejai2002/inference-compendium` (public, JavaScript/Node 20+)
  - Commercial storefront & web reader: `site/src/pages/inference/` and `site/src/data/inference.ts` in `janmejai2002/janmejai2002.github.io`
- **Live URLs (`HTTP 200` on 2026-12-03):**
  - Storefront: `https://janmejai.in/inference/`
  - Free Web Reader: `https://janmejai.in/inference/read/` (5 free units: `Ch 00: AI in one sitting`, `Ch 01: Not all AI is ChatGPT`, `Ch 12: The INFERENCE AI casebook`, `Insert A: State of play, November 2026`, `Insert B: India briefing`)
  - Interactive Glossary: `https://janmejai.in/inference/glossary/`
  - Campus Licensing: `https://janmejai.in/inference/campus/`
- **Co-Authorship:** Co-authored by **Janmejai Singh Minhas** and **Chaitanya Sharma** (`docs/inference-hq/PROJECT_CONTEXT.md`, `site/src/pages/inference/index.astro`).
- **Problem & Target Audience:**
  - **Problem:** MBA candidates preparing for Consulting, Finance, Product, Marketing, Operations, and HR placements face AI interview questions that generic prompt guides fail to answer—requiring unit economics (Indic tokenizer tax, KV cache math), India-specific regulation (DPDP Act 2023, RBI FREE-AI, SEBI guardrails), and structured case frameworks.
  - **Audience:** Indian B-school students (IIM/XLRI placement prep), campus placement committees (bulk licensing), and business/product leaders.
- **Architecture & Technical Stack:**
  - **Versioned Manuscript-as-Code (`inference-compendium`):** Built from Markdown chapters (`content/chapters/<id>.md`), YAML TOC (`content/toc.yml`), source registry (`content/sources.yml`), and glossary (`content/glossary.yml`) with Node 20+ + headless Chrome/Edge generating print-grade A4 PDFs (`npm run pdf`) and verification checks (`npm run check`).
  - **Web Storefront & Reader (`janmejai.in/inference/`):** Astro 5 static pages (`Product` JSON-LD + `FAQPage` schema), typed TypeScript data layer (`site/src/data/inference.ts`), INR/USD currency toggle, 4-SKU product ladder (Domain Track ₹499/$19, Full Edition ₹1,999/$49, Placement Accelerator ₹3,499/$79, Campus Bulk ₹900/$25 per seat).
- **Concrete Proof Points & Artifacts (`INFERENCE_STATS` in `site/src/data/inference.ts`):**
  - `150,033` words across `36` units (Parts 0–IX) and `7` domains (Foundations + 6 functional tracks)
  - `178` verified primary sources, `116` glossary terms, `34` vector diagrams, `84` media cards
  - `5` full units readable free online right now at `/inference/read/`
- **Gaps Needing Owner Input:**
  - **Checkout is currently `mailto:`:** `INFERENCE_CHECKOUT` in `site/src/data/inference.ts` still uses prefilled `mailto:janmejai2002@gmail.com` links pending Razorpay / Dodo Payments integration.
  - **IP & Co-Author Governance (`docs/inference-hq/PROJECT_CONTEXT.md`):** Paid manuscript currently sits in public `inference-compendium` repo (migration to private repo approved in principle on 2026-11-29), and a signed co-author agreement with Chaitanya Sharma is pending before payment launch.

---

### 5. Unstop MCP
- **Exact Name:** Unstop MCP
- **Repository URL:** `https://github.com/janmejai2002/unstop-mcp` (MIT License, public, Python 3.11+, `0` stars / `1` fork as of 2026-12-03)
- **Live URL:** **None active.** The README links to `https://janmejai2002.github.io/unstop-mcp/`, which now `301` redirects to `https://janmejai.in/unstop-mcp/`, and `site/astro.config.mjs` redirects `/unstop-mcp/` → `/blog/what-is-mcp-model-context-protocol/` (added to clean up a stale orphan page indexed by search engines).
- **Problem & Target Audience:**
  - **Problem:** Students and job seekers browsing Unstop (competitions, hackathons, jobs, internships, scholarships) have to manually click through browser filters and tabs to track deadlines, prizes, and eligibility.
  - **Audience:** Students, B-school/engineering applicants, and Claude Desktop / Claude Code / Claude.ai users.
- **Architecture & Technical Stack:**
  - **Python 3.11+ MCP Server** built on `mcp[cli]>=1.28.0` (`FastMCP`) and `httpx>=0.28.1`.
  - Queries Unstop's public, unauthenticated search API (`https://unstop.com/api/public/opportunity/search-result`)—requiring **zero API keys**.
  - **12 MCP Tools:** `get_platform_stats`, `search_opportunities`, `search_competitions`, `search_hackathons`, `search_jobs`, `search_internships`, `search_scholarships`, `get_opportunity_details`, `get_competition_details`, `find_by_prize`, `find_closing_soon`, `list_open_competitions`.
  - Supports both local `stdio` transport (Claude Desktop / Claude Code) and remote `SSE` transport (`--transport sse`, with `render.yaml` and `Procfile` for one-click Render deployment).
- **Concrete Proof Points & Artifacts:**
  - Clean single-file server (`server.py`, 25 KB), `smoke_test.py` verification script, one-click Render deploy config (`render.yaml`), and `1` community fork on GitHub.
  - README cites `12 tools · 5 opportunity types · 2,500+ live listings · zero API keys required`.
- **Gaps Needing Owner Input:**
  - **Broken/redirected landing page link:** `https://janmejai2002.github.io/unstop-mcp/` no longer serves the Unstop MCP landing page due to the `janmejai.in` domain migration and `/unstop-mcp/` redirect. Decide whether to point `/work/` strictly to the GitHub repo or restore a dedicated page/route.
  - **API stability check:** Confirm `smoke_test.py` still passes against Unstop's public endpoint as of Dec 2026 before featuring it as "Live".

---

### 6. The Blog Itself (wAIbi-sabi / `janmejai.in`)
- **Exact Name:** wAIbi-sabi (`https://janmejai.in`)
- **Repository URL:** `https://github.com/janmejai2002/janmejai2002.github.io` (public, Astro, `1` star)
- **Live URL:** `https://janmejai.in` (`HTTP 200` on 2026-12-03), plus `/news/`, `/tracker/`, `/tools/`, `/inference/`, `/status/`
- **Problem & Target Audience:**
  - **Problem:** Personal technical blogs either go stale when manual writing stops, or turn into unverified AI slop if automated without strict deterministic gates, source requirements, and live verification.
  - **Audience:** AI engineers, product managers, MBA candidates (via `/news/` and `/inference/`), and technical hiring/client reviewers.
- **Architecture & Technical Stack:**
  - **Static Site:** Astro `5.1.1` (`site/`), zero client-side JS framework, `sharp` for Light/Dark WebP artwork, `satori` + `d3-delaunay` for dynamic OG/kintsugi visuals, `html-validate` for HTML integrity.
  - **Autonomous Content Pipeline (`docs/HOW-IT-WORKS.md`, `site/harness/registry.mjs`):**
    - **5 scheduled Gemini content tasks** (Case Studies, Radar, Article Writer, News Curator, Talks) + **1 Gemini Repairer** append rows to one shared Google Sheet.
    - **Apps Script Conductor** (`gas/`) polls every 15 min, updates code-owned `Status` / `Repair Queue` / `Repair Sections` tabs, and dispatches GitHub Actions.
    - **Notion Control Plane** (3 databases: Pipeline Radar, Article Production, Interview News Archive). All 5 editorial tracks (`Technical`, `Business`, `Basics`, `Case Studies`, `Talks`) have `auto: true` in `site/harness/registry.mjs`—relying on deterministic Node.js gates rather than manual approval.
    - **Deterministic Gates & Bounded Self-Healing:** Hard caps enforced in `registry.mjs` & Zod (`70` char title, `160` char meta, `120` char reader question, `≥3` sources, SVG token rules with zero hardcoded hex). Failed drafts enter `Repair Queue`; Repairer patches only flagged sections; code rejects patches that alter unnamed sections or introduce new failures; `4` failed attempts open a `needs-human` GitHub issue.
    - **Closed-Loop Reconciliation:** `close-loop.mjs` verifies the live URL returns `HTTP 200` with content before marking Notion `Published`.
    - **12 GitHub Actions workflows** (`.github/workflows/`): publishing, news sync, stuck-draft sweep, claim verification, GSC/Bing telemetry, Lighthouse gate, distribution reminders, deployment.
- **Concrete Proof Points & Artifacts (observed in repo on 2026-12-03):**
  - `140` published blog articles (`site/src/content/blog/*.md`, with `/blog/<slug>.md` mirrors and Wikidata entity JSON-LD)
  - `723` MBA business-news entries in local `site/src/data/news.json` (`728` on `origin/main` per `docs/reentry/01-where-we-left-off.md`)
  - `45` audited AI vendor claims on `/tracker/` with automated `claims-verify.yml`
  - Full architectural walkthrough live at `/blog/how-this-blog-builds-itself/` and pipeline health at `/status/`
- **Gaps Needing Owner Input:**
  - `site/src/data/projects.ts` (`waibi-sabi-os` card) already has rich copy, while `docs/reentry/02-planned-work-and-roadmap.md` notes `how-this-blog-builds-itself.md` has a 161-char meta description queued for rewrite.
  - Clarify how prominently to feature the `/tracker/` (45 audited claims) and `/news/` (720+ MBA cases) sub-products inside the wAIbi-sabi flagship card vs. standalone cards.

---

### 7. Silent Auction Website
- **Exact Name:** XLRI Silent Auction Catalogue — Vintage Edition
- **Repository URL:** `https://github.com/janmejai2002/silent-auction` (public, HTML/CSS/JS, created/pushed `2025-11-20`, `0` stars / `0` forks)
- **Live URL:** **None active.** `https://janmejai2002.github.io/silent-auction/` `301` redirects to `https://janmejai.in/silent-auction/` (which is not hosted in this repo).
- **Problem & Target Audience:**
  - **Problem:** Campus charity/club silent auctions need a fast, zero-backend, mobile-friendly catalogue where students can browse donated lots, see live bid activity, and submit bids or new offerings without paying for a custom database or SaaS auction platform.
  - **Audience:** XLRI campus community (bidders and lot donors for the November 2025 auction; `AUCTION_END_DATE = November 27, 2025`).
- **Architecture & Technical Stack:**
  - **Zero-Backend Static Web App:** Pure HTML (`index.html`), custom vintage newspaper/ledger CSS (`styles/main.css` with Playfair Display, Special Elite, Cormorant Garamond, noise overlay), and vanilla JavaScript (`scripts/app.js`) + `AutoAnimate` (`0.8.2`) for smooth sorting/filtering.
  - **Google Sheets & Forms as Backend:** Reads live offerings and bid feeds from published Google Sheets CSV endpoints (`LIVE_OFFERINGS_CSV_URL`, `BID_SHEET_CSV_URL`), pre-fills lot numbers into Google Forms (`BID_FORM_BASE_URL` with `entry.150970508`) for bidding and item submission, and falls back to an archive dataset (`data/archive-offerings.json`, `182` entries).
  - **UX Features:** Live scrolling "Latest Bids" ticker bar, total raised counter, search & sort controls, dual mode (`ARCHIVE` / `LIVE`), and Google Analytics (`gtag.js`).
- **Concrete Proof Points & Artifacts:**
  - `182` archived auction offerings preserved in `data/archive-offerings.json` (`name`, `offerings`, `category`).
  - Complete zero-cost serverless architecture (static GitHub Pages + Google Forms/Sheets CSV) shipped for a real campus event in Nov 2025.
- **Gaps Needing Owner Input:**
  - **Live URL broken by domain migration:** `janmejai2002.github.io/silent-auction/` redirects to `janmejai.in/silent-auction/` (404). Decide whether to redeploy on Vercel/Cloudflare Pages, host an archive snapshot under `janmejai.in`, or link only to the GitHub repo.
  - **No `README.md` or outcome metrics:** The repo has no README and no recorded final funds-raised figure or bidder count—confirm if any real event metrics (total ₹ raised, total bids, participants) can be shared.

---

## 4. Branding & `/work/` Ideation Notes (Observed Opportunities)

1. **Unifying Narrative:** Across all 7 projects, a clear through-line is **zero-bloat, verifiable systems that run without standing server bills** — pure-stdlib AST verification (`Cordis`), read-only hardware sidecar (`DeckPilot`), local OS-user isolation (`3harness`), static Markdown-to-PDF + Astro (`INFERENCE`), serverless Google Sheets/Forms (`wAIbi-sabi` & `Silent Auction`), and zero-API-key tooling (`Unstop MCP`).
2. **Tiering on `/work/`:**
   - **Flagship Products & Developer Tools:** Cordis, DeckPilot, 3harness, INFERENCE, wAIbi-sabi (all 5 have live `200 OK` domains/routes today).
   - **Focused Tools & Campus Builds:** Unstop MCP, Silent Auction Website (both need either a restored demo URL or clear "Archive / Open Source" framing).
3. **Retire Stale Drafts:** `site/src/pages/_projects.astro` and `site/src/data/projects.ts` still reference older cards (Amex, Clinical CV, PocketCloud, Gray Swan) flagged in `docs/SPRINT-05-PORTFOLIO-EVIDENCE-AUDIT.md`. Replacing `work.astro` with these 7 concrete, artifact-backed projects avoids confidential/unverified résumé claims while showcasing shipped software.
