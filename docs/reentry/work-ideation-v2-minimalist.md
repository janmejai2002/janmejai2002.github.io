# `/work/` Minimalist Ideation (Pass #1 — Understated Dev Aesthetic)

**Target:** `https://janmejai.in/work/` (`site/src/pages/work.astro`)  
**Reference tone:** Mitchell Hashimoto, Simon Willison, Andrej Karpathy, Armin Ronacher, Linus Lee — plain English, zero hype, no self-congratulatory adjectives, letting the shipped artifacts and constraints speak.  
**Scope:** Strictly the 7 verified projects from [`work-projects-dossier.md`](./work-projects-dossier.md).

---

## 1. Anti-Bloat Hero / Bio One-Liner Options

All options are 15–16 words, sentence case, with zero buzzwords or adjectives like "verifiable", "autonomous", "peer-reviewed", or "zero-server-cost".

1. **Matter-of-fact (Hashimoto style — 15 words):**
   > I build small tools for coding agents, static sites, and DJs. Here is what shipped.

2. **Utility-first (Willison style — 16 words):**
   > Software and writing I built to solve my own bottlenecks—mostly Python, TypeScript, and plain HTML.

3. **Personal & direct (Linus Lee style — 15 words):**
   > Seven projects I built and actually use, with links to the source and live pages.

4. **Dry & technical (Ronacher style — 16 words):**
   > Local developer tools, a Windows DJ overlay, and an automated static blog. Links and notes below.

5. **Stripped to the bone (Karpathy style — 16 words):**
   > Things I wrote: a test checker, a Windows agent pool, a DJ tool, and this site.

---

## 2. Minimalist `/work/` Layout & Copy (7 Projects)

### Layout Structure
Skip the `.statband` brag strip, the tier-filter tabs (7 items fit on one screen without JavaScript), the 6-box invariants grid, and the character cameo. Use a single-column list with generous vertical rhythm:

```text
/work/
├── H1: Work
├── 1-line bio (pick one from Section 1)
├── 7 project rows (Name · quiet status note · 1-line what · 1-line constraint · raw links)
└── Colophon & footnotes (GitHub, LinkedIn, /about/, papers/DOIs)
```

---

### Project Copy

#### 1. `cordis` (`cordis-verify`)
- **What it is:** Python CLI and GitHub Action that checks if a coding agent's PR weakened tests or left AST mutants alive.
- **Why / constraint:** Runs on pure Python stdlib with zero LLM tokens and zero code leaving the machine (`v0.4.1` on PyPI, 440 unit tests).
- **Links:** `https://cordis.janmejai.in` · `https://github.com/janmejai2002/cordis` · `https://pypi.org/project/cordis-verify/`

#### 2. `DeckPilot` *(private source · public Win64 releases)*
- **What it is:** Windows desktop overlay and LAN browser remote for the Pioneer DDJ-FLX4 running alongside rekordbox 7.
- **Why / constraint:** Reads rekordbox `master.db` strictly read-only (`0` writes) so it never touches the audio engine or library state (`v1.0.1`, SHA-256 checksums published).
- **Links:** `https://deckpilot.janmejai.in` · `https://github.com/janmejai2002/deckpilot-releases`

#### 3. `3harness` *(private source during beta)*
- **What it is:** Local Windows worker pool that runs multiple coding agents in parallel across separate OS user accounts and git clones.
- **Why / constraint:** Every job must pass an exit-0 `verify_cmd` check and a cross-account review before a human merges it (`17` MCP tools).
- **Links:** `https://3harness.janmejai.in` · `https://github.com/janmejai2002/3harness-site`

#### 4. `INFERENCE` *(2027 Edition · co-authored with Chaitanya Sharma)*
- **What it is:** A 150,033-word applied AI book and web reader for MBA placement prep.
- **Why / constraint:** Compiled from Markdown and YAML into A4 PDFs and static Astro pages, with 5 units and 116 glossary terms readable free online.
- **Links:** `https://janmejai.in/inference/` · `https://janmejai.in/inference/read/` · `https://github.com/janmejai2002/inference-compendium`

#### 5. `Unstop MCP` *(repo only)*
- **What it is:** A 12-tool Python MCP server for querying competitions, hackathons, jobs, and scholarships on Unstop from Claude.
- **Why / constraint:** Queries Unstop's public search endpoint directly in a single 25 KB `server.py` file with zero API keys.
- **Links:** `https://github.com/janmejai2002/unstop-mcp`

