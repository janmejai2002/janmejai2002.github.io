/**
 * Submits changed URLs to IndexNow (consumed by Bing, Yandex, Seznam, Naver —
 * and Bing's index is what ChatGPT and Copilot retrieval read from).
 *
 *   node scripts/indexnow.mjs https://janmejai.in/blog/foo/ [...]
 *   node scripts/indexnow.mjs site/src/content/blog/foo.md [...]
 *   git diff --name-only ... | node scripts/indexnow.mjs --stdin
 *   node scripts/indexnow.mjs --sitemap
 *
 * Chosen because it fits the standing rule that unattended automation may only
 * use credentials that cannot expire: the "key" is a static text file served
 * from the site root, no login, no token. The key is public by design — proof
 * of ownership is that the file exists on the host, not that the key is secret.
 *
 * Two rules from the protocol docs, honoured here: submit only URLs that
 * actually changed (the caller decides that; deploy.yml diffs the push), and
 * treat 429 as "back off", not "retry harder". Non-2xx never fails the caller —
 * a search-engine ping must not be able to fail a deploy.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HOST = 'janmejai.in';
const BASE_URL = `https://${HOST}`;
const here = dirname(fileURLToPath(import.meta.url));
const siteDir = join(here, '..');
const defaultRepoRoot = join(siteDir, '..');
const pub = join(siteDir, 'public');

const EXCLUDED_PATH_RE = /^\/(?:status|_[^/]+|404)(?:\/|$)/;

function isExcludedUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.origin !== BASE_URL || EXCLUDED_PATH_RE.test(parsed.pathname);
  } catch {
    return true;
  }
}

function normalizeSitePath(sitePath) {
  const clean = sitePath.split('#')[0].split('?')[0].trim();
  if (!clean.startsWith('/')) return null;
  if (EXCLUDED_PATH_RE.test(clean)) return null;
  const lastSegment = clean.split('/').pop() ?? '';
  const withSlash = clean === '/' || clean.endsWith('/') || lastSegment.includes('.') ? clean : `${clean}/`;
  return `${BASE_URL}${withSlash}`;
}

function readDataIds(filePath) {
  try {
    const src = readFileSync(filePath, 'utf8');
    return [...src.matchAll(/^\s*id:\s*'([^']+)'/gm)].map((m) => m[1]);
  } catch {
    return [];
  }
}

function readInferenceSlugs(repoRoot) {
  try {
    return readdirSync(join(repoRoot, 'site', 'src', 'content', 'inference'))
      .filter((f) => f.endsWith('.md'))
      .map((f) => f.replace(/\.md$/, ''));
  } catch {
    return [];
  }
}

const EXACT_PAGE_MAP = {
  'site/src/pages/index.astro': ['/'],
  'site/src/pages/about.astro': ['/about/'],
  'site/src/pages/how-it-runs.astro': ['/how-it-runs/'],
  'site/public/punchcard/index.html': ['/punchcard/'],
  'site/public/me/index.html': ['/me/'],
  'site/src/pages/blog/index.astro': ['/blog/'],
  'site/src/pages/questions.astro': ['/questions/'],
  'site/src/pages/news/index.astro': ['/news/'],
  'site/src/pages/news/[archive].astro': ['/news/'],
  'site/src/data/news.json': ['/news/'],
  'site/src/data/news-archive.ts': ['/news/'],
  'site/src/pages/tracker.astro': ['/tracker/'],
  'site/src/data/agent-tracker.ts': ['/tracker/'],
  'site/src/pages/tools/prompt-caching-calculator.astro': ['/tools/prompt-caching-calculator/'],
  'site/src/data/caching.ts': ['/tools/prompt-caching-calculator/'],
  'site/src/pages/inference/index.astro': ['/inference/'],
  'site/src/pages/inference/glossary/index.astro': ['/inference/glossary/'],
  'site/src/pages/inference/campus/index.astro': ['/inference/campus/'],
  'site/src/pages/inference/read/index.astro': ['/inference/read/'],
  'site/src/data/inference.ts': ['/inference/', '/inference/read/', '/inference/glossary/', '/inference/campus/'],
  'site/src/pages/work.astro': ['/work/'],
  'site/src/pages/work/index.astro': ['/work/'],
  'site/src/pages/advisory.astro': ['/advisory/'],
  'site/src/pages/advisory/index.astro': ['/advisory/'],
  'site/src/pages/products.astro': ['/products/'],
  'site/src/pages/products/index.astro': ['/products/'],
  'site/src/data/products.ts': ['/advisory/', '/products/'],
};

/**
 * Maps a changed repo path, site-relative path, or canonical URL to absolute
 * https://janmejai.in URLs while preserving exclusions (e.g. /status/).
 */
