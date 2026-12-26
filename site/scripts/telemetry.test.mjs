/**
 * Unit tests for SEO search telemetry scripts:
 *   npm --prefix site test
 *
 * Covers pure helpers in scripts/search-telemetry.mjs and scripts/bing-telemetry.mjs
 * with deterministic, offline fixtures (no network calls, no env vars required).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createVerify, generateKeyPairSync } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  DEFAULT_CANDIDATE_SITES,
  parseArgs as parseSearchArgs,
  parseArgsWithSites,
  parseServiceAccount,
  computeDateRange,
  createServiceJwt,
  formatTelemetryReport,
  run as runSearchTelemetry,
} from './search-telemetry.mjs';

import {
  DEFAULT_SITES,
  normalizeSiteUrl,
  parseArgs as parseBingArgs,
  resolveApiKey,
  redactApiKey,
  buildEndpointUrl,
  parseBingDate,
  formatSiteReport,
} from './bing-telemetry.mjs';

import {
  parseArgs as parseSummaryArgs,
  discoverTelemetryInputs,
  parseBingReports,
  parseGscReports,
  mergeTelemetryReports,
  run as runTelemetrySummary,
} from './telemetry-summary.mjs';

const TEST_DIR = dirname(fileURLToPath(import.meta.url));
const BASELINE_DIR = resolve(TEST_DIR, '..', '..', 'docs', 'telemetry', 'baseline');

const { privateKey: TEST_PRIVATE_KEY, publicKey: TEST_PUBLIC_KEY } = generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
});

const TEST_CLIENT_EMAIL = 'waibi-telemetry-test@example.iam.gserviceaccount.com';

// ── search-telemetry.mjs ──────────────────────────────────────────────────────

test('search-telemetry parseArgs: defaults, valid flags, and invalid inputs', () => {
  assert.deepEqual(parseSearchArgs([]), {
    site: 'sc-domain:janmejai.in',
    days: 28,
    dryRun: false,
  });

  assert.deepEqual(
    parseSearchArgs(['--days=7', '--site=https://janmejai.in/', '--dry-run']),
    { site: 'https://janmejai.in/', days: 7, dryRun: true },
  );

  assert.deepEqual(
    parseSearchArgs(['--days', '14', '--site', 'sc-domain:example.com']),
    { site: 'sc-domain:example.com', days: 14, dryRun: false },
  );

  assert.throws(() => parseSearchArgs(['--unknown']), /Unknown argument: --unknown/);
  assert.throws(() => parseSearchArgs(['--site=']), /--site must not be empty/);
  assert.throws(() => parseSearchArgs(['--site']), /--site requires a value/);
  assert.throws(() => parseSearchArgs(['--days']), /--days requires a value/);
  assert.throws(() => parseSearchArgs(['--days=0']), /--days must be a positive integer/);
  assert.throws(() => parseSearchArgs(['--days=-5']), /--days must be a positive integer/);
  assert.throws(() => parseSearchArgs(['--days=2.5']), /--days must be a positive integer/);
  assert.throws(() => parseSearchArgs(['--days=abc']), /--days must be a positive integer/);
});

test('search-telemetry parseServiceAccount: accepts raw JSON and base64-encoded JSON', () => {
  const escapedKey = TEST_PRIVATE_KEY.replace(/\n/g, '\\n');
  const rawJson = JSON.stringify({
    client_email: TEST_CLIENT_EMAIL,
    private_key: escapedKey,
  });
  const base64Json = Buffer.from(rawJson, 'utf8').toString('base64');

  const fromRaw = parseServiceAccount(`  ${rawJson}\n`);
  assert.equal(fromRaw.clientEmail, TEST_CLIENT_EMAIL);
  assert.equal(fromRaw.privateKey, TEST_PRIVATE_KEY);

  const fromBase64 = parseServiceAccount(`  ${base64Json}  `);
  assert.equal(fromBase64.clientEmail, TEST_CLIENT_EMAIL);
  assert.equal(fromBase64.privateKey, TEST_PRIVATE_KEY);
});

test('search-telemetry parseServiceAccount: rejects missing, malformed, and incomplete values', () => {
  assert.throws(() => parseServiceAccount(undefined), /GSC_SA_JSON is not set/);
  assert.throws(() => parseServiceAccount(''), /GSC_SA_JSON is not set/);
  assert.throws(() => parseServiceAccount('   '), /GSC_SA_JSON is not set/);

  assert.throws(() => parseServiceAccount('{not-valid-json'), /could not be parsed/);
  assert.throws(() => parseServiceAccount('%%%not-json-or-base64%%%'), /could not be parsed/);

  assert.throws(
    () => parseServiceAccount(JSON.stringify({ client_email: TEST_CLIENT_EMAIL })),
    /missing required client_email or private_key/,
  );
  assert.throws(
    () => parseServiceAccount(JSON.stringify({ private_key: TEST_PRIVATE_KEY })),
    /missing required client_email or private_key/,
  );
});

test('search-telemetry computeDateRange: 28-day default window and custom day counts', () => {
  const { days: defaultDays } = parseSearchArgs([]);
  assert.equal(defaultDays, 28);

  const anchor = new Date('2026-11-30T21:15:00Z');
  assert.deepEqual(computeDateRange(defaultDays, anchor), {
    startDate: '2026-11-02',
    endDate: '2026-11-30',
  });

  assert.deepEqual(computeDateRange(7, anchor), {
    startDate: '2026-11-23',
    endDate: '2026-11-30',
  });

  assert.deepEqual(computeDateRange(1, new Date('2026-03-01T12:00:00Z')), {
    startDate: '2026-02-28',
    endDate: '2026-03-01',
  });
});

test('search-telemetry createServiceJwt: emits 3-part base64url RS256 JWT with expected header and claims', () => {
  const nowSec = 1_700_000_000;
  const { header, jwt } = createServiceJwt(
    { clientEmail: TEST_CLIENT_EMAIL, privateKey: TEST_PRIVATE_KEY },
    nowSec,
  );

  const parts = jwt.split('.');
  assert.equal(parts.length, 3);
  for (const part of parts) {
    assert.match(part, /^[A-Za-z0-9_-]+$/);
  }

  const decodedHeader = JSON.parse(Buffer.from(parts[0], 'base64url').toString('utf8'));
  const decodedClaims = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'));

  assert.deepEqual(header, { alg: 'RS256', typ: 'JWT' });
  assert.deepEqual(decodedHeader, { alg: 'RS256', typ: 'JWT' });
  assert.equal(decodedClaims.iss, TEST_CLIENT_EMAIL);
  assert.equal(decodedClaims.scope, 'https://www.googleapis.com/auth/webmasters.readonly');
  assert.equal(decodedClaims.aud, 'https://oauth2.googleapis.com/token');
  assert.equal(decodedClaims.iat, nowSec);
  assert.equal(decodedClaims.exp, nowSec + 3600);

  const verifier = createVerify('RSA-SHA256');
  verifier.update(`${parts[0]}.${parts[1]}`);
  verifier.end();
  assert.equal(verifier.verify(TEST_PUBLIC_KEY, parts[2], 'base64url'), true);
});

test('search-telemetry formatTelemetryReport: renders rows and totals for populated and empty data', () => {
  const meta = {
    site: 'sc-domain:janmejai.in',
    startDate: '2026-11-02',
    endDate: '2026-11-30',
    days: 28,
  };

  const populated = formatTelemetryReport(
    {
      rows: [
        { keys: ['waibi-sabi ai'], clicks: 25, impressions: 500, ctr: 0.05, position: 4.2 },
        { keys: ['llm evals'], clicks: 5, impressions: 200, ctr: 0.025, position: 12.5 },
      ],
    },
    meta,
  );

  assert.match(populated, /^query\s+\|\s+clicks\s+\|\s+impressions\s+\|\s+ctr\s+\|\s+position/m);
  assert.match(populated, /waibi-sabi ai\s+\|\s+25\s+\|\s+500\s+\|\s+5\.00%\s+\|\s+4\.2/);
  assert.match(populated, /llm evals\s+\|\s+5\s+\|\s+200\s+\|\s+2\.50%\s+\|\s+12\.5/);
  assert.match(populated, /Site: sc-domain:janmejai\.in/);
  assert.match(populated, /Date range \(UTC\): 2026-11-02 \.\. 2026-11-30 \(28 days\)/);
  assert.match(
    populated,
    /Totals \(2 rows\): clicks=30 \| impressions=700 \| ctr=4\.29% \| position=6\.6/,
  );

  const empty = formatTelemetryReport({ rows: [] }, meta);
  assert.match(empty, /\(no query rows returned\)/);
  assert.match(
    empty,
    /Totals \(0 rows\): clicks=0 \| impressions=0 \| ctr=0\.00% \| position=0\.0/,
  );

  const withheldBreakdown = formatTelemetryReport(
    {
      rows: [],
      totals: { clicks: 1, impressions: 22, ctr: 1 / 22, position: 8.5 },
    },
    meta,
  );
  assert.match(withheldBreakdown, /query-level detail withheld by Google/);
  assert.equal(withheldBreakdown.includes('(no query rows returned)'), false);
  assert.match(
    withheldBreakdown,
    /Totals \(0 rows\): clicks=1 \| impressions=22 \| ctr=4\.55% \| position=8\.5/,
  );

  const aggregateOverridesRows = formatTelemetryReport(
    {
      rows: [{ keys: ['waibi-sabi ai'], clicks: 2, impressions: 50, ctr: 0.04, position: 4.0 }],
      totals: { clicks: 5, impressions: 120, ctr: 5 / 120, position: 6.3 },
    },
    meta,
  );
  assert.match(
    aggregateOverridesRows,
    /Totals \(1 rows\): clicks=5 \| impressions=120 \| ctr=4\.17% \| position=6\.3/,
  );
});

// ── bing-telemetry.mjs ────────────────────────────────────────────────────────

test('bing-telemetry DEFAULT_SITES regression: includes custom domain and github.io URL', () => {
  assert.ok(DEFAULT_SITES.includes('https://janmejai.in/'));
  assert.ok(DEFAULT_SITES.includes('https://janmejai2002.github.io/'));
  assert.deepEqual(DEFAULT_SITES, [
    'https://janmejai.in/',
    'https://janmejai2002.github.io/',
  ]);
});

test('bing-telemetry parseArgs: defaults, repeatable --site, --all, and unknown flag rejection', () => {
  assert.deepEqual(parseBingArgs([]), { sites: [], all: false });
  assert.deepEqual(parseBingArgs(['--all']), { sites: [], all: true });

  assert.deepEqual(
    parseBingArgs([
      '--site=https://janmejai.in',
      '--site',
      'https://janmejai2002.github.io/',
      '--site=https://janmejai.in/',
    ]),
    {
      sites: ['https://janmejai.in/', 'https://janmejai2002.github.io/'],
      all: false,
    },
  );

  assert.throws(() => parseBingArgs(['--days=7']), /Unknown argument: --days=7/);
  assert.throws(() => parseBingArgs(['--site']), /--site requires a value/);
  assert.throws(() => parseBingArgs(['--site=']), /--site must not be empty/);
  assert.throws(() => parseBingArgs(['--site=not-a-url']), /Invalid site URL/);
  assert.throws(() => parseBingArgs(['--site=ftp://janmejai.in/']), /must use http or https/);
});

test('bing-telemetry helpers: URL normalization, API key resolution, endpoint encoding, and date parsing', () => {
  assert.equal(normalizeSiteUrl(' https://janmejai.in '), 'https://janmejai.in/');
  assert.equal(normalizeSiteUrl('http://example.com/sub'), 'http://example.com/sub/');
  assert.throws(() => normalizeSiteUrl(''), /--site must not be empty/);
  assert.throws(() => normalizeSiteUrl('not a url'), /Invalid site URL/);
  assert.throws(() => normalizeSiteUrl('file:///etc/passwd'), /must use http or https/);

  assert.equal(resolveApiKey({ BING_WEBMASTER_API_KEY: ' primary-key ' }), 'primary-key');
  assert.equal(resolveApiKey({ BING_WEBMASTER_API_KEY_2: ' backup-key ' }), 'backup-key');
  assert.equal(
    resolveApiKey({ BING_WEBMASTER_API_KEY: '', BING_WEBMASTER_API_KEY_2: 'backup-key' }),
    'backup-key',
  );
  assert.throws(() => resolveApiKey({}), /Neither BING_WEBMASTER_API_KEY nor BING_WEBMASTER_API_KEY_2/);

  const siteEndpoint = buildEndpointUrl('GetQueryStats', 'key+1/2=3', 'https://janmejai.in/');
  assert.equal(
    siteEndpoint,
    'https://ssl.bing.com/webmaster/api.svc/json/GetQueryStats?siteUrl=https%3A%2F%2Fjanmejai.in%2F&apikey=key%2B1%2F2%3D3',
  );

  const userSitesEndpoint = buildEndpointUrl('GetUserSites', 'key+1/2=3', undefined);
  assert.equal(
    userSitesEndpoint,
    'https://ssl.bing.com/webmaster/api.svc/json/GetUserSites?apikey=key%2B1%2F2%3D3',
  );

  assert.equal(parseBingDate('/Date(1732924800000)/'), '2024-11-30');
  assert.equal(parseBingDate('/Date(1732924800000+0000)/'), '2024-11-30');
  assert.equal(parseBingDate('2026-11-15T10:00:00Z'), '2026-11-15');
  assert.equal(parseBingDate(null), null);
  assert.equal(parseBingDate(''), null);
  assert.equal(parseBingDate('not-a-date'), null);
});

test('bing-telemetry formatSiteReport: renders empty and populated site fixtures', () => {
  const emptyReport = formatSiteReport({
    site: 'https://janmejai.in/',
    traffic: [],
    queries: [],
    pages: [],
    quota: null,
  });

  assert.match(emptyReport, /=== https:\/\/janmejai\.in\/ ===/);
  assert.match(emptyReport, /Date range \(UTC\): \(no traffic data\)/);
  assert.match(emptyReport, /Totals: impressions=0 \| clicks=0 \| ctr=0\.00%/);
  assert.match(emptyReport, /Submission quota: daily=n\/a \| monthly=n\/a/);
  assert.match(emptyReport, /\(no query rows returned\)/);
  assert.match(emptyReport, /\(no page rows returned\)/);

  const populatedReport = formatSiteReport({
    site: 'https://janmejai.in/',
    traffic: [
      { Date: '/Date(1795910400000)/', Impressions: 120, Clicks: 6 },
      { Date: '/Date(1796083200000)/', Impressions: 80, Clicks: 4 },
    ],
    queries: [
      { Query: 'second query', Clicks: 2, Impressions: 40, AvgImpressionPosition: 6.4 },
      { Query: 'top query', Clicks: 8, Impressions: 160, AvgImpressionPosition: 2.1 },
    ],
    pages: [
      { DocumentUrl: 'https://janmejai.in/posts/a/', Clicks: 7, Impressions: 100 },
      { DocumentUrl: 'https://janmejai.in/posts/b/', Clicks: 3, Impressions: 100 },
    ],
    quota: { DailyQuota: 10, MonthlyQuota: 100 },
  });

  assert.match(populatedReport, /Date range \(UTC\): 2026-11-29 \.\. 2026-12-01 \(2 days\)/);
  assert.match(populatedReport, /Totals: impressions=200 \| clicks=10 \| ctr=5\.00%/);
  assert.match(populatedReport, /Submission quota: daily=10 \| monthly=100/);
  assert.match(populatedReport, /top query\s+\|\s+8\s+\|\s+160\s+\|\s+2\.1/);
  assert.match(populatedReport, /second query\s+\|\s+2\s+\|\s+40\s+\|\s+6\.4/);
  assert.ok(
    populatedReport.indexOf('top query') < populatedReport.indexOf('second query'),
    'queries should be ordered by clicks descending',
  );
  assert.match(populatedReport, /https:\/\/janmejai\.in\/posts\/a\/\s+\|\s+7\s+\|\s+100\s+\|\s+7\.00%/);
  assert.match(populatedReport, /https:\/\/janmejai\.in\/posts\/b\/\s+\|\s+3\s+\|\s+100\s+\|\s+3\.00%/);
});

// ── Secret redaction & non-leakage ────────────────────────────────────────────

test('neither telemetry script leaks service-account private keys or API keys in formatted outputs', async () => {
  const saJson = JSON.stringify({
    client_email: TEST_CLIENT_EMAIL,
    private_key: TEST_PRIVATE_KEY,
  });
  const parsedSa = parseServiceAccount(saJson);
  createServiceJwt(parsedSa, 1_700_000_000);

  const searchReport = formatTelemetryReport(
    { rows: [{ keys: ['agent evals'], clicks: 3, impressions: 50, ctr: 0.06, position: 5.0 }] },
    { site: 'sc-domain:janmejai.in', startDate: '2026-11-02', endDate: '2026-11-30', days: 28 },
  );

  const privateKeyBodyLine = TEST_PRIVATE_KEY.split('\n').find(
    (line) => line && !line.startsWith('-----'),
  );
  assert.ok(privateKeyBodyLine, 'fixture private key should contain PEM body lines');

  const capturedLogs = [];
  const origLog = console.log;
  console.log = (...args) => capturedLogs.push(args.join(' '));
  let dryRunResult;
  try {
    dryRunResult = await runSearchTelemetry(['--dry-run'], { GSC_SA_JSON: saJson });
  } finally {
    console.log = origLog;
  }

  const searchSerialized = JSON.stringify({ searchReport, dryRunResult, capturedLogs });
  assert.equal(searchSerialized.includes(TEST_PRIVATE_KEY), false);
  assert.equal(searchSerialized.includes('BEGIN PRIVATE KEY'), false);
  assert.equal(searchSerialized.includes(privateKeyBodyLine), false);

  const fixtureApiKey = 'bing-secret-key+slash/equals=98765';
  const resolvedKey = resolveApiKey({ BING_WEBMASTER_API_KEY: fixtureApiKey });
  assert.equal(resolvedKey, fixtureApiKey);

  const bingReport = formatSiteReport({
    site: 'https://janmejai.in/',
    traffic: [{ Date: '2026-11-29T00:00:00Z', Impressions: 50, Clicks: 2 }],
    queries: [{ Query: 'waibi-sabi', Clicks: 2, Impressions: 50, AvgImpressionPosition: 3.0 }],
    pages: [{ DocumentUrl: 'https://janmejai.in/', Clicks: 2, Impressions: 50 }],
    quota: { DailyQuota: 10, MonthlyQuota: 100 },
  });

  const bingSerialized = JSON.stringify(bingReport);
  assert.equal(bingSerialized.includes(fixtureApiKey), false);
  assert.equal(bingSerialized.includes(encodeURIComponent(fixtureApiKey)), false);

  const leakedUrl = buildEndpointUrl('GetQueryStats', fixtureApiKey, 'https://janmejai.in/');
  const redacted = redactApiKey(`Request failed for ${leakedUrl} (key=${fixtureApiKey})`, fixtureApiKey);
  assert.equal(redacted.includes(fixtureApiKey), false);
  assert.equal(redacted.includes(encodeURIComponent(fixtureApiKey)), false);
  assert.match(redacted, /\[REDACTED\]/);
});

// ── search-telemetry.mjs multi-property fallback ─────────────────────────────

test('search-telemetry parseArgsWithSites: repeatable --site and default candidate order', () => {
  assert.deepEqual(DEFAULT_CANDIDATE_SITES, [
    'sc-domain:janmejai.in',
    'https://janmejai2002.github.io/',
  ]);

  assert.deepEqual(parseArgsWithSites([]), {
    site: 'sc-domain:janmejai.in',
    sites: [],
    explicit: false,
    days: 28,
    dryRun: false,
  });

  assert.deepEqual(
    parseArgsWithSites([
      '--site=sc-domain:janmejai.in',
      '--site',
      'https://janmejai2002.github.io/',
      '--site=sc-domain:janmejai.in',
    ]),
    {
      site: 'sc-domain:janmejai.in',
      sites: ['sc-domain:janmejai.in', 'https://janmejai2002.github.io/'],
      explicit: true,
      days: 28,
      dryRun: false,
    },
  );
});

test('search-telemetry run: falls back to second default property with rows and warns loudly when all are empty', async () => {
  const saJson = JSON.stringify({
    client_email: TEST_CLIENT_EMAIL,
    private_key: TEST_PRIVATE_KEY,
  });

  const makeFetchMock = ({ visibleSites, rowsBySite, totalsBySite = {} }) => async (url, init = {}) => {
    if (url === 'https://oauth2.googleapis.com/token') {
      return new Response(JSON.stringify({ access_token: 'mock-access-token' }), { status: 200 });
    }
    if (url === 'https://www.googleapis.com/webmasters/v3/sites') {
      return new Response(
        JSON.stringify({
          siteEntry: visibleSites.map((siteUrl) => ({ siteUrl, permissionLevel: 'siteRestrictedUser' })),
        }),
        { status: 200 },
      );
    }
    const match = /\/sites\/([^/]+)\/searchAnalytics\/query$/.exec(url);
    if (match) {
      const siteUrl = decodeURIComponent(match[1]);
      const reqBody = JSON.parse(init.body ?? '{}');
      if (Array.isArray(reqBody.dimensions) && reqBody.dimensions.length === 0) {
        assert.equal(reqBody.rowLimit, 1);
        assert.equal(reqBody.orderBy, undefined);
        if (Object.hasOwn(totalsBySite, siteUrl)) {
          const agg = totalsBySite[siteUrl];
          return new Response(JSON.stringify(agg ? { rows: [agg] } : {}), { status: 200 });
        }
        const siteRows = rowsBySite[siteUrl] ?? [];
        if (siteRows.length === 0) {
          return new Response(JSON.stringify({}), { status: 200 });
        }
        const impressions = siteRows.reduce((s, r) => s + (r.impressions ?? 0), 0);
        const clicks = siteRows.reduce((s, r) => s + (r.clicks ?? 0), 0);
        const position =
          impressions > 0
            ? siteRows.reduce((s, r) => s + (r.position ?? 0) * (r.impressions ?? 0), 0) / impressions
            : 0;
        return new Response(
          JSON.stringify({
            rows: [
              {
                clicks,
                impressions,
                ctr: impressions > 0 ? clicks / impressions : 0,
                position,
              },
            ],
          }),
          { status: 200 },
        );
      }
      if (['page', 'date'].includes(reqBody.dimensions[0])) {
        return new Response(JSON.stringify({}), { status: 200 });
      }
      assert.deepEqual(reqBody.dimensions, ['query']);
      return new Response(JSON.stringify({ rows: rowsBySite[siteUrl] ?? [] }), { status: 200 });
    }
    throw new Error(`Unexpected fetch URL: ${url}`);
  };

  const tempDir = mkdtempSync(join(tmpdir(), 'waibi-gsc-'));
  try {
    // Case 1: first default property visible with 0 rows, second visible with rows -> selects second
    const logsFallback = [];
    const origLog = console.log;
    console.log = (...args) => logsFallback.push(args.join(' '));
    let fallbackRes;
    try {
      fallbackRes = await runSearchTelemetry(
        [],
        { GSC_SA_JSON: saJson },
        makeFetchMock({
          visibleSites: ['sc-domain:janmejai.in', 'https://janmejai2002.github.io/'],
          rowsBySite: {
            'sc-domain:janmejai.in': [],
            'https://janmejai2002.github.io/': [
              { keys: ['uber text to sql'], clicks: 2, impressions: 40, ctr: 0.05, position: 3.5 },
            ],
          },
        }),
        { reportsDir: tempDir },
      );
    } finally {
      console.log = origLog;
    }

    assert.equal(fallbackRes.site, 'https://janmejai2002.github.io/');
    assert.equal(fallbackRes.data.rows.length, 1);
    assert.deepEqual(fallbackRes.data.totals, {
      clicks: 2,
      impressions: 40,
      ctr: 0.05,
      position: 3.5,
    });
    assert.ok(existsSync(fallbackRes.outPath));
    const saved = JSON.parse(readFileSync(fallbackRes.outPath, 'utf8'));
    assert.equal(saved.site, 'https://janmejai2002.github.io/');
    assert.equal(saved.totals.impressions, 40);

    // Case 2: aggregate has data (1 click, 22 impressions) while query breakdown is empty -> treated as data, no warning
    const logsAggregateOnly = [];
    console.log = (...args) => logsAggregateOnly.push(args.join(' '));
    let aggOnlyRes;
    try {
      aggOnlyRes = await runSearchTelemetry(
        [],
        { GSC_SA_JSON: saJson },
        makeFetchMock({
          visibleSites: ['sc-domain:janmejai.in', 'https://janmejai2002.github.io/'],
          totalsBySite: {
            'sc-domain:janmejai.in': null,
            'https://janmejai2002.github.io/': {
              clicks: 1,
              impressions: 22,
              ctr: 1 / 22,
              position: 8.5,
            },
          },
          rowsBySite: {
            'sc-domain:janmejai.in': [],
            'https://janmejai2002.github.io/': [],
          },
        }),
        { reportsDir: tempDir },
      );
    } finally {
      console.log = origLog;
    }

    assert.equal(aggOnlyRes.site, 'https://janmejai2002.github.io/');
    assert.deepEqual(aggOnlyRes.data.totals, {
      clicks: 1,
      impressions: 22,
      ctr: 1 / 22,
      position: 8.5,
    });
    assert.equal(aggOnlyRes.data.rows.length, 0);
    assert.equal(
      logsAggregateOnly.some((line) => line.startsWith('WARNING:')),
      false,
      'aggregate impressions > 0 must not trigger zero-traffic WARNING',
    );
    const aggOutput = logsAggregateOnly.join('\n');
    assert.match(aggOutput, /query-level detail withheld by Google/);
    assert.match(aggOutput, /Totals \(0 rows\): clicks=1 \| impressions=22 \| ctr=4\.55% \| position=8\.5/);
    const savedAggOnly = JSON.parse(readFileSync(aggOnlyRes.outPath, 'utf8'));
    assert.equal(savedAggOnly.totals.impressions, 22);
    assert.equal(savedAggOnly.totals.clicks, 1);

    // Case 3: only first property visible with 0 aggregate impressions, second invisible -> loud warning naming all tried
    const logsEmpty = [];
    console.log = (...args) => logsEmpty.push(args.join(' '));
    let emptyRes;
    try {
      emptyRes = await runSearchTelemetry(
        [],
        { GSC_SA_JSON: saJson },
        makeFetchMock({
          visibleSites: ['sc-domain:janmejai.in'],
          rowsBySite: { 'sc-domain:janmejai.in': [] },
        }),
        { reportsDir: tempDir },
      );
    } finally {
      console.log = origLog;
    }

    assert.equal(emptyRes.site, 'sc-domain:janmejai.in');
    const warningLine = logsEmpty.find((line) => line.startsWith('WARNING:'));
    assert.ok(warningLine, 'expected a loud WARNING line when all properties return 0 aggregate impressions');
    assert.ok(warningLine.includes('sc-domain:janmejai.in'));
    assert.ok(warningLine.includes('https://janmejai2002.github.io/'));
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

// ── telemetry-summary.mjs ─────────────────────────────────────────────────────

test('telemetry-summary: parses committed baseline Bing fixtures, totals math, and ranking-but-invisible filter', async () => {
  const { bingFiles, gscFiles } = discoverTelemetryInputs(BASELINE_DIR);
  assert.equal(bingFiles.length, 2);
  assert.equal(gscFiles.length, 0);

  const bing = parseBingReports(bingFiles);
  const gsc = parseGscReports(gscFiles);
  const merged = mergeTelemetryReports({ bing, gsc, date: '2026-11-30' });

  assert.equal(bing.present, true);
  assert.equal(gsc.present, false);
  assert.equal(merged.totals.impressions, 185);
  assert.equal(merged.totals.clicks, 6);
  assert.ok(Math.abs(merged.totals.ctr - (6 / 185) * 100) < 1e-6);
  assert.equal(merged.totals.distinctQueries, 120);
  assert.equal(merged.totals.distinctPages, 25);

  assert.equal(merged.topQueries.length, 20);
  assert.equal(merged.topQueries[0].query, 'uber text to sql');
  assert.equal(merged.topQueries[0].impressions, 8);
  assert.equal(merged.topQueries[0].clicks, 1);

  assert.ok(merged.rankingButInvisible.length > 0);
  for (let i = 0; i < merged.rankingButInvisible.length; i += 1) {
    const q = merged.rankingButInvisible[i];
    assert.ok(q.avgPosition !== null && q.avgPosition <= 10, `expected pos <= 10 for ${q.query}`);
    assert.equal(q.clicks, 0, `expected 0 clicks for ${q.query}`);
    if (i > 0) {
      assert.ok(
        merged.rankingButInvisible[i - 1].impressions >= q.impressions,
        'rankingButInvisible should be sorted by impressions descending',
      );
    }
  }
  assert.equal(
    merged.rankingButInvisible.some((q) => q.query === 'uber text to sql'),
    false,
    'queries with clicks > 0 must not appear in rankingButInvisible',
  );
  assert.equal(merged.rankingButInvisible[0].query, 'uber querygpt');

  assert.equal(merged.topPages.length, 10);
  assert.equal(
    merged.topPages[0].page,
    'https://janmejai2002.github.io/blog/uber-querygpt-text-to-sql-case-study/',
  );
  assert.equal(merged.topPages[0].impressions, 65);
  assert.equal(merged.topPages[0].clicks, 4);
});

test('telemetry-summary: merges Bing + GSC real shapes, enforces <=10 && clicks===0 boundary, and tracks WoW deltas', async () => {
  const tempRoot = mkdtempSync(join(tmpdir(), 'waibi-summary-'));
  const inDir = join(tempRoot, 'in');
  const outDir = join(tempRoot, 'out');
  mkdirSync(inDir, { recursive: true });

  try {
    // Older Bing file for same property (should be ignored in favor of newer)
    const oldBingPath = join(inDir, '2026-11-16-bing.json');
    writeFileSync(
      oldBingPath,
      JSON.stringify({
        site: 'https://janmejai.in/',
        fetchedAt: '2026-11-16T06:15:00.000Z',
        traffic: [{ Date: '/Date(1794787200000)/', Impressions: 999, Clicks: 99 }],
        queries: [],
        pages: [],
      }),
    );

    const newBingPath = join(inDir, '2026-11-23-bing.json');
    writeFileSync(
      newBingPath,
      JSON.stringify({
        site: 'https://janmejai.in/',
        fetchedAt: '2026-11-23T06:15:00.000Z',
        traffic: [
          { Date: '/Date(1795392000000)/', Impressions: 60, Clicks: 3 },
          { Date: '/Date(1795478400000)/', Impressions: 40, Clicks: 1 },
        ],
        queries: [
          { Query: 'boundary pos 10', Impressions: 20, Clicks: 0, AvgImpressionPosition: 10 },
          { Query: 'too low pos 10.1', Impressions: 30, Clicks: 0, AvgImpressionPosition: 10.1 },
          { Query: 'shared query', Impressions: 25, Clicks: 2, AvgImpressionPosition: 4 },
        ],
        pages: [
          { Query: 'https://janmejai.in/blog/a/', Impressions: 50, Clicks: 2 },
          { DocumentUrl: 'https://janmejai.in/blog/b/', Impressions: 50, Clicks: 2 },
        ],
      }),
    );

    const gscPath = join(inDir, 'search-telemetry.json');
    writeFileSync(
      gscPath,
      JSON.stringify({
        site: 'sc-domain:janmejai.in',
        startDate: '2026-10-26',
        endDate: '2026-11-23',
        fetchedAt: '2026-11-23T06:00:00.000Z',
        rows: [
          { keys: ['shared query'], clicks: 3, impressions: 75, ctr: 0.04, position: 2.0 },
          { keys: ['gsc invisible'], clicks: 0, impressions: 15, ctr: 0, position: 6.5 },
        ],
      }),
    );
    utimesSync(oldBingPath, 1_700_000_000, 1_700_000_000);

    // Dry-run must write nothing
    const dryOutDir = join(tempRoot, 'dry-out');
    const origLog = console.log;
    const dryLogs = [];
    console.log = (...args) => dryLogs.push(args.join(' '));
    let dryRes;
    try {
      dryRes = await runTelemetrySummary([
        '--dry-run',
        `--dir=${inDir}`,
        `--out=${dryOutDir}`,
        '--date=2026-11-23',
      ]);
    } finally {
      console.log = origLog;
    }

    assert.equal(dryRes.dryRun, true);
    assert.equal(existsSync(dryOutDir), false, '--dry-run must not create output directory or files');
    assert.ok(dryLogs.join('\n').includes('# Search Telemetry Summary — 2026-11-23'));

    // Real write for week 1 (2026-11-23)
    console.log = () => {};
    let week1;
    try {
      week1 = await runTelemetrySummary([
        `--dir=${inDir}`,
        `--out=${outDir}`,
        '--date=2026-11-23',
      ]);
    } finally {
      console.log = origLog;
    }

    assert.equal(week1.merged.bing.impressions, 100);
    assert.equal(week1.merged.bing.clicks, 4);
    assert.equal(week1.merged.gsc.impressions, 90);
    assert.equal(week1.merged.gsc.clicks, 3);
    assert.equal(week1.merged.totals.impressions, 190);
    assert.equal(week1.merged.totals.clicks, 7);
    assert.ok(Math.abs(week1.merged.totals.ctr - (7 / 190) * 100) < 1e-6);
    assert.equal(week1.merged.totals.distinctQueries, 4);
    assert.equal(week1.merged.totals.distinctPages, 2);

    const shared = week1.merged.allQueries.find((q) => q.query === 'shared query');
    assert.equal(shared.impressions, 100);
    assert.equal(shared.clicks, 5);
    assert.deepEqual(shared.sources, ['Bing', 'GSC']);
    assert.ok(Math.abs(shared.avgPosition - (4 * 25 + 2 * 75) / 100) < 1e-6);

    const rbiQueries = week1.merged.rankingButInvisible.map((q) => q.query);
    assert.deepEqual(rbiQueries, ['boundary pos 10', 'gsc invisible']);

    assert.ok(existsSync(join(outDir, '2026-11-23.md')));
    assert.ok(existsSync(join(outDir, '2026-11-23.json')));

    // Week 2 (2026-11-30) with increased GSC traffic -> checks WoW deltas
    writeFileSync(
      gscPath,
      JSON.stringify({
        site: 'sc-domain:janmejai.in',
        startDate: '2026-11-02',
        endDate: '2026-11-30',
        fetchedAt: '2026-11-30T06:00:00.000Z',
        rows: [
          { keys: ['shared query'], clicks: 6, impressions: 105, ctr: 6 / 105, position: 2.0 },
          { keys: ['gsc invisible'], clicks: 0, impressions: 15, ctr: 0, position: 6.5 },
        ],
      }),
    );

    console.log = () => {};
    let week2;
    try {
      week2 = await runTelemetrySummary([
        `--dir=${inDir}`,
        `--out=${outDir}`,
        '--date=2026-11-30',
      ]);
    } finally {
      console.log = origLog;
    }

    assert.equal(week2.deltas.previousDate, '2026-11-23');
    assert.equal(week2.deltas.combined.impressions, 30);
    assert.equal(week2.deltas.combined.clicks, 3);
    assert.match(week2.markdown, /Comparing against earlier report from \*\*2026-11-23\*\*/);
    assert.match(week2.markdown, /\*\*Combined\*\* \| \+30 \| \+3 \|/);

    // Missing both inputs must reject (exit 1 in CLI)
    const emptyInDir = join(tempRoot, 'empty-in');
    mkdirSync(emptyInDir, { recursive: true });
    await assert.rejects(
      () => runTelemetrySummary([`--dir=${emptyInDir}`, `--out=${outDir}`]),
      /No telemetry JSON files/,
    );

    assert.throws(() => parseSummaryArgs(['--date=not-a-date']), /--date must be a valid/);
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});

