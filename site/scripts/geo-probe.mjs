/**
 * Weekly Generative Engine Optimization (GEO) citation probe using Gemini with
 * Google Search grounding.
 *
 *   node site/scripts/geo-probe.mjs --dry-run
 *   node site/scripts/geo-probe.mjs --limit=5 --dry-run
 *   node site/scripts/geo-probe.mjs
 *
 * Dependency-free ESM script for unattended CI and local runs. Validates the
 * frozen benchmark prompt set in docs/geo-benchmark-prompts.csv, queries the
 * Gemini generateContent API with google_search grounding sequentially, and
 * appends one row per prompt to docs/geo-citations.csv.
 */
import { appendFileSync, existsSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const SITE_DIR = resolve(SCRIPT_DIR, '..');
const REPO_ROOT = resolve(SITE_DIR, '..');

export const DEFAULT_PROMPTS_PATH = resolve(REPO_ROOT, 'docs', 'geo-benchmark-prompts.csv');
export const DEFAULT_CITATIONS_PATH = resolve(REPO_ROOT, 'docs', 'geo-citations.csv');
export const DEFAULT_BLOG_DIR = resolve(SITE_DIR, 'src', 'content', 'blog');

export const DEFAULT_MODEL = 'gemini-3.8-flash';
export const DEFAULT_DELAY_MS = 4000;
export const ENGINE_NAME = 'gemini-search';
export const PROBE_MODE = 'grounded';
export const SITE_HOSTS = new Set(['janmejai.in', 'www.janmejai.in']);
export const KNOWN_ROUTES = new Set(['tracker', 'inference']);
export const PROMPTS_HEADER = ['prompt_id', 'track', 'slug', 'target_url', 'prompt_text'];
export const CITATIONS_HEADER = [
  'date',
  'prompt_id',
  'engine',
  'mode',
  'cited_domain',
  'cited_url',
  'citation_rank',
  'matches_tldr',
  'notes',
];

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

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
  let cliLimit = null;
  let listModels = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--list-models') {
      listModels = true;
    } else if (arg.startsWith('--limit=')) {
      cliLimit = Number(arg.slice('--limit='.length));
    } else if (arg === '--limit') {
      if (i + 1 >= argv.length) throw new Error('--limit requires a value');
      cliLimit = Number(argv[++i]);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  let limit = cliLimit;
  if (limit === null) {
    const envLimitRaw = String(env?.GEO_PROBE_LIMIT ?? '').trim();
    if (envLimitRaw) {
      limit = Number(envLimitRaw);
    }
  }

  if (limit !== null && (!Number.isInteger(limit) || limit <= 0)) {
    throw new Error('limit must be a positive integer');
  }

  const delayRaw = String(env?.GEO_PROBE_DELAY_MS ?? '').trim();
  const delayMs = delayRaw === '' ? DEFAULT_DELAY_MS : Number(delayRaw);
  if (!Number.isFinite(delayMs) || delayMs < 0) {
    throw new Error('GEO_PROBE_DELAY_MS must be a non-negative number');
  }

  const model = String(env?.GEO_PROBE_MODEL ?? '').trim() || DEFAULT_MODEL;
  const apiKey = String(env?.GEMINI_API_KEY ?? '').trim();

  return { dryRun, listModels, limit, delayMs, model, apiKey };
}

