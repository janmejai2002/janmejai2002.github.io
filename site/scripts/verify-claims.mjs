/**
 * Independent verification pass for the AI Deployment Claims Tracker (/tracker/).
 *
 *   node --experimental-strip-types --no-warnings site/scripts/verify-claims.mjs --dry-run
 *   node --experimental-strip-types --no-warnings site/scripts/verify-claims.mjs --limit=5 --dry-run
 *   node --experimental-strip-types --no-warnings site/scripts/verify-claims.mjs --only=gitlab-duo-crr-walked-back
 *   node --experimental-strip-types --no-warnings site/scripts/verify-claims.mjs
 *
 * Dependency-free ESM script for unattended CI and local runs. Imports CLAIMS
 * directly from site/src/data/agent-tracker.ts (read-only), asks Gemini with
 * google_search grounding whether each claim and its numbers still match the
 * cited primary source(s), and writes a dated report to
 * docs/tracker-verification/<YYYY-MM-DD>.json. Never edits agent-tracker.ts.
 */
import { existsSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLAIMS, CLAIM_STATUSES } from '../src/data/agent-tracker.ts';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const SITE_DIR = resolve(SCRIPT_DIR, '..');
const REPO_ROOT = resolve(SITE_DIR, '..');

export const DEFAULT_OUTPUT_DIR = resolve(REPO_ROOT, 'docs', 'tracker-verification');
export const DEFAULT_MODEL = 'gemini-3.8-flash';
export const DEFAULT_DELAY_MS = 4000;
export const MAX_CLAIMS_WITHOUT_ALLOW_LARGE = 60;
export const VALID_VERDICTS = ['supported', 'drifted', 'unverifiable', 'source_missing'];

export const STATUS_CRITERIA = {
  holds: {
    rowMeaning:
      'Our tracker marks this row "holds": the primary source supports the circulating claim and its figures as stated.',
    confirmsTrue:
      'the primary source explicitly states the figure(s) and claim as we state them.',
    confirmsFalse:
      'the primary source contradicts the claim or reports materially different figures.',
  },
  partly: {
    rowMeaning:
      'Our tracker marks this row "partly": the source supports the direction or core mechanism, but not the full magnitude, scope, or causal attribution.',
    confirmsTrue:
      'the source supports the direction or mechanism but not the full magnitude, scope, or unconditional attribution.',
    confirmsFalse:
      'the source either fully supports the circulating claim without caveat or fully refutes even the direction.',
  },
  'walked back': {
    rowMeaning:
      'Our tracker marks this row "walked back": the claimant or primary filing retracted or revised the circulating figure as described in our tracker note.',
    confirmsTrue:
      'the primary source shows the retraction, correction, or revision we describe.',
    confirmsFalse:
      'the primary source still stands by the original unrevised figure with no retraction/revision, or contradicts the revision we describe.',
  },
  unsupported: {
    rowMeaning:
      'Our tracker marks this row "unsupported": the primary source does NOT state or substantiate the circulating figure or causal claim.',
    confirmsTrue:
      'the primary source indeed does not state the circulating figure or causal claim.',
    confirmsFalse:
      'the primary source actually does explicitly state and substantiate the circulating figure or causal claim.',
  },
  'mechanism open': {
    rowMeaning:
      'Our tracker marks this row "mechanism open": the mechanism is documented publicly, but the headline number or evaluation is not public/verifiable.',
    confirmsTrue:
      'the mechanism is documented in retrieved sources while the headline number/evaluation remains non-public or unverified.',
    confirmsFalse:
      'the public source now publishes and verifies the full headline number/evaluation, or the mechanism itself is absent/refuted.',
  },
};

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';
const GOOGLE_REDIRECT_RE = /^https:\/\/vertexaisearch\.cloud\.google\.com\/grounding-api-redirect\//i;

export const SYSTEM_INSTRUCTION = [
  'You are auditing an AI deployment tracker row against primary sources using Google Search.',
  'Use google_search to retrieve the cited source pages before answering.',
  'Answer ONLY from retrieved pages—never rely on memory or unretrieved knowledge.',
  'Each tracker row has a status ("holds", "partly", "walked back", "unsupported", or "mechanism open") defining what our row asserts about the primary source.',
  'Evaluate `confirms` strictly against the status-specific rule in the prompt—do NOT assume every row asserts the circulating headline figure.',
  'Quote the exact sentence from the retrieved source that you rely on.',
  'If the retrieved pages do not let you verify the rule, or if the cited primary source URLs are dead, 404, or unreachable, set `confirms` to "unclear" rather than guessing.',
  'Return ONLY a single JSON object (no markdown fences, no extra prose) matching:',
  '{"confirms": true | false | "unclear", "quote": "<exact verbatim sentence from the retrieved source>", "reason": "<one-sentence explanation>"}',
].join(' ');

