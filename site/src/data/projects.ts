export const ACTIVE_WORK_IDS = [
  'cordis',
  'deckpilot',
  '3harness',
  'inference',
  'unstop-mcp',
  'waibi-sabi',
  'silentauction2026',
] as const;

export type WorkId = (typeof ACTIVE_WORK_IDS)[number];

export type WorkTier = 'active' | 'archive' | 'incubating';

export type WorkState =
  | 'responding'
  | 'release-available'
  | 'source-available'
  | 'archived'
  | 'evidence-pending'
  | 'not-checked';

export type Earth = 'mizu' | 'ochre' | 'plum' | 'moss' | 'hanko';

export type WorkInteraction =
  | 'mutation-bench'
  | 'signal-path'
  | 'dispatch-map'
  | 'reader-build-map'
  | 'query-planner'
  | 'pipeline-trace'
  | 'evidence-map';

export interface EvidenceRef {
  label: string;
  href?: string;
  source: string;
  checkedAt: string;
}

export interface WorkLink {
  label: string;
  href: string;
  kind: 'live' | 'source' | 'package' | 'read' | 'status';
}

export interface WorkSpec {
  k: string;
  v: string;
}

export interface WorkProject {
  id: WorkId;
  tier: WorkTier;
  number: string;
  name: string;
  kind: string;
  state: WorkState;
  stateLabel: string;
  earth: Earth;
  question: string;
  mechanism: string;
  constraint: string;
  interaction: WorkInteraction;
  links: WorkLink[];
  specs: WorkSpec[];
  evidence: EvidenceRef[];
  caveats: string[];
  checkedAt: string;
}

export interface ProjectBank {
  maxActive: 7;
  active: WorkProject[];
  archive: WorkProject[];
  incubating: WorkProject[];
}

export const WORK_SNAPSHOT_DATE = '2026-12-03';