export function parseCsv(text) {
  const input = String(text ?? '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];

    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      if (field.length > 0) {
        throw new Error('Malformed CSV: unexpected quote inside unquoted field');
      }
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (input[i + 1] === '\n') i += 1;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (inQuotes) {
    throw new Error('Malformed CSV: unterminated quoted field');
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  while (
    rows.length > 0 &&
    rows[rows.length - 1].length === 1 &&
    rows[rows.length - 1][0] === ''
  ) {
    rows.pop();
  }

  return rows;
}

export function formatCsvRow(fields) {
  return fields
    .map((value) => {
      const cleaned = String(value ?? '').replace(/[\r\n]+/g, ' ');
      if (/[",]/.test(cleaned)) {
        return `"${cleaned.replace(/"/g, '""')}"`;
      }
      return cleaned;
    })
    .join(',');
}

function cleanNotes(text, maxLen = 160) {
  const normalized = String(text ?? '')
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen - 3)}...`;
}

export function loadAndValidatePrompts(
  promptsPath = DEFAULT_PROMPTS_PATH,
  blogDir = DEFAULT_BLOG_DIR,
) {
  if (!existsSync(promptsPath)) {
    throw new Error(`Missing benchmark prompts CSV: ${promptsPath}`);
  }

  const raw = readFileSync(promptsPath, 'utf8');
  const rows = parseCsv(raw);
  if (rows.length === 0) {
    throw new Error(`Benchmark prompts CSV is empty: ${promptsPath}`);
  }

  const header = rows[0];
  if (
    header.length !== PROMPTS_HEADER.length ||
    header.some((col, idx) => col !== PROMPTS_HEADER[idx])
  ) {
    throw new Error(
      `Invalid prompts CSV header: expected "${PROMPTS_HEADER.join(',')}", got "${header.join(',')}"`,
    );
  }

  const dataRows = rows.slice(1);
  if (dataRows.length < 25) {
    throw new Error(
      `Benchmark prompts CSV must have at least 25 rows, found ${dataRows.length}`,
    );
  }

  const seenIds = new Set();
  const prompts = [];

  for (let i = 0; i < dataRows.length; i += 1) {
    const cols = dataRows[i];
    const lineNum = i + 2;
    if (cols.length !== PROMPTS_HEADER.length) {
      throw new Error(
        `Row ${lineNum}: expected ${PROMPTS_HEADER.length} columns, found ${cols.length}`,
      );
    }

    const [promptId, track, slug, targetUrl, promptText] = cols.map((c) => c.trim());
    if (!promptId || !track || !slug || !targetUrl || !promptText) {
      throw new Error(`Row ${lineNum}: all columns must be non-empty`);
    }

    if (seenIds.has(promptId)) {
      throw new Error(`Duplicate prompt_id "${promptId}" at row ${lineNum}`);
    }
    seenIds.add(promptId);

    let parsedUrl;
    try {
      parsedUrl = new URL(targetUrl);
    } catch {
      throw new Error(`Row ${lineNum} (${promptId}): invalid target_url "${targetUrl}"`);
    }

    if (!SITE_HOSTS.has(parsedUrl.hostname.toLowerCase())) {
      throw new Error(
        `Row ${lineNum} (${promptId}): unexpected host "${parsedUrl.hostname}" in target_url`,
      );
    }

    if (KNOWN_ROUTES.has(slug)) {
      const expectedPath = `/${slug}/`;
      if (parsedUrl.pathname !== expectedPath && parsedUrl.pathname !== `/${slug}`) {
        throw new Error(
          `Row ${lineNum} (${promptId}): target_url path "${parsedUrl.pathname}" does not match route "${expectedPath}"`,
        );
      }
    } else {
      const match = parsedUrl.pathname.match(/^\/blog\/([^/]+)\/?$/);
      if (!match || match[1] !== slug) {
        throw new Error(
          `Row ${lineNum} (${promptId}): target_url path "${parsedUrl.pathname}" does not match blog slug "${slug}"`,
        );
      }
      const postFile = resolve(blogDir, `${slug}.md`);
      if (!existsSync(postFile)) {
        throw new Error(
          `Row ${lineNum} (${promptId}): blog post file not found for slug "${slug}" (${postFile})`,
        );
      }
    }

    prompts.push({
      prompt_id: promptId,
      track,
      slug,
      target_url: targetUrl,
      prompt_text: promptText,
    });
  }

  return prompts;
}

export function validateCitationsFile(citationsPath = DEFAULT_CITATIONS_PATH) {
  if (!existsSync(citationsPath)) {
    throw new Error(`Missing citations CSV: ${citationsPath}`);
  }
  const raw = readFileSync(citationsPath, 'utf8');
  const rows = parseCsv(raw);
  if (rows.length === 0) {
    throw new Error(`Citations CSV is empty (missing header): ${citationsPath}`);
  }
  const header = rows[0];
  if (
    header.length !== CITATIONS_HEADER.length ||
    header.some((col, idx) => col !== CITATIONS_HEADER[idx])
  ) {
    throw new Error(
      `Invalid citations CSV header: expected "${CITATIONS_HEADER.join(',')}", got "${header.join(',')}"`,
    );
  }
  return { raw, rowCount: rows.length - 1 };
}

export function formatSummaryTable(prompts) {
  const headers = { id: 'id', track: 'track', slug: 'slug' };
  const widths = {
    id: Math.max(headers.id.length, ...prompts.map((p) => p.prompt_id.length)),
    track: Math.max(headers.track.length, ...prompts.map((p) => p.track.length)),
    slug: Math.max(headers.slug.length, ...prompts.map((p) => p.slug.length)),
  };

  const formatRow = (r) =>
    [
      r.id.padEnd(widths.id),
      r.track.padEnd(widths.track),
      r.slug.padEnd(widths.slug),
    ].join(' | ');

  const divider = [
    '-'.repeat(widths.id),
    '-'.repeat(widths.track),
    '-'.repeat(widths.slug),
  ].join('-+-');

  const lines = [formatRow(headers), divider];
  for (const p of prompts) {
    lines.push(formatRow({ id: p.prompt_id, track: p.track, slug: p.slug }));
  }
  return lines.join('\n');
}

export function doesUrlMatchSlug(citedUrl, slug) {
  let pathname;
  try {
    pathname = new URL(citedUrl).pathname.toLowerCase();
  } catch {
    return false;
  }
  const normSlug = String(slug ?? '').trim().toLowerCase();
  if (!normSlug) return false;
  if (KNOWN_ROUTES.has(normSlug)) {
    return pathname === `/${normSlug}` || pathname.startsWith(`/${normSlug}/`);
  }
  return pathname.includes(normSlug);
}

const GOOGLE_REDIRECT_RE = /^https:\/\/vertexaisearch\.cloud\.google\.com\/grounding-api-redirect\//i;

/** Google wraps grounding citations in its own redirector; the real host is behind it. */
export function isGoogleRedirect(uri) {
  return GOOGLE_REDIRECT_RE.test(String(uri ?? ''));
}

/**
 * Follow a vertexaisearch redirect to the publisher URL. Many of these answer a
 * HEAD with the final 200 and no usable Location, so a manual redirect walk is
 * used and any failure simply leaves the wrapper in place.
 */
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
    // A 200 from the wrapper: the response body is an interstitial, not the page.
    return isGoogleRedirect(current) ? null : current;
  }
  return null;
}

export function extractCitation(responseJson, promptRow, dateStr) {
  const candidate = responseJson?.candidates?.[0] ?? {};
  const parts = Array.isArray(candidate?.content?.parts) ? candidate.content.parts : [];
  const answerText = parts.map((p) => String(p?.text ?? '')).join('').trim();
  const chunks = Array.isArray(candidate?.groundingMetadata?.groundingChunks)
    ? candidate.groundingMetadata.groundingChunks
    : [];

  let matched = null;
  const domainCounts = new Map();

  for (let i = 0; i < chunks.length; i += 1) {
    const uri = String(chunks[i]?.web?.uri ?? '').trim();
    const title = String(chunks[i]?.web?.title ?? '').trim();
    if (!uri) continue;

    let host = '';
    try {
      host = new URL(uri).hostname.toLowerCase();
    } catch {
      continue;
    }

    domainCounts.set(host, (domainCounts.get(host) ?? 0) + 1);

    if (!matched && SITE_HOSTS.has(host)) {
      matched = {
        citedDomain: host,
        citedUrl: uri,
        citationRank: String(i + 1),
        matchesTldr: doesUrlMatchSlug(uri, promptRow.slug) ? 'true' : 'false',
        notes: cleanNotes(title || 'cited'),
      };
    }
  }

  if (matched) {
    return {
      cited: true,
      fields: [
        dateStr,
        promptRow.prompt_id,
        ENGINE_NAME,
        PROBE_MODE,
        matched.citedDomain,
        matched.citedUrl,
        matched.citationRank,
        matched.matchesTldr,
        matched.notes,
      ],
    };
  }

  let notes;
  if (domainCounts.size > 0) {
    const rankedDomains = [...domainCounts.entries()].sort((a, b) => b[1] - a[1]);
    const [topDomain, topCount] = rankedDomains[0];
    const others = rankedDomains
      .slice(1, 4)
      .map(([d]) => d)
      .join(', ');
    const summary = others
      ? `top domain: ${topDomain} (${topCount}/${chunks.length}); also: ${others}`
      : `top domain: ${topDomain} (${topCount}/${chunks.length})`;
    notes = cleanNotes(summary);
  } else {
    notes = cleanNotes(
      answerText
        ? 'no grounding chunks returned'
        : 'empty response and no grounding chunks',
    );
  }

  return {
    cited: false,
    fields: [
      dateStr,
      promptRow.prompt_id,
      ENGINE_NAME,
      PROBE_MODE,
      '',
      '',
      '',
      '',
      notes,
    ],
  };
}

export function classifyApiFailure(status, bodyText) {
  const body = String(bodyText ?? '');
  const isQuotaText = /quota|rate.?limit|resource.?exhausted|too many requests/i.test(body);
  const isRetiredModel = /no longer available|not found|unsupported model|not supported/i.test(body);
  if (status === 429 || (status === 403 && isQuotaText)) {
    return 'quota';
  }
  // A retired model name or a wrong endpoint is a configuration bug: fail the run
  // loudly instead of recording zero rows and calling it a quiet week.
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

export async function run(
  argv = process.argv.slice(2),
  env = process.env,
  fetchImpl = fetch,
  options = {},
) {
  const promptsPath = options.promptsPath ?? DEFAULT_PROMPTS_PATH;
  const citationsPath = options.citationsPath ?? DEFAULT_CITATIONS_PATH;
  const blogDir = options.blogDir ?? DEFAULT_BLOG_DIR;
  const sleepImpl = options.sleepImpl ?? defaultSleep;
  const now = options.now ?? new Date();

  const { dryRun, listModels, limit, delayMs, model, apiKey } = parseArgs(argv, env);

  // --list-models: report which models this key can actually call with generateContent.
  // Never prints the key.
  if (listModels) {
    if (!apiKey) throw new Error('GEMINI_API_KEY is not set.');
    const res = await fetchImpl(`${GEMINI_API_BASE}?key=${encodeURIComponent(apiKey)}`);
    const text = await res.text();
    if (!res.ok) {
      throw new Error(
        `Model listing failed with HTTP ${res.status}: ${redactSecrets(text, apiKey).slice(0, 240)}`,
      );
    }
    const data = JSON.parse(text);
    const rows = (data.models ?? [])
      .filter((m) => (m.supportedGenerationMethods ?? []).includes('generateContent'))
      .map((m) => String(m.name ?? '').replace(/^models\//, ''));
    console.log(`Models callable with generateContent (${rows.length}):`);
    for (const row of rows) console.log(`  ${row}`);
    console.log(`  default: ${model}`);
    return { listModels: true, models: rows, defaultModel: model };
  }

  const prompts = loadAndValidatePrompts(promptsPath, blogDir);
  validateCitationsFile(citationsPath);

  const planned = limit ? prompts.slice(0, limit) : prompts;
  const endpointLabel = buildSafeEndpointLabel(model);
  const keyStatus = apiKey ? `set (${apiKey.length} chars)` : 'not set';

  if (dryRun) {
    console.log(formatSummaryTable(planned));
    console.log('');
    console.log('GEO Probe Plan (dry-run, no network calls):');
    console.log(`  Model: ${model}`);
    console.log(`  GEMINI_API_KEY: ${keyStatus}`);
    console.log(`  Endpoint: POST ${endpointLabel}`);
    console.log(`  Prompts: ${planned.length} of ${prompts.length} validated`);
    console.log(`  Delay between requests: ${delayMs} ms`);
    console.log(`  Output CSV: ${citationsPath}`);
    return {
      dryRun: true,
      model,
      totalPrompts: prompts.length,
      plannedPrompts: planned.length,
      delayMs,
      hasApiKey: Boolean(apiKey),
      apiKeyLength: apiKey.length,
      prompts: planned,
    };
  }

  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set.');
  }

  const existingRaw = readFileSync(citationsPath, 'utf8');
  if (existingRaw.length > 0 && !existingRaw.endsWith('\n')) {
    appendFileSync(citationsPath, '\n', 'utf8');
  }

  // Google wraps every grounding citation in a vertexaisearch redirect URL, so the
  // chunk's host is never the publisher's. Resolve the wrappers to their final URL
  // before matching, otherwise no citation can ever be attributed.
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

  const dateStr = now.toISOString().slice(0, 10);
  const endpoint = buildGeminiEndpoint(model, apiKey);

  let recorded = 0;
  let citedCount = 0;
  let quotaErrors = 0;
  let transientErrors = 0;

  for (let i = 0; i < planned.length; i += 1) {
    const prompt = planned[i];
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
          contents: [{ parts: [{ text: prompt.prompt_text }] }],
          // Without this the model often answers from memory and returns no
          // grounding chunks at all, which reads as "not cited" when nothing was
          // actually retrieved. Force a search before answering.
          systemInstruction: {
            parts: [
              {
                text: 'Search the web before answering. Base every factual claim on a retrieved source and prefer primary sources over summaries.',
              },
            ],
          },
          tools: [{ google_search: {} }],
        }),
      });
      text = await res.text();
    } catch (err) {
      const msg = redactSecrets(err instanceof Error ? err.message : String(err), apiKey);
      console.warn(`[${prompt.prompt_id}] Request error (skipping): ${msg}`);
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
          `[${prompt.prompt_id}] Quota/rate-limit error HTTP ${res.status} (skipping): ${snippet || '(empty body)'}`,
        );
        quotaErrors += 1;
        continue;
      }
      console.warn(
        `[${prompt.prompt_id}] Transient API error HTTP ${res.status} (skipping): ${snippet || '(empty body)'}`,
      );
      transientErrors += 1;
      continue;
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      console.warn(`[${prompt.prompt_id}] Invalid JSON response from Gemini API (skipping)`);
      transientErrors += 1;
      continue;
    }

    await resolveChunks(data);
    const result = extractCitation(data, prompt, dateStr);
    appendFileSync(citationsPath, `${formatCsvRow(result.fields)}\n`, 'utf8');
    recorded += 1;
    if (result.cited) {
      citedCount += 1;
      console.log(
        `[${prompt.prompt_id}] cited rank=${result.fields[6]} matches_tldr=${result.fields[7]}`,
      );
    } else {
      console.log(`[${prompt.prompt_id}] not cited (${result.fields[8]})`);
    }
  }

  console.log(
    `GEO probe complete: recorded=${recorded}, cited=${citedCount}, quota_errors=${quotaErrors}, transient_errors=${transientErrors}`,
  );

  if (recorded === 0 && planned.length > 0) {
    throw new Error(
      `GEO probe recorded no rows for model "${model}" (quota_errors=${quotaErrors}, transient_errors=${transientErrors}). A weekly run that records nothing is a failure, not a quiet week.`,
    );
  }

  return {
    dryRun: false,
    model,
    date: dateStr,
    plannedPrompts: planned.length,
    recorded,
    citedCount,
    quotaErrors,
    transientErrors,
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