test('telemetry-summary: uses the Google property total, not the sum of query rows, and reports weeks and pages', () => {
  const gsc = parseGscReports([
    {
      name: 'search-telemetry.json',
      data: {
        site: 'sc-domain:janmejai.in',
        startDate: '2026-09-22',
        endDate: '2026-12-21',
        totals: { clicks: 27, impressions: 7103, ctr: 27 / 7103, position: 17.9 },
        rows: [{ keys: ['a search'], clicks: 0, impressions: 58, position: 9 }],
        pageRows: [{ keys: ['https://janmejai.in/news/'], clicks: 3, impressions: 3409 }],
        dateRows: [
          { keys: ['2026-12-07'], clicks: 2, impressions: 100 },
          { keys: ['2026-12-13'], clicks: 3, impressions: 200 },
          { keys: ['2026-12-14'], clicks: 1, impressions: 50 },
        ],
      },
    },
  ]);
  assert.equal(gsc.impressions, 7103);
  assert.equal(gsc.clicks, 27);
  assert.equal(gsc.position.toFixed(1), '17.9');
  assert.equal(gsc.pages[0].impressions, 3409);
  assert.deepEqual(gsc.weeks, [
    { weekStart: '2026-12-07', impressions: 300, clicks: 5, complete: true },
    { weekStart: '2026-12-14', impressions: 50, clicks: 1, complete: false },
  ]);
});

