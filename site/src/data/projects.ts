export interface ProjectPiece {
  k: string;
  v: string;
}

export interface ProjectTakeaway {
  title: string;
  text: string;
}

export interface ProjectLink {
  href: string;
  label: string;
  external?: boolean;
}

export interface ProjectStat {
  value: string;
  label: string;
}

export interface Project {
  id: string;
  slug: string;
  tag: string;
  title: string;
  category: 'autonomous' | 'red-teaming' | 'intelligence' | 'finance' | 'cv-research' | 'edge';
  categoryLabel: string;
  accent: string;
  wash: string;
  lede: string;
  featured?: boolean;
  status: 'Live' | 'Active Research' | 'Production' | 'Published' | 'Open Source';
  whatItDoes?: string;
  pieces?: ProjectPiece[];
  takeaways?: ProjectTakeaway[];
  deepDiveLink?: {
    href: string;
    label: string;
    note?: string;
  };
  stack?: string[];
  highlights?: string[];
  stats?: ProjectStat[];
  links?: ProjectLink[];
}

export const PROJECT_CATEGORIES = [
  { id: 'all', label: 'All Projects' },
  { id: 'autonomous', label: 'Autonomous Systems' },
  { id: 'red-teaming', label: 'Frontier AI Safety' },
  { id: 'intelligence', label: 'Data & Archives' },
  { id: 'finance', label: 'Financial Engineering' },
  { id: 'cv-research', label: 'Bio-Imaging & CV' },
  { id: 'edge', label: 'Edge & Sovereign' },
] as const;

