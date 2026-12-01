/**
 * Mirrors answer-first opener paragraphs from site/src/content/blog/*.md back
 * into their corresponding Notion pages (identified by frontmatter `notionId`),
 * so Notion re-renders never wipe out applied openers.
 *
 * Safe and dry-run-by-default:
 *   node site/scripts/sync-openers-to-notion.mjs [--dry-run] [--slug <slug>] [--limit <n>]
 *   node site/scripts/sync-openers-to-notion.mjs --commit [--slug <slug>] [--limit <n>]
 *
 * Guardrails:
 *   - Never sets `Draft Status` or mutates any Notion page properties.
 *   - Only inserts a single `paragraph` block via PATCH /v1/blocks/{id}/children
 *     with `after: anchorBlockId` when `--commit` is explicitly passed.
 *   - Redacts NOTION_TOKEN from all logs and error messages.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NOTION } from '../harness/registry.mjs';
import { rich } from '../harness/md-to-notion.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
export const DEFAULT_BLOG_DIR = join(HERE, '..', 'src', 'content', 'blog');
const NOTION_API_BASE = 'https://api.notion.com/v1';

const HEADER_PARAGRAPH_RE = /^\s*\*{0,2}\s*(?:meta description|slug|reader question)\s*\*{0,2}\s*:/i;
const HEADER_META_RE = /\b(?:meta description|slug|reader question)\s*:/i;
const TLDR_RE = /\btl\s*;?\s*dr\b/i;
const NON_PARAGRAPH_START_RE = /^(?:#{1,6}\s|>|[-*+]\s|\d+\.\s|<|```|~~~|\||---(?:\s|$)|\*\*\*(?:\s|$)|!\[)/;

/**
 * Redacts `authToken` and Bearer/Notion secret tokens from logs and errors.
 */
export function redactToken(text, authToken = '') {
  let out = String(text ?? '');
  if (authToken && String(authToken).trim()) {
    const t = String(authToken).trim();
    out = out.split(t).join('[REDACTED]');
  }
  out = out.replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]');
  out = out.replace(/\b(?:ntn|secret)_[A-Za-z0-9_-]{8,}\b/g, '[REDACTED]');
  return out;
}

/**
 * Resolves NOTION_TOKEN from environment or known local .env files.
 * Returns null if not configured.
 */
