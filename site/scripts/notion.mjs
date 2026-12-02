/**
 * The pipeline's Notion access, as a CLI.
 *
 * The routines used to reach Notion through the account MCP connector — ~40 tool
 * schemas loaded into every cold run. A Bash call to this script costs zero
 * schema tokens and goes through the same REST helpers CI already uses
 * (lib/notion.mjs). Read verbs are safe to run anytime; write verbs touch the
 * live pipeline and print what they would do unless `--commit` is passed.
 *
 *   node scripts/notion.mjs radar [--unrated] [--track Technical] [--json]
 *   node scripts/notion.mjs covered "text to look for"
 *   node scripts/notion.mjs get <page-id> [--json]
 *   node scripts/notion.mjs set-status <page-id> "Draft Ready" [--commit]
 *   node scripts/notion.mjs set-copy <page-id> --title "..." [--meta "..."] [--question "..."] [--regen] [--commit]
 *   node scripts/notion.mjs regen <page-id> [--commit]
 *   node scripts/notion.mjs file-idea --track Technical --title "..." --question "..." [--pitch-file p.md] [--keywords "a, b, c"] [--commit]
 *   node scripts/notion.mjs promote <radar-idea-id> [--commit]
 *
 * Property schema verified against the live databases 2026-08-28. `promote`
 * sets the Source Idea relation and flips the radar row to Status = Drafting.
 *
 * NEVER sets Draft Status = Approved — that is the owner's alone, on every
 * track. set-status refuses it outright, and set-copy never touches Draft
 * Status (and refuses Approved / approval-state rows).
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  api,
  queryAll,
  blocks,
  blocksDeep,
  toMarkdown,
  plain,
  getPage,
  patchPage,
  patchBlock,
  replaceMetaLineInRichText,
  PIPELINE_DS,
  PRODUCTION_DS,
} from './lib/notion.mjs';
import { parseHeader, HEADER_TYPES, HEADER_PARAGRAPH } from './lib/header.mjs';
import { CAPS } from '../harness/registry.mjs';

const argv = process.argv.slice(2);
const verb = argv[0];
const has = (f) => argv.includes(f);
const val = (f, d = null) => {
  const i = argv.indexOf(f);
  return i >= 0 ? argv[i + 1] : d;
};
const commit = has('--commit');
const asJson = has('--json');
const die = (msg) => {
  console.error(msg);
  process.exit(1);
};

// Notion property helpers that do not assume a property name.
const titleKey = (props) =>
  Object.keys(props).find((k) => props[k]?.type === 'title') ?? 'Name';
const titleOf = (page) => plain(page.properties[titleKey(page.properties)]?.title).trim();
const sel = (props, name) => props[name]?.select?.name ?? null;
const rich = (props, name) => plain(props[name]?.rich_text).trim();

async function cmdRadar() {
  const track = val('--track');
  const rows = await queryAll(PIPELINE_DS);
  let list = rows.map((r) => ({
    id: r.id,
    title: titleOf(r),
    status: sel(r.properties, 'Status'),
    rating: sel(r.properties, 'Interest Rating'),
    track: sel(r.properties, 'Track'),
    question: rich(r.properties, 'Reader Question'),
    created: r.created_time,
  }));
  if (track) list = list.filter((r) => (r.track ?? '').toLowerCase() === track.toLowerCase());
  if (has('--unrated')) list = list.filter((r) => r.status === 'Radar Idea' && !r.rating);
  if (asJson) return void console.log(JSON.stringify(list, null, 2));
  if (!list.length) return void console.log('(no matching radar rows)');
  for (const r of list) {
    console.log(
      `${r.rating ? `[${r.rating[0]}]` : '[ ]'} ${r.track ?? '?'.padEnd(10)}  ${r.title}` +
        `\n      ${r.status ?? '?'} · ${r.id}`
    );
  }
}

async function cmdCovered() {
  const needle = argv.find((a, i) => i > 0 && !a.startsWith('--'));
  if (!needle) die('Usage: notion.mjs covered "text"');
  const q = needle.toLowerCase();
  const hits = [];
  for (const [label, ds] of [
    ['radar', PIPELINE_DS],
    ['production', PRODUCTION_DS],
  ]) {
    const rows = await queryAll(ds);
    for (const r of rows) {
      const t = titleOf(r);
      const question = rich(r.properties, 'Reader Question');
      if (t.toLowerCase().includes(q) || question.toLowerCase().includes(q)) {
        hits.push(`${label}: ${t}${question ? ` — "${question}"` : ''} (${sel(r.properties, 'Status') ?? sel(r.properties, 'Draft Status') ?? '?'})`);
      }
    }
  }
  if (!hits.length) {
    console.log(`CLEAR — nothing in the pipeline matches "${needle}".`);
    return;
  }
  console.log(`COVERED — ${hits.length} match(es) for "${needle}":`);
  for (const h of hits) console.log(`  · ${h}`);
}

async function cmdGet() {
  const id = argv[1];
  if (!id || id.startsWith('--')) die('Usage: notion.mjs get <page-id>');
  const page = await api(`/pages/${id}`);
  const props = page.properties;
  const summary = {
    id: page.id,
    title: titleOf(page),
    url: page.url,
    props: Object.fromEntries(
      Object.entries(props).map(([k, v]) => {
        if (v.type === 'select') return [k, v.select?.name ?? null];
        if (v.type === 'rich_text') return [k, plain(v.rich_text).trim()];
        if (v.type === 'title') return [k, plain(v.title).trim()];
        if (v.type === 'date') return [k, v.date?.start ?? null];
        if (v.type === 'url') return [k, v.url ?? null];
        if (v.type === 'multi_select') return [k, v.multi_select.map((s) => s.name)];
        return [k, `<${v.type}>`];
      })
    ),
  };
  if (asJson) {
    let body = '';
    try {
      body = toMarkdown(await blocksDeep(id));
    } catch (e) {
      body = `<<body did not convert: ${e.message}>>`;
    }
    return void console.log(JSON.stringify({ ...summary, body }, null, 2));
  }
  console.log(summary.title);
  console.log('─'.repeat(summary.title.length || 8));
  for (const [k, v] of Object.entries(summary.props)) console.log(`${k}: ${Array.isArray(v) ? v.join(', ') : v}`);
  console.log('\n--- body ---\n');
  try {
    console.log(toMarkdown(await blocksDeep(id)));
  } catch (e) {
    console.log(`<<body did not convert: ${e.message}>>`);
  }
}

async function cmdSetStatus() {
  const id = argv[1];
  const status = argv[2];
  if (!id || !status) die('Usage: notion.mjs set-status <page-id> "<status>" [--commit]');
  if (/^approved$/i.test(status.trim())) {
    die('Refusing to set Draft Status = Approved. That field is the owner\'s alone, on every track.');
  }
  if (!commit) {
    console.log(`[dry run] would set Draft Status = "${status}" on ${id}. Re-run with --commit.`);
    return;
  }
  await api(`/pages/${id}`, {
    method: 'PATCH',
    body: { properties: { 'Draft Status': { select: { name: status } } } },
  });
  console.log(`Draft Status = "${status}" set on ${id}.`);
}

const SET_COPY_FLAGS = new Set(['--title', '--meta', '--question', '--commit', '--regen', '--help', '-h', '--json']);

export function parseSetCopyArgs(args) {
  const usage = 'Usage: notion.mjs set-copy <page-id> --title "..." [--meta "..."] [--question "..."] [--regen] [--commit]';
  const id = args[0];
  if (!id || id.startsWith('--')) throw new Error(usage);

  const out = { id, commit: false };
  for (let i = 1; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--commit') {
      out.commit = true;
      continue;
    }
    if (arg === '--regen') {
      out.regen = true;
      continue;
    }
    let flag = arg;
    let value;
    const eq = arg.indexOf('=');
    if (eq > 0 && arg.startsWith('--')) {
      flag = arg.slice(0, eq);
      value = arg.slice(eq + 1);
    }
    if (flag === '--title' || flag === '--meta' || flag === '--question') {
      if (value === undefined) {
        const next = args[i + 1];
        if (next === undefined || SET_COPY_FLAGS.has(next)) {
          throw new Error(`Missing value for ${flag}. ${usage}`);
        }
        value = next;
        i++;
      }
      if (!String(value).trim()) {
        throw new Error(`${flag} must not be empty.`);
      }
      out[flag.slice(2)] = String(value);
      continue;
    }
    throw new Error(`Unknown argument for set-copy: ${arg}. ${usage}`);
  }

  if (out.title === undefined && out.meta === undefined && out.question === undefined) {
    throw new Error(`Provide at least one of --title, --meta, or --question. ${usage}`);
  }
  return out;
}

export function validateCopyCaps({ title, meta, question }) {
  const errors = [];
  if (title !== undefined && title.length > CAPS.title) {
    errors.push(`Title is ${title.length} chars, max ${CAPS.title} (over by ${title.length - CAPS.title}). Shorten it; never truncating silently.`);
  }
  if (meta !== undefined && meta.length > CAPS.description) {
    errors.push(`Meta description is ${meta.length} chars, max ${CAPS.description} (over by ${meta.length - CAPS.description}). Shorten it; never truncating silently.`);
  }
  if (question !== undefined && question.length > CAPS.question) {
    errors.push(`Reader Question is ${question.length} chars, max ${CAPS.question} (over by ${question.length - CAPS.question}). Shorten it; never truncating silently.`);
  }
  if (errors.length) throw new Error(errors.join(' '));
}

/**
 * Enforces the approval guardrail for `set-copy`:
 * `set-copy` never writes `Draft Status`, and refuses outright when the row's
 * current `Draft Status` is `Approved` or any approval-state value matching
 * `/approv/i` (e.g. `Pending Approval`, `Pre-Approved`), because modifying copy
 * under an approval stamp requires approval changes that remain human-only.
 */
