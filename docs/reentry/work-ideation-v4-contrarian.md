# `/work/` Ideation v4 — Contrarian / High-Variance Wildcard

**Target route:** `https://janmejai.in/work/`  
**Scope:** Strictly the 7 shipped projects from `docs/reentry/work-projects-dossier.md` (`cordis`, `deckpilot`, `3harness`, `Inference`, `Unstop MCP`, `The Blog Itself`, `Silent Auction Website`).  
**Premise:** Kill the "About me + 2x3 portfolio card grid + 'Passionate builder' bio" template. Anyone landing on `/work/` should be able to inspect what runs, what broke, and what shipped—without reading a single sentence of résumé fluff.

---

## Why Standard Portfolio Grids Fail Here

1. **Card grids flatten wildly different artifacts.** Putting a 150,033-word compendium (`INFERENCE`), a Windows MIDI sidecar (`DeckPilot`), and a static campus auction (`Silent Auction Website`) into identical 3-column cards with 2-line blurbs makes everything look like a weekend hackathon project.
2. **Bio intros waste the above-the-fold.** `/about/` already exists. Repeating "MBA candidate & AI engineer" on `/work/` delays proof by 400px.
3. **Vague adjectives destroy credibility.** Phrases like *"cutting-edge autonomous pipeline"* or *"seamless hardware integration"* trigger immediate skepticism. Numbers, constraints, HTTP status codes, and known caveats do the opposite.

---

## Concept A: "Things Running Right Now" (Live Systems Index)

### Structural Thesis
Treat `/work/` like a **system status & artifact telemetry board**, not a gallery. Lead with what is actively executing, serving `200 OK`, or packaged for download today—and explicitly quarantine archived/redirected builds at the bottom so visitors never click a dead demo expecting a live app.

### Page Architecture (Top to Bottom)
1. **Header Strip (Zero Bio):**
   - `SYSTEMS INDEX — JANMEJAI.IN/WORK`
   - One-line operational filter bar: `[ALL: 7]` `[LIVE ENDPOINTS: 5]` `[PACKAGED RELEASES: 2]` `[ARCHIVED / REDIRECTED: 2]`
   - Single-line build timestamp: `Verified against repo + HTTP checks (build-time snapshot)` + link to `/status/`.
2. **Tier 1 — Live & Autonomous Systems (Active HTTP 200 / Scheduled Execution):**
   - Rendered as horizontal **runtime rows** (like a clean Datadog/systemd service list), each showing: `SERVICE`, `CADENCE / RUNTIME`, `OBSERVED OUTPUT`, `ENTRYPOINT`.
   - Covers: **The Blog Itself (`wAIbi-sabi`)**, **3harness**, **INFERENCE (2027 Edition)**, **Cordis (`cordis-verify`)**, **DeckPilot**.
3. **Tier 2 — Packaged / Dormant / Archived Builds (Honest State Labels):**
   - Visually muted, single-line rows with explicit state tags (`SOURCE ONLY — DEMO REDIRECTED`, `EVENT ARCHIVED — NOV 2025`) so there is zero ambiguity.
   - Covers: **Unstop MCP** and **Silent Auction Website**.

### Sharp, Anti-Bloat Copy Examples (Concept A)

- **Page Subhead:**
  > Seven shipped systems. Five serve `200 OK` today; two are source-archived. Zero standing cloud server bills.

- **The Blog Itself (`wAIbi-sabi`):**
  > **`waibi-sabi` (`janmejai.in`)** · `ACTIVE / AUTONOMOUS`  
  > Astro 5 static build + 5 Gemini scheduled tasks + Apps Script Conductor (15m poll) + 12 GitHub Actions workflows. Enforces hard caps (`70` char title, `160` char meta, `≥3` sources, zero hardcoded SVG hex) and `HTTP 200` close-loop checks before marking Notion `Published`.  
  > **Observed output:** `140` articles · `723` MBA news entries (`/news/`) · `45` audited AI claims (`/tracker/`).  
  > **Entrypoints:** `/status/` · `/blog/how-this-blog-builds-itself/` · `github.com/janmejai2002/janmejai2002.github.io`