test('both weekly telemetry workflows read both engines before writing the shared summary', () => {
  for (const name of ['search-telemetry.yml', 'bing-telemetry.yml']) {
    const yml = readFileSync(new URL(`../../.github/workflows/${name}`, import.meta.url), 'utf8');
    const summary = yml.indexOf('telemetry-summary.mjs');
    assert.ok(yml.indexOf('scripts/search-telemetry.mjs') < summary && yml.includes('scripts/search-telemetry.mjs'), name);
    assert.ok(yml.indexOf('scripts/bing-telemetry.mjs') < summary && yml.includes('scripts/bing-telemetry.mjs'), name);
  }
});

test('the Sheet is read signed in, and a sign-in page is refused', async () => {
  const { generateKeyPairSync } = await import('node:crypto');
  const { fetchSheet, resetSheetLogin } = await import('./lib/sheet.mjs');
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs8', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } });
  const env = { GSC_SA_JSON: JSON.stringify({ client_email: 'robot@example.test', private_key: privateKey }) };
  const sheet = 'https://docs.google.com/spreadsheets/d/x/export?format=csv';
  const calls = [];
  const reply = (body, type) => new Response(body, { headers: { 'content-type': type } });
  const fake = (body, type) => async (url, options) => {
    calls.push([url, options]);
    return url.includes('oauth2') ? reply('{"access_token":"t"}', 'application/json') : reply(body, type);
  };
  const quiet = console.error;
  console.error = () => {};
  try {
    resetSheetLogin();
    assert.equal(await (await fetchSheet(sheet, { env, fetchImpl: fake('a,b', 'text/csv') })).text(), 'a,b');
    assert.equal(calls.at(-1)[1].headers.Authorization, 'Bearer t');
    const claims = JSON.parse(Buffer.from(calls[0][1].body.get('assertion').split('.')[1], 'base64url'));
    assert.match(claims.scope, /spreadsheets\.readonly/);
    await fetchSheet('https://example.test/feed.csv', { env, fetchImpl: fake('a', 'text/csv') });
    assert.equal(calls.at(-1)[1].headers.Authorization, undefined);
    await assert.rejects(fetchSheet(sheet, { env, fetchImpl: fake('<html>', 'text/html; charset=utf-8') }), /not readable/);
  } finally {
    console.error = quiet;
    resetSheetLogin();
  }
});