export function redactSecrets(text, apiKey = '') {
  let out = String(text ?? '');
  const key = String(apiKey ?? '').trim();
  if (key) {
    out = out.split(key).join('[REDACTED]');
    const encoded = encodeURIComponent(key);
    if (encoded && encoded !== key) {
      out = out.split(encoded).join('[REDACTED]');
    }
  }
  out = out.replace(/([?&]?key=)[^&\s"'`<>]+/gi, '$1[REDACTED]');
  out = out.replace(/[A-Za-z0-9_-]{30,}/g, '[REDACTED]');
  return out;
}

export function parseArgs(argv, env = process.env) {
  let dryRun = false;
  let allowLarge = false;
  let cliLimit = null;
  let only = null;
  let cliModel = null;
  let cliDelayMs = null;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--allow-large') {
      allowLarge = true;
    } else if (arg.startsWith('--limit=')) {
      cliLimit = Number(arg.slice('--limit='.length));
    } else if (arg === '--limit') {
      if (i + 1 >= argv.length) throw new Error('--limit requires a value');
      cliLimit = Number(argv[++i]);
    } else if (arg.startsWith('--only=')) {
      only = arg.slice('--only='.length).trim();
      if (!only) throw new Error('--only must not be empty');
    } else if (arg === '--only') {
      if (i + 1 >= argv.length) throw new Error('--only requires a value');
      only = String(argv[++i]).trim();
      if (!only) throw new Error('--only must not be empty');
    } else if (arg.startsWith('--model=')) {
      cliModel = arg.slice('--model='.length).trim();
      if (!cliModel) throw new Error('--model must not be empty');
    } else if (arg === '--model') {
      if (i + 1 >= argv.length) throw new Error('--model requires a value');
      cliModel = String(argv[++i]).trim();
      if (!cliModel) throw new Error('--model must not be empty');
    } else if (arg.startsWith('--delay-ms=')) {
      const raw = arg.slice('--delay-ms='.length).trim();
      if (!raw) throw new Error('--delay-ms must not be empty');
      cliDelayMs = Number(raw);
    } else if (arg === '--delay-ms') {
      if (i + 1 >= argv.length) throw new Error('--delay-ms requires a value');
      const raw = String(argv[++i]).trim();
      if (!raw) throw new Error('--delay-ms must not be empty');
      cliDelayMs = Number(raw);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  let limit = cliLimit;
  if (limit === null) {
    const envLimitRaw = String(env?.VERIFY_CLAIMS_LIMIT ?? '').trim();
    if (envLimitRaw) {
      limit = Number(envLimitRaw);
    }
  }

  if (limit !== null && (!Number.isInteger(limit) || limit <= 0)) {
    throw new Error('limit must be a positive integer');
  }

  const delayMs = cliDelayMs !== null ? cliDelayMs : DEFAULT_DELAY_MS;
  if (!Number.isFinite(delayMs) || delayMs < 0) {
    throw new Error('delay-ms must be a non-negative number');
  }

  const model = cliModel || String(env?.GEO_PROBE_MODEL ?? '').trim() || DEFAULT_MODEL;
  const apiKey = String(env?.GEMINI_API_KEY ?? '').trim();

  return { dryRun, allowLarge, limit, only, delayMs, model, apiKey };
}

export function loadAndValidateClaims(claims = CLAIMS) {
  if (!Array.isArray(claims) || claims.length === 0) {
    throw new Error('CLAIMS list is empty or invalid');
  }

  const seenIds = new Set();
  const validated = [];

  for (let i = 0; i < claims.length; i += 1) {
    const c = claims[i];
    const id = String(c?.id ?? '').trim();
    const who = String(c?.who ?? '').trim();
    const claimText = String(c?.claim ?? '').trim();
    const status = String(c?.status ?? '').trim();
    const article = String(c?.article ?? '').trim();
    const verdict = String(c?.verdict ?? '').trim();
    const evidence = String(c?.evidence ?? '').trim();

    if (!id || !who || !claimText || !status || !article) {
      throw new Error(`Claim at index ${i} (${id || 'unknown'}): missing required id, who, claim, status, or article`);
    }
    if (!CLAIM_STATUSES.includes(status)) {
      throw new Error(`Claim "${id}": invalid status "${status}" (expected one of: ${CLAIM_STATUSES.join(', ')})`);
    }
    if (seenIds.has(id)) {
      throw new Error(`Duplicate claim id "${id}"`);
    }
    seenIds.add(id);

    if (!Array.isArray(c.sources) || c.sources.length === 0) {
      throw new Error(`Claim "${id}": must have at least one source`);
    }

    const sources = [];
    for (let j = 0; j < c.sources.length; j += 1) {
      const entry = c.sources[j];
      if (!Array.isArray(entry) || entry.length < 2) {
        throw new Error(`Claim "${id}" source[${j}]: expected [label, url] pair`);
      }
      const label = String(entry[0] ?? '').trim();
      const url = String(entry[1] ?? '').trim();
      if (!label || !url) {
        throw new Error(`Claim "${id}" source[${j}]: label and url must be non-empty`);
      }
      let parsed;
      try {
        parsed = new URL(url);
      } catch {
        throw new Error(`Claim "${id}" source[${j}]: invalid URL "${url}"`);
      }
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        throw new Error(`Claim "${id}" source[${j}]: unsupported protocol "${parsed.protocol}"`);
      }
      sources.push([label, url]);
    }

    validated.push({
      id,
      who,
      claim: claimText,
      status,
      ...(verdict ? { verdict } : {}),
      ...(evidence ? { evidence } : {}),
      article,
      sources,
    });
  }

  return validated;
}

export function selectClaims(claims, { only = null, limit = null } = {}) {
  let selected = claims;
  if (only) {
    selected = claims.filter((c) => c.id === only);
    if (selected.length === 0) {
      throw new Error(`Claim id not found: "${only}"`);
    }
  }
  if (limit !== null) {
    selected = selected.slice(0, limit);
  }
  return selected;
}

export function formatSummaryTable(claims) {
  const headers = { id: 'id', who: 'who', sources: 'sources' };
  const rows = claims.map((c) => ({
    id: c.id,
    who: c.who,
    sources: String(c.sources.length),
  }));

  const widths = {
    id: Math.max(headers.id.length, ...rows.map((r) => r.id.length)),
    who: Math.max(headers.who.length, ...rows.map((r) => r.who.length)),
    sources: Math.max(headers.sources.length, ...rows.map((r) => r.sources.length)),
  };

  const formatRow = (r) =>
    [
      r.id.padEnd(widths.id),
      r.who.padEnd(widths.who),
      r.sources.padStart(widths.sources),
    ].join(' | ');

  const divider = [
    '-'.repeat(widths.id),
    '-'.repeat(widths.who),
    '-'.repeat(widths.sources),
  ].join('-+-');

  const lines = [formatRow(headers), divider];
  for (const r of rows) {
    lines.push(formatRow(r));
  }
  return lines.join('\n');
}

export function buildClaimPrompt(claim) {
  const criteria = STATUS_CRITERIA[claim.status];
  if (!criteria) {
    throw new Error(`Unsupported claim status: "${claim.status}"`);
  }

  const sourcesBlock = claim.sources
    .map(([label, url]) => `- ${label}: ${url}`)
    .join('\n');

  const lines = [
    `Claim ID: ${claim.id}`,
    `Claimant: ${claim.who}`,
    `Context article slug: ${claim.article}`,
    `Circulating claim: ${claim.claim}`,
    `Tracker status: ${claim.status}`,
  ];

  if (claim.verdict) {
    lines.push(`Tracker verdict summary: ${claim.verdict}`);
  }
  if (claim.evidence) {
    lines.push(`Tracker evidence note: ${claim.evidence}`);
  }

  lines.push(
    'Primary / cited sources:',
    sourcesBlock,
    '',
    `What our row claims: ${criteria.rowMeaning}`,
    `Question: Given status "${claim.status}", does the retrieved primary source confirm our tracker row?`,
    `- Set "confirms": true if ${criteria.confirmsTrue}`,
    `- Set "confirms": false if ${criteria.confirmsFalse}`,
    '- Set "confirms": "unclear" if the retrieved pages do not contain enough evidence or the cited primary source is unreachable.',
    '',
    'Respond strictly with a single JSON object (no markdown fences, no extra text):',
    '{"confirms": true | false | "unclear", "quote": "<exact verbatim sentence from the retrieved source you rely on>", "reason": "<one-sentence explanation>"}',
  );

  return lines.join('\n');
}

function cleanSingleLine(text, maxLen = 280) {
  const normalized = String(text ?? '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen - 3)}...`;
}

function parseJsonObject(text) {
  const raw = String(text ?? '').trim();
  if (!raw) return null;

  const stripped = raw
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  const tryParse = (candidate) => {
    try {
      const parsed = JSON.parse(candidate);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
    } catch {
      return null;
    }
  };

  const direct = tryParse(stripped);
  if (direct) return direct;

  const firstBrace = stripped.indexOf('{');
  const lastBrace = stripped.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return tryParse(stripped.slice(firstBrace, lastBrace + 1));
  }
  return null;
}

/**
 * Map a tracker row's `status` and model JSON answer `{ confirms, quote, reason }`
 * to `'supported' | 'drifted' | 'unverifiable'`.
 * `'unclear'` or a missing/blank quote yields `'unverifiable'`.
 */
export function classifyVerdict(status, modelAnswer) {
  if (!CLAIM_STATUSES.includes(status)) {
    return 'unverifiable';
  }

  const parsed = typeof modelAnswer === 'string' ? parseJsonObject(modelAnswer) : modelAnswer;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return 'unverifiable';
  }

  const quote = typeof parsed.quote === 'string' ? parsed.quote.trim() : '';
  if (!quote) {
    return 'unverifiable';
  }

  if (parsed.confirms === true) {
    return 'supported';
  }
  if (parsed.confirms === false) {
    return 'drifted';
  }
  return 'unverifiable';
}