- **3harness:**
  > **`3harness`** · `ACTIVE / LOCAL WINDOWS POOL`  
  > Node 20+ orchestrator + 17 MCP tools. Spawns isolated local Windows user accounts (`agy-a`..`agy-d`), separate git clones, mandatory `verify_cmd` gates, and cross-account review before human merge.  
  > **Observed telemetry (7-day window, 87 jobs):** `12.0M` tokens offloaded · `92.8%` cache hit · `94.4%` gated jobs verified (`51/54`) · `5m 19s` avg duration.  
  > **Entrypoints:** `3harness.janmejai.in` · `github.com/janmejai2002/3harness-site` (CLI/MCP source private during beta)

- **Cordis (`cordis-verify`):**
  > **`cordis-verify` (`v0.4.1` on PyPI)** · `ACTIVE / ZERO-EGRESS CLI`  
  > Pure Python stdlib (`dependencies = []` on 3.11+). Catches AI coding agents that pass `pytest` by deleting assertions or writing tautologies via BLAKE2b AST hashing, diff-scoped AST mutation, and differential fuzzing.  
  > **Observed output:** `440` unit tests passing · `5/5` on synthetic benchmark (`128.34 ms` vs `0/5` standard `pytest`).  
  > **Entrypoints:** `cordis.janmejai.in` · `pypi.org/project/cordis-verify/` · `github.com/janmejai2002/cordis`

- **DeckPilot:**
  > **`deckpilot` (`v1.0.1` Win64)** · `ACTIVE / SIGNED RELEASE`  
  > Read-only rekordbox 7 sidecar (`0` live `master.db` writes) + FLX4 MIDI pad remapping + local LAN tablet companion + Ed25519 `DP-PRO` offline-capable licensing.  
  > **Observed output:** Signed `v1.0.0` (`30.99 MB`) & `v1.0.1` (`31.02 MB`) Win64 zips + browser Web Audio 4-stem simulator.  
  > **Entrypoints:** `deckpilot.janmejai.in` · `github.com/janmejai2002/deckpilot-releases` (source private)

- **INFERENCE (2027 Edition):**
  > **`inference` (`v1.0`)** · `ACTIVE / VERSIONED MANUSCRIPT`  
  > Markdown/YAML manuscript-as-code compiled to A4 PDFs + Astro 5 web reader & glossary.  
  > **Observed output:** `150,033` words · `36` units · `178` primary sources · `116` glossary terms · `5` full units free online.  
  > **Entrypoints:** `janmejai.in/inference/` · `janmejai.in/inference/read/` · `github.com/janmejai2002/inference-compendium`

- **Unstop MCP:**
  > **`unstop-mcp`** · `SOURCE ONLY / ROUTE REDIRECTED`  
  > Single-file Python 3.11+ `FastMCP` server (`server.py`, 25 KB) wrapping Unstop's public search API across `12` tools with `stdio` and `SSE` transports. Zero API keys.  
  > **State note:** Old landing route redirects to `/blog/what-is-mcp-model-context-protocol/`; `1` fork on GitHub.  
  > **Entrypoints:** `github.com/janmejai2002/unstop-mcp`

- **Silent Auction Website:**
  > **`silent-auction` (XLRI Vintage Edition)** · `EVENT ARCHIVED — NOV 2025`  
  > Zero-backend HTML/CSS/JS catalogue backed by Google Sheets CSV feeds and pre-filled Google Forms.  
  > **Observed output:** `182` archived offerings (`data/archive-offerings.json`). Live `janmejai.in/silent-auction/` route inactive.  
  > **Entrypoints:** `github.com/janmejai2002/silent-auction`

---

