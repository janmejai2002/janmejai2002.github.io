/**
 * Fetches Bing Webmaster telemetry (traffic, queries, pages, and submission quota).
 *
 *   node scripts/bing-telemetry.mjs
 *   node scripts/bing-telemetry.mjs --site=https://janmejai.in/
 *   node scripts/bing-telemetry.mjs --site=https://janmejai.in/ --site=https://janmejai2002.github.io/
 *   node scripts/bing-telemetry.mjs --all
 *
 * Dependency-free ESM script for unattended CI and local runs. Reads the API key
 * from process.env.BING_WEBMASTER_API_KEY (falling back to
 * process.env.BING_WEBMASTER_API_KEY_2), queries the Bing Webmaster JSON API
 * for each target site, prints aligned summary tables, and writes one JSON file
 * per site to reports/bing-telemetry-<hostname>.json.
 */
import { existsSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const BING_API_BASE = 'https://ssl.bing.com/webmaster/api.svc/json';

export const DEFAULT_SITES = [
  'https://janmejai.in/',
  'https://janmejai2002.github.io/',
];

export function normalizeSiteUrl(raw) {
  const trimmed = String(raw ?? '').trim();
  if (!trimmed) {
    throw new Error('--site must not be empty');
  }
  let url;
  try {
    url = new URL(trimmed);
  } catch {
    throw new Error(`Invalid site URL: ${trimmed}`);
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error(`Site URL must use http or https: ${trimmed}`);
  }
  return url.href.endsWith('/') ? url.href : `${url.href}/`;
}

export function parseArgs(argv) {
  const sites = [];
  let all = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--all') {
      all = true;
    } else if (arg.startsWith('--site=')) {
      sites.push(normalizeSiteUrl(arg.slice('--site='.length)));
    } else if (arg === '--site') {
      if (i + 1 >= argv.length) throw new Error('--site requires a value');
      sites.push(normalizeSiteUrl(argv[++i]));
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return {
    sites: [...new Set(sites)],
    all,
  };
}

export function resolveApiKey(env = process.env) {
  const primary = String(env?.BING_WEBMASTER_API_KEY ?? '').trim();
  if (primary) return primary;
  const secondary = String(env?.BING_WEBMASTER_API_KEY_2 ?? '').trim();
  if (secondary) return secondary;
  throw new Error(
    'Neither BING_WEBMASTER_API_KEY nor BING_WEBMASTER_API_KEY_2 is set.',
  );
}

export function redactApiKey(text, apiKey) {
  const input = String(text ?? '');
  if (!apiKey) return input;
  const encoded = encodeURIComponent(apiKey);
  let out = input.split(apiKey).join('[REDACTED]');
  if (encoded && encoded !== apiKey) {
    out = out.split(encoded).join('[REDACTED]');
  }
  return out;
}

export function buildEndpointUrl(endpoint, apiKey, siteUrl) {
  const params = [];
  if (siteUrl !== undefined) {
    params.push(`siteUrl=${encodeURIComponent(siteUrl)}`);
  }
  params.push(`apikey=${encodeURIComponent(apiKey)}`);
  return `${BING_API_BASE}/${endpoint}?${params.join('&')}`;
}

async function fetchBingEndpoint(endpoint, apiKey, siteUrl, fetchImpl = fetch) {
  const url = buildEndpointUrl(endpoint, apiKey, siteUrl);
  const res = await fetchImpl(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });
  const text = await res.text();
  if (!res.ok) {
    const snippet = redactApiKey(text, apiKey).replace(/\s+/g, ' ').trim().slice(0, 300);
    throw new Error(`${endpoint} returned HTTP ${res.status}: ${snippet || '(empty body)'}`);
  }

  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(`${endpoint} returned invalid JSON`);
  }

  if (!data || typeof data !== 'object' || !Object.hasOwn(data, 'd') || data.d === undefined || data.d === null) {
    const errMsg = data?.Message ? ` (${redactApiKey(data.Message, apiKey).slice(0, 200)})` : '';
    throw new Error(`${endpoint} response missing "d" field${errMsg}`);
  }

  return data.d;
}