export function parseVerificationReply(answerText, status = 'holds') {
  const raw = String(answerText ?? '').trim();
  if (!raw) {
    return {
      verdict: 'unverifiable',
      evidence: 'empty response from model',
    };
  }

  const parsed = parseJsonObject(raw);
  if (!parsed) {
    return {
      verdict: 'unverifiable',
      evidence: cleanSingleLine(`unparseable non-JSON reply: ${raw}`),
    };
  }

  let confirms = parsed.confirms;
  if (typeof confirms === 'string') {
    const normalized = confirms.trim().toLowerCase();
    if (normalized === 'true') confirms = true;
    else if (normalized === 'false') confirms = false;
    else if (normalized === 'unclear') confirms = 'unclear';
  }

  const quote = typeof parsed.quote === 'string' ? parsed.quote.trim() : '';
  const reason = typeof parsed.reason === 'string' ? parsed.reason.trim() : '';
  const verdict = classifyVerdict(status, { confirms, quote, reason });

  let evidence = '';
  if (quote && reason) {
    evidence = cleanSingleLine(`"${quote}" — ${reason}`);
  } else if (quote) {
    evidence = cleanSingleLine(`"${quote}"`);
  } else if (reason) {
    evidence = cleanSingleLine(`(missing quote) ${reason}`);
  } else {
    evidence = 'missing quote and reason in model JSON';
  }

  return { verdict, evidence };
}

