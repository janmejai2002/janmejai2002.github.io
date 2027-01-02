/**
 * Links the first mention of a known concept to the article that explains it.
 *
 * Done at build time rather than in the markdown so that every post the Notion
 * pipeline publishes gets the same treatment with nobody remembering to do it.
 * The rules keep it readable: at most MAX_LINKS per article, one link per
 * target, never a link to the article itself or to a draft, and nothing inside
 * headings, code, existing links, the TL;DR plate or the Sources section.
 */
import { existsSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BLOG = fileURLToPath(new URL('../src/content/blog/', import.meta.url));
const MAX_LINKS = 5;

// "Tokens" has two meanings on this site: the pieces of text a model is billed
// by, and the keys that open an account. The explainer covers only the first, so
// an article that speaks more about the second gets no link. "API tokens" counts
// for neither side, because writers use it for both.
const ACCESS_TOKEN = /\b(?:access|auth(?:entication|orization)?|bearer|credential|deploy|GitHub|installation|npm|OAuth|personal|push|refresh|secret|security|session|user)[- ]tokens?\b/gi;
const MODEL_TOKEN = /\b(?:billion|cached|context|input|million|output|per|prompt|reasoning|thinking)[- ]tokens?\b|\btokens? per\b|\d[\d,.]*[KMB]? tokens\b/gi;
const mentions = (text, pattern) => (text.match(pattern) ?? []).length;
const aboutAccessTokens = (text) => mentions(text, ACCESS_TOKEN) > mentions(text, MODEL_TOKEN);

// [pattern, target slug or /path/, optional test that rules the link out for an
// article's text]. Order is priority: specific phrases come first.
const TERMS = [
  [/\bevidence tracker\b|\bclaims? tracker\b|\bclaims? audit(?:s|ed|ing)?\b|\bdeployment claims?\b/i, '/tracker/'],
  [/\bprompt[- ]caching (?:cost |break-even |savings )?calculator\b|\bcaching calculator\b|\b(?:prompt[- ])?cache break-even\b/i, '/tools/prompt-caching-calculator/'],
  [/\bagent security\b|\b(?:AI |agent )?red[- ]teaming\b/i, '/topics/agent-security/'],
  [/\bharness engineering\b|\bagent harness(?:es)? design\b/i, '/topics/harness-engineering/'],
  [/\b(?:AI )?unit economics\b|\btoken economics\b|\binference economics\b/i, '/topics/ai-unit-economics/'],
  [/\b(?:company )?case stud(?:y|ies)\b/i, '/topics/case-studies/'],
  [/\btalks and interviews\b|\b(?:Stanford )?CS329Z(?: Lecture \d+)?\b|\b(?:conference|keynote|podcast) (?:talks?|interviews?)\b/i, '/topics/talks/'],
  [/\b(?:the|this) (?:talk|lecture|keynote)\b/i, '/topics/talks/'],
  [/\bKV cache\b/, 'kv-cache-explained'],
  [/\bprefix cach(?:e|ing)\b/i, 'prefix-caching-agent-harness'],
  [/\bprompt caching\b/i, 'prompt-caching-scheduled-agent-savings'],
  [/\bcontext windows?\b/i, 'what-a-context-window-is-and-why-it-fills-up'],
  [/\bcontext rot\b/i, 'context-rot-lost-in-the-middle-explained'],
  [/\b(?:time to first token|TTFT)\b/i, 'ai-latency-ttft-for-product-teams'],
  [/\bModel Context Protocol\b|\bMCP\b/, 'what-is-mcp-model-context-protocol'],
  [/\bA2A\b/, 'the-agent-protocol-shortlist-is-now-two-mcp-and-a2a'],
  [/\bretrieval[- ]augmented generation\b|\bRAG\b/i, 'what-is-rag-retrieval-augmented-generation'],
  [/\bBM25\b/, 'bm25-to-agentic-rag-cs329z'],
  [/\bnon-?determinis(?:m|tic)\b/i, 'why-ai-gives-different-answers-every-time'],
  [/\btemperature (?:zero|0|setting)\b/i, 'what-is-temperature-in-ai'],
  [/\bfine-tuning\b/i, 'fine-tuning-vs-prompting-when'],
  [/\bmodel distillation\b/i, 'model-distillation-teacher-student-soft-labels'],
  [/\bmodel routing\b/i, 'enterprise-ai-model-routing-cost-optimization'],
  [/\bspeculative decoding\b/i, 'speculative-decoding-agent-tool-calling'],
  [/\btest-time compute\b/i, 'test-time-compute-scaling-frontier'],
  [/\bper-token pricing\b|\btoken-based pricing\b/i, 'budget-ai-costs-per-token-pricing'],
  [/\btoken costs?\b/i, 'enterprise-ai-bill-rising-token-price-falling'],
  [/\b(?:input|output) tokens\b/i, 'what-is-a-token-ai-billing'],
  [/\bprompt injection\b/i, 'agent-framework-20-year-old-bugs'],
  [/\bzero[- ](?:data[- ])?retention\b|\bZDR\b/i, 'canary-tokens-llm-inference-prompt-theft-zdr'],
  [/\bagent washing\b/i, 'enterprise-ai-agent-roi'],
  [/\bagent memory\b/i, 'agent-memory-filesystem'],
  [/\bagent harness(?:es)?\b/i, 'why-the-harness-matters-more-than-model'],
  [/\beval(?:uation)? harness(?:es)?\b|\btrajectory gates?\b/i, 'ai-agent-eval-harness-ci-cd'],
  [/\bTerminal-Bench\b|\bagent eval(?:uation)?s?\b/i, 'terminal-bench-harbor-agent-evals'],
  [/\bmulti-agent (?:systems?|swarms?|teams?|orchestration)\b/i, 'stanford-cs329z-when-multi-agent-systems-hurt'],
  [/\bagentic AI\b/i, 'agentic-shift-llms-chat-to-autonomous-actions'],
  [/\bcoding agents?\b/i, 'why-coding-agents-replace-rag-local-search'],
  [/\bvector databases?\b/i, 'why-coding-agents-replace-rag-local-search'],
  [/\baccessibility trees?\b/i, 'openai-agent-stack-computer-use'],
  [/\bmodel deprecations?\b/i, 'openai-keeps-deleting-models-you-depend-on-here-s-the-archit'],
  [/\bAI Overviews\b/, 'ai-overviews-traffic-loss-measure-your-own'],
  [/\bgenerative engine optimi[sz]ation\b|\bGEO\b/, 'optimising-for-ai-what-works-repackaged-seo'],
  [/\boutcome-based (?:pricing|fees)\b/i, 'mckinsey-outcome-based-pricing-billable-hour'],
  [/\bCERT-In\b/, 'cert-in-ai-agent-incident-reporting-vs-safe'],
  [/\bEU AI Act\b/, 'eu-ai-act-timeline-chatgpt-kratsios'],
  [/\bKlarna\b/, 'klarna-ai-customer-service-graded-honestly'],
  [/\bAgentforce\b/i, 'salesforce-agentforce-autopsy'],
  [/\b(?:Goose|Builderbot)\b/i, 'block-goose-builderbot-ai-autopsy'],
  [/\bServiceNow\b|\bNow Assist\b/, 'servicenow-now-assist-autopsy'],
  [/\bSnowflake Cortex\b/, 'snowflake-cortex-gross-margin-ai-credits-autopsy'],
  [/\b(?:Datadog )?Bits AI\b/, 'datadog-bits-ai-scout-mcp-autopsy'],
  [/\bAtlassian Rovo\b|\bTeamwork Graph\b/, 'atlassian-rovo-mcp-teamwork-graph-autopsy'],
  [/\b(?:Shopify )?Sidekick\b/, 'shopify-sidekick-task-experts-autopsy'],
  [/\bGitLab Duo\b/, 'gitlab-duo-ai-gateway-autopsy'],
  [/\bHubSpot Breeze\b/, 'hubspot-breeze-outcome-pricing-nrr-autopsy'],
  [/\bClaude Code\b/, 'rethinking-claude-code-sandboxed-loops'],
  [/\bCursor\b/, 'coding-agent-telemetry-secret-scrubbing'],
  [/\bDuolingo Max\b/, 'duolingo-max-gpt4-autopsy'],
  [/\bCommonwealth Bank\b/, 'commonwealth-bank-ai-fraud-detection'],
  [/\bQueryGPT\b/, 'uber-querygpt-text-to-sql-case-study'],
  [/\bAgent Skills\b/, 'dont-build-agents-build-skills'],
  [/\bFeynman technique\b/i, 'feynman-technique-prompt-engineering-mental-models'],
  [/\bprompt engineering\b/i, 'feynman-technique-prompt-engineering-mental-models'],
  [/\btool (?:definitions|schemas)\b/i, 'prefix-caching-agent-harness'],
  [/\btool calling\b/i, 'ai-tool-calling-explained-plain-english'],
  [/\btext-to-SQL\b/i, 'uber-querygpt-text-to-sql-case-study'],
  [/\bcustomer (?:service|support) (?:agents?|automation|chatbots?)\b/i, 'klarna-ai-customer-service-graded-honestly'],
  [/\bdeflection\b/i, 'salesforce-agentforce-autopsy'],
  [/\bfraud (?:detection|losses)\b/i, 'commonwealth-bank-ai-fraud-detection'],
  [/\b(?:AI pilots?|stalled pilots?)\b/i, 'the-95-percent-number'],
  [/\bgraduate (?:hiring|recruitment|jobs)\b/i, 'the-big-four-blame-ai-for-the-graduate-hiring-cuts-the-wider'],
  [/\bbillable hours?\b/i, 'mckinsey-outcome-based-pricing-billable-hour'],
  [/\bAI agents?\b/, 'agentic-shift-llms-chat-to-autonomous-actions'],
  [/\bAI agent ROI\b|\bagent projects?\b/i, 'enterprise-ai-agent-roi'],
  [/\bAI Act\b/, 'eu-ai-act-timeline-chatgpt-kratsios'],
  [/\bincident reporting\b/i, 'cert-in-ai-agent-incident-reporting-vs-safe'],
  [/\bsafe harbou?r\b/i, 'it-rules-2026-ai-takedown-compliance'],
  [/\bsuperintelligence\b/i, 'musk-yc-ai-startup-school-talk'],
  [/\b(?:epistemic |model )?uncertainty\b/i, 'ai-uncertainty-ghahramani-deepmind-podcast'],
  [/\bfoundation models?\b/i, 'eeg-foundation-models-generalization-subject-identity'],
  [/\bvision models?\b/i, 'gemini-3-7-flash-deepseek-v4-cheap-vision-models'],
  [/\bdeprecat(?:ed|ion|ions)\b/i, 'openai-keeps-deleting-models-you-depend-on-here-s-the-archit'],
  [/\bAI search\b|\bsearch rankings?\b|\bSEO\b/, 'optimising-for-ai-what-works-repackaged-seo'],
  [/\bprompts? cach(?:e|ed)\b|\bcached (?:input|tokens|prefix)\b/i, 'prompt-caching-scheduled-agent-savings'],
  [/\bmixture of experts\b|\bMoE\b/, 'mixture-of-experts-explained-simple'],
  [/\bquantization\b/i, 'llm-quantization-explained-simply'],
  [/\bLoRA\b/, 'lora-adapters-explained-freezing-base-weights'],
  [/\bRLHF\b/, 'rlhf-explained-pretraining-sft-reward-models'],
  [/\bGRPO\b/, 'stanford-cs329z-gepa-vs-grpo-distillation'],
  [/\blatency\b/i, 'ai-latency-ttft-for-product-teams'],
  [/\binference\b/i, 'kv-cache-explained'],
  [/\btokens\b/i, 'what-is-a-token-ai-billing', aboutAccessTokens],
  [/\b(?:LLMs?|large language models?)\b/, 'what-a-context-window-is-and-why-it-fills-up'],
  [/\bself-reported\b/i, 'klarna-ai-customer-service-graded-honestly'],
  [/\bproductivity (?:claims?|gains?|numbers?)\b/i, 'block-ai-champions-program-goose'],
];

const SKIP_TAGS = new Set(['a', 'code', 'pre', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'svg', 'figcaption', 'script', 'style']);

const isPublished = (target) => {
  if (target.startsWith('/')) return true;
  const file = join(BLOG, `${target}.md`);
  if (!existsSync(file)) return false;
  const raw = readFileSync(file, 'utf8');
  const frontmatter = raw.slice(0, raw.indexOf('\n---', 3));
  return !/^draft:\s*true/m.test(frontmatter);
};

export function rehypeInternalLinks() {
  const live = new Map();
  const published = (target) => {
    if (!live.has(target)) live.set(target, isPublished(target));
    return live.get(target);
  };

  return (tree, file) => {
    const self = file.path ? basename(String(file.path), '.md') : '';
    const text = textOf(tree);
    const ruledOut = new Set(TERMS.filter(([, , unless]) => unless?.(text)).map(([pattern]) => pattern));
    const used = new Set();
    let count = 0;
    let stopped = false;
    let inTldr = false;

    const link = (value) => {
      if (count >= MAX_LINKS) return null;
      let best = null;
      for (const [pattern, target] of TERMS) {
        if (ruledOut.has(pattern) || target === self || used.has(target) || !published(target)) continue;
        const match = pattern.exec(value);
        if (match && (!best || match.index < best.match.index)) best = { match, target };
      }
      return best;
    };

    const expand = (value) => {
      const hit = link(value);
      if (!hit) return [{ type: 'text', value }];
      const { match, target } = hit;
      used.add(target);
      count++;
      const href = target.startsWith('/') ? target : `/blog/${target}/`;
      const out = [];
      if (match.index > 0) out.push({ type: 'text', value: value.slice(0, match.index) });
      out.push({
        type: 'element',
        tagName: 'a',
        properties: { href },
        children: [{ type: 'text', value: match[0] }],
      });
      const rest = value.slice(match.index + match[0].length);
      if (rest) out.push(...expand(rest));
      return out;
    };

    const visit = (node) => {
      if (!node.children) return;
      const next = [];
      for (const child of node.children) {
        if (stopped) {
          next.push(child);
          continue;
        }
        if (child.type === 'element' && child.tagName === 'h2' && /^sources\b/i.test(textOf(child))) {
          stopped = true;
          next.push(child);
          continue;
        }
        // The plate is often two raw HTML nodes with markdown between them, so
        // the class check alone cannot see it.
        if (child.type === 'raw') {
          if (/class="tldr"/.test(child.value)) inTldr = true;
          else if (inTldr && /<\/div>/.test(child.value)) inTldr = false;
          next.push(child);
          continue;
        }
        const classes = child.properties?.className;
        const isTldr = inTldr || (Array.isArray(classes) && classes.includes('tldr'));
        if (child.type === 'text') next.push(...(isTldr ? [child] : expand(child.value)));
        else if (child.type === 'element' && !SKIP_TAGS.has(child.tagName) && !isTldr) {
          visit(child);
          next.push(child);
        } else next.push(child);
      }
      node.children = next;
    };

    visit(tree);
  };
}

function textOf(node) {
  if (node.type === 'text') return node.value;
  return (node.children ?? []).map(textOf).join('');
}