export function assertCopyEditableStatus(draftStatus) {
  if (draftStatus && /approv/i.test(String(draftStatus).trim())) {
    throw new Error(
      `Refusing set-copy: Draft Status is "${draftStatus}". set-copy never touches Draft Status, and editing copy on an Approved or approval-gated row requires the owner to update approval status in Notion.`
    );
  }
}

const defaultCopyClient = {
  getPage: (id) => getPage(id),
  getBlocks: (id) => blocks(id),
  patchPage: (id, properties) => patchPage(id, properties),
  patchBlock: (id, body) => patchBlock(id, body),
};

const DEFAULT_BLOG_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content', 'blog');
const yamlValue = (s) => `'${String(s).replace(/'/g, "''")}'`;

export function updateFrontmatterCopy(markdown, { title, meta, question }) {
  validateCopyCaps({ title, meta, question });
  const match = markdown.match(/^(---\r?\n)([\s\S]*?)(\r?\n---(?:\r?\n|$))/);
  if (!match) {
    throw new Error('Cannot regenerate markdown: missing YAML frontmatter block.');
  }
  const [, open, rawFm, close] = match;
  const eol = open.includes('\r\n') ? '\r\n' : '\n';
  const lines = rawFm.split(/\r?\n/);
  const updatedFields = [];

  const upsertLine = (key, value, afterKey = null) => {
    const nextLine = `${key}: ${yamlValue(value)}`;
    const idx = lines.findIndex((l) => new RegExp(`^${key}:\\s*`).test(l));
    if (idx >= 0) {
      if (lines[idx] !== nextLine) {
        lines[idx] = nextLine;
        updatedFields.push(key);
      }
      return;
    }
    if (afterKey) {
      const afterIdx = lines.findIndex((l) => new RegExp(`^${afterKey}:\\s*`).test(l));
      if (afterIdx >= 0) {
        lines.splice(afterIdx + 1, 0, nextLine);
        updatedFields.push(key);
        return;
      }
    }
    lines.push(nextLine);
    updatedFields.push(key);
  };

  if (title !== undefined) upsertLine('title', title);
  if (meta !== undefined) upsertLine('description', meta, 'title');
  if (question !== undefined) upsertLine('question', question, 'track');

  const body = markdown.slice(match[0].length);
  return {
    content: open + lines.join(eol) + close + body,
    updatedFields,
  };
}