## Concept B: "Problems & Receipts" (Constraint-First)

### Structural Thesis
Organize `/work/` around **broken assumptions and annoying constraints**, not product categories. Every project exists because an existing workflow, paywall, or tool lied or broke. Each entry follows a rigid 3-part grammar: **The Broken Assumption → The Constraint/Fix → The Receipts**.

### Page Architecture (Top to Bottom)
1. **Opener:** Two lines. No bio, no headshot.
   - `WORK / PROBLEMS & RECEIPTS`
   - *"Every system below was built to eliminate a specific failure mode—an artificial paywall, an agent lying about tests, a serial CLI bottleneck, or a recurring server bill."*
2. **7 Asymmetric "Case Dossier" Blocks** (ordered by sharpest contrarian hook, not chronology):
   - Left rail (30%): **Project Name + Broken Assumption** (bold, blunt, 1–2 sentences).
   - Right rail (70%): **Architectural Constraint** (how it was solved without bloat) + **Receipts Strip** (links to PyPI, GitHub PRs, live URLs, exact counts).

### Sharp, Anti-Bloat Copy Examples (Concept B)

- **1. Cordis (`cordis-verify`)**
  - **Broken Assumption:** *"If `pytest` exits `0`, the AI agent's code works."* (Agents routinely pass tests by weakening assertions to `assert x is not None`, skipping checks, or mocking the target function.)
  - **The Fix:** Deterministic, zero-LLM verification in pure Python stdlib (`dependencies = []`). Hashes test ASTs with BLAKE2b to block tampering, mutates only git-diffed Python functions (TS/Go/Rust kept explicitly experimental), and fuzzes edge cases.
  - **Receipts:** `pypi.org/project/cordis-verify/` (`v0.4.1`) · `440` engine tests (`OK`) · `5/5` synthetic benchmark (`128.34 ms` vs `0/5` pytest) · Upstream test-gap PRs: `anthropics/anthropic-sdk-python#2053`, `567-labs/instructor#2878` (consolidated into merged `#2912`) · `cordis.janmejai.in`.

- **2. DeckPilot**
  - **Broken Assumption:** *"To get 4-deck control, stem pads, and bass-clash warnings on a $299 DDJ-FLX4, you have to buy a $1,599 FLX10 or pay $15/month."*
  - **The Fix:** Non-destructive Windows sidecar that leaves rekordbox 7's audio engine untouched, reads `master.db` strictly read-only (`0` live writes), remaps FLX4 MIDI pads, and mirrors controls to any tablet browser over local LAN.
  - **Receipts:** Signed `v1.0.0` & `v1.0.1` Win64 installers (`github.com/janmejai2002/deckpilot-releases`, SHA-256 published) · Live Web Audio 4-stem simulator at `deckpilot.janmejai.in`.

- **3. 3harness**
  - **Broken Assumption:** *"One coding agent in one working tree is fast enough—and it can grade its own work."*
  - **The Fix:** Parallelize across isolated local Windows user accounts (`agy-a`..`agy-d`) with separate git clones, mandatory `verify_cmd` exit-0 gates, and cross-account review (reviewer is never the author) exposed via 17 MCP tools.
  - **Receipts:** `3harness.janmejai.in` · 7-day local telemetry (`87` jobs): `12.0M` tokens offloaded, `92.8%` cache hit, `94.4%` gated jobs verified (`51/54`), `5m 19s` avg duration.

- **4. The Blog Itself (`wAIbi-sabi`)**
  - **Broken Assumption:** *"Autonomous AI blogs inevitably decay into unverified slop unless a human manually edits every post."*
  - **The Fix:** Replace manual editorial approval with deterministic code gates (`registry.mjs` + Zod): `70`-char title cap, `160`-char meta cap, `≥3` sources, zero hardcoded SVG hex tokens, bounded 4-attempt self-healing (`Repair Queue`), and `HTTP 200` close-loop verification before Notion marks a post `Published`.
  - **Receipts:** `janmejai.in` · `140` live articles · `723` MBA news entries (`/news/`) · `45` audited AI claims (`/tracker/`) · Full architecture post at `/blog/how-this-blog-builds-itself/`.