export function parseBingDate(value) {
  if (value === null || value === undefined) return null;
  const str = String(value).trim();
  if (!str) return null;

  const wcfMatch = /^\/Date\((-?\d+)(?:[+-]\d{4})?\)\/$/.exec(str);
  if (wcfMatch) {
    const ms = Number(wcfMatch[1]);
    if (!Number.isFinite(ms)) return null;
    return new Date(ms).toISOString().slice(0, 10);
  }

  const parsedMs = Date.parse(str);
  if (Number.isNaN(parsedMs)) return null;
  return new Date(parsedMs).toISOString().slice(0, 10);
}

function formatTable(columns, rows, emptyMessage) {
  const widths = {};
  for (const col of columns) {
    widths[col.key] = Math.max(
      col.label.length,
      ...rows.map((r) => String(r[col.key] ?? '').length),
    );
  }

  const formatRow = (row) =>
    columns
      .map((col) => {
        const cell = String(row[col.key] ?? '');
        return col.align === 'right' ? cell.padStart(widths[col.key]) : cell.padEnd(widths[col.key]);
      })
      .join(' | ');

  const headerRow = Object.fromEntries(columns.map((col) => [col.key, col.label]));
  const divider = columns.map((col) => '-'.repeat(widths[col.key])).join('-+-');
  const lines = [formatRow(headerRow), divider];

  if (rows.length === 0) {
    lines.push(emptyMessage);
  } else {
    for (const row of rows) {
      lines.push(formatRow(row));
    }
  }
  return lines;
}

