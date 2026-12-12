/**
 * Minimal Notion REST helpers, shared by the publish scripts.
 *
 * No SDK on purpose: sync-news.mjs already talks to the API with plain fetch,
 * and one dependency-free module is easier to run in CI than a package.
 *
 * Token resolution: $NOTION_TOKEN first (that is what GitHub Actions provides),
 * falling back to the local .env so the scripts also run on this machine.
 */
import { readFileSync } from 'node:fs';

import { NOTION } from '../../harness/registry.mjs';
const NOTION_VERSION = NOTION.version;
const LOCAL_ENVS = ['C:/Users/Janmejai/.env.global', 'C:/Users/Janmejai/Notion/.env'];

export const PIPELINE_DS = NOTION.radar;
export const PRODUCTION_DS = NOTION.production;

export function token() {
  if (process.env.NOTION_TOKEN) return process.env.NOTION_TOKEN.trim();
  for (const envPath of LOCAL_ENVS) {
    try {
      const line = readFileSync(envPath, 'utf8')
        .split(/\r?\n/)
        .find((l) => l.startsWith('NOTION_TOKEN='));
      if (line) return line.slice('NOTION_TOKEN='.length).trim().replace(/^["']|["']$/g, '');
    } catch {
      /* continue checking next path */
    }
  }
  throw new Error('No NOTION_TOKEN in the environment. Set NOTION_TOKEN in .env.global or as a repository secret.');
}

// Notion allows about three requests a second per integration. close-loop
// alone reads ~200 pages per deploy, so pace every call rather than burst.
const MIN_GAP_MS = 340;
let lastCall = 0;

export async function api(path, { method = 'GET', body } = {}) {
  // Notion rate-limits bursts (429, 2026-12-09 failed a whole publish run on
  // one) and has brief 5xx blips. Retry those a few times, honouring
  // Retry-After; anything else (401, 400, 404) fails at once.
  let res;
  for (let attempt = 0; ; attempt++) {
    const gap = lastCall + MIN_GAP_MS - Date.now();
    if (gap > 0) await new Promise((r) => setTimeout(r, gap));
    lastCall = Date.now();
    res = await fetch(`https://api.notion.com/v1${path}`, {
      method,
      headers: {
        Authorization: `Bearer ${token()}`,
        'Notion-Version': NOTION_VERSION,
        'Content-Type': 'application/json',
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const retryable = res.status === 429 || res.status >= 500;
    if (!retryable || attempt >= 4) break;
    const after = Number(res.headers.get('retry-after'));
    const waitMs = Number.isFinite(after) && after > 0 ? after * 1000 : 1000 * 2 ** attempt;
    await res.text().catch(() => {});
    await new Promise((r) => setTimeout(r, Math.min(waitMs, 30000)));
  }
  if (!res.ok) {
    throw new Error(`Notion ${res.status} on ${method} ${path}: ${await res.text()}`);
  }
  return res.json();
}

/**
 * Writes a reason onto a row's `Blocked Reason`, optionally flipping it to
 * `Needs Revision`. The one rule for unattended failure on this project: the
 * owner works in Notion, so a failure has to show up there and not only in a
 * red Actions run nobody watches. Shared by publish-article.mjs (draft
 * rejected), close-loop.mjs (a live URL never came up) and
 * flag-pipeline-failure.mjs (the build or the PR step failed in CI).
 *
 * Never throws — a failed write-back must not mask the failure it reports.
 * Returns true on success, false otherwise.
 */
/** Long text as Notion rich_text pieces (2,000 characters each). */
const chunks = (s) => (String(s).match(/[\s\S]{1,2000}/g) ?? ['']).map((content) => ({ type: 'text', text: { content } }));

export async function flagBlocked(pageId, reason, { needsRevision = false, codes = null, findings = null } = {}) {
  const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const properties = {
    'Blocked Reason': {
      rich_text: [{ type: 'text', text: { content: `${reason} (checked ${stamp} UTC)`.slice(0, 2000) } }],
    },
  };
  if (needsRevision) properties['Draft Status'] = { select: { name: 'Needs Revision' } };
  // Failure Codes is a harness property (site/harness/registry.mjs). Written
  // only when the caller has codes, so older callers keep working unchanged.
  if (codes) properties['Failure Codes'] = { multi_select: codes.map((name) => ({ name })) };
  // Findings (JSON, where each code is) travels with the codes so the Conductor
  // never reads locations from an older check. No located findings → "[]",
  // which makes the Conductor send the whole draft.
  if (codes) properties.Findings = { rich_text: chunks(findings ?? '[]') };
  try {
    await api(`/pages/${pageId}`, { method: 'PATCH', body: { properties } });
    return true;
  } catch (err) {
    console.error(`::warning::could not write Blocked Reason to ${pageId}: ${err.message}`);
    return false;
  }
}

/**
 * Wipes `Blocked Reason` off a row that has since gone through cleanly, and sets
 * `Failure Codes` to the warn-level codes it shipped with (empty = clean).
 * Never throws.
 */
export async function clearBlockedReason(pageId, warnCodes = null, { keepReason = false } = {}) {
  const properties = keepReason ? {} : { 'Blocked Reason': { rich_text: [] } };
  if (warnCodes) properties['Failure Codes'] = { multi_select: warnCodes.map((name) => ({ name })) };
  if (warnCodes) properties.Findings = { rich_text: [] };
  try {
    await api(`/pages/${pageId}`, { method: 'PATCH', body: { properties } });
    return true;
  } catch {
    return false;
  }
}

/** Query a data source, following pagination. */
export async function queryAll(dataSourceId, filter) {
  const out = [];
  let cursor;
  do {
    const json = await api(`/data_sources/${dataSourceId}/query`, {
      method: 'POST',
      body: { page_size: 100, ...(filter ? { filter } : {}), ...(cursor ? { start_cursor: cursor } : {}) },
    });
    out.push(...json.results);
    cursor = json.has_more ? json.next_cursor : undefined;
  } while (cursor);
  return out;
}

export async function blocks(blockId) {
  const out = [];
  let cursor;
  do {
    const qs = new URLSearchParams({ page_size: '100', ...(cursor ? { start_cursor: cursor } : {}) });
    const json = await api(`/blocks/${blockId}/children?${qs}`);
    out.push(...json.results);
    cursor = json.has_more ? json.next_cursor : undefined;
  } while (cursor);
  return out;
}

/**
 * Like blocks(), but also pulls the rows of any `table` block and stashes them
 * on it as `table.children`, so the sync toMarkdown() can render the table
 * without doing I/O of its own.
 *
 * A table is the one nested structure the writer routines legitimately emit and
 * everything else the generator produces is flat, so the recursion is kept to
 * tables only: one extra request per table, and no risk of dragging in
 * unrelated nested content. Before this existed, a single table in a draft threw
 * "Unhandled Notion block type" and took the entire publish poll down with it.
 */
export async function blocksDeep(blockId) {
  const list = await blocks(blockId);
  for (const b of list) {
    if (b.type === 'table' && b.has_children) {
      b.table.children = await blocks(b.id);
    }
  }
  return list;
}

export async function getPage(pageId, apiFn = api) {
  return apiFn(`/pages/${pageId}`);
}

export async function patchPage(pageId, properties, apiFn = api) {
  return apiFn(`/pages/${pageId}`, { method: 'PATCH', body: { properties } });
}

export async function patchBlock(blockId, body, apiFn = api) {
  return apiFn(`/blocks/${blockId}`, { method: 'PATCH', body });
}

const META_LINE_RE = /^([ \t]*\*{0,2}meta description[ \t]*\*{0,2}[ \t]*:\*{0,2}[ \t]*)([^\r\n]*)/im;

function toWritableTextSpan(span, content) {
  const out = {
    type: 'text',
    text: {
      content,
      ...(span?.text?.link ? { link: span.text.link } : {}),
    },
  };
  if (span?.annotations) out.annotations = { ...span.annotations };
  return out;
}

function toWritableSpan(span, text) {
  if (!span?.type || span.type === 'text') return toWritableTextSpan(span, text);
  return span;
}

/**
 * Rewrites the value on an existing `Meta description:` line inside a Notion
 * rich_text array while preserving all surrounding text, spans, and
 * annotations byte-for-byte. Returns `{ richText, oldValue, newValue }` or
 * `null` if no `Meta description:` line exists in `richText`.
 */
export function replaceMetaLineInRichText(richText, newMeta) {
  const spans = Array.isArray(richText) ? richText : [];
  const fullText = spans.map((s) => s.plain_text ?? s.text?.content ?? '').join('');
  const match = META_LINE_RE.exec(fullText);
  if (!match) return null;

  const prefix = match[1];
  const oldValue = match[2];
  const valStart = match.index + prefix.length;
  const valEnd = valStart + oldValue.length;
  const replacement = (/[ \t]$/.test(prefix) ? '' : ' ') + newMeta;

  const out = [];
  let pos = 0;
  let inserted = false;

  for (const span of spans) {
    const text = span.plain_text ?? span.text?.content ?? '';
    const start = pos;
    const end = pos + text.length;
    pos = end;

    if (end <= valStart) {
      out.push(toWritableSpan(span, text));
      continue;
    }

    if (start >= valEnd) {
      if (!inserted) {
        if (!span.type || span.type === 'text') {
          out.push(toWritableTextSpan(span, replacement + text));
          inserted = true;
          continue;
        }
        out.push(toWritableTextSpan(null, replacement));
        inserted = true;
      }
      out.push(toWritableSpan(span, text));
      continue;
    }

    const before = valStart > start ? text.slice(0, valStart - start) : '';
    const after = valEnd < end ? text.slice(valEnd - start) : '';

    if (!inserted) {
      out.push(toWritableTextSpan(span, before + replacement + after));
      inserted = true;
    } else if (after) {
      out.push(toWritableTextSpan(span, after));
    }
  }

  if (!inserted) {
    out.push(toWritableTextSpan(null, replacement));
  }

  return {
    richText: out,
    oldValue: oldValue.replace(/\*+$/, '').trim(),
    newValue: newMeta,
  };
}

export const plain = (rich) => (rich ?? []).map((r) => r.plain_text).join('');

/** Rich text → inline markdown, preserving links and the usual annotations. */
export function inline(rich) {
  return (rich ?? [])
    .map((r) => {
      let t = r.plain_text;
      if (!t) return '';
      const a = r.annotations ?? {};
      // Code first: markdown does not nest emphasis inside a code span.
      if (a.code) return `\`${t}\``;
      if (a.bold) t = `**${t}**`;
      if (a.italic) t = `*${t}*`;
      if (a.strikethrough) t = `~~${t}~~`;
      if (r.href) t = `[${t}](${r.href})`;
      return t;
    })
    .join('');
}

/**
 * Notion blocks → markdown.
 *
 * Deliberately supports only what the writer routine actually emits. An
 * unknown block type throws rather than being silently dropped: losing a
 * paragraph quietly is much worse than failing the run.
 */
export function toMarkdown(list) {
  const lines = [];
  let lastType = null;

  for (const b of list) {
    const t = b.type;
    const rt = b[t]?.rich_text;
    const gap = () => {
      if (lines.length) lines.push('');
    };

    switch (t) {
      case 'paragraph': {
        const text = inline(rt);
        if (!text.trim()) break; // Notion emits empty paragraphs as spacing
        gap();
        lines.push(text);
        break;
      }
      case 'heading_1':
      case 'heading_2':
      case 'heading_3': {
        gap();
        lines.push(`${'#'.repeat(Number(t.slice(-1)))} ${inline(rt)}`);
        break;
      }
      case 'bulleted_list_item':
      case 'numbered_list_item': {
        if (lastType !== t) gap();
        lines.push(`${t === 'bulleted_list_item' ? '-' : '1.'} ${inline(rt)}`);
        break;
      }
      case 'quote': {
        gap();
        lines.push(`> ${inline(rt)}`);
        break;
      }
      case 'code': {
        gap();
        lines.push('```' + (b.code.language === 'plain text' ? '' : b.code.language));
        lines.push(plain(rt));
        lines.push('```');
        break;
      }
      case 'divider': {
        gap();
        lines.push('---');
        break;
      }
      case 'table': {
        // Rows arrive on b.table.children via blocksDeep(); a plain blocks()
        // fetch leaves them off and the table renders as nothing rather than
        // crashing.
        const rows = (b.table?.children ?? []).filter((r) => r.type === 'table_row');
        if (!rows.length) break;
        gap();
        const cellsOf = (r) =>
          (r.table_row.cells ?? []).map((c) => inline(c).replace(/\|/g, '\\|').replace(/\n+/g, ' ').trim());
        const width = Math.max(...rows.map((r) => cellsOf(r).length));
        const pad = (cs) => {
          while (cs.length < width) cs.push('');
          return cs;
        };
        // GFM needs a header row + separator. Use Notion's column header when it
        // has one; otherwise the first row stands in, which is how most
        // renderers degrade a headerless table anyway.
        rows.forEach((r, i) => {
          lines.push(`| ${pad(cellsOf(r)).join(' | ')} |`);
          if (i === 0) lines.push(`| ${Array(width).fill('---').join(' | ')} |`);
        });
        break;
      }
      case 'table_row':
        break; // consumed by the 'table' case above
      case 'callout': {
        // The writer's opening callout carries the slug and meta description,
        // which become frontmatter. Callers strip it before calling this.
        gap();
        lines.push(inline(rt));
        break;
      }
      case 'table_of_contents':
      case 'breadcrumb':
        break;
      default:
        throw new Error(
          `Unhandled Notion block type "${t}". Add it to toMarkdown() rather than losing the content.`
        );
    }
    lastType = t;
  }

  return lines.join('\n').trim() + '\n';
}
