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

import {
  parseArgs as parseSearchArgs,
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
