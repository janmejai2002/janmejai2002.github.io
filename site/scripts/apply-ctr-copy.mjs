/**
 * Phase 1 of the CTR fix application: title, meta description and reader question.
 *
 * Parses docs/research/2026-12-ctr-fixes.md, validates every cap, matches each
 * landing page to its markdown file by slug, and rewrites the frontmatter fields
 * plus the `Meta description:` line inside the opening callout.
 *
 * The article body, TL;DR and ## Sources are untouched. Writes nothing unless
 * --commit is passed.
 *
 *   node site/scripts/apply-ctr-copy.mjs            # dry run, prints the plan
 *   node site/scripts/apply-ctr-copy.mjs --commit   # rewrite the markdown
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const RESEARCH = 'docs/research/2026-12-ctr-fixes.md';
const BLOG = 'site/src/content/blog';
const CAPS = { title: 70, meta: 160, question: 120 };

const commit = process.argv.includes('--commit');
const pushNotion = process.argv.includes('--push-notion');

function parseResearch(md) {
  const fixes = [];
  const blocks = md.split(/^## Fix \d+/m).slice(1);
  for (const block of blocks) {
    const grab = (label) => {
      const re = new RegExp(`^- ${label}[^:]*:\\s*\`([^\`]*)\``, 'm');
      return block.match(re)?.[1]?.trim() ?? null;
    };
    const slug =
      block.match(/\/blog\/([a-z0-9-]+)\//)?.[1] ??
      block.match(/Landing page:[^\n]*?([a-z0-9-]{10,})/)?.[1] ??
      null;
    fixes.push({
      slug,
      title: grab('Proposed title'),
      meta: grab('Proposed meta description'),
      question: grab('Proposed Reader Question'),
    });
  }
  return fixes;
}

function checkCaps(fix) {
  const problems = [];
  if (!fix.title) problems.push('missing proposed title');
  else if (fix.title.length > CAPS.title) problems.push(`title ${fix.title.length} > ${CAPS.title}`);
  if (fix.meta && fix.meta.length > CAPS.meta) problems.push(`meta ${fix.meta.length} > ${CAPS.meta}`);
  if (fix.question && fix.question.length > CAPS.question)
    problems.push(`question ${fix.question.length} > ${CAPS.question}`);
  return problems;
}

/** Replace a single-line YAML string field, preserving quoting style and the rest of the file. */
function setFrontmatter(text, key, value) {
  const needsQuote = /[:#'"\n]/.test(value);
  const quoted = needsQuote ? `'${value.replace(/'/g, "''")}'` : value;
  const re = new RegExp(`^${key}:.*$`, 'm');
  if (!re.test(text)) return { text, changed: false, reason: `no ${key} field` };
  const next = text.replace(re, `${key}: ${quoted}`);
  return { text: next, changed: next !== text };
}

/** Rewrite the `Meta description:` line inside the opening callout block. */
function setCalloutMeta(text, value) {
  const re = /^(\s*\**\s*Meta description:|^>?\s*Meta description:)(.*)$/m;
  if (!re.test(text)) return { text, changed: false, reason: 'no Meta description line' };
  const next = text.replace(re, (m, prefix) => `${prefix} ${value}`);
  return { text: next, changed: next !== text };
}

const md = readFileSync(RESEARCH, 'utf8');
const fixes = parseResearch(md);
const report = [];
let failures = 0;

for (const fix of fixes) {
  if (!fix.slug) {
    report.push({ slug: '(unparsed)', status: 'skip', note: 'no landing page found' });
    continue;
  }
  const problems = checkCaps(fix);
  if (problems.length) {
    failures += 1;
    report.push({ slug: fix.slug, status: 'CAPS', note: problems.join('; ') });
    continue;
  }
  const file = join(BLOG, `${fix.slug}.md`);
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    failures += 1;
    report.push({ slug: fix.slug, status: 'MISSING', note: `${file} not found` });
    continue;
  }

  const before = { title: text.match(/^title:\s*(.*)$/m)?.[1] ?? '', description: text.match(/^description:\s*(.*)$/m)?.[1] ?? '' };
  const steps = [];
  let out = text;
  if (fix.title) {
    const r = setFrontmatter(out, 'title', fix.title);
    out = r.text;
    steps.push(r.changed ? `title ${fix.title.length}c` : `title: ${r.reason}`);
  }
  if (fix.meta) {
    const r = setFrontmatter(out, 'description', fix.meta);
    out = r.text;
    steps.push(r.changed ? `description ${fix.meta.length}c` : `description: ${r.reason}`);
    const c = setCalloutMeta(out, fix.meta);
    out = c.text;
    steps.push(c.changed ? 'callout meta line' : `callout: ${c.reason}`);
  }
  if (fix.question) {
    const r = setFrontmatter(out, 'question', fix.question);
    out = r.text;
    steps.push(r.changed ? `question ${fix.question.length}c` : `question: ${r.reason}`);
  }

  if (commit && out !== text) writeFileSync(file, out, 'utf8');
  report.push({ slug: fix.slug, status: out === text ? 'unchanged' : commit ? 'WROTE' : 'would write', note: steps.join(' · '), before: before.title.slice(0, 60) });
}

