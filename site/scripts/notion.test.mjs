/**
 * Unit tests for `site/scripts/notion.mjs` (`set-copy`) and `site/scripts/lib/notion.mjs`
 * (`replaceMetaLineInRichText`):
 *   node --test site/scripts/notion.test.mjs
 *
 * Uses fake in-memory Notion clients (no network, no NOTION_TOKEN required).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { replaceMetaLineInRichText } from './lib/notion.mjs';
import { parseHeader } from './lib/header.mjs';
import {
  USAGE,
  parseSetCopyArgs,
  validateCopyCaps,
  assertCopyEditableStatus,
  setCopy,
  updateFrontmatterCopy,
  regenArticle,
} from './notion.mjs';
import { CAPS } from '../harness/registry.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));

function makeFakeNotion({
  pageId = 'page-123',
  title = 'Original Article Title',
  draftStatus = 'Published',
  question = 'Original reader question?',
  blocksById = {},
} = {}) {
  const calls = {
    getPage: [],
    getBlocks: [],
    patchPage: [],
    patchBlock: [],
  };

  const state = {
    page: {
      id: pageId,
      properties: {
        Name: { type: 'title', title: [{ type: 'text', text: { content: title }, plain_text: title }] },
        'Draft Status': { type: 'select', select: draftStatus ? { name: draftStatus } : null },
        'Reader Question': {
          type: 'rich_text',
          rich_text: question ? [{ type: 'text', text: { content: question }, plain_text: question }] : [],
        },
      },
    },
    blocksById: structuredClone(blocksById),
  };

  const normalizeRichText = (rt) =>
    (rt ?? []).map((span) =>
      span.type === 'text'
        ? { ...span, plain_text: span.text?.content ?? span.plain_text ?? '' }
        : span
    );

  const client = {
    async getPage(id) {
      calls.getPage.push(id);
      if (id !== state.page.id) throw new Error(`Unknown page ${id}`);
      return structuredClone(state.page);
    },
    async getBlocks(id) {
      calls.getBlocks.push(id);
      return structuredClone(state.blocksById[id] ?? []);
    },
    async patchPage(id, properties) {
      calls.patchPage.push({ id, properties: structuredClone(properties) });
      for (const [key, value] of Object.entries(properties)) {
        if (value.title) {
          state.page.properties[key] = { type: 'title', title: normalizeRichText(value.title) };
        } else if (value.rich_text) {
          state.page.properties[key] = { type: 'rich_text', rich_text: normalizeRichText(value.rich_text) };
        } else {
          state.page.properties[key] = value;
        }
      }
      return structuredClone(state.page);
    },
    async patchBlock(blockId, body) {
      calls.patchBlock.push({ blockId, body: structuredClone(body) });
      for (const list of Object.values(state.blocksById)) {
        const target = list.find((b) => b.id === blockId);
        if (target) {
          for (const [k, v] of Object.entries(body)) {
            target[k] = {
              ...target[k],
              ...v,
              ...(v.rich_text ? { rich_text: normalizeRichText(v.rich_text) } : {}),
            };
          }
          return structuredClone(target);
        }
      }
      throw new Error(`Unknown block ${blockId}`);
    },
  };

  return { client, calls, state };
}

function standardBlocks({
  pageId = 'page-123',
  meta = 'Old meta description for the article.',
  slug = 'my-published-slug',
} = {}) {
  return {
    [pageId]: [
      {
        id: 'callout-1',
        type: 'callout',
        has_children: false,
        callout: {
          icon: { type: 'emoji', emoji: '📝' },
          color: 'gray_background',
          rich_text: [
            {
              type: 'text',
              text: { content: `Meta description: ${meta}\nSlug: ${slug}\nNote: keep me intact` },
              plain_text: `Meta description: ${meta}\nSlug: ${slug}\nNote: keep me intact`,
              annotations: { bold: false },
            },
          ],
        },
      },
      {
        id: 'h2-1',
        type: 'heading_2',
        has_children: false,
        heading_2: { rich_text: [{ type: 'text', text: { content: 'Executive TL;DR' }, plain_text: 'Executive TL;DR' }] },
      },
    ],
  };
}

// ── Cap validation BEFORE any request ─────────────────────────────────────────

test('validateCopyCaps: allows exact cap lengths and rejects over-cap fields before any API call', async () => {
  // Exact boundary lengths pass
  assert.doesNotThrow(() =>
    validateCopyCaps({
      title: 't'.repeat(CAPS.title),
      meta: 'm'.repeat(CAPS.description),
      question: 'q'.repeat(CAPS.question),
    })
  );

  // Over-cap errors name the field and actual length, and make 0 Notion calls
  const { client, calls } = makeFakeNotion({ blocksById: standardBlocks() });
  const logs = [];

  await assert.rejects(
    () => setCopy(['page-123', '--title', 't'.repeat(CAPS.title + 1), '--commit'], { client, log: (m) => logs.push(m) }),
    (err) => {
      assert.match(err.message, /Title/);
      assert.match(err.message, new RegExp(String(CAPS.title + 1)));
      assert.match(err.message, new RegExp(String(CAPS.title)));
      return true;
    }
  );

  await assert.rejects(
    () => setCopy(['page-123', '--meta', 'm'.repeat(CAPS.description + 4), '--commit'], { client, log: (m) => logs.push(m) }),
    (err) => {
      assert.match(err.message, /Meta description/);
      assert.match(err.message, new RegExp(String(CAPS.description + 4)));
      assert.match(err.message, new RegExp(String(CAPS.description)));
      return true;
    }
  );

  await assert.rejects(
    () => setCopy(['page-123', '--question', 'q'.repeat(CAPS.question + 2), '--commit'], { client, log: (m) => logs.push(m) }),
    (err) => {
      assert.match(err.message, /Reader Question/);
      assert.match(err.message, new RegExp(String(CAPS.question + 2)));
      assert.match(err.message, new RegExp(String(CAPS.question)));
      return true;
    }
  );

  // Combined over-cap names every failing field without truncating
  await assert.rejects(
    () =>
      setCopy(
        [
          'page-123',
          '--title',
          't'.repeat(75),
          '--meta',
          'm'.repeat(165),
          '--question',
          'q'.repeat(125),
        ],
        { client, log: (m) => logs.push(m) }
      ),
    (err) => {
      assert.match(err.message, /Title is 75 chars/);
      assert.match(err.message, /Meta description is 165 chars/);
      assert.match(err.message, /Reader Question is 125 chars/);
      return true;
    }
  );

  assert.equal(calls.getPage.length, 0);
  assert.equal(calls.getBlocks.length, 0);
  assert.equal(calls.patchPage.length, 0);
  assert.equal(calls.patchBlock.length, 0);
});

// ── CLI argument parsing & refusal paths ──────────────────────────────────────

test('parseSetCopyArgs: enforces required page id, at least one copy field, and non-empty values', () => {
  assert.throws(() => parseSetCopyArgs([]), /Usage:/);
  assert.throws(() => parseSetCopyArgs(['--title', 'Hello']), /Usage:/);
  assert.throws(() => parseSetCopyArgs(['page-123']), /Provide at least one/);
  assert.throws(() => parseSetCopyArgs(['page-123', '--title']), /Missing value for --title/);
  assert.throws(() => parseSetCopyArgs(['page-123', '--title', '--meta', 'x']), /Missing value for --title/);
  assert.throws(() => parseSetCopyArgs(['page-123', '--title', '   ']), /--title must not be empty/);
  assert.throws(() => parseSetCopyArgs(['page-123', '--meta', '']), /--meta must not be empty/);
  assert.throws(() => parseSetCopyArgs(['page-123', '--question', '']), /--question must not be empty/);
  assert.throws(() => parseSetCopyArgs(['page-123', '--status', 'Approved']), /Unknown argument/);

  assert.deepEqual(
    parseSetCopyArgs(['page-123', '--title', 'New Title', '--meta=New meta', '--question', 'New Q?', '--commit']),
    { id: 'page-123', title: 'New Title', meta: 'New meta', question: 'New Q?', commit: true }
  );
});

test('Draft Status guardrail: refuses Approved and approval-adjacent statuses and never writes Draft Status', async () => {
  for (const status of ['Approved', 'approved', 'Pending Approval', 'Pre-Approved']) {
    assert.throws(() => assertCopyEditableStatus(status), /Refusing set-copy/);

    const { client, calls } = makeFakeNotion({
      draftStatus: status,
      blocksById: standardBlocks(),
    });
    await assert.rejects(
      () => setCopy(['page-123', '--title', 'Updated Title', '--meta', 'Updated meta', '--commit'], { client, log: () => {} }),
      /Refusing set-copy.*Draft Status/
    );
    assert.equal(calls.patchPage.length, 0);
    assert.equal(calls.patchBlock.length, 0);
  }

  for (const allowedStatus of ['Published', 'Draft Ready', 'Needs Revision']) {
    assert.doesNotThrow(() => assertCopyEditableStatus(allowedStatus));
  }
});

// ── Dry run writes nothing ────────────────────────────────────────────────────

test('dry-run (default without --commit): prints side-by-side diff prefixed with slug/title and writes nothing', async () => {
  const { client, calls } = makeFakeNotion({
    title: 'Old Title',
    draftStatus: 'Published',
    question: 'Old question?',
    blocksById: standardBlocks({ meta: 'Old meta.', slug: 'uber-querygpt' }),
  });

  const logs = [];
  const res = await setCopy(
    [
      'page-123',
      '--title',
      'Uber text to SQL: how QueryGPT picks the tables',
      '--meta',
      'New concise meta description.',
      '--question',
      'What did QueryGPT actually build?',
    ],
    { client, log: (line) => logs.push(line) }
  );

  assert.equal(res.dryRun, true);
  assert.equal(calls.patchPage.length, 0);
  assert.equal(calls.patchBlock.length, 0);

  const output = logs.join('\n');
  assert.match(output, /\[dry run\] uber-querygpt — Old Title \(page-123\)/);
  assert.match(output, /\[uber-querygpt — Old Title\] Title: "Old Title" .* -> "Uber text to SQL: how QueryGPT picks the tables"/);
  assert.match(output, /\[uber-querygpt — Old Title\] Meta description: "Old meta\." .* -> "New concise meta description\."/);
  assert.match(output, /\[uber-querygpt — Old Title\] Reader Question: "Old question\?" .* -> "What did QueryGPT actually build\?"/);
  assert.match(output, /Re-run with --commit/);
});

// ── Meta-line rewrite & byte-for-byte preservation ────────────────────────────

test('replaceMetaLineInRichText: rewrites existing Meta description line and preserves the rest byte-for-byte', () => {
  // Case 1: single span with surrounding lines
  const single = [
    {
      type: 'text',
      text: { content: 'Meta description: Old summary.\nSlug: querygpt\nCustom: keep exact   spacing' },
      plain_text: 'Meta description: Old summary.\nSlug: querygpt\nCustom: keep exact   spacing',
      annotations: { bold: false, italic: false, color: 'default' },
    },
  ];
  const r1 = replaceMetaLineInRichText(single, 'New summary.');
  assert.equal(r1.oldValue, 'Old summary.');
  assert.deepEqual(r1.richText, [
    {
      type: 'text',
      text: { content: 'Meta description: New summary.\nSlug: querygpt\nCustom: keep exact   spacing' },
      annotations: { bold: false, italic: false, color: 'default' },
    },
  ]);

  // Case 2: multi-span callout with bold label + separate slug/link spans
  const multi = [
    {
      type: 'text',
      text: { content: 'Meta description:' },
      plain_text: 'Meta description:',
      annotations: { bold: true },
    },
    {
      type: 'text',
      text: { content: ' Old multi-span meta.\n' },
      plain_text: ' Old multi-span meta.\n',
      annotations: { bold: false },
    },
    {
      type: 'text',
      text: { content: 'Slug:' },
      plain_text: 'Slug:',
      annotations: { bold: true },
    },
    {
      type: 'text',
      text: { content: ' my-slug\nRef: ' },
      plain_text: ' my-slug\nRef: ',
      annotations: { bold: false },
    },
    {
      type: 'text',
      text: { content: 'docs', link: { url: 'https://janmejai.in/' } },
      plain_text: 'docs',
      annotations: { bold: false },
    },
  ];
  const r2 = replaceMetaLineInRichText(multi, 'Updated multi-span meta.');
  assert.equal(r2.oldValue, 'Old multi-span meta.');
  assert.deepEqual(r2.richText, [
    { type: 'text', text: { content: 'Meta description:' }, annotations: { bold: true } },
    { type: 'text', text: { content: ' Updated multi-span meta.\n' }, annotations: { bold: false } },
    { type: 'text', text: { content: 'Slug:' }, annotations: { bold: true } },
    { type: 'text', text: { content: ' my-slug\nRef: ' }, annotations: { bold: false } },
    { type: 'text', text: { content: 'docs', link: { url: 'https://janmejai.in/' } }, annotations: { bold: false } },
  ]);

  // Case 3: quote block with markdown bold markers (from md-to-notion.mjs)
  const mdQuote = [
    {
      type: 'text',
      text: { content: '**Meta description:** Old markdown meta.\n**Slug:** my-slug' },
      plain_text: '**Meta description:** Old markdown meta.\n**Slug:** my-slug',
    },
  ];
  const r3 = replaceMetaLineInRichText(mdQuote, 'New markdown meta.');
  assert.equal(r3.richText[0].text.content, '**Meta description:** New markdown meta.\n**Slug:** my-slug');

  // Case 4: missing Meta description line returns null
  const noMeta = [{ type: 'text', text: { content: 'Slug: only-slug' }, plain_text: 'Slug: only-slug' }];
  assert.equal(replaceMetaLineInRichText(noMeta, 'New meta'), null);
});

test('setCopy --commit: updates Name, Reader Question, and existing callout Meta line without touching Draft Status', async () => {
  const { client, calls, state } = makeFakeNotion({
    title: 'Old Title',
    draftStatus: 'Published',
    question: 'Old question?',
    blocksById: standardBlocks({ meta: 'Old meta description.', slug: 'uber-querygpt' }),
  });

  const logs = [];
  const res = await setCopy(
    [
      'page-123',
      '--title',
      'Uber text to SQL: how QueryGPT picks the tables',
      '--meta',
      'Uber text to SQL in production: QueryGPT routes questions to 7 tables.',
      '--question',
      'What did Uber QueryGPT actually build?',
      '--commit',
    ],
    { client, log: (line) => logs.push(line) }
  );

  assert.equal(res.dryRun, false);
  assert.equal(calls.patchPage.length, 1);
  assert.equal(calls.patchBlock.length, 1);

  // Draft Status is NEVER written
  assert.equal('Draft Status' in calls.patchPage[0].properties, false);
  assert.equal(state.page.properties['Draft Status'].select.name, 'Published');

  // Page properties updated cleanly
  assert.equal(state.page.properties.Name.title[0].plain_text, 'Uber text to SQL: how QueryGPT picks the tables');
  assert.equal(state.page.properties['Reader Question'].rich_text[0].plain_text, 'What did Uber QueryGPT actually build?');

  // Callout block rewritten in place (not appended) and parseHeader reads the updated meta + intact slug
  assert.equal(calls.patchBlock[0].blockId, 'callout-1');
  const updatedText = state.blocksById['page-123'][0].callout.rich_text[0].plain_text;
  assert.equal(updatedText.match(/Meta description:/gi).length, 1);
  assert.equal(
    updatedText,
    'Meta description: Uber text to SQL in production: QueryGPT routes questions to 7 tables.\nSlug: uber-querygpt\nNote: keep me intact'
  );
  const parsed = await parseHeader(state.blocksById['page-123'], client.getBlocks);
  assert.equal(parsed.header.description, 'Uber text to SQL in production: QueryGPT routes questions to 7 tables.');
  assert.equal(parsed.header.slug, 'uber-querygpt');

  // Short summary printed on --commit
  const out = logs.join('\n');
  assert.match(out, /^Updated uber-querygpt — Old Title \(page-123\)/m);
  assert.match(out, /block callout-1/);
});

test('setCopy --commit: supports Meta description inside a child block of the opening callout', async () => {
  const { client, calls, state } = makeFakeNotion({
    title: 'Child Header Post',
    draftStatus: 'Published',
    blocksById: {
      'page-123': [
        {
          id: 'callout-parent',
          type: 'callout',
          has_children: true,
          callout: { rich_text: [{ type: 'text', text: { content: 'Slug: child-slug' }, plain_text: 'Slug: child-slug' }] },
        },
      ],
      'callout-parent': [
        {
          id: 'child-meta',
          type: 'paragraph',
          has_children: false,
          paragraph: {
            rich_text: [{ type: 'text', text: { content: 'Meta description: Old child meta.' }, plain_text: 'Meta description: Old child meta.' }],
          },
        },
        {
          id: 'child-note',
          type: 'paragraph',
          has_children: false,
          paragraph: {
            rich_text: [{ type: 'text', text: { content: 'Leave child-note untouched.' }, plain_text: 'Leave child-note untouched.' }],
          },
        },
      ],
    },
  });

  await setCopy(['page-123', '--meta', 'New child meta.', '--commit'], { client, log: () => {} });

  assert.equal(calls.patchPage.length, 0);
  assert.equal(calls.patchBlock.length, 1);
  assert.equal(calls.patchBlock[0].blockId, 'child-meta');
  assert.equal(state.blocksById['callout-parent'][0].paragraph.rich_text[0].plain_text, 'Meta description: New child meta.');
  assert.equal(state.blocksById['callout-parent'][1].paragraph.rich_text[0].plain_text, 'Leave child-note untouched.');
});

test('setCopy: refuses when opening callout has no Meta description line and writes nothing', async () => {
  // Case A: callout exists with only Slug, and a body paragraph happens to mention Meta description:
  const { client: c1, calls: calls1 } = makeFakeNotion({
    draftStatus: 'Published',
    blocksById: {
      'page-123': [
        {
          id: 'callout-1',
          type: 'callout',
          has_children: false,
          callout: { rich_text: [{ type: 'text', text: { content: 'Slug: only-slug' }, plain_text: 'Slug: only-slug' }] },
        },
        {
          id: 'h2-1',
          type: 'heading_2',
          has_children: false,
          heading_2: { rich_text: [{ type: 'text', text: { content: 'Executive TL;DR' }, plain_text: 'Executive TL;DR' }] },
        },
        {
          id: 'body-p',
          type: 'paragraph',
          has_children: false,
          paragraph: { rich_text: [{ type: 'text', text: { content: 'Meta description: body text' }, plain_text: 'Meta description: body text' }] },
        },
      ],
    },
  });

  await assert.rejects(
    () => setCopy(['page-123', '--title', 'Valid Title', '--meta', 'Valid meta', '--commit'], { client: c1, log: () => {} }),
    /no "Meta description:" line found in the opening callout block/
  );
  assert.equal(calls1.patchPage.length, 0);
  assert.equal(calls1.patchBlock.length, 0);

  // Case B: no opening callout at all
  const { client: c2, calls: calls2 } = makeFakeNotion({
    draftStatus: 'Published',
    blocksById: { 'page-123': [] },
  });
  await assert.rejects(
    () => setCopy(['page-123', '--meta', 'Valid meta'], { client: c2, log: () => {} }),
    /no "Meta description:" line found/
  );
  assert.equal(calls2.patchPage.length, 0);
  assert.equal(calls2.patchBlock.length, 0);
});

// ── Secret non-leakage & CLI usage ────────────────────────────────────────────

test('setCopy never logs NOTION_TOKEN in output or errors, and --help lists set-copy', async () => {
  const prev = process.env.NOTION_TOKEN;
  const secret = 'secret_test_token_never_log_12345';
  process.env.NOTION_TOKEN = secret;
  try {
    const { client } = makeFakeNotion({ blocksById: standardBlocks() });
    const logs = [];
    const res = await setCopy(
      ['page-123', '--title', 'Clean New Title', '--meta', 'Clean new meta.', '--commit'],
      { client, log: (m) => logs.push(m) }
    );
    const serialized = JSON.stringify({ logs, res });
    assert.equal(serialized.includes(secret), false);
  } finally {
    if (prev === undefined) delete process.env.NOTION_TOKEN;
    else process.env.NOTION_TOKEN = prev;
  }

  assert.match(USAGE, /\bset-copy\b/);
  assert.match(USAGE, /\bregen\b/);
  const helpOut = execFileSync(process.execPath, [resolve(HERE, 'notion.mjs'), '--help'], {
    encoding: 'utf8',
    env: { ...process.env, NOTION_TOKEN: '' },
  });
  assert.match(helpOut, /\bset-copy\b/);
  assert.match(helpOut, /\bregen\b/);
  assert.match(helpOut, /--title/);
  assert.match(helpOut, /--meta/);
  assert.match(helpOut, /--question/);
  assert.match(helpOut, /--regen/);
  assert.match(helpOut, /--commit/);
});

// ── Single-slug markdown regeneration & publish-article --check instructions ──

test('updateFrontmatterCopy: updates copy fields, escapes quotes, inserts question, preserves body', () => {
  const original = [
    '---',
    "title: 'Old Title'",
    "description: 'Old description.'",
    'pubDate: 2026-08-28',
    'track: technical',
    "readingTime: '5 min read'",
    "notionId: 'page-123'",
    '---',
    '',
    '## Executive TL;DR',
    '',
    'Body stays byte-for-byte identical.',
    '',
  ].join('\n');

  const { content, updatedFields } = updateFrontmatterCopy(original, {
    title: "Builder's Guide to QueryGPT",
    meta: 'Updated meta description.',
    question: 'How does QueryGPT pick tables?',
  });

  assert.deepEqual(updatedFields, ['title', 'description', 'question']);
  assert.equal(
    content,
    [
      '---',
      "title: 'Builder''s Guide to QueryGPT'",
      "description: 'Updated meta description.'",
      'pubDate: 2026-08-28',
      'track: technical',
      "question: 'How does QueryGPT pick tables?'",
      "readingTime: '5 min read'",
      "notionId: 'page-123'",
      '---',
      '',
      '## Executive TL;DR',
      '',
      'Body stays byte-for-byte identical.',
      '',
    ].join('\n')
  );
});

test('setCopy --regen and regenArticle: dry-run writes nothing, --commit regenerates single slug and prints --check hook', async () => {
  const tempBlog = mkdtempSync(join(tmpdir(), 'waibi-regen-'));
  try {
    const targetPath = join(tempBlog, 'uber-querygpt.md');
    const otherPath = join(tempBlog, 'other-post.md');
    const initialMd = [
      '---',
      "title: 'Old Title'",
      "description: 'Old meta.'",
      'pubDate: 2026-08-28',
      'track: technical',
      "question: 'Old question?'",
      "notionId: 'page-123'",
      '---',
      '',
      'Article body unchanged.',
      '',
    ].join('\n');
    const otherMd = "---\ntitle: 'Other'\nnotionId: 'page-999'\n---\n\nOther body.\n";
    writeFileSync(targetPath, initialMd, 'utf8');
    writeFileSync(otherPath, otherMd, 'utf8');

    const { client, calls } = makeFakeNotion({
      title: 'Old Title',
      draftStatus: 'Published',
      question: 'Old question?',
      blocksById: standardBlocks({ meta: 'Old meta.', slug: 'uber-querygpt' }),
    });

    // 1. Dry-run with --regen writes neither Notion nor disk
    const dryLogs = [];
    const dryRes = await setCopy(
      ['page-123', '--title', 'New Crisp Title', '--meta', 'New crisp meta.', '--regen'],
      { client, blogDir: tempBlog, log: (m) => dryLogs.push(m) }
    );
    assert.equal(dryRes.dryRun, true);
    assert.equal(dryRes.regen.dryRun, true);
    assert.equal(calls.patchPage.length, 0);
    assert.equal(calls.patchBlock.length, 0);
    assert.equal(readFileSync(targetPath, 'utf8'), initialMd);

    // 2. --commit with --regen updates Notion and regenerates only targetPath
    const commitLogs = [];
    const commitRes = await setCopy(
      ['page-123', '--title', 'New Crisp Title', '--meta', 'New crisp meta.', '--regen', '--commit'],
      { client, blogDir: tempBlog, log: (m) => commitLogs.push(m) }
    );
    assert.equal(commitRes.dryRun, false);
    assert.equal(commitRes.regen.dryRun, false);
    assert.match(commitLogs.join('\n'), /publish-article\.mjs --check page-123/);

    const afterRegen = readFileSync(targetPath, 'utf8');
    assert.match(afterRegen, /^title: 'New Crisp Title'$/m);
    assert.match(afterRegen, /^description: 'New crisp meta\.'$/m);
    assert.match(afterRegen, /^Article body unchanged\.$/m);
    assert.equal(readFileSync(otherPath, 'utf8'), otherMd);

    // 3. Standalone regenArticle dry-run and --commit from Notion state
    const { client: client2 } = makeFakeNotion({
      title: 'Standalone Regen Title',
      draftStatus: 'Published',
      question: 'Standalone question?',
      blocksById: standardBlocks({ meta: 'Standalone meta.', slug: 'uber-querygpt' }),
    });
    const regenDry = await regenArticle(['page-123'], { client: client2, blogDir: tempBlog, log: () => {} });
    assert.equal(regenDry.dryRun, true);
    assert.match(readFileSync(targetPath, 'utf8'), /^title: 'New Crisp Title'$/m);

    const regenLogs = [];
    const regenCommit = await regenArticle(['page-123', '--commit'], {
      client: client2,
      blogDir: tempBlog,
      log: (m) => regenLogs.push(m),
    });
    assert.equal(regenCommit.dryRun, false);
    assert.match(regenLogs.join('\n'), /publish-article\.mjs --check page-123/);
    assert.match(readFileSync(targetPath, 'utf8'), /^title: 'Standalone Regen Title'$/m);
    assert.match(readFileSync(targetPath, 'utf8'), /^description: 'Standalone meta\.'$/m);
    assert.match(readFileSync(targetPath, 'utf8'), /^question: 'Standalone question\?'$/m);

    // 4. Missing markdown throws clearly
    await assert.rejects(
      () => regenArticle(['page-missing', '--commit'], {
        client: makeFakeNotion({ pageId: 'page-missing', blocksById: standardBlocks({ pageId: 'page-missing', slug: 'missing-slug' }) }).client,
        blogDir: tempBlog,
        log: () => {},
      }),
      /No published markdown found/
    );
  } finally {
    rmSync(tempBlog, { recursive: true, force: true });
  }
});
