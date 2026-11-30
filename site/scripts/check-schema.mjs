/**
 * Post-build JSON-LD schema gate against emitted HTML in site/dist.
 *
 * Usage:
 *   node scripts/check-schema.mjs
 *   node scripts/check-schema.mjs --only=blog/ --limit=20
 *   node scripts/check-schema.mjs --self-test
 */
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const DEFAULT_DIST = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const SCRIPT_TAG_RE = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
const LD_JSON_TYPE_RE = /\btype\s*=\s*(?:"application\/ld\+json"|'application\/ld\+json'|application\/ld\+json)(?=\s|$|>)/i;

const isPlainObject = (val) => val !== null && typeof val === 'object' && !Array.isArray(val);
const hasNonEmptyString = (val) => typeof val === 'string' && val.trim().length > 0;
const hasValue = (val) => {
  if (typeof val === 'string') return val.trim().length > 0;
  if (Array.isArray(val)) return val.length > 0;
  if (isPlainObject(val)) return Object.keys(val).length > 0;
  return false;
};

function getTypes(node) {
  const raw = node['@type'];
  if (typeof raw === 'string') return raw.trim() ? [raw.trim()] : [];
  if (Array.isArray(raw)) return raw.filter(hasNonEmptyString).map((t) => t.trim());
  return [];
}

function collectTypedNodes(root) {
  const nodes = [];
  const seen = new Set();
  const visit = (val) => {
    if (!val || typeof val !== 'object') return;
    if (seen.has(val)) return;
    seen.add(val);
    if (Array.isArray(val)) {
      for (const item of val) visit(item);
      return;
    }
    if (getTypes(val).length > 0) nodes.push(val);
    for (const child of Object.values(val)) visit(child);
  };
  visit(root);
  return nodes;
}

export function extractJsonLdBlocks(html) {
  const blocks = [];
  SCRIPT_TAG_RE.lastIndex = 0;
  let match;
  while ((match = SCRIPT_TAG_RE.exec(html)) !== null) {
    if (LD_JSON_TYPE_RE.test(match[1])) {
      blocks.push(match[2]);
    }
  }
  return blocks;
}

export function validateSchemaBlock(raw, blockIndex = 1) {
  const errors = [];
  const warnings = [];
  const addError = (msg) => errors.push({ level: 'error', block: blockIndex, message: msg });

  let parsed;
  try {
    parsed = JSON.parse(raw.trim());
  } catch (err) {
    addError(`invalid JSON (${err.message})`);
    return { parsed: false, errors, warnings };
  }

  if (!isPlainObject(parsed)) {
    addError('top-level JSON-LD must be an object');
    return { parsed: true, errors, warnings };
  }

  const ctx = parsed['@context'];
  const validContext = hasNonEmptyString(ctx) || (isPlainObject(ctx) && Object.keys(ctx).length > 0);
  if (!validContext) {
    addError('missing or invalid "@context" (expected string or object)');
  }

  const hasType = getTypes(parsed).length > 0;
  const hasGraph = Array.isArray(parsed['@graph']);
  if (!hasType && !hasGraph) {
    addError('must have "@type" or a "@graph" array');
  }

  for (const node of collectTypedNodes(parsed)) {
    const types = getTypes(node);

    if (types.includes('BlogPosting') || types.includes('TechArticle')) {
      const kind = types.includes('TechArticle') ? 'TechArticle' : 'BlogPosting';
      if (!hasNonEmptyString(node.headline)) {
        addError(`${kind} missing "headline"`);
      }
      if (!hasNonEmptyString(node.datePublished)) {
        addError(`${kind} missing "datePublished"`);
      }
      if (!hasValue(node.author)) {
        addError(`${kind} missing "author"`);
      }
      if (!hasValue(node.mainEntityOfPage) && !hasNonEmptyString(node.url)) {
        addError(`${kind} missing "mainEntityOfPage" or "url"`);
      }
    }

    if (types.includes('BreadcrumbList')) {
      const items = node.itemListElement;
      const hasPosition =
        Array.isArray(items) &&
        items.some(
          (item) =>
            isPlainObject(item) &&
            item.position !== undefined &&
            item.position !== null &&
            String(item.position).trim() !== ''
        );
      if (!Array.isArray(items) || items.length === 0 || !hasPosition) {
        addError('BreadcrumbList must have "itemListElement" with at least one "position"');
      }
    }
  }

  return { parsed: true, errors, warnings };
}

export function collectHtmlFiles(distDir, only = '') {
  const files = [];
  function walk(dir) {
    for (const entry of readdirSync(dir)) {
      const fullPath = join(dir, entry);
      const stat = statSync(fullPath);
      if (stat.isDirectory()) {
        if (entry === '_astro') continue;
        walk(fullPath);
      } else if (entry.endsWith('.html')) {
        const rel = relative(distDir, fullPath).replace(/\\/g, '/');
        if (rel === '404.html' || rel.endsWith('/404.html')) continue;
        if (only && !rel.includes(only)) continue;
        files.push({ fullPath, rel });
      }
    }
  }
  walk(distDir);
  files.sort((a, b) => a.rel.localeCompare(b.rel));
  return files;
}