for (const r of report) {
  console.log(`${r.status.padEnd(11)} ${r.slug}`);
  if (r.note) console.log(`            ${r.note}`);
  if (r.before) console.log(`            was: ${r.before}`);
}

// Push the same copy to Notion so the row and the markdown cannot drift. Needs
// NOTION_TOKEN, so it only runs in CI; locally it is a no-op with a warning.
if (pushNotion) {
  const { execFileSync } = await import('node:child_process');
  if (!process.env.NOTION_TOKEN) {
    console.log('\n--push-notion: NOTION_TOKEN is not set, skipping the Notion write.');
  } else {
    console.log('\nPushing to Notion:');
    for (const fix of fixes) {
      if (!fix.slug || checkCaps(fix).length) continue;
      const file = join(BLOG, `${fix.slug}.md`);
      const text = readFileSync(file, 'utf8');
      const pageId = text.match(/^notionId:\s*'?([0-9a-f-]{36})'?\s*$/m)?.[1];
      if (!pageId) {
        console.log(`  skip ${fix.slug}: no notionId in frontmatter`);
        continue;
      }
      const args = ['site/scripts/notion.mjs', 'set-copy', pageId, '--commit'];
      if (fix.title) args.push('--title', fix.title);
      if (fix.meta) args.push('--meta', fix.meta);
      if (fix.question) args.push('--question', fix.question);
      try {
        const out = execFileSync(process.execPath, args, { encoding: 'utf8' });
        console.log(`  ok ${fix.slug}: ${out.trim().split('\n').slice(-1)[0]}`);
      } catch (err) {
        const detail = (err.stderr || err.message || '').toString();
        // A page whose opening callout has no "Meta description:" line cannot take
        // a meta rewrite. Push the title and question anyway rather than leaving
        // the whole row stale, and say so.
        const metaRefusal = /no "Meta description:" line found/i.test(detail);
        if (metaRefusal && fix.meta) {
          const retry = ['site/scripts/notion.mjs', 'set-copy', pageId, '--commit'];
          if (fix.title) retry.push('--title', fix.title);
          if (fix.question) retry.push('--question', fix.question);
          try {
            const out = execFileSync(process.execPath, retry, { encoding: 'utf8' });
            console.log(`  ok ${fix.slug} (title+question only; no Meta description line): ${out.trim().split('\n').slice(-1)[0]}`);
          } catch (err2) {
            failures += 1;
            console.log(`  FAILED ${fix.slug}: ${(err2.stderr || err2.message || '').toString().slice(0, 200)}`);
          }
        } else {
          failures += 1;
          console.log(`  FAILED ${fix.slug}: ${detail.slice(0, 200)}`);
        }
      }
    }
  }
}

console.log(`\n${commit ? 'committed' : 'dry run'} · ${report.length} fixes · ${failures} problem(s)`);
if (failures > 0) process.exit(1);
