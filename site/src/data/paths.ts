/**
 * The learning paths on the home page. Hand-picked, in reading order, a few
 * steps each. A step is an answer (its slug, and its question in a few words) or a
 * page of the site. An answer that is missing or a draft is skipped at build.
 */
export interface PageStep { href: string; label: string; note: string }
export interface AnswerStep { slug: string; label: string }
export type Step = AnswerStep | PageStep;
export interface Path { id: string; title: string; line: string; steps: Step[]; more: { href: string; label: string } }

export const PATHS: Path[] = [
  {
    id: 'new',
    title: 'I’m new to AI',
    line: 'Six ideas behind every chatbot, one at a time.',
    steps: [
      { slug: 'what-is-a-token-ai-billing', label: 'What is a token, and why does AI charge by it?' },
      { slug: 'what-a-context-window-is-and-why-it-fills-up', label: 'What is a context window?' },
      { slug: 'what-is-temperature-in-ai', label: 'What is temperature?' },
      { slug: 'why-ai-gives-different-answers-every-time', label: 'Why is the answer different every time?' },
      { slug: 'what-is-rag-retrieval-augmented-generation', label: 'What is RAG?' },
      { slug: 'what-is-mcp-model-context-protocol', label: 'What is MCP?' },
    ],
    more: { href: '/basics/', label: 'All the basics' },
  },
  {
    id: 'decide',
    title: 'I have to decide about AI at work',
    line: 'What it costs, what it did for others, and which claims hold up.',
    steps: [
      { slug: 'klarna-ai-customer-service-graded-honestly', label: 'What really happened at Klarna?' },
      { slug: 'enterprise-ai-bill-rising-token-price-falling', label: 'Tokens got cheaper. Why is the bill bigger?' },
      { slug: 'fine-tuning-vs-prompting-when', label: 'Train a model, or write a better prompt?' },
      { slug: 'enterprise-ai-agent-roi', label: 'Why do so many agent projects get cancelled?' },
      { slug: 'commonwealth-bank-ai-fraud-detection', label: 'Can AI really cut fraud at a bank?' },
      { href: '/tracker/', label: 'The claims tracker', note: 'Company claims, checked' },
    ],
    more: { href: '/case-studies/', label: 'All the case studies' },
  },
  {
    id: 'build',
    title: 'I build with it',
    line: 'Agents that work, what breaks them, and what they cost to run.',
    steps: [
      { slug: 'why-the-harness-matters-more-than-model', label: 'Does the harness matter more than the model?' },
      { slug: 'dont-build-agents-build-skills', label: 'Build an agent, or write a skill?' },
      { slug: 'agent-memory-filesystem', label: 'Where should an agent keep its memory?' },
      { slug: 'ai-agent-eval-harness-ci-cd', label: 'Why do agent tests pass, then fail?' },
      { slug: 'mcp-server-prompt-injection-security', label: 'How does an MCP server get attacked?' },
      { slug: 'prompt-caching-scheduled-agent-savings', label: 'Does prompt caching really save money?' },
      { href: '/tools/prompt-caching-calculator/', label: 'The caching calculator', note: 'Try it with your own numbers' },
    ],
    more: { href: '/inference/', label: 'The library, a full course' },
  },
  {
    id: 'keep-up',
    title: 'Just keep me up to date',
    line: 'A little a day, or the whole week at once.',
    steps: [
      { href: '/blog/', label: 'A new question most days', note: 'Newest first' },
      { href: '/news/', label: 'Business news', note: 'What changed this week' },
      { href: '/talks/', label: 'Talks, in plain words', note: 'For the ones you had no time to watch' },
    ],
    more: { href: '/rss.xml', label: 'Follow by RSS' },
  },
];

export const isPage = (s: Step): s is PageStep => 'href' in s;

/** Where an answer sits in a path, and what comes after it. */
export function placeOf(slug: string, live: (slug: string) => boolean) {
  for (const path of PATHS) {
    const steps = path.steps.filter((s) => isPage(s) || live(s.slug));
    const i = steps.findIndex((s) => !isPage(s) && s.slug === slug);
    if (i >= 0) return { path, at: i + 1, of: steps.length, next: steps[i + 1] as Step | undefined };
  }
  return undefined;
}