export function scanDist(distDir, { only = '' } = {}) {
  const files = collectHtmlFiles(distDir, only);
  let blocksParsed = 0;
  const issues = [];

  for (const { fullPath, rel } of files) {
    const html = readFileSync(fullPath, 'utf8');
    const blocks = extractJsonLdBlocks(html);
    blocks.forEach((raw, idx) => {
      const result = validateSchemaBlock(raw, idx + 1);
      if (result.parsed) blocksParsed += 1;
      for (const err of result.errors) {
        issues.push({ rel, ...err });
      }
      for (const warn of result.warnings) {
        issues.push({ rel, ...warn });
      }
    });
  }

  const errors = issues.filter((i) => i.level === 'error').length;
  const warnings = issues.filter((i) => i.level === 'warning').length;
  return {
    pagesScanned: files.length,
    blocksParsed,
    errors,
    warnings,
    issues,
  };
}

function parseArgs(argv) {
  let only = '';
  let limit = Infinity;
  let selfTest = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--self-test') {
      selfTest = true;
    } else if (arg.startsWith('--only=')) {
      only = arg.slice('--only='.length);
    } else if (arg === '--only' && i + 1 < argv.length) {
      only = argv[++i];
    } else if (arg.startsWith('--limit=')) {
      const n = Number.parseInt(arg.slice('--limit='.length), 10);
      if (!Number.isNaN(n) && n >= 0) limit = n;
    } else if (arg === '--limit' && i + 1 < argv.length) {
      const n = Number.parseInt(argv[++i], 10);
      if (!Number.isNaN(n) && n >= 0) limit = n;
    }
  }

  return { only, limit, selfTest };
}

function runSelfTest() {
  const validHtml = `
    <html><head>
      <script type="application/ld+json">
        {"@context":"https://schema.org","@graph":[
          {"@type":"BlogPosting","headline":"Test","datePublished":"2026-11-30T00:00:00Z","author":{"@id":"https://janmejai.in/#person"},"mainEntityOfPage":{"@id":"https://janmejai.in/blog/test/"}},
          {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home"}]}
        ]}
      </script>
    </head></html>`;
  const validBlocks = extractJsonLdBlocks(validHtml);
  assert.equal(validBlocks.length, 1);
  const validRes = validateSchemaBlock(validBlocks[0], 1);
  assert.equal(validRes.errors.length, 0);
  assert.equal(validRes.warnings.length, 0);

  const badJsonRes = validateSchemaBlock('{not json', 1);
  assert.equal(badJsonRes.parsed, false);
  assert.equal(badJsonRes.errors.length, 1);

  const missingRootRes = validateSchemaBlock('{"foo": 1}', 1);
  assert.equal(missingRootRes.errors.length, 2);

  const missingPostAndCrumb = validateSchemaBlock(
    JSON.stringify({
      '@context': { '@vocab': 'https://schema.org/' },
      '@graph': [
        { '@type': 'TechArticle' },
        { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', name: 'NoPos' }] },
      ],
    }),
    1
  );
  assert.equal(missingPostAndCrumb.errors.length, 5);

  const urlFallbackRes = validateSchemaBlock(
    JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'TechArticle',
      headline: 'Article with url',
      datePublished: '2026-11-30',
      author: 'Janmejai',
      url: 'https://janmejai.in/blog/x/',
    }),
    1
  );
  assert.equal(urlFallbackRes.errors.length, 0);

  const tmpDist = mkdtempSync(join(tmpdir(), 'check-schema-test-'));
  try {
    mkdirSync(join(tmpDist, '_astro'), { recursive: true });
    mkdirSync(join(tmpDist, 'blog', 'ok'), { recursive: true });
    mkdirSync(join(tmpDist, 'blog', 'bad'), { recursive: true });
    writeFileSync(join(tmpDist, '404.html'), '<script type="application/ld+json">{bad</script>');
    writeFileSync(join(tmpDist, '_astro', 'skip.html'), '<script type="application/ld+json">{bad</script>');
    writeFileSync(join(tmpDist, 'blog', 'ok', 'index.html'), validHtml);
    writeFileSync(
      join(tmpDist, 'blog', 'bad', 'index.html'),
      '<script type="application/ld+json">{bad json</script>'
    );

    const allScan = scanDist(tmpDist);
    assert.equal(allScan.pagesScanned, 2);
    assert.equal(allScan.blocksParsed, 1);
    assert.equal(allScan.errors, 1);
    assert.equal(allScan.warnings, 0);

    const onlyScan = scanDist(tmpDist, { only: 'blog/ok/' });
    assert.equal(onlyScan.pagesScanned, 1);
    assert.equal(onlyScan.errors, 0);
  } finally {
    rmSync(tmpDist, { recursive: true, force: true });
  }

  console.log('check-schema self-test: 11 assertions passed');
}

function main() {
  const { only, limit, selfTest } = parseArgs(process.argv.slice(2));
  if (selfTest) {
    runSelfTest();
    return;
  }

  if (!existsSync(DEFAULT_DIST)) {
    console.error(`check-schema: dist directory not found at ${DEFAULT_DIST} (run astro build first)`);
    process.exit(1);
  }

  const report = scanDist(DEFAULT_DIST, { only });
  const shown = Number.isFinite(limit) ? report.issues.slice(0, limit) : report.issues;
  for (const issue of shown) {
    const tag = issue.level === 'error' ? 'ERROR' : 'WARN ';
    console.log(`${tag} ${issue.rel} (block #${issue.block}): ${issue.message}`);
  }
  const omitted = report.issues.length - shown.length;
  if (omitted > 0) {
    console.log(`... ${omitted} more issue(s) omitted (--limit=${limit})`);
  }

  console.log(
    `check-schema: ${report.pagesScanned} pages scanned, ${report.blocksParsed} blocks parsed, ${report.errors} errors, ${report.warnings} warnings`
  );
  process.exit(report.errors > 0 ? 1 : 0);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