export function findArticleFile(blogDir, id, slug = null) {
  if (!existsSync(blogDir)) return null;
  const normalizedId = String(id).replace(/-/g, '').toLowerCase();
  const entries = readdirSync(blogDir).filter((f) => f.endsWith('.md'));
  for (const file of entries) {
    const fullPath = join(blogDir, file);
    const content = readFileSync(fullPath, 'utf8');
    const m = content.match(/^notionId:\s*'?([\w-]+)'?/m);
    if (m && m[1].replace(/-/g, '').toLowerCase() === normalizedId) {
      return fullPath;
    }
  }
  if (slug) {
    const cleanSlug = slug.replace(/^\/+|\/+$/g, '').trim();
    const bySlug = join(blogDir, `${cleanSlug}.md`);
    if (existsSync(bySlug)) return bySlug;
  }
  return null;
}

export function regenMarkdown({
  id,
  slug = null,
  title,
  meta,
  question,
  blogDir = DEFAULT_BLOG_DIR,
  commit = false,
  log = console.log,
}) {
  validateCopyCaps({ title, meta, question });
  const filePath = findArticleFile(blogDir, id, slug);
  if (!filePath) {
    throw new Error(
      `No published markdown found for ${id}${slug ? ` (${slug})` : ''} in ${blogDir}.`
    );
  }
  const current = readFileSync(filePath, 'utf8');
  const { content, updatedFields } = updateFrontmatterCopy(current, { title, meta, question });
  if (!commit) {
    log(
      updatedFields.length
        ? `[dry run] would regenerate ${filePath} [${updatedFields.join(', ')}].`
        : `[dry run] ${filePath} already matches Notion copy.`
    );
    return { dryRun: true, filePath, updatedFields, content };
  }
  writeFileSync(filePath, content, 'utf8');
  log(
    updatedFields.length
      ? `Regenerated ${filePath} [${updatedFields.join(', ')}].`
      : `${filePath} already matches Notion copy.`
  );
  return { dryRun: false, filePath, updatedFields, content };
}