export function resolveNotionToken(env = process.env) {
  if (env?.NOTION_TOKEN && String(env.NOTION_TOKEN).trim()) {
    return String(env.NOTION_TOKEN).trim();
  }
  const candidates = [
    resolve(process.cwd(), '.env'),
    resolve(HERE, '..', '.env'),
    resolve(HERE, '..', '..', '.env'),
    'C:/Users/Janmejai/.env.global',
    'C:/Users/Janmejai/Notion/.env',
  ];
  const seen = new Set();
  for (const envPath of candidates) {
    if (seen.has(envPath)) continue;
    seen.add(envPath);
    try {
      const lines = readFileSync(envPath, 'utf8').split(/\r?\n/);
      const line = lines.find((l) => /^\s*NOTION_TOKEN\s*=/.test(l));
      if (line) {
        const val = line
          .slice(line.indexOf('=') + 1)
          .trim()
          .replace(/^["']|["']$/g, '');
        if (val) return val;
      }
    } catch {
      // ignore missing/unreadable .env files
    }
  }
  return null;
}

function unquoteYaml(raw) {
  const s = String(raw ?? '').trim();
  if ((s.startsWith("'") && s.endsWith("'")) || (s.startsWith('"') && s.endsWith('"'))) {
    return s.slice(1, -1).replace(/''/g, "'").trim();
  }
  return s;
}

/**
 * Extracts `{ notionId, slug, opener }` from a blog post markdown string
 * if it is a non-draft post with a valid `notionId` and a non-empty plain-text
 * paragraph between `<div class="tldr">...</div>` and the first `##` heading.
 * Returns `null` otherwise.
 */
export function extractOpenerFromMarkdown(markdown, slugOrOptions = null) {
  if (typeof markdown !== 'string' || !markdown.trim()) return null;

  const fmMatch = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  if (!fmMatch) return null;

  const [, frontmatter, body] = fmMatch;

  // Skip drafts
  if (/^draft:\s*true\b/im.test(frontmatter)) return null;

  // Extract notionId (skip missing or local-only)
  const notionMatch = frontmatter.match(/^notionId:\s*(.+)$/m);
  if (!notionMatch) return null;
  const notionId = unquoteYaml(notionMatch[1]);
  if (!notionId || /^local-only$/i.test(notionId)) return null;

  // Determine slug: explicit arg > frontmatter slug > heroImage path
  const explicitSlug =
    typeof slugOrOptions === 'string'
      ? slugOrOptions
      : slugOrOptions && typeof slugOrOptions === 'object'
        ? slugOrOptions.slug ?? null
        : null;
  let slug = explicitSlug ? String(explicitSlug).trim() : null;
  if (!slug) {
    const fmSlug = frontmatter.match(/^slug:\s*(.+)$/m);
    if (fmSlug) slug = unquoteYaml(fmSlug[1]).replace(/^\/+|\/+$/g, '');
  }
  if (!slug) {
    const heroMatch = frontmatter.match(/^heroImage:\s*['"]?.*?\/([a-z0-9-]+)-light\.webp['"]?/im);
    if (heroMatch) slug = heroMatch[1];
  }

  // Locate <div class="tldr"> ... </div>
  const tldrOpen = body.match(/<div\s+class=["']tldr["'][^>]*>/i);
  if (!tldrOpen || tldrOpen.index === undefined) return null;
  const afterOpen = body.slice(tldrOpen.index + tldrOpen[0].length);
  const closeIdx = afterOpen.search(/<\/div>/i);
  if (closeIdx === -1) return null;

  const afterClose = afterOpen.slice(closeIdx + '</div>'.length);

  // Must have a ## heading after </div>
  const h2Offset = afterClose.search(/^\s*##\s+/m);
  if (h2Offset === -1) return null;

  const between = afterClose.slice(0, h2Offset).trim();
  if (!between) return null;

  const paragraphs = between
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (!paragraphs.length) return null;

  const firstPara = paragraphs[0];
  if (NON_PARAGRAPH_START_RE.test(firstPara)) return null;

  const opener = firstPara.replace(/\s*\r?\n\s*/g, ' ').trim();
  if (!opener) return null;

  return { notionId, slug: slug ?? null, opener };
}

function richTextPlain(richText) {
  return (Array.isArray(richText) ? richText : [])
    .map((r) => r?.plain_text ?? r?.text?.content ?? '')
    .join('');
}

function normalizeText(s) {
  return String(s ?? '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Locates the TL;DR anchor block right before the first body H2 in a Notion
 * page's top-level children, and determines whether the opener paragraph is
 * already present before that H2.
 *
 * Returns `null` if no TL;DR anchor or body H2 can be located, or:
 *   { anchorBlockId, anchorBlock, firstH2BlockId, alreadyPresent, existingOpenerBlock, existingOpenerText }
 */
export function findTldrAnchorBlock(blocks, openerText = null) {
  if (!Array.isArray(blocks) || blocks.length === 0) return null;

  // Check if there is an explicit TL;DR heading/callout/toggle after index 0
  // before any non-TL;DR H2 (used to disambiguate an unlabelled header callout).
  const hasExplicitLaterTldr = blocks.slice(1).some((b) => {
    const t = b?.type;
    if (!t) return false;
    const txt = richTextPlain(b[t]?.rich_text).trim();
    return (
      (t === 'heading_1' || t === 'heading_2' || t === 'heading_3' || t === 'callout' || t === 'toggle') &&
      TLDR_RE.test(txt)
    );
  });

  let idx = 0;
  while (idx < blocks.length) {
    const b = blocks[idx];
    const t = b?.type;
    if (!t) {
      idx++;
      continue;
    }
    const txt = richTextPlain(b[t]?.rich_text).trim();

    if (t === 'quote') {
      idx++;
      continue;
    }
    if (t === 'callout') {
      if (HEADER_META_RE.test(txt)) {
        idx++;
        continue;
      }
      if (idx === 0 && hasExplicitLaterTldr && !TLDR_RE.test(txt)) {
        idx++;
        continue;
      }
      break;
    }
    if (t === 'paragraph' && (!txt || HEADER_PARAGRAPH_RE.test(txt))) {
      idx++;
      continue;
    }
    if (t === 'heading_1' && !TLDR_RE.test(txt)) {
      idx++;
      continue;
    }
    break;
  }

  let tldrAnchor = null;
  let firstBodyH2 = null;
  const paragraphsBetween = [];

  for (let i = idx; i < blocks.length; i++) {
    const b = blocks[i];
    const t = b?.type;
    if (!t) continue;
    const txt = richTextPlain(b[t]?.rich_text).trim();

    if (t === 'heading_2') {
      if (!tldrAnchor && TLDR_RE.test(txt)) {
        tldrAnchor = b;
        continue;
      }
      firstBodyH2 = b;
      break;
    }

    if ((t === 'heading_1' || t === 'heading_3') && !tldrAnchor && TLDR_RE.test(txt)) {
      tldrAnchor = b;
      continue;
    }

    if ((t === 'callout' || t === 'toggle') && paragraphsBetween.length === 0) {
      tldrAnchor = b;
      continue;
    }

    if ((t === 'bulleted_list_item' || t === 'numbered_list_item') && paragraphsBetween.length === 0) {
      tldrAnchor = b;
      continue;
    }

    if (t === 'paragraph') {
      if (!txt) continue;
      if (tldrAnchor) {
        paragraphsBetween.push({ block: b, text: txt });
      }
    }
  }

  if (!tldrAnchor || !firstBodyH2) return null;

  let alreadyPresent = false;
  let existingOpenerBlock = null;
  if (typeof openerText === 'string' && openerText.trim()) {
    const target = normalizeText(openerText);
    const match = paragraphsBetween.find((p) => normalizeText(p.text) === target);
    alreadyPresent = Boolean(match);
    existingOpenerBlock = match?.block ?? null;
  } else {
    alreadyPresent = paragraphsBetween.length > 0;
    existingOpenerBlock = paragraphsBetween[0]?.block ?? null;
  }

  return {
    anchorBlockId: tldrAnchor.id,
    anchorBlock: tldrAnchor,
    firstH2BlockId: firstBodyH2.id,
    alreadyPresent,
    existingOpenerBlock,
    existingOpenerText: existingOpenerBlock ? richTextPlain(existingOpenerBlock.paragraph?.rich_text).trim() : null,
  };
}

/**
 * Parses CLI flags for sync-openers-to-notion.mjs.
 * Dry-run is the default unless `--commit` is passed (and `--dry-run` is not).
 */
export function parseArgs(argv) {
  const opts = {
    dryRun: true,
    commit: false,
    slug: null,
    limit: null,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
      continue;
    }
    if (arg === '--dry-run') {
      opts.dryRun = true;
      continue;
    }
    if (arg === '--commit') {
      opts.commit = true;
      continue;
    }

    let flag = arg;
    let value;
    const eq = arg.indexOf('=');
    if (eq > 0 && arg.startsWith('--')) {
      flag = arg.slice(0, eq);
      value = arg.slice(eq + 1);
    }

    if (flag === '--slug') {
      if (value === undefined) {
        value = argv[++i];
      }
      if (!value || value.startsWith('--')) {
        throw new Error('Missing value for --slug.');
      }
      opts.slug = String(value)
        .trim()
        .replace(/\.md$/i, '')
        .replace(/^\/+|\/+$/g, '');
      continue;
    }

    if (flag === '--limit') {
      if (value === undefined) {
        value = argv[++i];
      }
      const n = Number(value);
      if (!Number.isInteger(n) || n <= 0) {
        throw new Error(`Invalid --limit value "${value}". Expected a positive integer.`);
      }
      opts.limit = n;
      continue;
    }

    throw new Error(`Unknown argument: ${arg}`);
  }

  // --dry-run explicitly wins if both --dry-run and --commit were supplied
  if (argv.includes('--dry-run')) {
    opts.dryRun = true;
    opts.commit = false;
  } else if (opts.commit) {
    opts.dryRun = false;
  }

  return opts;
}

/**
 * Loads candidate blog posts with extracted openers from `blogDir`.
 */
export function loadBlogOpeners({ blogDir = DEFAULT_BLOG_DIR, slug = null, limit = null } = {}) {
  if (!existsSync(blogDir)) return [];
  const files = readdirSync(blogDir)
    .filter((f) => f.endsWith('.md'))
    .sort();

  const out = [];
  for (const file of files) {
    const fileSlug = basename(file, '.md');
    if (slug && fileSlug !== slug) continue;
    const md = readFileSync(join(blogDir, file), 'utf8');
    const extracted = extractOpenerFromMarkdown(md, fileSlug);
    if (!extracted) continue;
    out.push({ ...extracted, file });
    if (limit && out.length >= limit) break;
  }
  return out;
}

/**
 * Creates a Notion REST client using `fetchImpl` with token redaction on errors.
 */
export function createNotionClient({ token, fetchImpl = globalThis.fetch } = {}) {
  if (!token) {
    throw new Error('No NOTION_TOKEN in the environment. Set NOTION_TOKEN in .env or as a repository secret.');
  }
  if (typeof fetchImpl !== 'function') {
    throw new Error('No fetch implementation available.');
  }

  async function request(path, { method = 'GET', body } = {}) {
    let res;
    try {
      res = await fetchImpl(`${NOTION_API_BASE}${path}`, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          'Notion-Version': NOTION.version,
          'Content-Type': 'application/json',
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });
    } catch (err) {
      throw new Error(redactToken(`Notion request failed on ${method} ${path}: ${err?.message ?? err}`, token));
    }

    if (!res.ok) {
      let bodyText = '';
      try {
        bodyText = await res.text();
      } catch {
        // ignore read error
      }
      throw new Error(redactToken(`Notion ${res.status} on ${method} ${path}: ${bodyText}`, token));
    }
    return res.json();
  }

  return {
    async listBlockChildren(blockId) {
      const results = [];
      let cursor;
      do {
        const qs = new URLSearchParams({ page_size: '100', ...(cursor ? { start_cursor: cursor } : {}) });
        const json = await request(`/blocks/${blockId}/children?${qs}`);
        results.push(...(json.results ?? []));
        cursor = json.has_more ? json.next_cursor : undefined;
      } while (cursor);
      return results;
    },

    async insertParagraphAfter(pageId, afterBlockId, text) {
      return request(`/blocks/${pageId}/children`, {
        method: 'PATCH',
        body: {
          after: afterBlockId,
          children: [
            {
              object: 'block',
              type: 'paragraph',
              paragraph: {
                rich_text: rich(text),
              },
            },
          ],
        },
      });
    },
  };
}

/**
 * Mirrors openers from markdown posts to their Notion pages.
 * Dry-run by default (`dryRun: true`).
 */
export async function syncOpeners({
  blogDir = DEFAULT_BLOG_DIR,
  slug = null,
  limit = null,
  dryRun = true,
  token = undefined,
  fetchImpl = globalThis.fetch,
  log = console.log,
} = {}) {
  const candidates = loadBlogOpeners({ blogDir, slug, limit });
  const authToken = token !== undefined ? token : resolveNotionToken();

  if (!candidates.length) {
    log(slug ? `No post with an opener found for slug "${slug}".` : 'No posts with openers found.');
    return { dryRun, total: 0, inserted: 0, planned: 0, skipped: 0, errors: 0, results: [] };
  }

  if (!authToken) {
    if (!dryRun) {
      throw new Error('Cannot run --commit without NOTION_TOKEN. Set NOTION_TOKEN in .env or environment.');
    }
    log(
      `[dry-run] No NOTION_TOKEN configured — skipping Notion block lookup; listing ${candidates.length} local opener candidate(s):`
    );
    const results = candidates.map((c) => {
      log(`  PLAN (no token) ${c.slug} (${c.notionId}) — "${c.opener.slice(0, 80)}${c.opener.length > 80 ? '...' : ''}"`);
      return { slug: c.slug, notionId: c.notionId, status: 'planned_local', anchorBlockId: null };
    });
    return { dryRun: true, total: candidates.length, inserted: 0, planned: results.length, skipped: 0, errors: 0, results };
  }

  const client = createNotionClient({ token: authToken, fetchImpl });
  const results = [];
  let inserted = 0;
  let planned = 0;
  let skipped = 0;
  let errors = 0;

  for (const post of candidates) {
    try {
      const blocks = await client.listBlockChildren(post.notionId);
      const anchor = findTldrAnchorBlock(blocks, post.opener);

      if (!anchor) {
        skipped++;
        log(`  SKIP (no TL;DR anchor before H2) ${post.slug} (${post.notionId})`);
        results.push({ slug: post.slug, notionId: post.notionId, status: 'skipped_no_anchor', anchorBlockId: null });
        continue;
      }

      if (anchor.alreadyPresent) {
        skipped++;
        log(`  SKIP (already synced) ${post.slug} (${post.notionId})`);
        results.push({
          slug: post.slug,
          notionId: post.notionId,
          status: 'skipped_already_present',
          anchorBlockId: anchor.anchorBlockId,
        });
        continue;
      }

      if (dryRun) {
        planned++;
        log(`  [dry-run] WOULD INSERT after ${anchor.anchorBlockId} on ${post.slug} (${post.notionId})`);
        results.push({
          slug: post.slug,
          notionId: post.notionId,
          status: 'planned',
          anchorBlockId: anchor.anchorBlockId,
        });
        continue;
      }

      await client.insertParagraphAfter(post.notionId, anchor.anchorBlockId, post.opener);
      inserted++;
      log(`  INSERTED after ${anchor.anchorBlockId} on ${post.slug} (${post.notionId})`);
      results.push({
        slug: post.slug,
        notionId: post.notionId,
        status: 'inserted',
        anchorBlockId: anchor.anchorBlockId,
      });
    } catch (err) {
      errors++;
      const safeMsg = redactToken(err?.message ?? err, authToken);
      log(`  ERROR ${post.slug} (${post.notionId}): ${safeMsg}`);
      results.push({ slug: post.slug, notionId: post.notionId, status: 'error', error: safeMsg });
    }
  }

  return {
    dryRun,
    total: candidates.length,
    inserted,
    planned,
    skipped,
    errors,
    results,
  };
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }

  if (opts.help) {
    console.log(
      'Usage: node site/scripts/sync-openers-to-notion.mjs [--dry-run | --commit] [--slug <slug>] [--limit <n>]'
    );
    return;
  }

  const mode = opts.dryRun ? 'dry-run' : 'commit';
  console.log(`── Sync openers markdown -> Notion (${mode})`);
  const summary = await syncOpeners({
    slug: opts.slug,
    limit: opts.limit,
    dryRun: opts.dryRun,
  });
  console.log(
    `Summary: total=${summary.total} planned=${summary.planned} inserted=${summary.inserted} skipped=${summary.skipped} errors=${summary.errors}`
  );
  if (summary.errors > 0) process.exit(1);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    const tok = resolveNotionToken();
    console.error(redactToken(err?.message ?? err, tok));
    process.exit(1);
  });
}