export function isGoogleRedirect(uri) {
  return GOOGLE_REDIRECT_RE.test(String(uri ?? ''));
}

export async function followRedirect(uri, fetchImpl = fetch, timeoutMs = 5000) {
  let current = uri;
  for (let hop = 0; hop < 4; hop += 1) {
    let res;
    try {
      res = await fetchImpl(current, {
        method: 'GET',
        redirect: 'manual',
        signal: typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(timeoutMs) : undefined,
      });
    } catch {
      return null;
    }
    const location = res?.headers?.get?.('location');
    if (res && res.status >= 300 && res.status < 400 && location) {
      try {
        current = new URL(location, current).toString();
      } catch {
        return null;
      }
      if (!isGoogleRedirect(current)) return current;
      continue;
    }
    return isGoogleRedirect(current) ? null : current;
  }
  return null;
}

export function extractGroundingHosts(responseJson) {
  const chunks = Array.isArray(responseJson?.candidates?.[0]?.groundingMetadata?.groundingChunks)
    ? responseJson.candidates[0].groundingMetadata.groundingChunks
    : [];

  const hosts = [];
  const seen = new Set();
  for (const chunk of chunks) {
    const uri = String(chunk?.web?.uri ?? '').trim();
    if (!uri) continue;
    let host = '';
    try {
      host = new URL(uri).hostname.toLowerCase();
    } catch {
      continue;
    }
    if (host && !seen.has(host)) {
      seen.add(host);
      hosts.push(host);
    }
  }
  return hosts;
}