export async function regenArticle(
  input,
  { client = defaultCopyClient, blogDir = DEFAULT_BLOG_DIR, log = console.log } = {}
) {
  let id;
  let commitFlag = false;
  if (Array.isArray(input)) {
    const usage = 'Usage: notion.mjs regen <page-id> [--commit]';
    id = input[0];
    if (!id || id.startsWith('--')) throw new Error(usage);
    for (const arg of input.slice(1)) {
      if (arg === '--commit') commitFlag = true;
      else throw new Error(`Unknown argument for regen: ${arg}. ${usage}`);
    }
  } else {
    id = input?.id;
    commitFlag = Boolean(input?.commit);
    if (!id) throw new Error('Usage: notion.mjs regen <page-id> [--commit]');
  }

  const page = await client.getPage(id);
  const props = page?.properties ?? {};
  const title = titleOf(page) || undefined;
  const question = rich(props, 'Reader Question') || undefined;

  const topBlocks = await client.getBlocks(id);
  const childCache = new Map();
  const getChildren = async (blockId) => {
    if (!childCache.has(blockId)) childCache.set(blockId, await client.getBlocks(blockId));
    return childCache.get(blockId);
  };
  const { header } = await parseHeader(topBlocks, getChildren);
  const slug = header?.slug ? header.slug.replace(/^\/+|\/+$/g, '').trim() : null;
  const meta = header?.description || undefined;

  const result = regenMarkdown({
    id,
    slug,
    title,
    meta,
    question,
    blogDir,
    commit: commitFlag,
    log,
  });
  log(`Next: node site/scripts/publish-article.mjs --check ${id}`);
  return { ...result, id, slug };
}