- **5. INFERENCE (2027 Edition)**
  - **Broken Assumption:** *"Generic ChatGPT prompt cheat-sheets prepare MBA candidates for AI interviews."*
  - **The Fix:** Treat a 150,033-word business & technical compendium like software—Markdown chapters, YAML TOC/sources/glossary, compiled via Node 20+ and headless Chrome into A4 print PDFs and a static Astro reader, covering Indic tokenizer math, KV cache economics, and DPDP/RBI/SEBI rules.
  - **Receipts:** `janmejai.in/inference/` · `36` units · `178` primary sources · `116` glossary terms · `5` free units live at `/inference/read/` · `github.com/janmejai2002/inference-compendium`.

- **6. Unstop MCP**
  - **Broken Assumption:** *"Discovering competitions, hackathons, and closing-soon deadlines on Unstop requires clicking through paginated browser filters."*
  - **The Fix:** A 25 KB single-file Python `FastMCP` server exposing `12` tools over Unstop's public unauthenticated search endpoint—zero API keys, supporting both local `stdio` and remote `SSE`.
  - **Receipts:** `github.com/janmejai2002/unstop-mcp` (`1` fork, `server.py`, `smoke_test.py`, `render.yaml`).

- **7. Silent Auction Website**
  - **Broken Assumption:** *"Running a campus charity auction needs a paid SaaS platform or a custom database."*
  - **The Fix:** Static HTML/CSS/JS vintage ledger backed by published Google Sheets CSV feeds and pre-filled Google Forms for bid submission. `$0` hosting, `$0` database.
  - **Receipts:** `github.com/janmejai2002/silent-auction` · `182` archived lot offerings in `data/archive-offerings.json` (Nov 2025 XLRI auction).

---

## Concept C: "Interactive / Terminal / Spec-Sheet" Aesthetic

### Structural Thesis
Zero marketing prose. Render `/work/` as an **engineering datasheet / interactive CLI spec matrix** that fits all 7 projects into one dense, ultra-scannable viewport table, with expandable `<details>` (pure HTML, zero JS framework) or lightweight keyboard/filter toggles for architectural deep-dives.

### Page Architecture (Top to Bottom)
1. **Command Bar Header (Static HTML + tiny vanilla JS filter):**
   - `$ ls -la /work/ --sort=status`
   - Filter chips: `all (7)` · `python (2)` · `node/astro (3)` · `desktop/win (1)` · `static/sheets (1)` · `has-live-url (5)`
2. **Dense Spec Table (1 row per project, fixed-width/tabular-nums columns):**
   - Columns: `ID` | `STACK / RUNTIME` | `HOSTING / COST` | `SOURCE` | `LIVE` | `PROOF METRIC`
3. **Expandable Deep-Dive Drawers (native `<details>` per row):**
   - Clicking any row expands a structured 4-line spec block: `CONSTRAINT`, `MECHANISM`, `ARTIFACTS`, `KNOWN CAVEAT` (honest disclosure of private repos, `mailto:` checkout, or redirected demos).

### Sharp, Anti-Bloat Spec Table Example (Concept C)