export function extractClaimResult(responseJson, claim, dateStr) {
  const candidate = responseJson?.candidates?.[0] ?? {};
  const parts = Array.isArray(candidate?.content?.parts) ? candidate.content.parts : [];
  const answerText = parts.map((p) => String(p?.text ?? '')).join('').trim();

  const { verdict, evidence } = parseVerificationReply(answerText, claim.status);
  const groundingHosts = extractGroundingHosts(responseJson);
  const sourcesChecked = claim.sources.map(([, url]) => url);

  return {
    id: claim.id,
    who: claim.who,
    verdict,
    evidence,
    checked_at: dateStr,
    sources_checked: sourcesChecked,
    grounding_hosts: groundingHosts,
  };
}

export function classifyApiFailure(status, bodyText) {
  const body = String(bodyText ?? '');
  const isQuotaText = /quota|rate.?limit|resource.?exhausted|too many requests/i.test(body);
  const isRetiredModel = /no longer available|not found|unsupported model|not supported/i.test(body);
  if (status === 429 || (status === 403 && isQuotaText)) {
    return 'quota';
  }
  if (status === 404 || isRetiredModel) {
    return 'fatal';
  }
  if (status === 400 || status === 401 || status === 403) {
    return 'auth';
  }
  return 'transient';
}

export function buildSafeEndpointLabel(model) {
  return `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`;
}

function buildGeminiEndpoint(model, apiKey) {
  return `${buildSafeEndpointLabel(model)}?key=${encodeURIComponent(apiKey)}`;
}

function defaultSleep(ms) {
  return new Promise((resolvePromise) => setTimeout(resolvePromise, ms));
}

export function summarizeVerdicts(results) {
  const counts = {
    supported: 0,
    drifted: 0,
    unverifiable: 0,
    source_missing: 0,
  };
  for (const r of results) {
    if (Object.prototype.hasOwnProperty.call(counts, r.verdict)) {
      counts[r.verdict] += 1;
    }
  }
  return counts;
}

