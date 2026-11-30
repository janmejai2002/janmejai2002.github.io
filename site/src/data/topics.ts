/**
 * Topic hubs: hand-curated reading paths that cut across the five tracks.
 * A track says who a piece is for; a topic says what it is about. A slug that
 * is missing or still a draft is skipped when the page builds.
 */
export const TOPICS = [
  {
    id: 'ai-agents',
    label: 'AI agents',
    question: 'What actually works when AI agents do real work?',
    intro:
      'How agents are built, which protocols connect them, how they get attacked, and what happened when named companies put them in production. Start with the protocol explainers if you are building, or the deployment reviews if you are buying.',
    slugs: [
      'agentic-shift-llms-chat-to-autonomous-actions',
      'what-is-mcp-model-context-protocol',
      'the-agent-protocol-shortlist-is-now-two-mcp-and-a2a',
      'mcp-stateless-spec-2026-migration-guide',
      'dont-build-agents-build-skills',
      'openai-agent-stack-computer-use',
      'why-coding-agents-replace-rag-local-search',
      'agent-memory-filesystem',
      'agent-framework-20-year-old-bugs',
      'cert-in-ai-agent-incident-reporting-vs-safe',
      'enterprise-ai-agent-roi',
      'salesforce-agentforce-autopsy',
      'klarna-ai-customer-service-graded-honestly',
      'block-ai-champions-program-goose',
    ],
  },
  {
    id: 'llm-costs',
    label: 'LLM costs and latency',
    question: 'What does running an LLM actually cost, and where does the time go?',
    intro:
      'Tokens, cache break-even math, model tiers, memory bandwidth and first-token latency, with worked numbers. Pair these with the prompt caching calculator to test your own workload.',
    slugs: [
      'what-is-a-token-ai-billing',
      'budget-ai-costs-per-token-pricing',
      'prompt-caching-scheduled-agent-savings',
      'prefix-caching-agent-harness',
      'claude-model-tiers-opus-sonnet-haiku',
      'fine-tuning-vs-prompting-when',
      'kv-cache-explained',
      'ai-latency-ttft-for-product-teams',
      'gemini-3-7-flash-deepseek-v4-cheap-vision-models',
      'openai-keeps-deleting-models-you-depend-on-here-s-the-archit',
      'duolingo-max-gpt4-autopsy',
    ],
  },
  {
    id: 'ai-basics',
    label: 'How AI models work',
    question: 'How do large language models work, in plain language?',
    intro:
      'The vocabulary you need before the vendor call: tokens, context windows, temperature, retrieval and protocols, each explained from the mechanism up. No machine learning background assumed.',
    slugs: [
      'what-is-a-token-ai-billing',
      'what-a-context-window-is-and-why-it-fills-up',
      'what-is-temperature-in-ai',
      'why-ai-gives-different-answers-every-time',
      'what-is-rag-retrieval-augmented-generation',
      'what-is-mcp-model-context-protocol',
      'fine-tuning-vs-prompting-when',
      'feynman-technique-prompt-engineering-mental-models',
    ],
  },
  {
    id: 'case-studies',
    label: 'Company case studies',
    question: 'What actually happened when named companies put AI into production?',
    intro:
      'Production AI rollouts graded against published financials, unit economics, and post-launch reversals rather than launch-day press releases. Read the support and pricing autopsies if you are evaluating enterprise vendors, or the engineering and margin breakdowns if you are shipping models yourself.',
    slugs: [
      'klarna-ai-customer-service-graded-honestly',
      'salesforce-agentforce-autopsy',
      'servicenow-now-assist-autopsy',
      'hubspot-breeze-outcome-pricing-nrr-autopsy',
      'duolingo-max-gpt4-autopsy',
      'shopify-sidekick-task-experts-autopsy',
      'booking-agenthub-ai-conversion-token-cost-autopsy',
      'block-goose-builderbot-ai-autopsy',
      'uber-software-factory-code-mode-autopsy',
      'atlassian-rovo-mcp-teamwork-graph-autopsy',
      'datadog-bits-ai-scout-mcp-autopsy',
      'cloudflare-workers-ai-gateway-code-mode-autopsy',
      'airbnb-glowc-classifier-autopsy',
      'coinbase-onramp-fraud-agent-rlvr-autopsy',
      'commonwealth-bank-ai-fraud-detection',
    ],
  },
  {
    id: 'talks',
    label: 'Talks and interviews',
    question: 'What did the best technical talks and lectures actually prove—and what breaks under scrutiny?',
    intro:
      'Technical keynotes, Stanford lectures, and engineering interviews distilled into testable claims and checked against independent benchmarks. Start with the agent harness talks if you build workflows, or the compute and evaluation lectures if you are planning training or infrastructure spend.',
    slugs: [
      'why-the-harness-matters-more-than-model',
      'dont-build-agents-build-skills',
      'garry-tan-gstack-thin-harness-skills',
      'code-with-claude-london-2026-routines-advisor',
      'rethinking-claude-code-sandboxed-loops',
      'openai-agents-api-codex-harness-service',
      'openai-agent-stack-computer-use',
      'terminal-bench-harbor-agent-evals',
      'ai-agent-design-patterns-cs329z',
      'stanford-cs329z-when-multi-agent-systems-hurt',
      'stanford-cs329z-gepa-vs-grpo-distillation',
      'bm25-to-agentic-rag-cs329z',
      'agent-memory-memgpt-kv-cache-memoryarena',
      'reiner-pope-blackwell-roofline-fast-mode',
      'test-time-compute-scaling-frontier',
    ],
  },
] as const;

export type Topic = (typeof TOPICS)[number];

export const topicsFor = (slug: string): Topic[] =>
  TOPICS.filter((t) => (t.slugs as readonly string[]).includes(slug));
