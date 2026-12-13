/**
 * Bing Webmaster admin actions the web UI no longer offers (Site Move was
 * removed from the new Webmaster Tools) or that are easier to audit from CI.
 * Uses the same API key secrets as bing-telemetry.mjs and never prints them.
 *
 *   node scripts/bing-admin.mjs status        # sites, sitemaps, moves, crawl settings, quota
 *   node scripts/bing-admin.mjs site-move     # github.io -> janmejai.in (Global, Host)
 *   node scripts/bing-admin.mjs submit-feeds  # (re)submit janmejai.in sitemap + RSS
 */
import { resolveApiKey, redactApiKey } from './bing-telemetry.mjs';

const BASE = 'https://ssl.bing.com/webmaster/api.svc/json';
const OLD = 'https://janmejai2002.github.io/';
const NEW = 'https://janmejai.in/';
const FEEDS = [`${NEW}sitemap-index.xml`, `${NEW}rss.xml`];

const apiKey = resolveApiKey();
const action = process.argv[2] ?? 'status';

async function call(method, { siteUrl, body } = {}) {
  const qs = [siteUrl ? `siteUrl=${encodeURIComponent(siteUrl)}` : null, `apikey=${encodeURIComponent(apiKey)}`]
    .filter(Boolean)
    .join('&');
  const res = await fetch(`${BASE}/${method}?${qs}`, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json; charset=utf-8', Accept: 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} HTTP ${res.status}: ${redactApiKey(text, apiKey).replace(/\s+/g, ' ').slice(0, 400)}`);
  try {
    return JSON.parse(text)?.d ?? null;
  } catch {
    return text || null;
  }
}

const show = (label, value) => console.log(`\n## ${label}\n${JSON.stringify(value, null, 2)}`);

async function safe(label, fn) {
  try {
    show(label, await fn());
  } catch (err) {
    console.log(`\n## ${label}\nERROR: ${err.message}`);
  }
}

if (action === 'status') {
  // What a crawler gets from the old domain: the status code decides whether
  // Bing treats the move as permanent (301/308) or temporary (302/307).
  for (const url of [OLD, `${OLD}blog/`, `${OLD}blog/uber-querygpt-text-to-sql-case-study/`, 'http://www.janmejai.in/']) {
    await safe(`Redirect ${url}`, async () => {
      const res = await fetch(url, { redirect: 'manual', headers: { 'User-Agent': 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)' } });
      return { status: res.status, location: res.headers.get('location') };
    });
  }
  await safe('User sites', () => call('GetUserSites'));
  for (const site of [NEW, OLD]) {
    await safe(`Feeds (${site})`, () => call('GetFeeds', { siteUrl: site }));
    await safe(`Site moves (${site})`, () => call('GetSiteMoves', { siteUrl: site }));
    await safe(`Crawl settings (${site})`, () => call('GetCrawlSettings', { siteUrl: site }));
    await safe(`URL submission quota (${site})`, () => call('GetUrlSubmissionQuota', { siteUrl: site }));
    await safe(`Crawl issues (${site}, first 20)`, async () => (await call('GetCrawlIssues', { siteUrl: site }))?.slice?.(0, 20));
    await safe(`Blocked URLs (${site})`, () => call('GetBlockedUrls', { siteUrl: site }));
  }
} else if (action === 'site-move') {
  // MoveType Global = 1 (whole site to a new domain), MoveScope Host = 1.
  const settings = { SourceUrl: OLD, TargetUrl: NEW, MoveType: 1, MoveScope: 1, Date: `/Date(${Date.now()})/` };
  await call('SubmitSiteMove', { siteUrl: OLD, body: { siteUrl: OLD, settings } });
  console.log(`Site move submitted: ${OLD} -> ${NEW}`);
  await safe(`Site moves (${OLD})`, () => call('GetSiteMoves', { siteUrl: OLD }));
} else if (action === 'submit-feeds') {
  for (const feedUrl of FEEDS) {
    await safe(`SubmitFeed ${feedUrl}`, () => call('SubmitFeed', { siteUrl: NEW, body: { siteUrl: NEW, feedUrl } }));
  }
  await safe(`Feeds (${NEW})`, () => call('GetFeeds', { siteUrl: NEW }));
} else {
  console.error(`Unknown action "${action}". Use status, site-move or submit-feeds.`);
  process.exit(1);
}