export async function setCopy(input, { client = defaultCopyClient, blogDir = DEFAULT_BLOG_DIR, log = console.log } = {}) {
  const opts = Array.isArray(input) ? parseSetCopyArgs(input) : { ...input };
  const { id, title, meta, question, commit = false, regen = false } = opts;
  if (!id) throw new Error('Usage: notion.mjs set-copy <page-id> --title "..." [--meta "..."] [--question "..."] [--commit]');
  if (title === undefined && meta === undefined && question === undefined) {
    throw new Error('Provide at least one of --title, --meta, or --question.');
  }

  // Validate hard character caps BEFORE making any Notion request.
  validateCopyCaps({ title, meta, question });

  const page = await client.getPage(id);
  const props = page?.properties ?? {};
  const draftStatus = sel(props, 'Draft Status');
  assertCopyEditableStatus(draftStatus);

  const tKey = titleKey(props);
  const currentTitle = titleOf(page);
  const currentQuestion = rich(props, 'Reader Question');

  const topBlocks = await client.getBlocks(id);
  const childCache = new Map();
  const getChildren = async (blockId) => {
    if (!childCache.has(blockId)) childCache.set(blockId, await client.getBlocks(blockId));
    return childCache.get(blockId);
  };
  const { header } = await parseHeader(topBlocks, getChildren);
  const slug = header?.slug ? header.slug.replace(/^\/+|\/+$/g, '').trim() : null;
  const currentMeta = header?.description ?? '';

  let headerEnd = 0;
  while (
    headerEnd < topBlocks.length &&
    (HEADER_TYPES.has(topBlocks[headerEnd]?.type) ||
      (topBlocks[headerEnd]?.type === 'paragraph' && HEADER_PARAGRAPH.test(plain(topBlocks[headerEnd].paragraph?.rich_text))))
  ) {
    headerEnd++;
  }

  let metaTarget = null;
  if (meta !== undefined) {
    for (const block of topBlocks.slice(0, headerEnd)) {
      const rt = block?.[block.type]?.rich_text;
      const rewritten = Array.isArray(rt) ? replaceMetaLineInRichText(rt, meta) : null;
      if (rewritten) {
        metaTarget = { blockId: block.id, blockType: block.type, ...rewritten };
        break;
      }
      if (block?.has_children) {
        const children = await getChildren(block.id);
        for (const child of children) {
          const crt = child?.[child.type]?.rich_text;
          const childRewritten = Array.isArray(crt) ? replaceMetaLineInRichText(crt, meta) : null;
          if (childRewritten) {
            metaTarget = { blockId: child.id, blockType: child.type, ...childRewritten };
            break;
          }
        }
        if (metaTarget) break;
      }
    }
    if (!metaTarget) {
      throw new Error(
        `Refusing set-copy: no "Meta description:" line found in the opening callout block of ${id}${slug ? ` (${slug})` : ''}.`
      );
    }
  }

  // Never include Draft Status in any write payload.
  const propertiesPatch = {};
  if (title !== undefined) {
    propertiesPatch[tKey] = { title: [{ type: 'text', text: { content: title } }] };
  }
  if (question !== undefined) {
    propertiesPatch['Reader Question'] = { rich_text: [{ type: 'text', text: { content: question } }] };
  }
  const blockPatch = metaTarget
    ? { blockId: metaTarget.blockId, body: { [metaTarget.blockType]: { rich_text: metaTarget.richText } } }
    : null;

  const prefix = slug && currentTitle ? `${slug} — ${currentTitle}` : slug || currentTitle || id;
  const changes = [];
  if (title !== undefined) changes.push({ field: 'Title', current: currentTitle, proposed: title, cap: CAPS.title });
  if (meta !== undefined) {
    changes.push({
      field: 'Meta description',
      current: metaTarget.oldValue || currentMeta,
      proposed: meta,
      cap: CAPS.description,
      blockId: metaTarget.blockId,
    });
  }
  if (question !== undefined) {
    changes.push({ field: 'Reader Question', current: currentQuestion, proposed: question, cap: CAPS.question });
  }

  const fieldList = changes.map((c) => c.field).join(', ');
  if (!commit) {
    log(`[dry run] ${prefix} (${id}) — would update ${fieldList} (Draft Status "${draftStatus ?? 'unset'}" untouched):`);
    for (const c of changes) {
      log(
        `  [${prefix}] ${c.field}: ${JSON.stringify(c.current)} (${c.current.length}/${c.cap}) -> ${JSON.stringify(c.proposed)} (${c.proposed.length}/${c.cap})`
      );
    }
    const regenResult = regen
      ? regenMarkdown({ id, slug, title, meta, question, blogDir, commit: false, log })
      : null;
    log('Re-run with --commit to apply.');
    return {
      dryRun: true,
      id,
      prefix,
      slug,
      draftStatus: draftStatus ?? null,
      changes,
      propertiesPatch,
      blockPatch,
      ...(regenResult ? { regen: regenResult } : {}),
    };
  }

  if (Object.keys(propertiesPatch).length > 0) {
    await client.patchPage(id, propertiesPatch);
  }
  if (blockPatch) {
    await client.patchBlock(blockPatch.blockId, blockPatch.body);
  }

  log(`Updated ${prefix} (${id}) [${fieldList}]:`);
  for (const c of changes) {
    const where = c.blockId ? ` (block ${c.blockId})` : '';
    log(`  ${c.field}: ${JSON.stringify(c.current)} -> ${JSON.stringify(c.proposed)}${where}`);
  }
  const regenResult = regen
    ? regenMarkdown({ id, slug, title, meta, question, blogDir, commit: true, log })
    : null;
  log('Next:');
  log(`  node site/scripts/publish-article.mjs --check ${id}`);
  if (!regen) {
    log(`  node site/scripts/notion.mjs regen ${id} --commit`);
  }
  return {
    dryRun: false,
    id,
    prefix,
    slug,
    draftStatus: draftStatus ?? null,
    changes,
    propertiesPatch,
    blockPatch,
    ...(regenResult ? { regen: regenResult } : {}),
  };
}