test('the watcher starts a run only for a reason, and within its limits', async () => {
  const { decide, LIMITS } = await import('./watch.mjs');
  const now = Date.parse('2026-12-26T12:00:00Z');
  const run = (hoursAgo, conclusion = 'success', status = 'completed', event = 'workflow_dispatch') => {
    const at = new Date(now - hoursAgo * 3600_000).toISOString();
    return { event, status, conclusion, createdAt: at, updatedAt: at };
  };
  const go = (over) => decide({ sheetNew: false, readyNew: false, news: [run(3)], publish: [run(3)], now, ...over }).start;
  assert.equal(go({}), null);
  assert.equal(go({ sheetNew: true }), 'sync-news.yml');
  assert.equal(go({ readyNew: true }), 'publish-from-notion.yml');
  assert.equal(go({ sheetNew: true, readyNew: true }), 'sync-news.yml');
  assert.equal(go({ sheetNew: true, publish: [run(0, null, 'in_progress')] }), null);
  assert.equal(go({ readyNew: true, publish: [run(0.1)] }), null);
  assert.equal(go({ news: [run(1, 'failure'), run(2)] }), 'sync-news.yml');
  assert.equal(go({ news: [run(1, 'failure'), run(2, 'failure'), run(3, 'failure')] }), null);
  assert.equal(go({ publish: [run(1, 'failure'), run(2)] }), 'publish-from-notion.yml');
  assert.equal(go({ sheetNew: true, news: Array.from({ length: LIMITS.news }, () => run(5)) }), null);
  assert.equal(go({ sheetNew: true, publish: Array.from({ length: LIMITS.publish }, () => run(5)) }), null);
  assert.equal(go({ readyNew: true, publish: Array.from({ length: LIMITS.publish }, () => run(5)) }), null);
  assert.equal(go({ sheetNew: true, news: Array.from({ length: LIMITS.news }, () => run(30)) }), 'sync-news.yml');
  assert.equal(go({ sheetNew: true, news: Array.from({ length: LIMITS.news }, () => run(5, 'success', 'completed', 'schedule')) }), 'sync-news.yml');
});