export function mapChangedPath(rawPath, repoRoot = defaultRepoRoot) {
  const trimmed = String(rawPath ?? '').trim();
  if (!trimmed) return [];

  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return isExcludedUrl(trimmed) ? [] : [trimmed];
  }

  let p = trimmed.replace(/\\/g, '/').replace(/^\.\//, '');
  if (p.startsWith('/')) {
    const url = normalizeSitePath(p);
    return url ? [url] : [];
  }

  if (p.startsWith('src/')) p = `site/${p}`;

  // Explicitly excluded pages/data (e.g. noindex /status/)
  if (p === 'site/src/pages/status.astro' || p === 'site/src/data/status.json' || p === 'site/src/pages/404.astro') {
    return [];
  }
  if (/^site\/src\/pages\/(?:.*\/)?_[^/]+$/.test(p)) {
    return [];
  }

  if (EXACT_PAGE_MAP[p]) {
    return EXACT_PAGE_MAP[p].map((route) => `${BASE_URL}${route}`);
  }

  const blogMatch = /^site\/src\/content\/blog\/(.+)\.md$/.exec(p);
  if (blogMatch) {
    return [`${BASE_URL}/blog/${blogMatch[1]}/`];
  }

  const inferenceDocMatch = /^site\/src\/content\/inference\/(.+)\.md$/.exec(p);
  if (inferenceDocMatch) {
    return [`${BASE_URL}/inference/read/${inferenceDocMatch[1]}/`, `${BASE_URL}/inference/read/`];
  }

  if (p === 'site/src/pages/inference/read/[slug].astro') {
    return [
      `${BASE_URL}/inference/read/`,
      ...readInferenceSlugs(repoRoot).map((slug) => `${BASE_URL}/inference/read/${slug}/`),
    ];
  }

  const inferencePageMatch = /^site\/src\/pages\/inference\/([^[\]_]+?)(?:\/index)?\.astro$/.exec(p);
  if (inferencePageMatch) {
    return [`${BASE_URL}/inference/${inferencePageMatch[1]}/`];
  }

  if (p === 'site/src/pages/topics/[topic].astro' || p === 'site/src/data/topics.ts') {
    return readDataIds(join(repoRoot, 'site', 'src', 'data', 'topics.ts')).map(
      (id) => `${BASE_URL}/topics/${id}/`,
    );
  }

  if (p === 'site/src/pages/[track].astro' || p === 'site/src/data/tracks.ts') {
    return readDataIds(join(repoRoot, 'site', 'src', 'data', 'tracks.ts')).map(
      (id) => `${BASE_URL}/${id}/`,
    );
  }

  return [];
}

/** Maps a list of changed paths/URLs to a sorted, deduplicated list of allowed URLs. */
export function mapChangedPaths(paths, repoRoot = defaultRepoRoot) {
  const out = new Set();
  for (const item of paths) {
    for (const url of mapChangedPath(item, repoRoot)) {
      if (!isExcludedUrl(url)) out.add(url);
    }
  }
  return [...out].sort();
}

async function fetchSitemapUrls() {
  try {
    const res = await fetch(`${BASE_URL}/sitemap-0.xml`);
    if (!res.ok) {
      console.error(`indexnow: sitemap fetch HTTP ${res.status} — skipping backfill`);
      return [];
    }
    const xml = await res.text();
    return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map((m) => m[1])
      .filter((u) => !isExcludedUrl(u));
  } catch (err) {
    console.error(`indexnow: sitemap fetch error (${err.message}) — skipping backfill`);
    return [];
  }
}

async function main() {
  // The key file is the one 32-hex-named .txt in public/. Reading it from disk
  // keeps this script and the served file incapable of disagreeing.
  const keyFile = readdirSync(pub).find((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  if (!keyFile) {
    console.error('indexnow: no key file in site/public/ — nothing submitted');
    process.exit(0);
  }
  const key = readFileSync(join(pub, keyFile), 'utf8').trim();

  // --sitemap submits every live URL: for a one-off backlog push after a deploy,
  // not for routine use, since the protocol asks for changed URLs only.
  const args = process.argv.slice(2);
  const useSitemap = args.includes('--sitemap');
  const useStdin = args.includes('--stdin');
  const dryRun = args.includes('--dry-run');
  const inputs = args.filter((a) => !a.startsWith('--'));

  if (useStdin) {
    const stdinText = readFileSync(0, 'utf8');
    for (const line of stdinText.split(/\r?\n/)) {
      if (line.trim()) inputs.push(line);
    }
  }

  const fromPaths = mapChangedPaths(inputs);
  const fromSitemap = useSitemap ? await fetchSitemapUrls() : [];
  const urls = [...new Set([...fromPaths, ...fromSitemap])].filter((u) => !isExcludedUrl(u));

  if (!urls.length) {
    console.log('indexnow: no URLs to submit');
    process.exit(0);
  }

  if (dryRun) {
    console.log(`indexnow: dry run — ${urls.length} URL(s)`);
    for (const u of urls) console.log(`  · ${u}`);
    process.exit(0);
  }

  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: HOST,
        key,
        keyLocation: `${BASE_URL}/${keyFile}`,
        urlList: urls,
      }),
    });

    if (res.ok) {
      console.log(`indexnow: submitted ${urls.length} URL(s), HTTP ${res.status}`);
      for (const u of urls) console.log(`  · ${u}`);
    } else if (res.status === 429) {
      console.error('indexnow: 429 — rate limited; the next deploy will resubmit. Not failing the run.');
    } else {
      console.error(`indexnow: HTTP ${res.status} — ${await res.text()}. Not failing the run.`);
    }
  } catch (err) {
    console.error(`indexnow: request failed (${err.message}). Not failing the run.`);
  }
  process.exit(0);
}

const isMain = (() => {
  if (!process.argv[1]) return false;
  const a = resolve(process.argv[1]);
  const b = resolve(fileURLToPath(import.meta.url));
  return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
})();

if (isMain) {
  await main();
}
