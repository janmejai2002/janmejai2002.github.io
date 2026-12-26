/**
 * Fetches Google Search Console query telemetry using a service account key.
 *
 *   node scripts/search-telemetry.mjs
 *   node scripts/search-telemetry.mjs --days=7 --site=sc-domain:janmejai.in
 *   node scripts/search-telemetry.mjs --dry-run
 *
 * Dependency-free ESM script for unattended CI and local runs. Reads the
 * service-account JSON (raw or base64-encoded) from process.env.GSC_SA_JSON,
 * exchanges a self-signed RS256 JWT for an OAuth2 access token, queries the
 * Search Analytics API, prints an aligned summary table, and writes the raw
 * response to reports/search-telemetry.json.
 */
import { createSign } from 'node:crypto';
import { existsSync, mkdirSync, realpathSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const DEFAULT_SITE = 'sc-domain:janmejai.in';
export const DEFAULT_CANDIDATE_SITES = [
  'sc-domain:janmejai.in',
  'https://janmejai2002.github.io/',
];
const DEFAULT_DAYS = 28;
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const GSC_SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';

export function parseArgsWithSites(argv) {
  const rawSites = [];
  let days = DEFAULT_DAYS;
  let dryRun = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg.startsWith('--site=')) {
      const value = arg.slice('--site='.length);
      if (!value) throw new Error('--site must not be empty');
      rawSites.push(value);
    } else if (arg === '--site') {
      if (i + 1 >= argv.length) throw new Error('--site requires a value');
      const value = argv[++i];
      if (!value) throw new Error('--site must not be empty');
      rawSites.push(value);
    } else if (arg.startsWith('--days=')) {
      days = Number(arg.slice('--days='.length));
    } else if (arg === '--days') {
      if (i + 1 >= argv.length) throw new Error('--days requires a value');
      days = Number(argv[++i]);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (!Number.isInteger(days) || days <= 0) {
    throw new Error('--days must be a positive integer');
  }

  const sites = [...new Set(rawSites)];
  const site = rawSites.length > 0 ? rawSites[rawSites.length - 1] : DEFAULT_SITE;

  return { site, sites, explicit: sites.length > 0, days, dryRun };
}

export function parseArgs(argv) {
  const { site, days, dryRun } = parseArgsWithSites(argv);
  return { site, days, dryRun };
}

export function parseServiceAccount(rawEnv) {
  const raw = (rawEnv ?? '').trim();
  if (!raw) {
    throw new Error(
      'GSC_SA_JSON is not set. Set GSC_SA_JSON to the raw or base64-encoded Google service-account JSON key.',
    );
  }

  let parsed;
  try {
    const jsonText = raw[0] === '{' ? raw : Buffer.from(raw, 'base64').toString('utf8');
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error('GSC_SA_JSON could not be parsed as raw or base64-encoded JSON.');
  }

  if (!parsed?.client_email || !parsed?.private_key) {
    throw new Error('GSC_SA_JSON is missing required client_email or private_key fields.');
  }

  return {
    clientEmail: String(parsed.client_email),
    privateKey: String(parsed.private_key).replace(/\\n/g, '\n'),
  };
}

export function computeDateRange(days, now = new Date()) {
  const end = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const start = new Date(end.getTime() - days * 86_400_000);
  const fmt = (d) => d.toISOString().slice(0, 10);
  return { startDate: fmt(start), endDate: fmt(end) };
}

function encodeBase64Url(value) {
  return Buffer.from(JSON.stringify(value), 'utf8').toString('base64url');
}

export function createServiceJwt({ clientEmail, privateKey }, nowSec = Math.floor(Date.now() / 1000), scope = GSC_SCOPE) {
  const header = { alg: 'RS256', typ: 'JWT' };
  const claims = {
    iss: clientEmail,
    scope,
    aud: TOKEN_URL,
    iat: nowSec,
    exp: nowSec + 3600,
  };

  const signingInput = `${encodeBase64Url(header)}.${encodeBase64Url(claims)}`;
  const signer = createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const signature = signer.sign(privateKey, 'base64url');

  return {
    header,
    jwt: `${signingInput}.${signature}`,
  };
}

async function postOrFail(url, options, label, fetchImpl = fetch) {
  const res = await fetchImpl(url, options);
  const text = await res.text();
  if (!res.ok) {
    throw new Error(`${label} failed: HTTP ${res.status} ${text.slice(0, 300)}`);
  }
  return JSON.parse(text);
}

export function formatTelemetryReport(data, { site, startDate, endDate, days }) {
  const rows = Array.isArray(data?.rows) ? data.rows : [];
  const tableRows = rows.map((row) => ({
    query: String(row.keys?.[0] ?? ''),
    clicks: String(row.clicks ?? 0),
    impressions: String(row.impressions ?? 0),
    ctr: `${((row.ctr ?? 0) * 100).toFixed(2)}%`,
    position: (row.position ?? 0).toFixed(1),
  }));

  const headers = {
    query: 'query',
    clicks: 'clicks',
    impressions: 'impressions',
    ctr: 'ctr',
    position: 'position',
  };

  const widths = {
    query: Math.max(headers.query.length, ...tableRows.map((r) => r.query.length)),
    clicks: Math.max(headers.clicks.length, ...tableRows.map((r) => r.clicks.length)),
    impressions: Math.max(headers.impressions.length, ...tableRows.map((r) => r.impressions.length)),
    ctr: Math.max(headers.ctr.length, ...tableRows.map((r) => r.ctr.length)),
    position: Math.max(headers.position.length, ...tableRows.map((r) => r.position.length)),
  };

  const formatRow = (r) =>
    [
      r.query.padEnd(widths.query),
      r.clicks.padStart(widths.clicks),
      r.impressions.padStart(widths.impressions),
      r.ctr.padStart(widths.ctr),
      r.position.padStart(widths.position),
    ].join(' | ');

  const divider = [
    '-'.repeat(widths.query),
    '-'.repeat(widths.clicks),
    '-'.repeat(widths.impressions),
    '-'.repeat(widths.ctr),
    '-'.repeat(widths.position),
  ].join('-+-');

  const hasAggregateTotals = data?.totals != null && typeof data.totals === 'object';
  const totalClicks = hasAggregateTotals
    ? Number(data.totals.clicks ?? 0)
    : rows.reduce((sum, r) => sum + (r.clicks ?? 0), 0);
  const totalImpressions = hasAggregateTotals
    ? Number(data.totals.impressions ?? 0)
    : rows.reduce((sum, r) => sum + (r.impressions ?? 0), 0);
  const totalCtr = hasAggregateTotals
    ? Number.isFinite(data.totals.ctr)
      ? (data.totals.ctr * 100).toFixed(2)
      : totalImpressions > 0
        ? ((totalClicks / totalImpressions) * 100).toFixed(2)
        : '0.00'
    : totalImpressions > 0
      ? ((totalClicks / totalImpressions) * 100).toFixed(2)
      : '0.00';
  const avgPosition = hasAggregateTotals
    ? Number(data.totals.position ?? 0).toFixed(1)
    : totalImpressions > 0
      ? (rows.reduce((sum, r) => sum + (r.position ?? 0) * (r.impressions ?? 0), 0) / totalImpressions).toFixed(1)
      : rows.length > 0
        ? (rows.reduce((sum, r) => sum + (r.position ?? 0), 0) / rows.length).toFixed(1)
        : '0.0';

  const hasNonZeroTotals = totalImpressions > 0 || totalClicks > 0;
  const lines = [formatRow(headers), divider];
  if (tableRows.length === 0) {
    lines.push(
      hasNonZeroTotals
        ? 'query-level detail withheld by Google (low-volume property); totals below are authoritative'
        : '(no query rows returned)',
    );
  } else {
    for (const row of tableRows.slice(0, 25)) {
      lines.push(formatRow(row));
    }
    if (tableRows.length > 25) lines.push(`... and ${tableRows.length - 25} more`);
  }

  lines.push('');
  lines.push(`Site: ${site}`);
  lines.push(`Date range (UTC): ${startDate} .. ${endDate} (${days} days)`);
  lines.push(
    `Totals (${rows.length} rows): clicks=${totalClicks} | impressions=${totalImpressions} | ctr=${totalCtr}% | position=${avgPosition}`,
  );

  return lines.join('\n');
}

export async function run(
  argv = process.argv.slice(2),
  env = process.env,
  fetchImpl = fetch,
  options = {},
) {
  const { site, sites: explicitSites, explicit, days, dryRun } = parseArgsWithSites(argv);
  const candidateSites = explicit ? explicitSites : [...DEFAULT_CANDIDATE_SITES];
  const serviceAccount = parseServiceAccount(env.GSC_SA_JSON);
  const { startDate, endDate } = computeDateRange(days);
  const { header, jwt } = createServiceJwt(serviceAccount);

  if (dryRun) {
    console.log(`Site: ${site}`);
    if (candidateSites.length > 1) {
      console.log(`Candidate sites: ${candidateSites.join(', ')}`);
    }
    console.log(`Date range (UTC): ${startDate} .. ${endDate}`);
    console.log(`JWT header: ${JSON.stringify(header)}`);
    return { dryRun: true, site, sites: candidateSites, startDate, endDate, header };
  }

  const tokenData = await postOrFail(
    TOKEN_URL,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${encodeURIComponent(jwt)}`,
    },
    'OAuth token exchange',
    fetchImpl,
  );

  const accessToken = tokenData?.access_token;
  if (!accessToken) {
    throw new Error('OAuth token response did not include access_token.');
  }

  // Which properties can this service account actually see? A brand-new domain
  // property reports zero rows, which looks identical to a permissions mistake;
  // printing the visible properties separates the two.
  const sitesData = await postOrFail(
    'https://www.googleapis.com/webmasters/v3/sites',
    { method: 'GET', headers: { Authorization: `Bearer ${accessToken}` } },
    'List Search Console properties',
    fetchImpl,
  );
  const visibleEntries = sitesData?.siteEntry ?? [];
  const visible = visibleEntries.map((s) => `${s.siteUrl} (${s.permissionLevel})`);
  console.log('Properties visible to this service account:');
  if (visible.length === 0) {
    console.log('  (none)');
  } else {
    for (const line of visible) console.log(`  - ${line}`);
  }

  const visibleUrls = new Set(visibleEntries.map((s) => s.siteUrl));
  const triedSites = [];
  let chosen = null;
  let firstVisibleFallback = null;

  for (const candidate of candidateSites) {
    if (!visibleUrls.has(candidate)) {
      triedSites.push({ site: candidate, visible: false, rowCount: 0, impressions: 0, clicks: 0 });
      continue;
    }

    const queryUrl = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(candidate)}/searchAnalytics/query`;
    const headers = {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    };

    const aggregateData = await postOrFail(
      queryUrl,
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          startDate,
          endDate,
          dimensions: [],
          rowLimit: 1,
        }),
      },
      'Search Analytics aggregate query',
      fetchImpl,
    );

    const analyticsData = await postOrFail(
      queryUrl,
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          startDate,
          endDate,
          dimensions: ['query'],
          rowLimit: 1000,
        }),
      },
      'Search Analytics query',
      fetchImpl,
    );

    // Pages and days: which article moved, and in which week.
    const breakdown = async (dimension) => {
      const res = await postOrFail(
        queryUrl,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({ startDate, endDate, dimensions: [dimension], rowLimit: 1000 }),
        },
        `Search Analytics ${dimension} query`,
        fetchImpl,
      );
      return Array.isArray(res?.rows) ? res.rows : [];
    };
    const pageRows = await breakdown('page');
    const dateRows = await breakdown('date');

    const rawTotals =
      Array.isArray(aggregateData?.rows) && aggregateData.rows.length > 0
        ? aggregateData.rows[0]
        : null;
    const totals = {
      clicks: Number(rawTotals?.clicks ?? 0),
      impressions: Number(rawTotals?.impressions ?? 0),
      ctr: Number(rawTotals?.ctr ?? 0),
      position: Number(rawTotals?.position ?? 0),
    };
    const rowCount = Array.isArray(analyticsData?.rows) ? analyticsData.rows.length : 0;
    const dataWithTotals = { ...analyticsData, totals, pageRows, dateRows };
    triedSites.push({
      site: candidate,
      visible: true,
      rowCount,
      impressions: totals.impressions,
      clicks: totals.clicks,
    });

    if (!firstVisibleFallback) {
      firstVisibleFallback = { site: candidate, data: dataWithTotals };
    }
    if (totals.impressions > 0) {
      chosen = { site: candidate, data: dataWithTotals };
      break;
    }
  }

  if (!firstVisibleFallback) {
    throw new Error(
      `The service account cannot see any requested property (tried: ${candidateSites.join(', ')}). Add its client_email in Search Console > Settings > Users and permissions.`,
    );
  }

  if (!chosen) {
    chosen = firstVisibleFallback;
    const summary = triedSites
      .map((entry) => `${entry.site} [${entry.visible ? '0 impressions' : 'not visible'}]`)
      .join(', ');
    console.log(
      `WARNING: Google Search Console returned 0 impressions across all properties tried (${summary}) — do not treat this as confirmed zero traffic.`,
    );
  }

  const report = formatTelemetryReport(chosen.data, {
    site: chosen.site,
    startDate,
    endDate,
    days,
  });
  console.log(report);

  const payload = {
    site: chosen.site,
    startDate,
    endDate,
    fetchedAt: new Date().toISOString(),
    triedSites,
    ...chosen.data,
  };
  const outPath =
    options.outPath ?? resolve(options.reportsDir ?? resolve('reports'), 'search-telemetry.json');
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  console.log(`Raw response written to: ${outPath}`);

  return {
    dryRun: false,
    site: chosen.site,
    startDate,
    endDate,
    outPath,
    data: payload,
    triedSites,
  };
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