export async function run(
  argv = process.argv.slice(2),
  env = process.env,
  fetchImpl = fetch,
  options = {},
) {
  const rawClaims = options.claims ?? CLAIMS;
  const outputDir = options.outputDir ?? DEFAULT_OUTPUT_DIR;
  const sleepImpl = options.sleepImpl ?? defaultSleep;
  const now = options.now ?? new Date();

  const { dryRun, allowLarge, limit, only, delayMs, model, apiKey } = parseArgs(argv, env);

  const allClaims = loadAndValidateClaims(rawClaims);
  const planned = selectClaims(allClaims, { only, limit });

  const dateStr = now.toISOString().slice(0, 10);
  const outputPath = resolve(outputDir, `${dateStr}.json`);
  const endpointLabel = buildSafeEndpointLabel(model);
  const keyStatus = apiKey ? `set (${apiKey.length} chars)` : 'not set';

  if (dryRun) {
    console.log(formatSummaryTable(planned));
    console.log('');
    console.log('Tracker Verification Plan (dry-run, no network calls):');
    console.log(`  Model: ${model}`);
    console.log(`  GEMINI_API_KEY: ${keyStatus}`);
    console.log(`  Endpoint: POST ${endpointLabel}`);
    console.log(`  Claims: ${planned.length} of ${allClaims.length} validated`);
    console.log(`  Estimated requests: ${planned.length}`);
    console.log(`  Cost guard limit (without --allow-large): ${MAX_CLAIMS_WITHOUT_ALLOW_LARGE}`);
    console.log(`  Delay between requests: ${delayMs} ms`);
    console.log(`  Output JSON: ${outputPath}`);
    return {
      dryRun: true,
      model,
      totalClaims: allClaims.length,
      plannedClaims: planned.length,
      estimatedRequests: planned.length,
      delayMs,
      hasApiKey: Boolean(apiKey),
      apiKeyLength: apiKey.length,
      outputPath,
      claims: planned,
    };
  }

  if (planned.length > MAX_CLAIMS_WITHOUT_ALLOW_LARGE && !allowLarge) {
    throw new Error(
      `Cost guard: refusing to run ${planned.length} claims (max ${MAX_CLAIMS_WITHOUT_ALLOW_LARGE} without --allow-large).`,
    );
  }

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set.');
  }

  console.log(
    `Starting tracker verification: planned=${planned.length}, estimated_requests=${planned.length}, model=${model}, delay_ms=${delayMs}`,
  );

  const resolvedChunkCache = new Map();
  const resolveChunks = async (data) => {
    const chunks = data?.candidates?.[0]?.groundingMetadata?.groundingChunks;
    if (!Array.isArray(chunks)) return;
    for (const chunk of chunks) {
      const uri = String(chunk?.web?.uri ?? '');
      if (!uri || !isGoogleRedirect(uri)) continue;
      if (resolvedChunkCache.has(uri)) {
        chunk.web.uri = resolvedChunkCache.get(uri);
        continue;
      }
      const resolved = await followRedirect(uri, fetchImpl);
      if (resolved) {
        resolvedChunkCache.set(uri, resolved);
        chunk.web.uri = resolved;
      }
    }
  };

  const endpoint = buildGeminiEndpoint(model, apiKey);
  const results = [];
  let quotaErrors = 0;
  let transientErrors = 0;

  for (let i = 0; i < planned.length; i += 1) {
    const claim = planned[i];
    if (i > 0 && delayMs > 0) {
      await sleepImpl(delayMs);
    }

    let res;
    let text;
    try {
      res = await fetchImpl(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: buildClaimPrompt(claim) }] }],
          systemInstruction: {
            parts: [{ text: SYSTEM_INSTRUCTION }],
          },
          tools: [{ google_search: {} }],
        }),
      });
      text = await res.text();
    } catch (err) {
      const msg = redactSecrets(err instanceof Error ? err.message : String(err), apiKey);
      console.warn(`[${claim.id}] Request error (skipping): ${msg}`);
      transientErrors += 1;
      continue;
    }

    if (!res.ok) {
      const snippet = redactSecrets(text, apiKey).replace(/\s+/g, ' ').trim().slice(0, 240);
      const kind = classifyApiFailure(res.status, text);
      if (kind === 'auth' || kind === 'fatal') {
        throw new Error(
          `Gemini API request failed with HTTP ${res.status}: ${snippet || '(empty body)'}`,
        );
      }
      if (kind === 'quota') {
        console.warn(
          `[${claim.id}] Quota/rate-limit error HTTP ${res.status} (skipping): ${snippet || '(empty body)'}`,
        );
        quotaErrors += 1;
        continue;
      }
      console.warn(
        `[${claim.id}] Transient API error HTTP ${res.status} (skipping): ${snippet || '(empty body)'}`,
      );
      transientErrors += 1;
      continue;
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      console.warn(`[${claim.id}] Invalid JSON response from Gemini API (skipping)`);
      transientErrors += 1;
      continue;
    }

    await resolveChunks(data);
    const result = extractClaimResult(data, claim, dateStr);
    results.push(result);
    console.log(`[${claim.id}] verdict=${result.verdict} (${result.evidence})`);
  }

  if (results.length === 0) {
    throw new Error(
      `Tracker verification checked zero claims for model "${model}" (quota_errors=${quotaErrors}, transient_errors=${transientErrors}).`,
    );
  }

  const counts = summarizeVerdicts(results);
  const report = {
    generated: now.toISOString(),
    model,
    total: results.length,
    counts,
    claims: results,
  };

  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

  console.log(
    `Tracker verification complete: total=${report.total}, supported=${counts.supported}, drifted=${counts.drifted}, unverifiable=${counts.unverifiable}, source_missing=${counts.source_missing}, quota_errors=${quotaErrors}, transient_errors=${transientErrors}`,
  );
  console.log(`Wrote report: ${outputPath}`);

  return {
    dryRun: false,
    model,
    date: dateStr,
    outputPath,
    plannedClaims: planned.length,
    total: report.total,
    counts,
    quotaErrors,
    transientErrors,
    report,
  };
}

const isMain =
  Boolean(process.argv[1]) &&
  existsSync(process.argv[1]) &&
  realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));

if (isMain) {
  run().catch((err) => {
    const rawMsg = err instanceof Error ? err.message : String(err);
    console.error(redactSecrets(rawMsg, process.env.GEMINI_API_KEY));
    process.exit(1);
  });
}