async function cmdSetCopy() {
  try {
    await setCopy(argv.slice(1));
  } catch (err) {
    die(err.message);
  }
}

async function cmdRegen() {
  try {
    await regenArticle(argv.slice(1));
  } catch (err) {
    die(err.message);
  }
}

async function cmdFileIdea() {
  const track = val('--track');
  const question = val('--question');
  const title = val('--title');
  const pitchFile = val('--pitch-file');
  if (!track || !title) die('Usage: notion.mjs file-idea --track <T> --title "..." [--question "..."] [--pitch-file p.md] [--commit]');
  const keywords = val('--keywords');
  const pitch = pitchFile ? readFileSync(pitchFile, 'utf8').trim() : '';
  // Schema (verified 2026-08-28): PIPELINE has Name(title), Status(select:
  // Radar Idea|Drafting|Ready for Polish|Published), Track(select), Pitch(rich_text),
  // Reader Question(rich_text), SEO Keywords(rich_text). Interest Rating + Remarks
  // are the owner's — never set here.
  const props = {
    Name: { title: [{ type: 'text', text: { content: title.slice(0, 2000) } }] },
    Status: { select: { name: 'Radar Idea' } },
    Track: { select: { name: track } },
  };
  if (question) props['Reader Question'] = { rich_text: [{ type: 'text', text: { content: question.slice(0, 2000) } }] };
  if (pitch) props['Pitch'] = { rich_text: [{ type: 'text', text: { content: pitch.slice(0, 2000) } }] };
  if (keywords) props['SEO Keywords'] = { rich_text: [{ type: 'text', text: { content: keywords.slice(0, 2000) } }] };
  const body = pitch
    ? { children: [{ object: 'block', type: 'paragraph', paragraph: { rich_text: [{ type: 'text', text: { content: pitch.slice(0, 1900) } }] } }] }
    : {};
  if (!commit) {
    console.log('[dry run] would create a Radar Idea row:');
    console.log(JSON.stringify({ properties: props, ...body }, null, 2));
    console.log('\nVerify the property names against the live database, then re-run with --commit.');
    return;
  }
  const page = await api('/pages', {
    method: 'POST',
    body: { parent: { data_source_id: PIPELINE_DS }, properties: props, ...body },
  });
  console.log(`Filed: ${page.id}`);
}

