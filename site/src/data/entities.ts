/**
 * Verified Wikidata entity map for article JSON-LD (`about` and `mentions`).
 *
 * Source of truth: `docs/research/2026-12-entity-map.md`.
 * Only entities unambiguously resolved against Wikidata `Special:EntityData`
 * are included; all `ambiguous` and `not found` candidates are omitted.
 */

export type EntityType = 'Organization' | 'Person';

export interface EntityRef {
  qid: string;
  label: string;
  url: string;
  officialSite?: string;
  type: EntityType;
}

const org = (qid: string, label: string, officialSite?: string): EntityRef => ({
  qid,
  label,
  url: `https://www.wikidata.org/entity/${qid}`,
  ...(officialSite ? { officialSite } : {}),
  type: 'Organization',
});

const person = (qid: string, label: string, officialSite?: string): EntityRef => ({
  qid,
  label,
  url: `https://www.wikidata.org/entity/${qid}`,
  ...(officialSite ? { officialSite } : {}),
  type: 'Person',
});

const ANTHROPIC = org('Q116758847', 'Anthropic', 'https://www.anthropic.com/');
const OPENAI = org('Q21708200', 'OpenAI', 'https://openai.com/');
const GOOGLE = org('Q95', 'Google', 'https://about.google/');
const NVIDIA = org('Q182477', 'Nvidia', 'https://www.nvidia.com/');
const AWS = org('Q456157', 'Amazon Web Services', 'https://aws.amazon.com/');
const MICROSOFT = org('Q2283', 'Microsoft', 'https://www.microsoft.com/');
const AMAZON = org('Q3884', 'Amazon', 'https://www.amazon.com/');
const STANFORD = org('Q41506', 'Stanford University', 'https://stanford.edu');
const SEC = org('Q953944', 'United States Securities and Exchange Commission', 'http://www.sec.gov/');
const SALESFORCE = org('Q941127', 'Salesforce', 'https://www.salesforce.com');
const DEEPSEEK = org('Q131577453', 'DeepSeek', 'https://deepseek.com');
const HUGGING_FACE = org('Q108943604', 'Hugging Face', 'https://huggingface.co/');
const OPENROUTER = org('Q140795851', 'OpenRouter', 'https://openrouter.ai/');
const CLOUDFLARE = org('Q4778915', 'Cloudflare', 'https://www.cloudflare.com/');
const UBER = org('Q780442', 'Uber', 'https://www.uber.com/');
const GARTNER = org('Q174198', 'Gartner', 'https://www.gartner.com/');
const MCKINSEY = org('Q310207', 'McKinsey & Company', 'https://www.mckinsey.com/');
const THINKING_MACHINES_LAB = org('Q132532850', 'Thinking Machines Lab', 'https://thinkingmachines.ai/');
const META = org('Q380', 'Meta Platforms', 'https://www.meta.com/');

const GOOGLE_DEEPMIND = org('Q15733006', 'Google DeepMind', 'https://deepmind.google/');
const APPLE = org('Q312', 'Apple Inc.');
const ATLASSIAN = org('Q757307', 'Atlassian');
const SNOWFLAKE = org('Q22078063', 'Snowflake Inc.');
const MENLO_VENTURES = org('Q6817156', 'Menlo Ventures');
const CERT_IN = org('Q15228645', 'CERT-In');
const Y_COMBINATOR = org('Q2616400', 'Y Combinator');
const KPMG = org('Q493751', 'KPMG');
const ELASTIC = org('Q22074922', 'Elastic');
const RED_HAT = org('Q485593', 'Red Hat');
const DATABRICKS = org('Q18350420', 'Databricks');
const SAP = org('Q552581', 'SAP', 'https://www.sap.com/');
const CITIGROUP = org('Q219508', 'Citigroup', 'http://www.citigroup.com/');
const ALLEN_AI = org('Q16002567', 'Allen Institute for Artificial Intelligence', 'http://allenai.org/');
const KU_LEUVEN = org('Q833670', 'Katholieke Universiteit Leuven', 'https://www.kuleuven.be/');
const COHERE = org('Q110363143', 'Cohere', 'https://cohere.com/');

