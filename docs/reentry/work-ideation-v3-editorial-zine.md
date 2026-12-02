# `/work/` Ideation v3 — Applied-AI Lab Notebook & Editorial Zine

**Status:** Creative Exploration (Pass #2)  
**Target Route:** `https://janmejai.in/work/` (replacing the `noindex: true` placeholder in `site/src/pages/work.astro` and retiring `site/src/pages/_projects.astro` + `site/src/data/projects.ts`)  
**Aesthetic & Voice:** Distill.pub diagram clarity × Anthropic Engineering rigour × Robin Sloan curiosity × wAIbi-sabi kintsugi craft.  
**Design System Compliance:** Built strictly on `docs/DESIGN-SYSTEM.md` (`--paper`, `--tldr-bg`, `--gold`, Inter + Newsreader `--serif`, the 5 earth tokens, sentence case, zero exclamation marks, zero "unlock"/"dive in"/LinkedIn buzzwords).

---

## 0. The Editorial Stance

Most `/work/` pages read like a résumé with CSS: a grid of rounded cards, inflated percentages, and verbs like *spearheaded* or *leveraged*. They tell you what someone claims to have done, not how their mind works when a real system breaks.

wAIbi-sabi already has a distinct editorial voice: **questions in Newsreader serif, answers in plain dry prose, diagrams in token-mapped SVG, and repairs drawn in gold.** `/work/` should feel like the **workbench behind the journal**—an Applied-AI Lab Notebook and occasional zine where every shipped tool, book, or weekend experiment is documented as a physical artifact:

1. **The question that provoked it** (always in `--serif`, matching the homepage `.q` rows).
2. **The mechanism** (an inline token-colored SVG plate or crisp ASCII schematic showing how it actually runs, with zero standing-server bloat).
3. **The receipts and cross-links** (repo, live URL, PyPI/release artifact, peer-reviewed paper or blog essay where the idea was unpacked).

---

## 1. Five Hero & Intro Concepts (Curiosity-Driven, Zero Résumé-Speak)

Each concept sits inside the standard `.plate` dark header (`--tldr-bg` / `--tldr-ink`) with a unique `plateEdge(seed)` gold fracture separating the plate from `--paper`.

### Concept A — *The Workbench & The Shelf* (Recommended)
- **Kicker (Inter 600, sentence case, `--tldr-dim`):** `Lab notebook · 7 artifacts`
- **Headline (Inter 800, `--tldr-ink`):** `Things built to answer a question, and left running.`
- **Lead (Newsreader `--serif`, `--tldr-ink`):**
  > Most of what sits here started because something minor was annoying or something major was unverifiable. An AI coding agent faking its own tests. A DJ controller with half its buttons locked behind a paywall. A blog that needed to publish itself without turning into slop. Each entry is a field note: what broke, the smallest mechanism that fixed it, and where the code lives.
- **Plate Footer / Index Strip:** Plain `.linkish` jumps to `Active systems (5)` · `Archive builds (2)` · `Published papers (2)` · `Claim tracker`.
- **Crew Cast:** `<Crew who="fude" mood="calm" />` inside `.plate` (with `.on-plate`), quietly taking notes.

### Concept B — *Zero-Bill Engineering*
- **Kicker:** `Field notes · Small systems`
- **Headline:** `Software that refuses to rent a server.`
- **Lead (`--serif`):**
  > A running theme across these seven builds is stubbornness about infrastructure: pure-stdlib Python instead of an LLM wrapper, a read-only SQLite snapshot instead of an audio-engine rewrite, a Google Sheet instead of a database cluster. When a project has no monthly bill, it can stay alive for years on curiosity alone.
- **Why it works:** Ties together `Cordis` (zero dependencies), `DeckPilot` (local sidecar), `3harness` (local Windows accounts), `INFERENCE` (static Markdown-to-PDF), `wAIbi-sabi` (Sheets + Actions), `Unstop MCP` (zero API keys), and `Silent Auction` (Sheets CSV + Forms).

### Concept C — *The Failure-First Index*
- **Kicker:** `Benchmarks, repairs, and leftovers`
- **Headline:** `Every tool here began as a distrust of a green checkmark.`
- **Lead (`--serif`):**
  > `pytest` exiting `0` does not mean the code works. A vendor slide deck does not mean a model holds up. This page collects seven artifacts built to test, isolate, or verify things in the wild—alongside the two academic papers and the 45-claim audit log that keep them honest.
- **Why it works:** Directly bridges `/work/` with `/tracker/` (45 audited AI vendor claims) and `Cordis` / `3harness`.

### Concept D — *Two-Speed Mind (Systems & Editions)*
- **Kicker:** `Janmejai Singh Minhas · XLRI & UIET`
- **Headline:** `Code, print, and small machines.`
- **Lead (`--serif`):**
  > Some problems want a Python AST walker or a local OS-user pool; others want a 150,000-word compendium or a vintage newspaper catalogue for a campus auction. Seven field notes across software tooling, hardware sidecars, and technical publishing.
- **Why it works:** Warm, human, and literary (Robin Sloan register); prevents `INFERENCE` and `Silent Auction` from feeling out of place next to `Cordis` and `3harness`.

### Concept E — *The Open Margin* (Ultra-Minimal Zine Cover)
- **Kicker:** `wAIbi-sabi · Issue index`
- **Headline:** `Work in the open.`
- **Lead (`--serif`):**
  > Seven artifacts, one rule: if it cannot be inspected—in a repo, a live URL, or a static build—it does not go on the shelf.
- **Why it works:** Explains *why* confidential internships and unverified resume bullets are intentionally absent from `/work/`, turning an evidence constraint into an editorial virtue.

---

## 2. "Field Notes" Layout for the 7 Projects

### Page Anatomy (Zine / Lab Notebook Grid)

Instead of uniform 3-column SaaS cards, `/work/` uses a **two-zone editorial layout** on `--paper`:

1. **Specimen Rail (Left/Top on desktop `68rem+`, `1fr` on mobile):** A crisp marginalia column holding the artifact number (`No. 01`–`No. 07`), status stamp (`Running`, `Shipped · Windows`, `Public Beta`, `Print + Web`, `Archived`), track color dot (a `6px` rotated square in the corresponding earth token), and primary stack tags in `13px` Inter.
2. **Field Note Body (Main `40rem`–`48rem` column):**
   - **Title (Inter 800)** + one-line plain descriptor.
   - **Question it answered (Newsreader `--serif`):** Set apart with a subtle `2px` left rule in the project's earth accent (`--mizu`, `--ochre`, `--plum`, `--moss`, `--hanko`).
   - **How it works (Plate / Schematic):** A lightweight inline schematic—rendered either as a token-mapped SVG plate (`site/assets-src/art/work-<slug>.svg` using `{{paper}}`, `{{ink}}`, `{{mizu}}`—zero hardcoded hex) or a scrollable `<pre>` ASCII architecture diagram (`overflow-x: auto` so `320px` never scrolls horizontally).
   - **Measured receipts:** Strictly verified numbers in a compact tabular strip (Inter `tabular-nums`).
   - **Where it lives:** Quiet `.linkish` links to repo, live URL, package/release, and related blog essays or papers.

---

### Field Note 01 — Cordis (`cordis-verify`)
- **Specimen Meta:** `No. 01` · `PyPI v0.4.1` · Earth: **Technical (`--mizu`)** · Stack: `Python 3.10–3.13 (stdlib)`, `AST / BLAKE2b`, `GitHub Action`
- **Question it answered:**
  > *When an AI coding agent makes `pytest` exit `0`, how do you know it fixed the bug instead of weakening the test?*
- **How it works (ASCII / SVG Plate Spec):**
  ```text
  git diff (HEAD~1..HEAD)
     │
     ├─▶ Gate 1: Test Anti-Tampering (BLAKE2b AST hash diff)
     │      catches deleted asserts, @pytest.mark.skip, mocked targets
     │
     ├─▶ Gate 2: Diff-Scoped AST Mutation (Python stdlib ast)
     │      mutates only changed functions; flags surviving mutants
     │
     └─▶ Gate 3: Differential Edge-Case Fuzzing
            replays boundary inputs: base vs. new behavior
  ```
  *SVG Plate note:* Three horizontal fracture bands in `{{mizu}}` and `{{gold}}` showing a green test bar cracking into three deterministic gates, zero LLM cloud calls (`0 tokens`).
- **Measured receipts:**
  - `440` unit tests passing (`python -m unittest discover -s tests -q`, verified `2026-12-01`)
  - `5/5` caught on 5-archetype synthetic benchmark (`128.34 ms`) vs. `0/5` standard `pytest` and `1/5` SWE-bench Fail-to-Pass
  - `0` runtime dependencies on Python 3.11+ (`dependencies = []`)
- **Where it lives:**
  - Live inspector: [cordis.janmejai.in](https://cordis.janmejai.in) (`200 OK`)
  - Source (MIT): [github.com/janmejai2002/cordis](https://github.com/janmejai2002/cordis)
  - Package: [pypi.org/project/cordis-verify](https://pypi.org/project/cordis-verify/) (`v0.4.1`)
  - Cross-links: Upstream PR receipts (`anthropics/anthropic-sdk-python#2053`, `567-labs/instructor#2878` → `#2912`); pairs with [/blog/ai-agent-eval-harness-ci-cd/](/blog/ai-agent-eval-harness-ci-cd/) and [/blog/why-the-harness-matters-more-than-model/](/blog/why-the-harness-matters-more-than-model/).
- **Editorial guardrails:** Keep synthetic benchmark (`5/5`) explicitly labeled synthetic; keep TypeScript/Go/Rust support labeled experimental; reconcile `v0.4.0` vs `v0.4.1` wording.

---

### Field Note 02 — DeckPilot
- **Specimen Meta:** `No. 02` · `Windows x64 v1.0.1` · Earth: **Case Studies (`--moss`)** · Stack: `Windows 10/11`, `Hardware MIDI`, `Read-only SQLite`, `LAN Web UI`
- **Question it answered:**
  > *Why does a $299 DJ controller lock 4-deck stems and harmonic mix coaching behind a $1,599 hardware upgrade—and can a read-only sidecar unlock the workflow without touching the audio engine?* *(Note: avoid the word "unlock" in final copy—use "restore" or "surface" per voice rules).*
  > **Final serif question:** *Can a $299 DJ controller gain 4-deck stem control and live bass-clash coaching from a read-only sidecar, without touching rekordbox's audio engine?*
- **How it works (ASCII / SVG Plate Spec):**
  ```text
  Pioneer DDJ-FLX4 ──(MIDI + LED sync)──▶ DeckPilot HUD (1080p / 4K overlay)
                                             │
  rekordbox master.db ──(read-only, 0 writes)┼──▶ Live Mix Coach (8-bar / bass-clash)
                                             │
                                             └──▶ LAN Companion (PIN · iPad/Phone browser)
  ```
  *SVG Plate note:* Two concentric turntable arcs in `{{ink}}` with a four-quadrant stem grid (`Vocal / Inst / Bass / Drums`) accented in `{{moss}}` and a hairline `{{gold}}` phrase ring.
- **Measured receipts:**
  - `0` live writes to rekordbox `master.db` (isolated snapshot read)
  - Signed Windows x64 releases: `v1.0.0` (`30.99 MB`) and `v1.0.1` (`31.02 MB`) with published SHA-256 checksums (`2026-11-30`)
  - Interactive Web Audio 4-stem simulator live in browser at `deckpilot.janmejai.in`
- **Where it lives:**
  - Product & simulator: [deckpilot.janmejai.in](https://deckpilot.janmejai.in) (`200 OK`)
  - Releases (binaries + SHA-256): [github.com/janmejai2002/deckpilot-releases](https://github.com/janmejai2002/deckpilot-releases)
  - Cross-links: *Owner check needed:* confirm whether internal binary stack and `1.4 ms` MIDI / `3.2 ms` LAN latency figures have a public measurement note before printing them as receipts.

---

### Field Note 03 — 3harness
- **Specimen Meta:** `No. 03` · `Private Beta · Local Pool` · Earth: **Technical (`--mizu`)** · Stack: `Node 20+`, `Windows OS-user isolation`, `Git`, `MCP (17 tools)`
- **Question it answered:**
  > *What happens when you stop running coding agents serially in one dirty working tree, and give every job its own Windows user, git clone, mandatory test gate, and independent reviewer?*
- **How it works (ASCII / SVG Plate Spec):**
  ```text
  Orchestrator ──▶ 1. Dispatch (prompt + claimed files)
                        │
                        ▼
  OS User (agy-a..d) ─▶ 2. Isolated clone + branch (agy/<id>)
                        │
                        ▼
  Worker runs task ───▶ 3. Mandatory verify_cmd (must exit 0)
                        │
                        ▼
  Cross-account review ─▶ 4. Reviewer ≠ Author (APPROVE / REQUEST_CHANGES)
                        │
                        ▼
  Human merge gate ───▶ 5. Land on main
  ```
  *SVG Plate note:* Four parallel vertical lanes (`agy-a` through `agy-d`) in `{{mizu}}` converging through a single `{{gold}}` verification gate (`exit 0`).
- **Measured receipts (87 local jobs on Windows 11 via `3harness stats --days 7`, `2026-11-30`):**
  - `12.0M` tokens kept off the main account
  - `92.8%` prompt tokens served from cache
  - `94.4%` gated jobs verified (`51/54`)
  - `5m 19s` average job duration · `17` MCP tools exposed
- **Where it lives:**
  - Overview & telemetry: [3harness.janmejai.in](https://3harness.janmejai.in) (`200 OK`)
  - Site repo: [github.com/janmejai2002/3harness-site](https://github.com/janmejai2002/3harness-site) (core CLI/MCP source private during beta)
  - Cross-links: Meta-receipt—this ideation document was produced inside a `3harness` worker clone; pairs with [/blog/prefix-caching-agent-harness/](/blog/prefix-caching-agent-harness/) and [/blog/why-the-harness-matters-more-than-model/](/blog/why-the-harness-matters-more-than-model/).

---

### Field Note 04 — INFERENCE (2027 Edition)
- **Specimen Meta:** `No. 04` · `Print + Web v1.0` · Earth: **Business (`--ochre`)** · Stack: `Astro 5`, `TypeScript`, `Markdown/YAML`, `Headless Chrome PDF`
- **Question it answered:**
  > *How do you prepare an MBA cohort for AI interviews when generic prompt guides skip unit economics, KV-cache math, and Indian regulation?*
- **How it works (ASCII / SVG Plate Spec):**
  ```text
  content/chapters/*.md + toc.yml + sources.yml + glossary.yml
     │
     ├──▶ npm run pdf ──▶ Print-grade A4 PDF (Parts 0–IX, 36 units)
     │
     └──▶ Astro 5 build ─▶ janmejai.in/inference/
                           ├─ /read/ (5 free units)
                           ├─ /glossary/ (116 terms)
                           └─ /campus/ (bulk licensing)
  ```
  *SVG Plate note:* An open codex spine in `{{ochre}}` splitting into two parallel outputs—a bound A4 page grid and a web reader column—joined by a `{{gold}}` bookmark line.
- **Measured receipts (`INFERENCE_STATS` in `site/src/data/inference.ts`):**
  - `150,033` words across `36` units and `7` domains (co-authored with Chaitanya Sharma)
  - `178` verified primary sources · `116` glossary terms · `34` vector diagrams · `84` media cards
  - `5` full units readable free online right now
- **Where it lives:**
  - Storefront: [janmejai.in/inference/](/inference/) (`200 OK`)
  - Free Web Reader: [janmejai.in/inference/read/](/inference/read/) (`200 OK`)
  - Glossary: [janmejai.in/inference/glossary/](/inference/glossary/) (`200 OK`)
  - Manuscript repo: [github.com/janmejai2002/inference-compendium](https://github.com/janmejai2002/inference-compendium)
  - Cross-links: Connects directly to the **Business** track (`/business/`) and `/news/` MBA archive; *owner note:* checkout currently uses `mailto:` pending Razorpay/Dodo and co-author agreement.

---

### Field Note 05 — Unstop MCP
- **Specimen Meta:** `No. 05` · `Open Source · MCP` · Earth: **Basics (`--plum`)** · Stack: `Python 3.11+`, `FastMCP`, `httpx`, `stdio + SSE`
- **Question it answered:**
  > *Why click through six browser tabs to check hackathon deadlines and prize pools when an AI assistant can query Unstop's public feed directly?*
- **How it works (ASCII / SVG Plate Spec):**
  ```text
  Claude Desktop / Code ──(stdio or SSE)──▶ server.py (FastMCP, 12 tools)
                                               │
                                               ▼ (httpx, 0 API keys)
                                   unstop.com/api/public/opportunity/search-result
  ```
  *SVG Plate note:* A minimal two-node bridge in `{{plum}}`—an MCP socket on the left, a filter sieve in the middle, and a stream of opportunity cards on the right.
- **Measured receipts:**
  - `12` MCP tools across `5` opportunity types (competitions, hackathons, jobs, internships, scholarships)
  - `0` API keys required (`server.py` ~25 KB, includes `smoke_test.py` and `render.yaml`)
  - `1` community fork on GitHub
- **Where it lives:**
  - Source (MIT): [github.com/janmejai2002/unstop-mcp](https://github.com/janmejai2002/unstop-mcp)
  - Cross-links: Pairs with [/blog/what-is-mcp-model-context-protocol/](/blog/what-is-mcp-model-context-protocol/) (which `/unstop-mcp/` currently redirects to) and [/blog/mcp-stateless-spec-2026-migration-guide/](/blog/mcp-stateless-spec-2026-migration-guide/).
  - *Status note:* Old GitHub Pages URL redirects to the MCP explainer post; mark as `Source / Local CLI` unless `smoke_test.py` is re-verified and a live SSE demo is restored.

---

### Field Note 06 — The Blog Itself (`wAIbi-sabi` / `janmejai.in`)
- **Specimen Meta:** `No. 06` · `Live System · 24/7` · Earth: **Talks (`--hanko`)** + all 5 tracks · Stack: `Astro 5`, `Node.js`, `Gemini Tasks`, `Google Sheets`, `Apps Script`, `Notion`, `12 GH Actions`
- **Question it answered:**
  > *Can a personal technical journal publish daily on its own without decaying into unverified AI slop?*
- **How it works (ASCII / SVG Plate Spec):**
  ```text
  5 Gemini Tasks + Repairer ──(append)──▶ Google Sheet (append-only)
                                             │
                                      Apps Script Conductor (15m poll)
                                             │
                                             ▼
  Notion Control Plane ◀──(sync-drafts)──▶ GitHub Actions (publish-from-notion)
        │                                    │
        └── Needs Revision (≤4 attempts) ◀───┼── Deterministic Gates (registry.mjs)
                                             │   70c title · 160c meta · ≥3 sources · SVG tokens
                                             ▼
                                      close-loop.mjs (HTTP 200 check) ──▶ Published
  ```
  *SVG Plate note:* A closed loop broken into five stations around a kintsugi seam—where failed drafts divert into a golden `Repair Queue` arc before re-entering the main ring.
- **Measured receipts (observed in repo `2026-12-03`):**
  - `140` published articles (`site/src/content/blog/*.md`, each with `/blog/<slug>.md` mirror + Wikidata JSON-LD)
  - `723+` MBA business-news entries in `site/src/data/news.json`
  - `45` audited AI vendor claims on `/tracker/` with automated `claims-verify.yml`
  - `12` GitHub Actions workflows + `4`-attempt bounded self-healing (`REPAIR.maxAttempts`)
- **Where it lives:**
  - Live site: [janmejai.in](https://janmejai.in) (`200 OK`) · Pipeline health: [/status/](/status/) · Claim audit: [/tracker/](/tracker/) · News: [/news/](/news/)
  - Source: [github.com/janmejai2002/janmejai2002.github.io](https://github.com/janmejai2002/janmejai2002.github.io)
  - Deep dive: [/blog/how-this-blog-builds-itself/](/blog/how-this-blog-builds-itself/)

---

### Field Note 07 — Silent Auction Website (XLRI Vintage Edition)
- **Specimen Meta:** `No. 07` · `Campus Archive · Nov 2025` · Earth: **Case Studies (`--moss`)** · Stack: `Vanilla HTML/CSS/JS`, `AutoAnimate`, `Google Forms & Sheets CSV`
- **Question it answered:**
  > *How do you run a live campus charity auction for 180+ donated lots with zero backend budget and a two-day turnaround?*
- **How it works (ASCII / SVG Plate Spec):**
  ```text
  Bidder phone ──(pre-filled lot #)──▶ Google Form ──▶ Google Sheet
                                                          │ (published CSV)
  Static HTML/JS + AutoAnimate ◀──(polls CSV feeds)───────┘
     └─ fallback: data/archive-offerings.json (182 lots)
  ```
  *SVG Plate note:* A broadsheet newspaper column grid in `{{paper}}` and `{{ink}}` with a live ticker ribbon across the top in `{{moss}}`.
- **Measured receipts:**
  - `182` archived auction offerings preserved in `data/archive-offerings.json`
  - `$0` hosting and database cost (static HTML/CSS/JS + Google Forms/Sheets CSV)
  - Dual-mode (`LIVE` / `ARCHIVE`) UI with live bid ticker and search/sort transitions
- **Where it lives:**
  - Source: [github.com/janmejai2002/silent-auction](https://github.com/janmejai2002/silent-auction)
  - *Status note:* Old `janmejai2002.github.io/silent-auction/` URL now 301s to a 404 on `janmejai.in/silent-auction/`. Frame explicitly as **Archive · Open Source** unless a static snapshot is hosted under `/work/silent-auction/` or Vercel.

---

### Bottom Shelf: Published Research (Compact Ledger)
Below the 7 field notes, a quiet two-row `.q`-style ledger links the two peer-reviewed papers from `about.astro` (avoiding unverified employer bullets while grounding the academic thread):
1. **Glaucoma diagnosis via fused OCT deep-learning models** — *Expert Systems with Applications* (Elsevier, 1,100 3D retinal scans, 96% accuracy).
2. **Cephalometric X-ray denoising survey** — *Multimedia Tools and Applications* (Springer, 10+ radiographic denoising architectures).
*(Open owner action from dossier: attach DOI URLs and ORCID iD once verified.)*

---

## 3. Connecting `/work/` to the 5 Earths, the Archive Bowl, and `/tracker/`

`/work/` must not feel like a separate portfolio subdomain bolted onto a blog. It integrates with the existing wAIbi-sabi architecture in four concrete ways:

1. **The 5 Earths as Domain Filter Doors (`.doors` / `.door`):**
   Reuse the homepage's exact `.doors` swipe row (below `68rem`) to filter the 7 field notes by the site's 5 editorial earths—plus a `All (7)` door:
   - **Technical (`--mizu`):** `Cordis`, `3harness` *(systems, verification, harnesses)*
   - **Business (`--ochre`):** `INFERENCE` *(MBA economics, strategy, unit math)*
   - **Basics (`--plum`):** `Unstop MCP` *(accessible, zero-key tooling)*
   - **Case Studies (`--moss`):** `DeckPilot`, `Silent Auction` *(real-world constraints, live users)*
   - **Talks / Meta (`--hanko`):** `wAIbi-sabi` *(how the publication engine itself runs)*
   Clicking a door filters the field notes in place and highlights the matching track link (`Read the technical posts →`) so a reader curious about `Cordis` walks straight into `/technical/` or `/blog/ai-agent-eval-harness-ci-cd/`.

2. **Shared Question & Claim Language with `/tracker/`:**
   - `/tracker/` audits **45 external AI vendor claims** with automated verification (`claims-verify.yml`).
   - `/work/` documents **7 self-built systems** using the exact same skeptic's grammar: *what is the claim, what is the mechanism, and what is the measured receipt?*
   - A small cross-link strip at the foot of `/work/` (`"Skepticism applied outward → See 45 audited AI claims on /tracker/"`) unifies both pages as two halves of the same lab notebook.

3. **Shared Aesthetic Mechanics (No New Patterns):**
   - Uses `.plate` + `.plate-edge` (`plateEdge('work')`) at the top.
   - Uses Newsreader `--serif` for every *"Question it answered"* block, matching the homepage `.q` list.
   - Uses `site/assets-src/art/work-*.svg` (token-only SVGs processed by `npm run images` into Light & Dark WebP) so dark mode is a true re-skin with zero cream slabs.
   - Respects the **one-crew-per-screenful** rule: e.g., `<Crew who="fude" mood="calm" />` in the hero plate, and `<Crew who="tsugi" mood="happy" />` only near the footer/editorial workflow note.

4. **Shared Device Memory (`waibi:` prefix):**
   Optional, zero-tracker polish: `waibi:work-filter` remembers the last selected earth door in `localStorage` (wrapped in `try/catch` per `DESIGN-SYSTEM.md`).

---

## 4. Editorial Project Bank Maintenance Workflow

To keep `/work/` alive without turning into stale portfolio copy, projects follow a **two-stage Editorial Project Bank** modeled on the blog's own `registry.mjs` + Notion control plane:

### Stage 1 — `Notebook / In-flight` (Not yet on `/work/`)
A project lives in a private or draft entry (`site/src/data/work-bank.ts` or a Notion view) while it is still an experiment. It **cannot** appear on `/work/` until it passes four deterministic gates:
1. **The Question Gate:** Can the project be summarized as one specific, non-buzzword question in `≤ 120` characters (Newsreader serif)?
2. **The Receipt Gate:** Does it have at least **two verifiable public artifacts** (e.g., public repo, `200 OK` live URL, PyPI/GitHub release with checksums, or a published test suite output)? Private-repo projects (`DeckPilot`, `3harness`) must have a live `200 OK` product site + published telemetry/checksums.
3. **The Architecture Gate:** Is there a plain-text or token-SVG schematic showing how it works without standing-server hand-waving?
4. **The Evidence & Permission Gate (`SPRINT-05`):** Zero confidential employer metrics, zero unverified benchmarks, and explicit labeling of synthetic vs. production numbers (e.g., Cordis `5/5` synthetic vs. real-repo evals).

### Stage 2 — `Shipped` (Live on `/work/`)
Once all four gates pass:
1. Author the field note entry + token-only SVG plate (`site/assets-src/art/work-<slug>.svg`).
2. Run `npm --prefix site run images` and `npm --prefix site run build` to verify Light/Dark WebP generation, `320px` overflow safety, and HTML integrity.
3. Link at least one blog post (or `/tracker/` entry) so every project feeds the journal's internal graph.

### Stage 3 — `Archived / Redirected` (Automated Decay Prevention)
- **Monthly Link & Status Sweep:** Just as `close-loop.mjs` verifies `HTTP 200` for blog posts, a lightweight check verifies each `liveUrl` in the project bank.
- If a project's live URL is retired or redirected (as happened to `Unstop MCP` and `Silent Auction` during the `janmejai.in` migration), its status stamp automatically demotes from `Live` to `Archive · Source Only`—preventing dead demo links from eroding reader trust.