async function cmdPromote() {
  const ideaId = argv[1];
  if (!ideaId || ideaId.startsWith('--')) die('Usage: notion.mjs promote <radar-idea-id> [--commit]');
  const idea = await api(`/pages/${ideaId}`);
  const p = idea.properties;
  const title = titleOf(idea);
  const track = sel(p, 'Track');
  const question = rich(p, 'Reader Question');
  const keywords = rich(p, 'SEO Keywords');
  const rating = sel(p, 'Interest Rating');
  const today = new Date().toISOString().slice(0, 10);

  // Schema (verified 2026-08-28): PRODUCTION Draft Status is
  // Queued|Researching|Writing|Draft Ready|Needs Revision|Approved|Published —
  // a promoted-but-not-started row is "Queued". Source Idea is the relation back
  // to the radar row; Notion keeps the radar row's Article relation in sync.
  const props = {
    Name: { title: [{ type: 'text', text: { content: title.slice(0, 2000) } }] },
    'Draft Status': { select: { name: 'Queued' } },
    'Source Idea': { relation: [{ id: ideaId }] },
    'Promoted On': { date: { start: today } },
  };
  if (track) props.Track = { select: { name: track } };
  if (question) props['Reader Question'] = { rich_text: [{ type: 'text', text: { content: question.slice(0, 2000) } }] };
  if (keywords) props['SEO Keywords'] = { rich_text: [{ type: 'text', text: { content: keywords.slice(0, 2000) } }] };
  if (rating) props['Interest Rating'] = { rich_text: [{ type: 'text', text: { content: rating } }] };

  if (!commit) {
    console.log(`[dry run] would create an Article Production row from radar idea ${ideaId}:`);
    console.log(JSON.stringify({ properties: props }, null, 2));
    console.log(`\nand set the radar row's Status = "Drafting". Re-run with --commit.`);
    return;
  }
  const page = await api('/pages', {
    method: 'POST',
    body: { parent: { data_source_id: PRODUCTION_DS }, properties: props },
  });
  // Move the radar row out of the "Radar Idea" bucket so it is not re-picked.
  await api(`/pages/${ideaId}`, {
    method: 'PATCH',
    body: { properties: { Status: { select: { name: 'Drafting' } } } },
  });
  console.log(`Promoted to ${page.id}; radar row ${ideaId} → Drafting.`);
}

export const USAGE = [
  'Usage: node scripts/notion.mjs <verb> [options]',
  '',
  'Verbs: radar | covered | get | set-status | set-copy | regen | file-idea | promote',
  '  radar [--unrated] [--track Technical] [--json]',
  '  covered "text to look for"',
  '  get <page-id> [--json]',
  '  set-status <page-id> "Draft Ready" [--commit]',
  '  set-copy <page-id> --title "..." [--meta "..."] [--question "..."] [--regen] [--commit]',
  '  regen <page-id> [--commit]',
  '  file-idea --track Technical --title "..." --question "..." [--pitch-file p.md] [--keywords "a, b, c"] [--commit]',
  '  promote <radar-idea-id> [--commit]',
  '',
  'Read verbs run anytime. Write verbs dry-run by default unless --commit is passed.',
].join('\n');

const table = {
  radar: cmdRadar,
  covered: cmdCovered,
  get: cmdGet,
  'set-status': cmdSetStatus,
  'set-copy': cmdSetCopy,
  regen: cmdRegen,
  'file-idea': cmdFileIdea,
  promote: cmdPromote,
};

function isMainModule() {
  if (!process.argv[1]) return false;
  const a = resolve(process.argv[1]);
  const b = fileURLToPath(import.meta.url);
  return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;
}

if (isMainModule()) {
  if (verb === '--help' || verb === '-h' || verb === 'help') {
    console.log(USAGE);
    process.exit(0);
  }
  if (!table[verb]) {
    console.error(USAGE);
    process.exit(1);
  }
  await table[verb]();
}