const GEOFFREY_HINTON = person('Q92894', 'Geoffrey Hinton', 'https://www.cs.toronto.edu/~hinton');
const ZOUBIN_GHAHRAMANI = person('Q8074621', 'Zoubin Ghahramani', 'http://mlg.eng.cam.ac.uk/zoubin/');
const RICHARD_FEYNMAN = person('Q39246', 'Richard Feynman');
const DWARKESH_PATEL = person('Q137008739', 'Dwarkesh Patel', 'https://www.dwarkesh.com/');
const JACK_DORSEY = person('Q335552', 'Jack Dorsey');
const MICHAEL_KRATSIOS = person('Q50754818', 'Michael Kratsios', 'https://www.michaelkratsios.com/');
const ELON_MUSK = person('Q317521', 'Elon Musk');
const JANE_FRASER = person('Q21997525', 'Jane Fraser');

export const ENTITIES: Record<string, EntityRef> = {
  Anthropic: ANTHROPIC,
  OpenAI: OPENAI,
  Google: GOOGLE,
  'Google DeepMind': GOOGLE_DEEPMIND,
  NVIDIA: NVIDIA,
  AWS: AWS,
  'Amazon Web Services': AWS,
  Microsoft: MICROSOFT,
  Amazon: AMAZON,
  Stanford: STANFORD,
  'Stanford University': STANFORD,
  SEC: SEC,
  Salesforce: SALESFORCE,
  DeepSeek: DEEPSEEK,
  'Hugging Face': HUGGING_FACE,
  OpenRouter: OPENROUTER,
  Cloudflare: CLOUDFLARE,
  Uber: UBER,
  Gartner: GARTNER,
  McKinsey: MCKINSEY,
  'McKinsey & Company': MCKINSEY,
  'Thinking Machines Lab': THINKING_MACHINES_LAB,
  Meta: META,
  'Meta Platforms': META,
  Apple: APPLE,
  'Apple Inc.': APPLE,
  Atlassian: ATLASSIAN,
  Snowflake: SNOWFLAKE,
  'Snowflake Inc.': SNOWFLAKE,
  'Menlo Ventures': MENLO_VENTURES,
  'CERT-In': CERT_IN,
  'Y Combinator': Y_COMBINATOR,
  KPMG: KPMG,
  Elastic: ELASTIC,
  'Red Hat': RED_HAT,
  Databricks: DATABRICKS,
  SAP: SAP,
  Citigroup: CITIGROUP,
  Citi: CITIGROUP,
  'Allen Institute for AI': ALLEN_AI,
  'Allen AI': ALLEN_AI,
  Ai2: ALLEN_AI,
  'KU Leuven': KU_LEUVEN,
  Cohere: COHERE,
  'Geoffrey Hinton': GEOFFREY_HINTON,
  'Zoubin Ghahramani': ZOUBIN_GHAHRAMANI,
  'Richard Feynman': RICHARD_FEYNMAN,
  'Dwarkesh Patel': DWARKESH_PATEL,
  'Jack Dorsey': JACK_DORSEY,
  'Michael Kratsios': MICHAEL_KRATSIOS,
  'Elon Musk': ELON_MUSK,
  'Jane Fraser': JANE_FRASER,
};

const MAX_ENTITIES = 4;
const CASE_SENSITIVE_ALIASES = new Set(['SEC']);

const ENTITY_BY_LOWER = new Map<string, EntityRef>(
  Object.entries(ENTITIES).map(([name, ref]) => [name.toLowerCase(), ref])
);

const escapeRegex = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Longest aliases first so "Amazon Web Services" beats "Amazon" and "Google DeepMind" beats "Google".
const SORTED_PATTERNS = [...ENTITY_BY_LOWER.keys()]
  .sort((a, b) => b.length - a.length)
  .map(escapeRegex);

const ENTITY_RE = new RegExp(`(?<!\\w)(${SORTED_PATTERNS.join('|')})(?!\\w)`, 'gi');

/**
 * Return up to 4 verified entities mentioned in `text`, ordered by first
 * appearance and deduplicated by Wikidata QID.
 */
export function entitiesFor(text: string): EntityRef[] {
  if (!text) return [];
  const seenQids = new Set<string>();
  const matched: EntityRef[] = [];
  ENTITY_RE.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = ENTITY_RE.exec(text)) !== null) {
    const raw = match[1];
    if (CASE_SENSITIVE_ALIASES.has(raw.toUpperCase()) && raw !== raw.toUpperCase()) continue;
    const ref = ENTITY_BY_LOWER.get(raw.toLowerCase());
    if (!ref || seenQids.has(ref.qid)) continue;
    seenQids.add(ref.qid);
    matched.push(ref);
    if (matched.length >= MAX_ENTITIES) break;
  }

  return matched;
}