export const projects: Project[] = [
  {
    id: 'waibi-sabi-os',
    slug: 'waibi-sabi-os',
    tag: '01 · Live · Flagship',
    title: 'This site — an automated publishing system',
    category: 'autonomous',
    categoryLabel: 'Autonomous Systems',
    accent: 'var(--mizu)',
    wash: 'var(--wash-mizu)',
    status: 'Live',
    featured: true,
    lede: 'A research-to-publication system built around Gemini scheduled tasks, a shared Google Sheet, Notion, GitHub Actions and a static Astro site. Deterministic checks and a bounded repair loop handle quality control across five automatically publishing editorial tracks.',
    whatItDoes:
      'Scheduled Gemini tasks research topics, draft articles, curate business news, and prepare case-study and talk content. They append work to a shared Google Sheet. An Apps Script Conductor keeps the Sheet control tabs current and wakes GitHub; GitHub Actions syncs drafts into Notion, runs the publishing gate, builds the site, and verifies that a published URL returns usable content before Notion is marked Published. When a draft fails a blocking check, a Repairer receives the relevant section, returns a patch, and code verifies that the patch changes only the named section and introduces no new blocking issue. After four failed attempts, the item is escalated for human intervention.',
    pieces: [
      {
        k: 'Control plane',
        v: 'Notion is the authority for article status. Its Pipeline Radar, Article Production and Interview News Archive databases organise ideas, drafts and business-news cards; Google Sheets is the shared inbox and repair queue.',
      },
      {
        k: 'Research and drafting',
        v: 'Five scheduled Gemini content tasks cover case studies, topic research, article writing, business-news curation and talks. A separate scheduled Repairer handles bounded fixes. The legacy Claude routines are retired.',
      },
      {
        k: 'Deterministic publishing gates',
        v: 'Node.js checks enforce title, description and reader-question limits, required content structure, source and artwork rules, and build integrity. The rules are centralised in site/harness/registry.mjs and generated into the connected components.',
      },
      {
        k: 'Section-level repair',
        v: 'A failed draft is held for repair. The Repairer receives only the sections implicated by findings; code reconstructs the draft and refuses patches that alter unnamed sections or introduce a new blocking failure. Four failed attempts trigger human escalation.',
      },
      {
        k: 'Static delivery and reconciliation',
        v: 'Astro generates the static site. After deployment, a separate check confirms the live URL returns HTTP 200 with content before the corresponding Notion record is marked Published.',
      },
    ],
    takeaways: [
      {
        title: 'Give each system one job.',
        text: 'Gemini researches and drafts; Sheets moves work; Notion owns editorial status; deterministic code enforces constraints; GitHub Pages serves the result.',
      },
      {
        title: 'Make publishing rules executable.',
        text: 'Character limits, tracks, failure codes and repair limits live in one registry rather than drifting across prompts and scripts.',
      },
      {
        title: 'Constrain AI repairs to the smallest useful unit.',
        text: 'The model proposes a patch for the affected section; code preserves the rest and verifies the result before applying it.',
      },
      {
        title: 'Verify the live outcome.',
        text: 'A successful build is not treated as proof of publication. The system checks the deployed URL before closing the loop in Notion.',
      },
    ],
    deepDiveLink: {
      href: '/blog/how-this-blog-builds-itself/',
      label: 'Read the deep architectural walkthrough',
      note: 'The current operating manual documents the Gemini, Sheets, Notion, GitHub Actions and section-repair workflow.',
    },
    stack: ['Gemini', 'Google Sheets', 'Apps Script', 'Notion', 'GitHub Actions', 'Astro 5', 'Node.js'],
    links: [
      { href: '/blog/how-this-blog-builds-itself/', label: 'Architecture Walkthrough' },
      { href: '/status/', label: 'Live Pipeline Status' },
    ],
  },
  {
    id: 'frontier-red-teaming',
    slug: 'frontier-red-teaming',
    tag: '02 · Active Research',
    title: 'Frontier AI Red Teaming & Jailbreak Defense',
    category: 'red-teaming',
    categoryLabel: 'Frontier AI Safety',
    accent: 'var(--hanko)',
    wash: 'var(--wash-hanko)',
    status: 'Active Research',
    lede: '36 unique breaks on the Gray Swan Arena, covering prompt injection, persona hijacking, and multi-turn safeguard evasion across frontier LLMs. Ranked top 15% globally across safeguard evasion leaderboards.',
    stack: ['Gray Swan Arena', 'HarmBench', 'Indirect Prompt Injection', 'Context Quarantine', 'Safety Sandboxing'],
    metrics: [
      { value: '36', label: 'Verified Model Breaks' },
      { value: '#59', label: 'Global Rank (Indirect Injection)' },
      { value: '#85', label: 'Global Rank (Q1 2026)' },
    ],
    highlights: [
      'Discovered indirect prompt injection vulnerabilities via poisoned RAG chunks, multi-modal payload steganography, and markdown image rendering exploits.',
      'Identified recursive meta-framing drift: where reasoning models bypass safety boundaries when instructions are layered as hypothetical research roleplays.',
      'Formulated transferable defensive system patterns: context quarantine, asymmetric verification, and dual-kernel execution barriers.',
    ],
    links: [
      { href: '/about/', label: 'View Colophon & Benchmarks' },
    ],
  },
  {
    id: 'interview-news-archive',
    slug: 'interview-news-archive',
    tag: '03 · Live Archive',
    title: 'Interview News Archive — MBA Business Intelligence',
    category: 'intelligence',
    categoryLabel: 'Data & Archives',
    accent: 'var(--ochre)',
    wash: 'var(--wash-ochre)',
    status: 'Live',
    lede: 'A daily business-news intelligence archive for Indian B-school placement preparation (IIM / XLRI) — 600+ vetted case digests across Consulting, Finance, Product, Operations, and Marketing, each paired with the exact pressure question an interviewer would push on.',
    stack: ['Gemini Spark', 'Google Sheets Bridge', 'Notion DB', 'Astro SSR-Free Search', 'GitHub Actions'],
    metrics: [
      { value: '603+', label: 'Vetted Case Studies' },
      { value: '5', label: 'Core MBA Tracks' },
      { value: 'Daily', label: 'Cloud Feeder Sync' },
    ],
    highlights: [
      'Serverless ingestion loop: Gemini Spark runs in the cloud, appends high-signal MBA stories to Google Sheets, auto-reconciles with Notion, and commits directly to git.',
      'Zero-JS-framework client-side filtering and instant search across 600+ entries without performance degradation.',
      'Each entry pairs macroeconomic facts with an aggressive interviewer cross-examination angle to prepare candidates for high-stress placement rounds.',
    ],
    links: [
      { href: '/news/', label: 'Explore the Archive' },
    ],
  },
  {
    id: 'amex-credit-risk-rag',
    slug: 'amex-credit-risk-rag',
    tag: '04 · Production Systems',
    title: 'Credit Risk Variable Engineering & Model RAG',
    category: 'finance',
    categoryLabel: 'Financial Engineering',
    accent: 'var(--plum)',
    wash: 'var(--wash-plum)',
    status: 'Production',
    lede: 'Improved credit risk rating models covering short- and long-term default horizons for the Business Card Member portfolio at American Express. Architected custom hallucination-suppressed RAG systems against dense internal risk model manuals.',
    stack: ['Python', 'Credit Risk Modelling', 'Liquidity Models', 'RAG Architecture', 'Model Governance'],
    metrics: [
      { value: 'Amex', label: 'Credit Risk Function' },
      { value: 'Dual', label: 'Short & Long Horizon Models' },
      { value: '0-Hallucination', label: 'Internal Model GPT' },
    ],
    highlights: [
      'Re-engineered variable design practices for structural and liquidity risk models, achieving predictive performance gains through variable formulation rather than model complexity.',
      'Built custom internal retrieval systems that answer questions against hundreds of pages of mathematical model specifications with 100% source attribution.',
      'Gained deep institutional grounding in the closed-loop card network, interchange dynamics, and risk appetite mechanics.',
    ],
    links: [
      { href: '/about/', label: 'Read Background in About' },
    ],
  },
  {
    id: 'clinical-deep-learning',
    slug: 'clinical-deep-learning',
    tag: '05 · Peer-Reviewed Research',
    title: 'Deep Learning for Clinical Computer Vision & Bio-Imaging',
    category: 'cv-research',
    categoryLabel: 'Bio-Imaging & CV',
    accent: 'var(--moss)',
    wash: 'var(--wash-moss)',
    status: 'Published',
    lede: 'Peer-reviewed deep learning frameworks for automated ocular and radiological diagnosis published in Elsevier and Springer. Led teams of ~20 interns across computer-aided diagnosis research pipelines.',
    stack: ['PyTorch', 'Computer Vision', 'OCT Imaging', 'Cephalometric X-Ray', 'Clinical AI'],
    metrics: [
      { value: '8.6', label: 'Elsevier ESWA Impact Factor' },
      { value: '3.6', label: 'Springer MTA Impact Factor' },
      { value: '~20', label: 'Interns Mentored' },
    ],
    highlights: [
      'Fused feature representation framework for automated glaucoma diagnosis from Optical Coherence Tomography (OCT) images (published in Expert Systems with Applications).',
      'Novel noise-reduction and feature enhancement architectures for cephalometric radiography (Multimedia Tools and Applications).',
      'Developed segmentation models for pancreatic tumor identification from abdominal CT scans and COVID-19 pulmonary lesion detection.',
    ],
    links: [
      { href: '/about/', label: 'View Academic Publications' },
    ],
  },
  {
    id: 'pocketcloud-edge',
    slug: 'pocketcloud-edge',
    tag: '06 · Edge Architecture',
    title: 'PocketCloud Sovereign Edge Engine',
    category: 'edge',
    categoryLabel: 'Edge & Sovereign',
    accent: 'var(--indigo)',
    wash: 'var(--wash-indigo)',
    status: 'Active Research',
    lede: 'Sovereign serverless edge execution engine running WebAssembly guest modules across local hardware (Android Snapdragon 8 Gen and Windows Lunar Lake laptop) with zero cloud dependency.',
    stack: ['WebAssembly (Wasm)', 'Lunar Lake NPU', 'Edge Serverless', 'Rust / TypeScript', 'Zero-Cloud'],
    metrics: [
      { value: '0ms', label: 'Cloud Latency' },
      { value: 'Wasm', label: 'Sandboxed Guest Modules' },
      { value: '100%', label: 'Local Sovereignty' },
    ],
    highlights: [
      'Sandboxed, memory-bounded serverless runtime operating directly on edge nodes without public cloud ingress or recurring egress bills.',
      'Hardware-accelerated local vector embedding and cosine similarity ranking utilizing Intel Lunar Lake NPU 4000 via Level Zero / ONNX Runtime.',
      'Resilient webhook receivers (PockHook) and event queues for autonomous offline-first workflows.',
    ],
    links: [
      { href: '/about/', label: 'Learn More in About' },
    ],
  },
];