export const projects: WorkProject[] = [
  {
    id: 'cordis',
    tier: 'active',
    number: '01',
    name: 'Cordis',
    kind: 'Deterministic test-suite verifier',
    state: 'responding',
    stateLabel: 'Live · PyPI v0.4.1',
    earth: 'mizu',
    question: 'How do you know a passing test suite still tests the behaviour it claims to test?',
    mechanism:
      'Checks Python test diffs for deleted assertions, skipped tests, target mocks, and surviving AST mutants.',
    constraint: 'Runs pure Python standard-library checks locally without sending code to an LLM.',
    interaction: 'mutation-bench',
    links: [
      { label: 'Live site', href: 'https://cordis.janmejai.in', kind: 'live' },
      { label: 'GitHub', href: 'https://github.com/janmejai2002/cordis', kind: 'source' },
      { label: 'PyPI (v0.4.1)', href: 'https://pypi.org/project/cordis-verify/', kind: 'package' },
    ],
    specs: [
      { k: 'Runtime', v: 'Python 3.10–3.13, stdlib only (dependencies = [])' },
      { k: 'Gates', v: '1) BLAKE2b AST anti-tamper · 2) Diff-scoped AST mutation · 3) Edge-case replay' },
      { k: 'Test suite', v: '440 unit tests passing (verified 2026-12-01 in docs/CLAIMS.md)' },
      { k: 'Synthetic bench', v: '5/5 archetypes caught in 128.34 ms (vs 0/5 pytest, 1/5 fail-to-pass)' },
    ],
    evidence: [
      {
        label: 'cordis.janmejai.in (HTTP 200)',
        href: 'https://cordis.janmejai.in',
        source: 'HTTP check + dossier',
        checkedAt: '2026-12-03',
      },
      {
        label: 'PyPI cordis-verify 0.4.1',
        href: 'https://pypi.org/project/cordis-verify/',
        source: 'PyPI JSON metadata',
        checkedAt: '2026-12-03',
      },
      {
        label: 'Upstream PRs: anthropic-sdk-python#2053, instructor#2878/#2912',
        href: 'https://github.com/janmejai2002/cordis',
        source: 'cordis docs/CLAIMS.md',
        checkedAt: '2026-11-30',
      },
    ],
    caveats: [
      'The 5/5 benchmark is synthetic; real-repo false-positive rates are tracked separately.',
      'TypeScript, Go, and Rust checks are lexical and experimental; full AST mutation is Python-only.',
    ],
    checkedAt: '2026-12-03',
  },
  {
    id: 'deckpilot',
    tier: 'active',
    number: '02',
    name: 'DeckPilot',
    kind: 'Read-only DJ sidecar for rekordbox 7',
    state: 'responding',
    stateLabel: 'Live · v1.0.1 win64',
    earth: 'ochre',
    question:
      'Can a $299 controller gain stem pads and harmonic coaching without touching rekordbox’s audio engine?',
    mechanism:
      'Adds a Windows HUD, MIDI pad remapping, and a LAN tablet view beside rekordbox while leaving its audio engine in charge.',
    constraint:
      'Reads rekordbox master.db strictly read-only (zero writes); desktop source repository is private.',
    interaction: 'signal-path',
    links: [
      { label: 'Live site & simulator', href: 'https://deckpilot.janmejai.in', kind: 'live' },
      { label: 'Releases (win64)', href: 'https://github.com/janmejai2002/deckpilot-releases', kind: 'package' },
    ],
    specs: [
      { k: 'Target', v: 'Windows 10/11 (64-bit) alongside rekordbox 7.2+ and Pioneer DDJ-FLX4' },
      { k: 'MIDI & HUD', v: 'PAD 1–4 stem toggles, SHIFT layers, 1080p/4K HiDPI vector overlay' },
      { k: 'Library', v: 'Isolated read-only snapshot of master.db (Camelot telemetry, Crate Scout)' },
      { k: 'LAN companion', v: 'Local URL + 4-digit PIN for iPad/Android/phone browsers' },
    ],
    evidence: [
      {
        label: 'deckpilot.janmejai.in (HTTP 200)',
        href: 'https://deckpilot.janmejai.in',
        source: 'HTTP check + dossier',
        checkedAt: '2026-12-03',
      },
      {
        label: 'DeckPilot-1.0.1-win64.zip (31.02 MB, SHA-256)',
        href: 'https://github.com/janmejai2002/deckpilot-releases',
        source: 'GitHub Releases API',
        checkedAt: '2026-12-03',
      },
    ],
    caveats: [
      'Desktop binary source code is private; only signed Windows releases (v1.0.0, v1.0.1) are public.',
      'macOS desktop build is listed as closed beta.',
    ],
    checkedAt: '2026-12-03',
  },
  {
    id: '3harness',
    tier: 'active',
    number: '03',
    name: '3harness',
    kind: 'Local Windows parallel worker pool',
    state: 'responding',
    stateLabel: 'Live · site + telemetry',
    earth: 'hanko',
    question:
      'How do multiple coding agents work in parallel without sharing a branch or grading their own work?',
    mechanism:
      'Dispatches coding jobs into separate local Windows user accounts and git clones, then gates merge on verification and a different reviewer.',
    constraint: 'A passing worker cannot merge its own branch; ungated jobs are blocked from merge.',
    interaction: 'dispatch-map',
    links: [
      { label: 'Live site', href: 'https://3harness.janmejai.in', kind: 'live' },
      { label: 'Site repo', href: 'https://github.com/janmejai2002/3harness-site', kind: 'source' },
    ],
    specs: [
      { k: 'Isolation', v: 'Local Windows accounts (agy-a..d), isolated clones, per-job agy/<id> branches' },
      { k: 'Lifecycle', v: 'Dispatch → Isolate → Run → verify_cmd (exit 0) → Cross-account review → Human merge' },
      { k: 'Interface', v: 'Node 20+ CLI, 17 MCP tools (.mcp.json), local telemetry dashboard' },
      { k: 'Measured run', v: '87 jobs on one Windows 11 machine: 94.4% gated verified (51/54), 5m 19s avg' },
    ],
    evidence: [
      {
        label: '3harness.janmejai.in (HTTP 200)',
        href: 'https://3harness.janmejai.in',
        source: 'HTTP check + dossier',
        checkedAt: '2026-12-03',
      },
      {
        label: '7-day local telemetry (87 jobs, 12.0M off-account tokens, 92.8% cached)',
        href: 'https://3harness.janmejai.in',
        source: '3harness stats --days 7',
        checkedAt: '2026-11-30',
      },
    ],
    caveats: [
      'CLI and MCP server source repository is private during beta; 3harness-site holds the built site.',
      'Windows-only local user isolation.',
    ],
    checkedAt: '2026-12-03',
  },
  {
    id: 'inference',
    tier: 'active',
    number: '04',
    name: 'INFERENCE (2027 Edition)',
    kind: 'Manuscript-as-code & web reader',
    state: 'responding',
    stateLabel: 'Live · 5 free units',
    earth: 'plum',
    question:
      'What happens when a placement compendium is built like software, with sources and glossary checked on every build?',
    mechanism:
      'Compiles a versioned Markdown and YAML manuscript into print A4 PDFs and an Astro web reader.',
    constraint:
      'Only the five designated free units appear in the public web reader; checkout currently routes via mailto.',
    interaction: 'reader-build-map',
    links: [
      { label: 'Storefront', href: '/inference/', kind: 'live' },
      { label: 'Free web reader', href: '/inference/read/', kind: 'read' },
      {
        label: 'Manuscript repo',
        href: 'https://github.com/janmejai2002/inference-compendium',
        kind: 'source',
      },
    ],
    specs: [
      { k: 'Co-authors', v: 'Janmejai Singh Minhas & Chaitanya Sharma' },
      { k: 'Scale', v: '150,033 words · 36 units (Parts 0–IX) · 7 domains · 178 primary sources' },
      { k: 'Artifacts', v: '116 glossary terms, 34 vector diagrams, 84 media cards, A4 print PDFs' },
      { k: 'Build', v: 'Node 20+ + headless Chrome/Edge PDF pipeline + Astro 5 static storefront' },
    ],
    evidence: [
      {
        label: 'janmejai.in/inference/ & /inference/read/ (HTTP 200)',
        href: '/inference/read/',
        source: 'site/src/data/inference.ts',
        checkedAt: '2026-12-03',
      },
      {
        label: 'inference-compendium repository',
        href: 'https://github.com/janmejai2002/inference-compendium',
        source: 'GitHub API + dossier',
        checkedAt: '2026-12-03',
      },
    ],
    caveats: [
      'Direct payment gateway integration is pending; checkout buttons currently open prefilled mailto links.',
    ],
    checkedAt: '2026-12-03',
  },
  {
    id: 'unstop-mcp',
    tier: 'active',
    number: '05',
    name: 'Unstop MCP',
    kind: 'Python MCP server (stdio / SSE)',
    state: 'source-available',
    stateLabel: 'Source available · 12 tools',
    earth: 'mizu',
    question:
      'Can an AI assistant search live competitions, hackathons, and jobs without an API key or browser scraping?',
    mechanism: 'Maps 12 MCP tools to Unstop’s public unauthenticated search endpoint over stdio or SSE.',
    constraint:
      'Depends on an unauthenticated third-party endpoint; the former landing route redirects, so it is listed source-only.',
    interaction: 'query-planner',
    links: [
      { label: 'GitHub (server.py)', href: 'https://github.com/janmejai2002/unstop-mcp', kind: 'source' },
    ],
    specs: [
      { k: 'Stack', v: 'Python 3.11+, mcp[cli] >= 1.28.0 (FastMCP), httpx >= 0.28.1' },
      { k: 'Tools', v: '12 tools across competitions, hackathons, jobs, internships, and scholarships' },
      { k: 'Transports', v: 'Local stdio (Claude Desktop / Code) and remote SSE (render.yaml / Procfile)' },
      { k: 'Verification', v: 'Includes smoke_test.py; 1 community fork on GitHub' },
    ],
    evidence: [
      {
        label: 'janmejai2002/unstop-mcp (MIT, server.py)',
        href: 'https://github.com/janmejai2002/unstop-mcp',
        source: 'GitHub API + dossier',
        checkedAt: '2026-12-03',
      },
    ],
    caveats: [
      'Former GitHub Pages landing URL redirects to /blog/what-is-mcp-model-context-protocol/ after domain migration.',
      'Live Unstop API availability is not continuously probed from this static site.',
    ],
    checkedAt: '2026-12-03',
  },
  {
    id: 'waibi-sabi',
    tier: 'active',
    number: '06',
    name: 'The Blog Itself (wAIbi-sabi)',
    kind: 'Self-verifying Astro publishing pipeline',
    state: 'responding',
    stateLabel: 'Live · Astro 5',
    earth: 'moss',
    question: 'Can a personal journal publish on a schedule without drifting into unverified text?',
    mechanism:
      'Routes Gemini drafts through a Google Sheet, Notion databases, deterministic Node.js gates, and a live URL check.',
    constraint:
      'A passing build is not enough: close-loop.mjs verifies HTTP 200 with content before marking Notion Published.',
    interaction: 'pipeline-trace',
    links: [
      { label: 'Pipeline status', href: '/status/', kind: 'status' },
      { label: 'Architecture post', href: '/blog/how-this-blog-builds-itself/', kind: 'read' },
      { label: 'GitHub', href: 'https://github.com/janmejai2002/janmejai2002.github.io', kind: 'source' },
    ],
    specs: [
      { k: 'Control plane', v: 'Notion (Pipeline Radar, Article Production, Interview News Archive) + Google Sheets' },
      { k: 'Gates', v: '70-char title, 160-char meta, 120-char reader question, >=3 sources, token-only SVG' },
      { k: 'Repair loop', v: 'Section-only AI patches; 4 failed attempts escalate to a needs-human GitHub issue' },
      { k: 'Corpus', v: '140+ blog articles, 720+ B-school news briefs (/news/), 45 audited claims (/tracker/)' },
    ],
    evidence: [
      {
        label: 'janmejai.in (HTTP 200)',
        href: 'https://janmejai.in',
        source: 'HTTP check + repo',
        checkedAt: '2026-12-03',
      },
      {
        label: 'site/harness/registry.mjs & /status/',
        href: '/status/',
        source: 'Repository source',
        checkedAt: '2026-12-03',
      },
    ],
    caveats: [
      'Status counts on /status/ reflect the last CI sync and build, not real-time browser polling.',
    ],
    checkedAt: '2026-12-03',
  },
  {
    id: 'silentauction2026',
    tier: 'active',
    number: '07',
    name: 'Silent Auction 2026',
    kind: 'XLRI × CII Yi campus auction app',
    state: 'responding',
    stateLabel: 'Live · source private',
    earth: 'ochre',
    question:
      'How do you run a campus charity auction where students offer skills and treats and bid with their Astra ID?',
    mechanism:
      'Web app for the XLRI × CII Yi Silent Auction 2026 where participants offer skills, treats, and experiences and bid with their Astra ID; 100% of proceeds go to CRY.',
    constraint: 'Live deployment is public at silentauction2026.vercel.app; source repository is private/unlisted.',
    interaction: 'evidence-map',
    links: [{ label: 'Live app', href: 'https://silentauction2026.vercel.app', kind: 'live' }],
    specs: [
      { k: 'Event', v: 'XLRI × CII Yi Silent Auction 2026 (100% of proceeds to CRY)' },
      { k: 'Bidding', v: 'Astra ID authentication with campus offerings (skills, treats, experiences)' },
      { k: 'Hosting', v: 'Vercel (https://silentauction2026.vercel.app)' },
      { k: 'Source', v: 'Private / unlisted repository (public GitHub lookup returned 404 on 2026-12-03)' },
    ],
    evidence: [
      {
        label: 'silentauction2026.vercel.app (HTTP 200)',
        href: 'https://silentauction2026.vercel.app',
        source: 'Live HTTP check + meta tags',
        checkedAt: '2026-12-03',
      },
    ],
    caveats: [
      'Source repository is private/unlisted; only the live site metadata and HTTP 200 response are publicly verifiable.',
      'Distinct from the archived November 2025 silent-auction static catalogue.',
    ],
    checkedAt: '2026-12-03',
  },
];

export const PROJECT_BANK: ProjectBank = {
  maxActive: 7,
  active: projects,
  archive: [],
  incubating: [],
};

export function validateProjectBank(bank: ProjectBank): void {
  if (bank.active.length > bank.maxActive) {
    throw new Error(`Project Bank active tier exceeds maxActive (${bank.maxActive})`);
  }
  const expected = new Set<string>(ACTIVE_WORK_IDS);
  const seen = new Set<string>();
  for (const item of bank.active) {
    if (!expected.has(item.id)) {
      throw new Error(`Unexpected active project id: ${item.id}`);
    }
    if (seen.has(item.id)) {
      throw new Error(`Duplicate active project id: ${item.id}`);
    }
    seen.add(item.id);
    if (!item.evidence.length) {
      throw new Error(`Missing evidence for project: ${item.id}`);
    }
  }
  if (seen.size !== ACTIVE_WORK_IDS.length) {
    throw new Error(`Project Bank active tier must contain all ${ACTIVE_WORK_IDS.length} required projects`);
  }
}
