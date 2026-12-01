import type { CacheInputs } from './caching';

export type ScenarioSpec = {
  id: string;
  label: string;
  workload: string;
  inputTokens: number;
  reuseCount: number;
  ttlMinutes: number;
  baseInputPrice: number;
  cacheWritePrice: number;
  cacheReadPrice: number;
};

export type ComputedScenario = ScenarioSpec & {
  totalCalls: number;
  uncachedCost: number;
  cachedCost: number;
  saving: number;
  savingPct: number;
};

/**
 * Five realistic prompt-caching scenarios. All dollar costs and savings are
 * derived in computeScenario() per TTL window (1 cache write + reuseCount reads).
 */
export const SCENARIO_SPECS: readonly ScenarioSpec[] = [
  {
    id: 'small-prompt',
    label: 'Small prompt',
    workload: '1 call per 15 min; 5-min TTL expires before reuse',
    inputTokens: 1500,
    reuseCount: 0,
    ttlMinutes: 5,
    baseInputPrice: 3.0,
    cacheWritePrice: 3.75,
    cacheReadPrice: 0.3,
  },
  {
    id: 'long-system-prompt',
    label: 'Long system prompt',
    workload: 'Rules and tool schemas reused across 6 turns',
    inputTokens: 8000,
    reuseCount: 5,
    ttlMinutes: 5,
    baseInputPrice: 3.0,
    cacheWritePrice: 3.75,
    cacheReadPrice: 0.3,
  },
  {
    id: 'agent-loop',
    label: 'Agent loop with many turns',
    workload: '20-step coding or research run inside 5-min TTL',
    inputTokens: 20000,
    reuseCount: 19,
    ttlMinutes: 5,
    baseInputPrice: 3.0,
    cacheWritePrice: 3.75,
    cacheReadPrice: 0.3,
  },
  {
    id: 'rag-big-context',
    label: 'RAG with a big context',
    workload: '12 document-pack queries across a 1-hour TTL',
    inputTokens: 60000,
    reuseCount: 11,
    ttlMinutes: 60,
    baseInputPrice: 3.0,
    cacheWritePrice: 6.0,
    cacheReadPrice: 0.3,
  },
  {
    id: 'batch-job',
    label: 'Batch job',
    workload: '200 items sharing one rubric in a 5-min burst',
    inputTokens: 25000,
    reuseCount: 199,
    ttlMinutes: 5,
    baseInputPrice: 1.0,
    cacheWritePrice: 1.25,
    cacheReadPrice: 0.1,
  },
];

export function computeScenario(spec: ScenarioSpec): ComputedScenario {
  const m = 1_000_000;
  const reuses = Math.max(spec.reuseCount, 0);
  const totalCalls = 1 + reuses;
  const uncachedCost = (spec.inputTokens * totalCalls * spec.baseInputPrice) / m;
  const cachedCost =
    (spec.inputTokens * (spec.cacheWritePrice + reuses * spec.cacheReadPrice)) / m;
  const saving = uncachedCost - cachedCost;
  const savingPct = uncachedCost > 0 ? (saving / uncachedCost) * 100 : 0;

  return {
    ...spec,
    totalCalls,
    uncachedCost,
    cachedCost,
    saving,
    savingPct,
  };
}

export const CACHE_SCENARIOS: readonly ComputedScenario[] = SCENARIO_SPECS.map(computeScenario);

export function formatUsd(n: number): string {
  const abs = Math.abs(n);
  const digits = abs > 0 && abs < 0.05 ? 4 : 2;
  const sign = n < 0 ? '-' : '';
  return `${sign}$${abs.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}`;
}

export function formatRate(n: number): string {
  return `$${n.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export const CALCULATOR_PARAM_KEYS = [
  'prefix',
  'fresh',
  'output',
  'calls',
  'runs',
  'inPrice',
  'outPrice',
  'write',
  'read',
] as const;

const PARAM_LIMITS: Record<keyof CacheInputs, number> = {
  prefix: 100_000_000,
  fresh: 100_000_000,
  output: 100_000_000,
  calls: 1_000_000,
  runs: 1_000_000,
  inPrice: 10_000,
  outPrice: 10_000,
  write: 100,
  read: 100,
};

const PARAM_ALIASES: Partial<Record<keyof CacheInputs, readonly string[]>> = {
  prefix: ['tokens'],
  calls: ['reuse'],
  inPrice: ['in'],
  outPrice: ['out'],
};

export function clampCalculatorField(key: keyof CacheInputs, raw: number, fallback: number): number {
  if (!Number.isFinite(raw)) return fallback;
  return Math.min(Math.max(raw, 0), PARAM_LIMITS[key]);
}

function readParam(params: URLSearchParams, key: keyof CacheInputs): string | null {
  const direct = params.get(key);
  if (direct !== null && direct.trim() !== '') return direct;
  for (const alias of PARAM_ALIASES[key] ?? []) {
    const aliased = params.get(alias);
    if (aliased !== null && aliased.trim() !== '') return aliased;
  }
  return null;
}

export function parseCalculatorParams(
  search: string,
  defaults: CacheInputs
): { values: CacheInputs; hasParams: boolean } {
  const values: CacheInputs = { ...defaults };
  let hasParams = false;
  let params: URLSearchParams;

  try {
    params = new URLSearchParams(search);
  } catch {
    return { values, hasParams: false };
  }

  for (const key of CALCULATOR_PARAM_KEYS) {
    const raw = readParam(params, key);
    if (raw === null) continue;
    hasParams = true;
    const parsed = Number(raw);
    values[key] = clampCalculatorField(key, parsed, defaults[key]);
  }

  // Optional convenience mapping: ?ttl=60 sets 1-hour write multiplier when write is not explicitly passed.
  const writeRaw = params.get('write');
  const ttlRaw = params.get('ttl');
  if ((writeRaw === null || writeRaw.trim() === '') && ttlRaw !== null && ttlRaw.trim() !== '') {
    const ttl = Number(ttlRaw);
    if (Number.isFinite(ttl) && ttl > 0) {
      hasParams = true;
      values.write = ttl >= 60 ? 2 : 1.25;
    }
  }

  return { values, hasParams };
}

export function serializeCalculatorParams(values: CacheInputs): string {
  const params = new URLSearchParams();
  for (const key of CALCULATOR_PARAM_KEYS) {
    params.set(key, String(clampCalculatorField(key, values[key], 0)));
  }
  return params.toString();
}
