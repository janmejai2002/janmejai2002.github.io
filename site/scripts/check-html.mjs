/**
 * Post-build HTML validation gate against emitted HTML in site/dist.
 *
 * Uses .htmlvalidate.json at the repository root (extends html-validate:recommended
 * with two documented relaxations:
 *   1. "no-inline-style": "off" — the wAIbi-sabi design system passes per-item
 *      CSS custom properties inline (--accent, --tint, --edge, computed clip-path).
 *   2. "valid-id": ["error", { "relaxed": true }] — HTML5 allows heading IDs
 *      that begin with a digit (e.g. "3-ways-…").
 * )
 *
 * Exclusions:
 *   - site/dist/news/** — the /news/ archive listings (up to 5.4 MB) make
 *     html-validate run for >10 minutes, so they are skipped here.
 *   - Astro meta-refresh redirect stubs — lowercase <!doctype html> stubs with
 *     no page content.
 *
 * Usage:
 *   node scripts/check-html.mjs      (from site/)
 *   npm --prefix site run check:html (from repo root)
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const siteDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = resolve(siteDir, '..');
const distDir = join(siteDir, 'dist');
const configPath = join(repoRoot, '.htmlvalidate.json');
const binPath = join(siteDir, 'node_modules', 'html-validate', 'bin', 'html-validate.js');

if (!existsSync(distDir)) {
  console.error(`check-html: build output not found at ${distDir} — run "npm run build" first`);
  process.exit(1);
}
if (!existsSync(binPath)) {
  console.error(`check-html: html-validate binary not found at ${binPath} — run "npm install" in site/`);
  process.exit(1);
}

const REDIRECT_STUB_RE = /http-equiv\s*=\s*["']?refresh["']?/i;
const MAX_ARG_CHARS = 24000;

const files = [];
let skippedNews = 0;
let skippedRedirects = 0;

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const fullPath = join(dir, name);
    const stat = statSync(fullPath);
    const relFromDist = relative(distDir, fullPath).split(sep).join('/');

    if (stat.isDirectory()) {
      // /news/ archive listings (up to 5.4 MB) take >10 min in html-validate.
      if (relFromDist === 'news' || relFromDist.startsWith('news/')) {
        skippedNews += countHtml(fullPath);
        continue;
      }
      walk(fullPath);
      continue;
    }

    if (!name.endsWith('.html')) continue;

    const head = readFileSync(fullPath, 'utf8').slice(0, 500);
    if (REDIRECT_STUB_RE.test(head)) {
      skippedRedirects += 1;
      continue;
    }

    // Forward slashes avoid glob-escape interpretation on Windows.
    files.push(relative(repoRoot, fullPath).split(sep).join('/'));
  }
}

function countHtml(dir) {
  let count = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) count += countHtml(p);
    else if (name.endsWith('.html')) count += 1;
  }
  return count;
}

walk(distDir);
files.sort();

if (files.length === 0) {
  console.error('check-html: no HTML files found to validate');
  process.exit(1);
}

// Batch arguments so Windows CreateProcess 32 KB limit is never exceeded as the blog grows.
const batches = [];
let current = [];
let currentLen = 0;
for (const f of files) {
  if (current.length > 0 && currentLen + f.length + 1 > MAX_ARG_CHARS) {
    batches.push(current);
    current = [];
    currentLen = 0;
  }
  current.push(f);
  currentLen += f.length + 1;
}
if (current.length > 0) batches.push(current);

let exitCode = 0;
for (const batch of batches) {
  const res = spawnSync(
    process.execPath,
    [binPath, '--config', configPath.split(sep).join('/'), ...batch],
    { cwd: repoRoot, stdio: 'inherit' }
  );
  if (res.error) {
    console.error(`check-html: failed to run html-validate: ${res.error.message}`);
    process.exit(1);
  }
  // spawnSync reports a killed child as status: null + signal set, with no
  // res.error. Treat that as a failure: a gate that dies must never look green.
  if (res.signal) {
    console.error(`check-html: html-validate was killed by signal ${res.signal}`);
    process.exit(1);
  }
  if (typeof res.status !== 'number') {
    console.error('check-html: html-validate exited without a status code');
    process.exit(1);
  }
  if (res.status !== 0) {
    exitCode = res.status;
  }
}

const statusLabel = exitCode === 0 ? 'passed' : `failed (exit ${exitCode})`;
console.log(
  `check-html: ${statusLabel} — checked ${files.length} files (skipped ${skippedNews} news, ${skippedRedirects} redirect stubs)`
);
process.exit(exitCode);
