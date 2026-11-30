/**
 * Public AI deployment claims, each compared with what the evidence supports.
 * Add a row only when the claim has a primary or named source URL, and update
 * each entry's `reviewed` ISO date when rechecked (LAST_REVIEWED derives from it).
 */
export const CLAIM_STATUSES = [
  'holds',
  'partly',
  'walked back',
  'unsupported',
  'mechanism open',
] as const;

export type ClaimStatus = (typeof CLAIM_STATUSES)[number];

export interface TrackerClaim {
  readonly id: string;
  readonly who: string;
  readonly claim: string;
  readonly evidence: string;
  readonly verdict: string;
  readonly status: ClaimStatus;
  readonly reviewed: string;
  readonly article: string;
  readonly sources: readonly (readonly [string, string])[];
  /** Optional homepage cracked-plate / share-card fields. */
  readonly subject?: string;
  readonly teaserClaim?: string;
  readonly mend?: string;
  readonly seam?: number;
}

export const CLAIMS: readonly TrackerClaim[] = [
  {
    id: 'gitlab-duo-crr-walked-back',
    who: 'GitLab',
    claim: 'GitLab has nearly USD 20M in paid Duo Consumption Run Rate.',
    evidence: 'On July 8, 2026 GitLab filed a Form 8-K (cited in the autopsy via StockTitan) revising Q1 FY27 Consumption Run Rate down from roughly USD 20M to roughly USD 15M before crossing USD 20M by June 30, 2026; Q1 FY27 Form 10-Q summaries also show cost of revenue up 50% YoY on a USD 7.5M hosting surge.',
    verdict: 'Walked back via Form 8-K',
    status: 'walked back',
    reviewed: '2026-12-01',
    article: 'gitlab-duo-ai-gateway-autopsy',
    sources: [
      ['GitLab Form 8-K (via StockTitan)', 'https://www.stocktitan.net/sec-filings/GTLB/8-k-gitlab-inc-reports-material-event-e7c846f2be54.html'],
      ['GitLab Q1 FY27 10-Q (via SaaSValuation)', 'https://www.saasvaluation.io/company/gitlab/earnings/q1-fy2027'],
      ['GitLab Credits billing docs', 'https://docs.gitlab.com/subscriptions/gitlab_credits/'],
    ],
  },
  {
    id: 'uber-querygpt-140k-hours-unsupported',
    who: 'Uber',
    claim: 'QueryGPT is 70% faster and saves 140,000 engineer-hours a month.',
    evidence: 'Uber Engineering’s September 2024 post reports 1.2M monthly interactive queries and authoring dropping from ~10 to ~3 minutes for ~300 daily users in limited release. Neither "70% faster" nor "140,000 hours" appears in Uber’s post; the 140,000-hour figure is downstream arithmetic (1.2M × 7 min ÷ 60) repeated in secondary write-ups.',
    verdict: 'Unsupported downstream arithmetic',
    status: 'unsupported',
    reviewed: '2026-12-01',
    article: 'uber-querygpt-text-to-sql-case-study',
    sources: [
      ['Uber Engineering', 'https://www.uber.com/en-CA/blog/query-gpt/'],
      ['Wren AI secondary extrapolation', 'https://medium.com/wrenai/how-uber-is-saving-140-000-hours-each-month-using-text-to-sql-and-how-you-can-harness-the-same-fb4818ae4ea3'],
    ],
  },
  {
    id: 'big-four-graduate-hiring-cuts-ai',
    who: 'Big Four',
    claim: 'AI is why graduate hiring at KPMG, Deloitte, EY, and PwC was cut 18–29%.',
    evidence: 'Graduate intake cuts are documented (KPMG down 29%, Deloitte down 18%), but employer surveys cited via Varsity disagree by roughly 40 points (Adzuna -32%, Indeed -12%, Institute of Student Employers -7% across 69 employers, Target Connect +8%). Public filings and hiring trackers provide no causal breakdown isolating AI.',
    verdict: 'Cuts real, AI causation unsupported',
    status: 'unsupported',
    reviewed: '2026-12-01',
    article: 'the-big-four-blame-ai-for-the-graduate-hiring-cuts-the-wider',
    sources: [
      ['Scottish Financial News', 'https://www.scottishfinancialnews.com/articles/big-four-slash-graduate-jobs-as-ai-takes-over-entry-level-tasks'],
      ['Varsity (citing ISE & job boards)', 'https://www.varsity.co.uk/features/30269'],
      ['BBC', 'https://www.bbc.com/news/articles/cm272510e6jo'],
      ['CNBC', 'https://www.cnbc.com/2025/10/19/firms-are-blaming-ai-for-job-cuts-critics-say-its-a-good-excuse.html'],
    ],
  },
  {
    id: 'block-4000-jobs-ai-operating-model',
    who: 'Block',
    claim: 'Block cut 4,000 jobs because AI made the operating model smaller.',
    evidence: 'Block’s Q1 2026 Form 8-K and Q2 2026 Form 10-Q (the shareholder letter and 10-Q breakdown are cited via Sondero alongside the SEC filing) name four efficiency levers—AI automation, scope prioritization, performance management, and centralization—while Q2 cloud compute spend jumped USD 86.8M as payroll fell USD 146.4M.',
    verdict: 'Multi-factor cuts, cloud spend rose',
    status: 'partly',
    reviewed: '2026-12-01',
    article: 'block-goose-builderbot-ai-autopsy',
    sources: [
      ['Block Q1 2026 Form 8-K (SEC)', 'https://www.sec.gov/Archives/edgar/data/1512673/000119312526212032/d132441dex991.htm'],
      ['Sondero filing breakdown', 'https://www.sondero.ai/blog/authority-dorsey-intelligence-tools'],
      ['Block Builderbot post', 'https://block.xyz/inside/block-rolls-out-builderbot-a-new-suite-of-ai-native-tools-that-changes-the-way-we-ship'],
    ],
  },
  {
    id: 'commonwealth-bank-fraud-losses-attribution',
    who: 'Commonwealth Bank',
    claim: 'Machine learning played a crucial role in customer fraud losses falling over 20% in July to December 2025.',
    evidence: 'The system description is specific and consistent across three years of disclosures, including a Card Not Present model linked to A$29M in avoided 2025 losses. The 20% decline cannot be separated from an A$900m-plus programme, new scam rules, and an industry-wide 26% fall in reported Australian scam losses.',
    verdict: 'Mechanism solid, attribution open',
    status: 'partly',
    reviewed: '2026-12-01',
    article: 'commonwealth-bank-ai-fraud-detection',
    sources: [
      ['CommBank AI report (PDF)', 'https://www.commbank.com.au/content/dam/commbank-assets/about-us/docs/our-approach-to-adopting-ai-december-2025.pdf'],
      ['CommBank newsroom', 'https://www.commbank.com.au/articles/newsroom/2026/02/cba-approach-to-adopting-ai-report-announcement.html'],
      ['National Anti-Scam Centre', 'https://www.nasc.gov.au/news/australians-better-protected-as-reported-scam-losses-fell-by-almost-26-per-cent'],
    ],
  },
  {
    id: 'coinbase-llm-fraud-agent-ab-test',
    who: 'Coinbase',
    claim: 'An LLM fraud agent cut fraudulent transactions 30% and fraud value 22%.',
    evidence: 'Coinbase reports a controlled online A/B test on Onramp showing a 30% drop in fraudulent transactions and 22% drop in fraud value (projected savings ~3x inference cost), plus a 16,140-transaction offline benchmark where post-trained Qwen3.5-9B beat frontier models on F1 and latency.',
    verdict: 'Holds in online A/B test',
    status: 'holds',
    reviewed: '2026-12-01',
    article: 'coinbase-onramp-fraud-agent-rlvr-autopsy',
    sources: [
      ['Coinbase Engineering (Part 1)', 'https://www.coinbase.com/blog/part-one-how-coinbase-built-evaluated-and-post-trained-a-fraud-agent'],
      ['Coinbase Engineering (Part 2)', 'https://www.coinbase.com/blog/part-two-owning-intelligence-series'],
      ['Coinbase Engineering (Part 3)', 'https://www.coinbase.com/blog/part-three-owning-intelligence-series'],
    ],
  },
  {
    id: 'gartner-agentic-ai-cancellations-2027',
    who: 'Gartner',
    claim: 'Over 40% of agentic AI projects will be canceled by the end of 2027, and only about 130 agentic vendors are genuine.',
    evidence: 'An analyst forecast in Gartner’s June 2025 press release, often cited as an empirical finding. It predicts cost, unclear value, and governance failures rather than model capability limits, and the outcome cannot be tested until end-2027.',
    verdict: 'Forecast, untested',
    status: 'partly',
    reviewed: '2026-12-01',
    article: 'enterprise-ai-agent-roi',
    sources: [
      ['Gartner press release', 'https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027'],
    ],
  },
  {
    id: 'anthropic-compute-commitments-2045',
    who: 'Anthropic',
    claim: 'Anthropic carries USD 895B of compute commitments through 2045.',
    evidence: 'Anthropic’s November 2, 2026 Form S-1/A disclosed USD 895.4B in cumulative purchase and lease commitments through 2045 (USD 69.8B due in 12 months), nudged to USD 900.9B in the final IPO prospectus; both SEC figures are cited in the autopsy via ITdaily and i10X rather than direct EDGAR links.',
    verdict: 'Holds — filed commitment',
    status: 'holds',
    reviewed: '2026-12-01',
    article: 'anthropic-compute-commitments-enterprise-risk',
    sources: [
      ['ITdaily (Form S-1/A breakdown)', 'https://itdaily.com/news/business/anthropic-loss-104-billion-dollars-ipo/'],
      ['i10X (IPO prospectus figures)', 'https://i10x.ai/news/analysis-anthropic-ipo-900-billion-compute-bet'],
      ['Morningstar (IPO debut)', 'https://www.morningstar.com/stocks/anthropic-stock-pops-34-after-record-breaking-ipo'],
    ],
  },
  {
    id: 'kpmg-insurers-1-percent-ai-roi',
    who: 'KPMG',
    claim: 'Only 1% of insurers see measurable AI ROI while 64% commit 11–20% of budget.',
    evidence: 'KPMG’s November 19, 2026 Global Insurance CEO Outlook surveyed 100 insurance CEOs at USD 500M+ firms, finding 82% rank AI a top priority, 64% allocate 11–20% of budgets, and 1% report measurable returns; the 1% and 64% figures are cited via Reinsurance News alongside KPMG’s survey summary.',
    verdict: 'Holds — named 100-CEO survey',
    status: 'holds',
    reviewed: '2026-12-01',
    article: 'enterprise-ai-measurable-roi-gap-kpmg-insurance-outlook',
    sources: [
      ['KPMG Insurance CEO Outlook', 'https://kpmg.com/xx/en/our-insights/value-creation/global-ceo-outlook-survey/insurance.html'],
      ['Reinsurance News', 'https://www.reinsurancene.ws/insurance-ceos-forecast-stronger-earnings-as-ai-investment-returns-remain-limited-kpmg-reports/'],
    ],
  },
  {
    id: 'yc-arc-agi-3-harness-95-percent',
    who: 'Y Combinator Paper Club',
    claim: 'The same Claude weights jump from 30% to 95.5% on ARC-AGI-3 with a better harness.',
    evidence: 'Demonstrated in the September 2026 YC Paper Club session using a recursive IPython kernel (Prime Agent). While persistent-kernel token savings were independently reproduced (321,458 to 149 tokens on structured queries), the 95.5% ARC-AGI-3 score rests on a private holdout with no published evaluation.',
    verdict: 'Mechanism plausible, score unverified',
    status: 'mechanism open',
    reviewed: '2026-12-01',
    article: 'why-the-harness-matters-more-than-model',
    sources: [
      ['YC Paper Club session (YouTube)', 'https://www.youtube.com/watch?v=n9xKblqyQ28'],
      ['Prime Agent 95.5% review', 'https://bmdpat.com/blog/prime-agent-arc-agi-didnt-install-2026'],
      ['ThakiCloud harness reproduction', 'https://thakicloud.com/tech-blog/en/agentops/prime-agent-rlm-harness/'],
    ],
  },
  {
    id: 'the-95-percent-number',
    who: 'MIT Project NANDA',
    subject: 'The 95%',
    claim: '95% of generative AI pilots at companies failed.',
    teaserClaim: '95% of generative AI pilots failed.',
    mend: 'MIT found no measurable P&L impact, not technical failure. Mostly because nobody recorded a baseline.',
    seam: 36,
    evidence: 'MIT Project NANDA studied ~300 deployments, 52 executive interviews, and 153 survey responses. It reported 95% showed no measurable P&L impact—largely because teams recorded no pre-deployment baseline—not that 95% failed technically.',
    verdict: 'Real study, misquoted failure',
    status: 'partly',
    reviewed: '2026-11-30',
    article: 'the-95-percent-number',
    sources: [
      ['MIT Project NANDA report', 'https://www.aigl.blog/state-of-ai-in-business-2025/'],
      ['AgentMode analysis', 'https://agentmodeai.com/the-mit-genai-pilot-failure-claim/'],
    ],
  },
  {
    id: 'agent-memory-filesystem',
    who: 'UCLA LongMemEval-V2',
    subject: 'Agent memory',
    claim: 'Agent memory needs a vector database.',
    teaserClaim: 'Agent memory needs a vector database.',
    mend: 'In a UCLA benchmark the best pure-retrieval setup averaged 48.5%. A coding agent reading plain files averaged 69.3%.',
    seam: 47,
    evidence: 'In UCLA’s LongMemEval-V2 benchmark (451 questions), the best pure-retrieval setup averaged 48.5%, while a coding agent reading plain files averaged 69.3% (and 72.5% with workflow docs and helper scripts), at higher latency (~3 minutes vs ~0.2s).',
    verdict: 'Refuted on benchmark accuracy',
    status: 'unsupported',
    reviewed: '2026-11-30',
    article: 'agent-memory-filesystem',
    sources: [
      ['LongMemEval-V2 (arXiv)', 'https://arxiv.org/abs/2605.12493'],
      ['LongMemEval-V2 results table', 'https://xiaowu0162.github.io/longmemeval-v2/'],
    ],
  },
  {
    id: 'ai-overviews-traffic-loss-measure-your-own',
    who: 'Pew Research & Ahrefs',
    subject: 'AI Overviews',
    claim: 'Google AI Overviews cut your site traffic in half.',
    teaserClaim: 'AI Overviews cut your traffic in half.',
    mend: 'Clicks roughly halved on searches where a summary shows. That is not the same as your traffic falling by half.',
    seam: 39,
    evidence: 'Pew Research tracked 900 US adults and found link clicks in 8% of visits showing an AI summary versus 15% without. Exposure depends heavily on query shape (8% of 1–2 word queries vs 53% of 10+ word queries), so site-wide loss depends on query mix.',
    verdict: 'Query clicks halved, not all traffic',
    status: 'partly',
    reviewed: '2026-11-30',
    article: 'ai-overviews-traffic-loss-measure-your-own',
    sources: [
      ['Pew Research Center', 'https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/'],
      ['Ahrefs CTR study', 'https://ahrefs.com/blog/ai-overviews-reduce-clicks/'],
    ],
  },
  {
    id: 'eu-ai-act-timeline-chatgpt-kratsios',
    who: 'White House OSTP',
    subject: 'EU AI Act',
    claim: "Europe's AI law was passed and finalized before ChatGPT was invented.",
    teaserClaim: "Europe's AI law was finalized before ChatGPT.",
    mend: 'The political deal was struck in December 2023, over a year after ChatGPT shipped.',
    seam: 44,
    evidence: 'In an August 2026 Y Combinator talk, White House OSTP Director Michael Kratsios claimed the EU AI Act was finalized before ChatGPT. The Council of the EU and European Parliament struck their political deal on December 9, 2023—more than a year after ChatGPT launched—specifically adding general-purpose AI rules.',
    verdict: 'Timeline refuted by EU record',
    status: 'unsupported',
    reviewed: '2026-11-30',
    article: 'eu-ai-act-timeline-chatgpt-kratsios',
    sources: [
      ['Council of the EU deal (Dec 2023)', 'https://www.consilium.europa.eu/en/press/press-releases/2023/12/09/artificial-intelligence-act-council-and-parliament-strike-a-deal-on-the-first-worldwide-rules-for-ai/'],
      ['Y Combinator talk', 'https://www.youtube.com/watch?v=zLUZclThLhU'],
    ],
  },
  {
    id: 'klarna-ai-customer-service-graded-honestly',
    who: 'Klarna',
    subject: 'Klarna',
    claim: 'An AI assistant handled 2.3 million chats in its first month, did the work of 700 agents, and would add an estimated $40M to 2024 profit.',
    teaserClaim: "Klarna's AI did the work of 700 agents.",
    mend: 'Nobody outside Klarna has verified that number. Fourteen months later, it started rehiring humans.',
    seam: 42,
    evidence: 'Every figure is first-party. Satisfaction was reported as on par with humans. In May 2025 the CEO said cost had been too predominant and quality suffered, and Klarna began rehiring through a gig model.',
    verdict: 'Partly walked back',
    status: 'partly',
    reviewed: '2026-11-10',
    article: 'klarna-ai-customer-service-graded-honestly',
    sources: [
      ['Klarna press release', 'https://www.klarna.com/international/press/klarna-ai-assistant-handles-two-thirds-of-customer-service-chats-in-its-first-month/'],
      ['Customer Experience Dive', 'https://www.customerexperiencedive.com/news/klarna-reinvests-human-talent-customer-service-AI-chatbot/747586/'],
    ],
  },
  {
    id: 'block-ai-champions-code-69-percent',
    who: 'Block (Champions)',
    claim: 'A 50-engineer champions program raised AI-authored code 69% and automated pull requests 21x in three months.',
    evidence: 'The program numbers have a named cohort, window and metrics. Later per-engineer productivity claims have no published method, and one spans a window containing about 4,000 job cuts.',
    verdict: 'Early numbers credible, later ones weak',
    status: 'partly',
    reviewed: '2026-11-10',
    article: 'block-ai-champions-program-goose',
    sources: [
      ['Block Engineering', 'https://engineering.block.xyz/blog/ai-assisted-development-at-block'],
    ],
  },
  {
    id: 'uber-querygpt-authoring-time',
    who: 'Uber (QueryGPT)',
    claim: 'QueryGPT cuts query authoring from about 10 minutes to about 3.',
    evidence: 'Uber published the design and a baseline, with about 300 daily users in limited release. It published no accuracy rate. The widely repeated 140,000-hours figure is not Uber’s.',
    verdict: 'Accuracy unpublished',
    status: 'partly',
    reviewed: '2026-11-10',
    article: 'uber-querygpt-text-to-sql-case-study',
    sources: [
      ['Uber Engineering', 'https://www.uber.com/en-CA/blog/query-gpt/'],
    ],
  },
  {
    id: 'check-point-agent-framework-cves',
    who: 'Check Point Research',
    claim: 'Eleven vulnerabilities across six AI agent frameworks, mostly old server bug classes.',
    evidence: 'Disclosed with CVE identifiers and fixed releases, and reported independently.',
    verdict: 'Confirmed',
    status: 'holds',
    reviewed: '2026-11-10',
    article: 'agent-framework-20-year-old-bugs',
    sources: [
      ['Check Point', 'https://blog.checkpoint.com/research/when-your-ai-agents-memory-becomes-a-security-liability/'],
      ['The Register', 'https://www.theregister.com/security/2026/08/05/prompt-injection-isnt-the-bug-ai-agent-frameworks-are/5283585'],
    ],
  },
] as const;

export const LAST_REVIEWED: string = CLAIMS.reduce(
  (latest, c) => (c.reviewed > latest ? c.reviewed : latest),
  '1970-01-01'
);

export const STATUS_COUNTS: Record<ClaimStatus, number> = {
  holds: CLAIMS.filter((c) => c.status === 'holds').length,
  partly: CLAIMS.filter((c) => c.status === 'partly').length,
  'walked back': CLAIMS.filter((c) => c.status === 'walked back').length,
  unsupported: CLAIMS.filter((c) => c.status === 'unsupported').length,
  'mechanism open': CLAIMS.filter((c) => c.status === 'mechanism open').length,
};

export function claimsNewestFirst(): TrackerClaim[] {
  return [...CLAIMS].sort((a, b) => b.reviewed.localeCompare(a.reviewed));
}