| ID | Stack / Runtime | Infra / Cost | Source | Live | Key Proof |
|---|---|---|---|---|---|
| `waibi-sabi` | Astro 5, Node, Gemini, GAS, Notion | GH Pages + Sheets ($0) | Public | `janmejai.in` (`200`) | `140` posts · `723` news · `45` claims |
| `cordis` | Python 3.10–3.13 stdlib, AST | Local CLI / PyPI ($0) | Public (MIT) | `cordis.janmejai.in` (`200`) | `v0.4.1` · `440` tests · `5/5` bench |
| `3harness` | Node 20+, Win users, Git, 17 MCP | Local Win11 ($0) | Site public / CLI private | `3harness.janmejai.in` (`200`) | `87` jobs · `12.0M` tok offloaded |
| `deckpilot` | Win64 desktop, MIDI, SQLite RO, LAN | Local PC ($0 server) | Binaries public / Src private | `deckpilot.janmejai.in` (`200`) | `v1.0.1` (`31.02 MB`) · Web Audio sim |
| `inference` | Astro 5, TS, Node 20+, PDF pipeline | GH Pages ($0) | Public | `janmejai.in/inference/` (`200`) | `150,033` words · `178` sources |
| `unstop-mcp` | Python 3.11+, `FastMCP`, `httpx` | Local `stdio` / Render `SSE` | Public (MIT) | Redirected → blog | `12` tools · `0` API keys |
| `silent-auction` | HTML/CSS/JS, Google Sheets CSV/Forms | Static ($0) | Public | Archived (Nov 2025) | `182` archived offerings |

#### Example Expanded `<details>` Drawer (`cordis`)
```text
[SPEC: cordis-verify v0.4.1]
CONSTRAINT : AI agents pass pytest by weakening assertions, skipping tests, or mocking targets.
MECHANISM  : Gate 1 BLAKE2b AST anti-tamper -> Gate 2 diff-scoped AST mutation (Py) -> Gate 3 differential fuzzing.
ARTIFACTS  : pypi.org/project/cordis-verify/ | github.com/janmejai2002/cordis | cordis.janmejai.in
CAVEATS    : 5/5 score is on synthetic benchmark (128.34 ms); TS/Go/Rust checks are lexical/experimental.
```

#### Example Expanded `<details>` Drawer (`silent-auction`)
```text
[SPEC: xlri-silent-auction]
CONSTRAINT : Campus charity auction needed live bid feed & item submission with $0 backend budget.
MECHANISM  : Static HTML/CSS/JS reading published Google Sheets CSVs + pre-filled Google Form links.
ARTIFACTS  : github.com/janmejai2002/silent-auction | data/archive-offerings.json (182 lots)
CAVEATS    : Event ended Nov 27, 2025; live janmejai.in/silent-auction/ route is 404 post-migration.
```

---

## Recommendation: What to Mix Into the Final `/work/` Design

Do **not** pick one concept wholesale—each has a clear strength and a clear risk:
- **Concept A alone** risks looking like an internal ops dashboard to non-technical B-school/product visitors.
- **Concept B alone** can become text-heavy if all 7 projects get long narrative blocks.
- **Concept C alone** can feel overly terse or austere if a hiring manager just wants to click the 2–3 flagship live products fast.

### The Winning Hybrid for `janmejai.in/work/`
1. **Use Concept C's Spec Table at the very top** as an *"Index at a Glance"* (fits above/near the fold, zero client JS framework, uses native `<details>` or anchor links to jump down, immediately communicates the *"zero standing server bills / verifiable systems"* through-line).
2. **Use Concept B's "Broken Assumption → Fix → Receipts" structure** for the **5 live flagship systems** (`wAIbi-sabi`, `Cordis`, `3harness`, `DeckPilot`, `INFERENCE`) below the index—keeping each entry tight, contrarian, and anchored by real numbers and caveats.
3. **Use Concept A's Honest Quarantine Tier** at the bottom for the **2 archived/redirected builds** (`Unstop MCP` and `Silent Auction Website`), labeled explicitly as `SOURCE ONLY / ROUTE REDIRECTED` and `EVENT ARCHIVED (NOV 2025)` so visitors never hit a dead link expecting a live SaaS app.
4. **Keep `work.astro` strictly free of:** résumé timelines (leave on `/about/`), unverified employer/competition claims, hardcoded hex colors, and client-side JS frameworks (stay pure Astro 5 + optional tiny vanilla JS filter).