function cleanCellText(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

export function formatSiteReport({ site, traffic, queries, pages, quota }) {
  const trafficRows = Array.isArray(traffic) ? traffic : [];
  const queryRows = Array.isArray(queries) ? queries : [];
  const pageRows = Array.isArray(pages) ? pages : [];

  const totalImpressions = trafficRows.reduce((sum, r) => sum + (Number(r?.Impressions) || 0), 0);
  const totalClicks = trafficRows.reduce((sum, r) => sum + (Number(r?.Clicks) || 0), 0);
  const ctr = totalImpressions > 0 ? `${((totalClicks / totalImpressions) * 100).toFixed(2)}%` : '0.00%';

  const dates = trafficRows
    .map((r) => parseBingDate(r?.Date))
    .filter(Boolean)
    .sort();
  const dateRange =
    dates.length > 0
      ? `${dates[0]} .. ${dates[dates.length - 1]} (${dates.length} days)`
      : '(no traffic data)';

  const topQueries = [...queryRows]
    .sort((a, b) => {
      const clickDiff = (Number(b?.Clicks) || 0) - (Number(a?.Clicks) || 0);
      if (clickDiff !== 0) return clickDiff;
      const impDiff = (Number(b?.Impressions) || 0) - (Number(a?.Impressions) || 0);
      if (impDiff !== 0) return impDiff;
      return cleanCellText(a?.Query).localeCompare(cleanCellText(b?.Query));
    })
    .slice(0, 10)
    .map((r) => {
      const rawPos = r?.AvgImpressionPosition ?? r?.AvgClickPosition;
      const posNum = typeof rawPos === 'number' ? rawPos : Number(rawPos);
      const avgPosition = Number.isFinite(posNum) && posNum > 0 ? posNum.toFixed(1) : '-';
      return {
        query: cleanCellText(r?.Query),
        clicks: String(Number(r?.Clicks) || 0),
        impressions: String(Number(r?.Impressions) || 0),
        avgPosition,
      };
    });

  const topPages = [...pageRows]
    .sort((a, b) => {
      const clickDiff = (Number(b?.Clicks) || 0) - (Number(a?.Clicks) || 0);
      if (clickDiff !== 0) return clickDiff;
      const impDiff = (Number(b?.Impressions) || 0) - (Number(a?.Impressions) || 0);
      if (impDiff !== 0) return impDiff;
      return cleanCellText(a?.DocumentUrl).localeCompare(cleanCellText(b?.DocumentUrl));
    })
    .slice(0, 5)
    .map((r) => {
      const clicksNum = Number(r?.Clicks) || 0;
      const impNum = Number(r?.Impressions) || 0;
      const pageCtr = impNum > 0 ? `${((clicksNum / impNum) * 100).toFixed(2)}%` : '0.00%';
      return {
        page: cleanCellText(r?.DocumentUrl),
        clicks: String(clicksNum),
        impressions: String(impNum),
        ctr: pageCtr,
      };
    });

  const dailyQuota = quota?.DailyQuota ?? 'n/a';
  const monthlyQuota = quota?.MonthlyQuota ?? 'n/a';

  const lines = [
    `=== ${site} ===`,
    `Date range (UTC): ${dateRange}`,
    `Totals: impressions=${totalImpressions} | clicks=${totalClicks} | ctr=${ctr}`,
    `Submission quota: daily=${dailyQuota} | monthly=${monthlyQuota}`,
    '',
    'Top 10 queries by clicks:',
    ...formatTable(
      [
        { key: 'query', label: 'query', align: 'left' },
        { key: 'clicks', label: 'clicks', align: 'right' },
        { key: 'impressions', label: 'impressions', align: 'right' },
        { key: 'avgPosition', label: 'avg_position', align: 'right' },
      ],
      topQueries,
      '(no query rows returned)',
    ),
    '',
    'Top 5 pages by clicks:',
    ...formatTable(
      [
        { key: 'page', label: 'page', align: 'left' },
        { key: 'clicks', label: 'clicks', align: 'right' },
        { key: 'impressions', label: 'impressions', align: 'right' },
        { key: 'ctr', label: 'ctr', align: 'right' },
      ],
      topPages,
      '(no page rows returned)',
    ),
  ];

  return lines.join('\n');
}

export async function run(
  argv = process.argv.slice(2),
  env = process.env,
  fetchImpl = fetch,
  options = {},
) {
  const apiKey = resolveApiKey(env);
  const { sites: explicitSites, all } = parseArgs(argv);
  const reportsDir = options.reportsDir ?? resolve('reports');

  let targetSites;
  if (all) {
    const userSites = await fetchBingEndpoint('GetUserSites', apiKey, undefined, fetchImpl);
    if (!Array.isArray(userSites)) {
      throw new Error('GetUserSites returned non-array "d" payload');
    }
    const discovered = userSites
      .map((entry) => entry?.Url)
      .filter(Boolean)
      .map(normalizeSiteUrl);
    targetSites = [...new Set([...discovered, ...explicitSites])];
    if (targetSites.length === 0) {
      throw new Error('GetUserSites returned no sites.');
    }
  } else {
    targetSites = explicitSites.length > 0 ? explicitSites : [...DEFAULT_SITES];
  }

  const results = [];
  const failures = [];

  for (const site of targetSites) {
    try {
      const traffic = await fetchBingEndpoint('GetRankAndTrafficStats', apiKey, site, fetchImpl);
      const queries = await fetchBingEndpoint('GetQueryStats', apiKey, site, fetchImpl);
      const pages = await fetchBingEndpoint('GetPageStats', apiKey, site, fetchImpl);
      const quota = await fetchBingEndpoint('GetUrlSubmissionQuota', apiKey, site, fetchImpl);

      const fetchedAt = new Date().toISOString();
      const payload = { site, fetchedAt, traffic, queries, pages, quota };

      console.log(formatSiteReport(payload));

      const hostname = new URL(site).hostname;
      const outPath = resolve(reportsDir, `bing-telemetry-${hostname}.json`);
      mkdirSync(dirname(outPath), { recursive: true });
      writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
      console.log(`Report written to: ${outPath}\n`);

      results.push({ site, outPath, payload });
    } catch (err) {
      const message = redactApiKey(err instanceof Error ? err.message : String(err), apiKey);
      console.warn(`Warning: skipping ${site} — ${message}`);
      failures.push({ site, error: message });
    }
  }

  if (results.length === 0) {
    throw new Error(`All ${targetSites.length} site(s) failed to fetch Bing telemetry.`);
  }

  return { results, failures };
}

const isMain =
  Boolean(process.argv[1]) &&
  existsSync(process.argv[1]) &&
  realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));

if (isMain) {
  run().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
