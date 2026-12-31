/**
 * The homepage's editorial layer: the three hubs from the December 2026
 * strategy memo, the teardowns that lead each one, and the company claims the
 * hero plate breaks open.
 *
 * Everything here is hand-picked, so everything here can go stale. A slug or
 * claim id that no longer exists is skipped when the page builds (publishing is
 * automated, and one stale entry must never block it).
 */

/** Hub ids are topic ids in `topics.ts`; the hub page is `/topics/<id>/`. */
export const HUBS = [
  {
    id: 'llm-costs',
    n: '01',
    label: 'LLM cost and inference economics',
    short: 'Cost',
    accent: 'ochre',
    question: 'What does running a model really cost, and who ends up paying?',
    lead: ['prompt-caching-scheduled-agent-savings', 'pinterest-4b-journey-llm-gpu-cost-autopsy', 'kv-cache-explained'],
  },
  {
    id: 'ai-agents',
    n: '02',
    label: 'Agents, skills and MCP',
    short: 'Agents',
    accent: 'mizu',
    question: 'What holds up when agents do real work, and what quietly breaks?',
    lead: ['dont-build-agents-build-skills', 'mcp-stateless-spec-2026-migration-guide', 'salesforce-agentforce-autopsy'],
  },
  {
    id: 'case-studies',
    n: '03',
    label: 'AI company autopsies',
    short: 'Autopsies',
    accent: 'moss',
    question: 'What happened after the launch post, according to the filings?',
    lead: ['uber-querygpt-text-to-sql-case-study', 'klarna-ai-customer-service-graded-honestly', 'duolingo-max-gpt4-autopsy'],
  },
] as const;

export type HubId = (typeof HUBS)[number]['id'];

/**
 * One number per teardown, each taken from the article's own description or
 * TL;DR. `figure` is what is set large; `count` (optional) is the number the
 * figure counts up to, and must appear in `figure` exactly once.
 */
export const FEATURED: readonly {
  slug: string;
  hub: HubId;
  company: string;
  figure: string;
  count?: number;
  says: string;
}[] = [
  {
    slug: 'uber-querygpt-text-to-sql-case-study',
    hub: 'case-studies',
    company: 'Uber',
    figure: '10 → 3',
    says: 'minutes to write a query with QueryGPT. The 140,000 hours quoted elsewhere is not Uber’s number.',
  },
  {
    slug: 'pinterest-4b-journey-llm-gpu-cost-autopsy',
    hub: 'llm-costs',
    company: 'Pinterest',
    figure: '23%',
    count: 23,
    says: 'rise in cost of revenue as GPU spend climbed behind a distilled 4B recommender.',
  },
  {
    slug: 'prompt-caching-scheduled-agent-savings',
    hub: 'llm-costs',
    company: 'Anthropic and OpenAI',
    figure: '0.1×',
    says: 'what a cache hit costs on Claude. A write costs 1.25×, so a drifting prefix makes caching a surcharge.',
  },
  {
    slug: 'dont-build-agents-build-skills',
    hub: 'ai-agents',
    company: 'Anthropic',
    figure: '15–30%',
    says: 'of an agent’s context spent on tool schemas before it does anything. Skills load under 50 tokens.',
  },
  {
    slug: 'salesforce-agentforce-autopsy',
    hub: 'ai-agents',
    company: 'Salesforce',
    figure: '$2',
    count: 2,
    says: 'per Agentforce conversation. When the agent fails and a person takes over, that ticket costs $5.90 to $7.50.',
  },
  {
    slug: 'klarna-ai-customer-service-graded-honestly',
    hub: 'case-studies',
    company: 'Klarna',
    figure: '700',
    count: 700,
    says: 'agents’ worth of work, Klarna said. Fourteen months later it started rehiring people.',
  },
];

/**
 * The plate breaks one claim per slot. Each hub has a pool; two are drawn from
 * each on every visit (no company twice), so the plate always shows all three
 * hubs. Ids are `agent-tracker.ts` claim ids; their `subject`, `teaserClaim` and
 * `mend` give the short form the plate needs.
 */
export const HERO_POOLS: Record<HubId, readonly string[]> = {
  'llm-costs': [
    'airbnb-2b-classifier-1-percent-cost',
    'wix-base44-58-percent-gross-margin',
    'epoch-ai-inference-prices-13x-bills-rise',
    'openai-gpt-6-1-soul-95-percent-cache',
  ],
  'ai-agents': [
    'uber-70-percent-ai-agent-prs',
    'hubspot-breeze-72-percent-resolution',
    'agent-memory-filesystem',
    'anthropic-siren-sandbox-escape-32-percent',
  ],
  'case-studies': [
    'klarna-ai-customer-service-graded-honestly',
    'uber-querygpt-140k-hours-unsupported',
    'gitlab-duo-crr-walked-back',
    'intuit-genos-latency-and-tax-accuracy',
  ],
};
export const HERO_PER_HUB = 2;

/**
 * The newsletter. Leave `action` empty until a platform is picked: the block
 * then points to RSS instead of showing a form that goes nowhere. When set, it
 * must be an https URL that accepts a POSTed `email` field (Buttondown,
 * Beehiiv and Kit embed forms all do).
 */
export const NEWSLETTER = {
  action: '',
  promise: 'One company, one set of numbers, once a week.',
};

/** The app's own site. While this is empty, Nudge's room shows no link. */
export const NUDGE_SITE = 'https://heynudgeme.com/';

/** False: Nudge stays asleep at the top of the front page, a picture and one line. True: visitors can wake him. */
export const NUDGE_AWAKE: boolean = false;

/** The one small thing anyone can try, named at the end of the front page. Empty until it is open: then put its page here and the line links to it. */
export const SMALL_THING = '';

/** Where "Stuck on this at work? Write to me" leads, at the end of answers for people at work. Empty: no line. */
export const WORK_LINK = '/me/#also';

/** The book offer at the end of an answer. Turn it on only when /book/ is live and the shop answers for the book: until then no page carries it. */
export const BOOK_OPEN: boolean = false;