#### 6. `The Blog Itself` (`janmejai.in`)
- **What it is:** This Astro 5 site, plus the Google Sheets, Apps Script, and Notion pipeline that drafts and publishes to it.
- **Why / constraint:** Rejects drafts that break title, meta, or source rules in Node.js and checks for HTTP 200 on the live URL before marking anything published (`140` articles, `723` news entries, `45` tracked claims).
- **Links:** `https://janmejai.in` · `https://janmejai.in/blog/how-this-blog-builds-itself/` · `https://janmejai.in/status/` · `https://github.com/janmejai2002/janmejai2002.github.io`

#### 7. `Silent Auction Website` *(archive · repo only)*
- **What it is:** A vintage-styled catalogue and live bid ticker built for an XLRI campus charity auction in November 2025.
- **Why / constraint:** Uses published Google Sheets CSVs and pre-filled Google Forms instead of a backend database (`182` archived lots).
- **Links:** `https://github.com/janmejai2002/silent-auction`

---

## 3. Trust Without Gloating

How to surface GitHub, live demos, and academic papers without turning `/work/` into a résumé or pitch deck:

1. **Raw links, not buttons:** Render links as plain text (`live`, `source`, `pypi`, `status`, `releases`) or raw URLs in monospace/muted ink. Avoid "Launch App" or "Explore Case Study" CTAs.
2. **Honest status notes inline:** Put `private source · public Win64 releases`, `private source during beta`, or `repo only` in parentheses right next to the project name. Visitors respect candor when a repo isn't public, and it prevents wasted clicks.
3. **Colophon at the bottom:** Place profile and meta links in a single quiet footer block instead of a hero badge row:
   > `GitHub (github.com/janmejai2002) · LinkedIn (linkedin.com/in/janmejai) · Background (/about/) · Pipeline status (/status/)`
4. **Papers as numbered footnotes:** Instead of a "Peer-Reviewed Research" banner, list the two papers at the very bottom like academic footnotes—letting the venue and title carry the weight without impact-factor bragging:
   > `[1] "Fused framework for glaucoma diagnosis using Optical Coherence Tomography images." Expert Systems with Applications (Elsevier). [DOI pending]`  
   > `[2] "Denoising techniques for cephalometric X-ray images: a comprehensive review." Multimedia Tools and Applications (Springer). [DOI pending]`
5. **Receipts in parentheses:** Keep numbers small and parenthetical (`v0.4.1`, `440 tests`, `150,033 words`, `182 lots`) rather than putting them in oversized KPI boxes.

---

## 4. Simple Project Bank Structure

Keep `site/src/data/projects-bank.ts` as small and flat as the page itself—no diagram node arrays, no marketing hook/mechanism split, and no theme accent choreography.

```ts
export type ProjectTier = 'active' | 'archive';

export interface BankProject {
  id: string;
  name: string;
  tier: ProjectTier;          // Only 'active' renders on /work/ (hard cap: 7)
  statusNote?: string;        // e.g. 'private source · public Win64 releases'
  what: string;               // 1 plain-English sentence
  constraint: string;         // 1 sentence: why it exists or key technical constraint
  links: {
    label: string;            // 'live' | 'source' | 'pypi' | 'releases' | 'status' | 'read'
    href: string;
    kind: 'live' | 'repo' | 'package' | 'internal';
  }[];
  lastVerified: string;       // YYYY-MM-DD
}
```

### Operating Rules
- **Hard cap of 7 `active` projects:** If an 8th project is ready to ship, an older one moves to `tier: 'archive'` (dropped from `/work/`, or optionally listed as a 1-line link under an `Earlier` footnote).
- **Retire legacy files:** Replace `site/src/data/projects.ts` and `site/src/pages/_projects.astro` with this single file so there is only one list to maintain.
- **Automated sanity check:** In `site/scripts/check-build.mjs`, assert `active.length <= 7` and `lastVerified` is a valid ISO date; in `doctor.mjs` (or CI), `HEAD`-check every `kind: 'live'` and `kind: 'package'` URL so stale redirects (like the old `unstop-mcp` and `silent-auction` GitHub Pages URLs) are caught immediately.
