/**
 * Unit tests for `site/scripts/sync-openers-to-notion.mjs`:
 *   node --test site/scripts/sync-openers-to-notion.test.mjs
 *
 * Uses in-memory fixtures, temporary directories, and mocked fetch (zero live network calls).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  extractOpenerFromMarkdown,
  findTldrAnchorBlock,
  parseArgs,
  redactToken,
  syncOpeners,
} from './sync-openers-to-notion.mjs';
import { NOTION } from '../harness/registry.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const REAL_BLOG_DIR = join(HERE, '..', 'src', 'content', 'blog');

function makeRichText(content) {
  return [{ type: 'text', text: { content }, plain_text: content }];
}

function block(id, type, text = '') {
  if (type === 'divider') return { id, type, has_children: false, divider: {} };
  return {
    id,
    type,
    has_children: false,
    [type]: { rich_text: text ? makeRichText(text) : [] },
  };
}

function makeBlogTempDir(files) {
  const dir = mkdtempSync(join(tmpdir(), 'waibi-openers-test-'));
  for (const [name, content] of Object.entries(files)) {
    const full = join(dir, name);
    mkdirSync(dirname(full), { recursive: true });
    writeFileSync(full, content, 'utf8');
  }
  return dir;
}

function makeMockFetch(pagesByBlockId) {
  const calls = [];
  const state = structuredClone(pagesByBlockId);

  const fetchImpl = async (url, init = {}) => {
    const method = init.method ?? 'GET';
    const parsedBody = init.body ? JSON.parse(init.body) : null;
    calls.push({ url, method, headers: init.headers ?? {}, body: parsedBody });

    const u = new URL(url);
    const match = u.pathname.match(/^\/v1\/blocks\/([^/]+)\/children$/);
    if (!match) {
      return {
        ok: false,
        status: 404,
        async text() {
          return JSON.stringify({ message: `Unexpected path ${u.pathname}` });
        },
      };
    }

    const blockId = match[1];
    if (method === 'GET') {
      const pageEntry = state[blockId];
      if (!pageEntry) {
        return {
          ok: false,
          status: 404,
          async text() {
            return `Block ${blockId} not found`;
          },
        };
      }
      // Support paginated fixture `{ pages: [ [...], [...] ] }` or flat array `[...]`
      if (Array.isArray(pageEntry)) {
        return {
          ok: true,
          status: 200,
          async json() {
            return { results: pageEntry, has_more: false, next_cursor: null };
          },
        };
      }
      const cursor = u.searchParams.get('start_cursor');
      const idx = cursor ? Number(cursor) : 0;
      const chunk = pageEntry.pages[idx] ?? [];
      const hasMore = idx + 1 < pageEntry.pages.length;
      return {
        ok: true,
        status: 200,
        async json() {
          return {
            results: chunk,
            has_more: hasMore,
            next_cursor: hasMore ? String(idx + 1) : null,
          };
        },
      };
    }

    if (method === 'PATCH') {
      const entry = state[blockId];
      if (!entry) {
        return {
          ok: false,
          status: 404,
          async text() {
            return `Block ${blockId} not found`;
          },
        };
      }
      const inserted = (parsedBody?.children ?? []).map((c, i) => ({
        id: `inserted-${i + 1}`,
        ...c,
        paragraph: c.paragraph
          ? {
              rich_text: c.paragraph.rich_text.map((r) => ({
                ...r,
                plain_text: r.text?.content ?? '',
              })),
            }
          : undefined,
      }));
      const pages = Array.isArray(entry) ? [entry] : entry.pages;
      let didInsert = false;
      if (parsedBody?.after) {
        for (const pageList of pages) {
          const idx = pageList.findIndex((b) => b.id === parsedBody.after);
          if (idx >= 0) {
            pageList.splice(idx + 1, 0, ...inserted);
            didInsert = true;
            break;
          }
        }
      }
      if (!didInsert) pages[pages.length - 1].push(...inserted);
      return {
        ok: true,
        status: 200,
        async json() {
          return { results: inserted };
        },
      };
    }

    return {
      ok: false,
      status: 405,
      async text() {
        return 'Method not allowed';
      },
    };
  };

  return { fetchImpl, calls, state };
}

// ── extractOpenerFromMarkdown ────────────────────────────────────────────────

test('extractOpenerFromMarkdown: extracts opener from fixture and real blog post', () => {
  const fixture = `---
title: 'Test Post'
notionId: '3c9ced67-050a-811c-816f-c984c9e7b633'
heroImage: '../../assets/art/test-post-slug-light.webp'
---
<div class="tldr">

## Executive TL;DR

- Bullet one.

</div>

Answer-first opener paragraph summarizing the claim with numbers.

## First Section

Body paragraph.
`;

  const res = extractOpenerFromMarkdown(fixture);
  assert.deepEqual(res, {
    notionId: '3c9ced67-050a-811c-816f-c984c9e7b633',
    slug: 'test-post-slug',
    opener: 'Answer-first opener paragraph summarizing the claim with numbers.',
  });

  // Also test against an actual repository post
  const realPath = join(REAL_BLOG_DIR, 'agent-framework-20-year-old-bugs.md');
  const realMd = readFileSync(realPath, 'utf8');
  const realRes = extractOpenerFromMarkdown(realMd, 'agent-framework-20-year-old-bugs');
  assert.equal(realRes?.notionId, '3c9ced67-050a-811c-816f-c984c9e7b633');
  assert.equal(realRes?.slug, 'agent-framework-20-year-old-bugs');
  assert.ok(realRes?.opener.startsWith('Check Point Research disclosed 11 vulnerabilities'));
});

test('extractOpenerFromMarkdown: returns null when opener is absent, draft, local-only, or non-paragraph', () => {
  const absent = `---
title: 'No Opener'
notionId: '41fced67-050a-8158-8d6b-c76188aa1bd4'
---
<div class="tldr">

## Executive TL;DR

- Bullet one.

</div>

## First Section

Body paragraph.
`;
  assert.equal(extractOpenerFromMarkdown(absent, 'no-opener'), null);

  const draftPost = `---
title: 'Draft Post'
draft: true
notionId: '3cfced67-050a-81f7-bcb6-edf8283cfb74'
---
<div class="tldr">

## Executive TL;DR

- Bullet one.

</div>

Draft opener paragraph that should be ignored.

## First Section
`;
  assert.equal(extractOpenerFromMarkdown(draftPost, 'draft-post'), null);

  const localOnly = `---
title: 'Local Post'
notionId: 'local-only'
---
<div class="tldr">

## Executive TL;DR

- Bullet one.

</div>

Local opener paragraph.

## First Section
`;
  assert.equal(extractOpenerFromMarkdown(localOnly, 'local-only-post'), null);

  const nonParagraph = `---
title: 'Figure Before H2'
notionId: '41fced67-050a-8158-8d6b-c76188aa1bd5'
---
<div class="tldr">

## Executive TL;DR

- Bullet one.

</div>

<figure class="diagram"><svg></svg></figure>

## First Section
`;
  assert.equal(extractOpenerFromMarkdown(nonParagraph, 'figure-post'), null);
});

test('extractOpenerFromMarkdown: picks the first paragraph when an existing narrative intro follows it', () => {
  const multi = `---
title: 'Multi Intro'
notionId: '3c6ced67-050a-812e-8606-dd7db630d0b1'
---
<div class="tldr">

## Executive TL;DR

- Point one.

</div>

Direct answer opener paragraph.

Narrative hook paragraph that already existed.

## First Section
`;
  const res = extractOpenerFromMarkdown(multi, 'multi-intro');
  assert.equal(res?.opener, 'Direct answer opener paragraph.');
});

// ── findTldrAnchorBlock ──────────────────────────────────────────────────────

test('findTldrAnchorBlock: finds last bullet anchor when opener is missing', () => {
  const blocks = [
    block('meta-1', 'callout', 'Meta description: Test meta\nSlug: test-post'),
    block('h2-tldr', 'heading_2', 'Executive TL;DR'),
    block('b-1', 'bulleted_list_item', 'Bullet 1'),
    block('b-2', 'bulleted_list_item', 'Bullet 2'),
    block('empty-1', 'paragraph', ''),
    block('h2-body', 'heading_2', 'First Body Section'),
    block('p-body', 'paragraph', 'Body text.'),
  ];

  const found = findTldrAnchorBlock(blocks, 'Direct answer opener.');
  assert.ok(found);
  assert.equal(found.anchorBlockId, 'b-2');
  assert.equal(found.firstH2BlockId, 'h2-body');
  assert.equal(found.alreadyPresent, false);
});

test('findTldrAnchorBlock: supports callout and toggle TL;DR blocks', () => {
  const calloutBlocks = [
    block('meta-1', 'quote', '**Meta description:** Test\n**Slug:** s'),
    block('tldr-callout', 'callout', 'Executive TL;DR: summary points'),
    block('h2-body', 'heading_2', 'Deep Dive'),
  ];
  const resCallout = findTldrAnchorBlock(calloutBlocks, 'Opener text.');
  assert.equal(resCallout?.anchorBlockId, 'tldr-callout');
  assert.equal(resCallout?.alreadyPresent, false);

  const toggleBlocks = [
    block('meta-1', 'callout', 'Meta description: Test\nSlug: s'),
    block('tldr-toggle', 'toggle', 'Executive TL;DR'),
    block('h2-body', 'heading_2', 'Deep Dive'),
  ];
  const resToggle = findTldrAnchorBlock(toggleBlocks, 'Opener text.');
  assert.equal(resToggle?.anchorBlockId, 'tldr-toggle');
  assert.equal(resToggle?.alreadyPresent, false);
});

test('findTldrAnchorBlock: detects already-synced opener and remains idempotent', () => {
  const opener = 'Exact answer-first opener paragraph.';
  const blocksWithOpener = [
    block('meta-1', 'callout', 'Meta description: Test\nSlug: s'),
    block('h2-tldr', 'heading_2', 'Executive TL;DR'),
    block('b-1', 'bulleted_list_item', 'Bullet 1'),
    block('p-opener', 'paragraph', opener),
    block('h2-body', 'heading_2', 'First Body Heading'),
  ];

  // With opener text passed
  const resExact = findTldrAnchorBlock(blocksWithOpener, opener);
  assert.equal(resExact?.alreadyPresent, true);
  assert.equal(resExact?.anchorBlockId, 'b-1');

  // Without opener text passed (1-arg check)
  const resNoArg = findTldrAnchorBlock(blocksWithOpener);
  assert.equal(resNoArg?.alreadyPresent, true);
  assert.equal(resNoArg?.existingOpenerText, opener);

  // With older narrative intro present, but NEW opener missing
  const blocksWithOldIntro = [
    block('meta-1', 'callout', 'Meta description: Test\nSlug: s'),
    block('h2-tldr', 'heading_2', 'Executive TL;DR'),
    block('b-1', 'bulleted_list_item', 'Bullet 1'),
    block('p-old', 'paragraph', 'An older narrative hook paragraph.'),
    block('h2-body', 'heading_2', 'First Body Heading'),
  ];
  const resNeedsInsert = findTldrAnchorBlock(blocksWithOldIntro, opener);
  assert.equal(resNeedsInsert?.alreadyPresent, false);
  assert.equal(resNeedsInsert?.anchorBlockId, 'b-1');
});

// ── parseArgs & redactToken ──────────────────────────────────────────────────

test('parseArgs: defaults to dry-run and parses --commit, --slug, --limit', () => {
  assert.deepEqual(parseArgs([]), {
    dryRun: true,
    commit: false,
    slug: null,
    limit: null,
    help: false,
  });
  assert.deepEqual(parseArgs(['--dry-run', '--limit=5']), {
    dryRun: true,
    commit: false,
    slug: null,
    limit: 5,
    help: false,
  });
  assert.deepEqual(parseArgs(['--commit', '--slug', 'my-post.md', '--limit', '3']), {
    dryRun: false,
    commit: true,
    slug: 'my-post',
    limit: 3,
    help: false,
  });
  // --dry-run wins over --commit
  assert.equal(parseArgs(['--commit', '--dry-run']).dryRun, true);
  assert.throws(() => parseArgs(['--limit=0']), /Invalid --limit/);
});

test('redactToken: removes secret tokens and Bearer headers', () => {
  const secret = 'ntn_super_secret_token_987654321';
  const msg = `Failed with Bearer ${secret} and raw ${secret}`;
  const clean = redactToken(msg, secret);
  assert.ok(!clean.includes(secret));
  assert.ok(clean.includes('[REDACTED]'));
});

// ── syncOpeners end-to-end with mocked fetch ─────────────────────────────────

test('syncOpeners --dry-run makes zero write calls and plans missing openers', async () => {
  const dir = makeBlogTempDir({
    'post-missing.md': `---
title: 'Missing in Notion'
notionId: 'page-missing-1'
---
<div class="tldr">

## Executive TL;DR

- Key point.

</div>

Opener to mirror into Notion.

## Section One
`,
    'post-synced.md': `---
title: 'Already Synced'
notionId: 'page-synced-2'
---
<div class="tldr">

## Executive TL;DR

- Key point.

</div>

Already synced opener.

## Section One
`,
  });

  try {
    const { fetchImpl, calls } = makeMockFetch({
      'page-missing-1': [
        block('meta-1', 'callout', 'Meta description: d\nSlug: post-missing'),
        block('tldr-h2', 'heading_2', 'Executive TL;DR'),
        block('tldr-b1', 'bulleted_list_item', 'Key point.'),
        block('body-h2', 'heading_2', 'Section One'),
      ],
      'page-synced-2': [
        block('meta-2', 'callout', 'Meta description: d\nSlug: post-synced'),
        block('tldr-h2-2', 'heading_2', 'Executive TL;DR'),
        block('tldr-b1-2', 'bulleted_list_item', 'Key point.'),
        block('opener-2', 'paragraph', 'Already synced opener.'),
        block('body-h2-2', 'heading_2', 'Section One'),
      ],
    });

    const logs = [];
    const summary = await syncOpeners({
      blogDir: dir,
      dryRun: true,
      token: 'ntn_test_token_123456',
      fetchImpl,
      log: (m) => logs.push(m),
    });

    assert.equal(summary.dryRun, true);
    assert.equal(summary.total, 2);
    assert.equal(summary.planned, 1);
    assert.equal(summary.skipped, 1);
    assert.equal(summary.inserted, 0);
    assert.equal(summary.errors, 0);

    // Zero write requests made! Only GET requests.
    assert.ok(calls.length > 0);
    assert.ok(calls.every((c) => c.method === 'GET'));
    assert.equal(calls[0].headers['Notion-Version'], NOTION.version);
    assert.equal(calls[0].headers.Authorization, 'Bearer ntn_test_token_123456');
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('syncOpeners --commit sends PATCH with after block ID, never touches Draft Status, and is idempotent', async () => {
  const opener = 'Exact answer-first opener sentence.';
  const dir = makeBlogTempDir({
    'alpha-post.md': `---
title: 'Alpha Post'
notionId: 'page-alpha'
---
<div class="tldr">

## Executive TL;DR

- Bullet A.
- Bullet B.

</div>

${opener}

## Body Heading
`,
  });

  try {
    const { fetchImpl, calls } = makeMockFetch({
      'page-alpha': {
        pages: [
          [
            block('meta-a', 'callout', 'Meta description: d\nSlug: alpha-post'),
            block('tldr-a', 'heading_2', 'Executive TL;DR'),
            block('b1-a', 'bulleted_list_item', 'Bullet A.'),
          ],
          [
            block('b2-a', 'bulleted_list_item', 'Bullet B.'),
            block('h2-a', 'heading_2', 'Body Heading'),
          ],
        ],
      },
    });

    const logs1 = [];
    const run1 = await syncOpeners({
      blogDir: dir,
      dryRun: false,
      token: 'ntn_commit_secret_999',
      fetchImpl,
      log: (m) => logs1.push(m),
    });

    assert.equal(run1.inserted, 1);
    assert.equal(run1.skipped, 0);
    assert.equal(run1.errors, 0);

    const patchCalls = calls.filter((c) => c.method === 'PATCH');
    assert.equal(patchCalls.length, 1);
    assert.equal(
      patchCalls[0].url,
      'https://api.notion.com/v1/blocks/page-alpha/children'
    );
    assert.equal(patchCalls[0].body.after, 'b2-a');
    assert.deepEqual(patchCalls[0].body.children, [
      {
        object: 'block',
        type: 'paragraph',
        paragraph: {
          rich_text: [{ type: 'text', text: { content: opener } }],
        },
      },
    ]);

    // Never touches /pages/ or Draft Status anywhere
    const serializedPayloads = JSON.stringify(calls.map((c) => ({ url: c.url, body: c.body })));
    assert.ok(!serializedPayloads.includes('Draft Status'));
    assert.ok(!calls.some((c) => c.url.includes('/v1/pages/')));

    // Second run is idempotent: sees inserted paragraph in page-alpha and skips!
    const run2 = await syncOpeners({
      blogDir: dir,
      dryRun: false,
      token: 'ntn_commit_secret_999',
      fetchImpl,
      log: () => {},
    });
    assert.equal(run2.inserted, 0);
    assert.equal(run2.skipped, 1);
    assert.equal(calls.filter((c) => c.method === 'PATCH').length, 1);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('syncOpeners respects --slug and --limit filters and handles missing token in dry-run', async () => {
  const dir = makeBlogTempDir({
    'a-first.md': `---
title: 'First'
notionId: 'page-1'
---
<div class="tldr">

## Executive TL;DR

- One.

</div>

First opener.

## H2
`,
    'b-second.md': `---
title: 'Second'
notionId: 'page-2'
---
<div class="tldr">

## Executive TL;DR

- Two.

</div>

Second opener.

## H2
`,
  });

  try {
    const { fetchImpl, calls } = makeMockFetch({
      'page-1': [
        block('tldr-1', 'heading_2', 'Executive TL;DR'),
        block('b-1', 'bulleted_list_item', 'One.'),
        block('h2-1', 'heading_2', 'H2'),
      ],
      'page-2': [
        block('tldr-2', 'heading_2', 'Executive TL;DR'),
        block('b-2', 'bulleted_list_item', 'Two.'),
        block('h2-2', 'heading_2', 'H2'),
      ],
    });

    const limited = await syncOpeners({
      blogDir: dir,
      limit: 1,
      dryRun: true,
      token: 'ntn_tok',
      fetchImpl,
      log: () => {},
    });
    assert.equal(limited.total, 1);
    assert.equal(limited.results[0].slug, 'a-first');

    const bySlug = await syncOpeners({
      blogDir: dir,
      slug: 'b-second',
      dryRun: true,
      token: 'ntn_tok',
      fetchImpl,
      log: () => {},
    });
    assert.equal(bySlug.total, 1);
    assert.equal(bySlug.results[0].slug, 'b-second');
    assert.ok(calls.every((c) => c.method === 'GET'));

    const noTokenDryRun = await syncOpeners({
      blogDir: dir,
      limit: 1,
      dryRun: true,
      token: null,
      log: () => {},
    });
    assert.equal(noTokenDryRun.total, 1);
    assert.equal(noTokenDryRun.planned, 1);
    assert.equal(noTokenDryRun.results[0].status, 'planned_local');

    await assert.rejects(
      () => syncOpeners({ blogDir: dir, dryRun: false, token: null, log: () => {} }),
      /Cannot run --commit without NOTION_TOKEN/
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('syncOpeners redacts NOTION_TOKEN from API error logs', async () => {
  const secret = 'ntn_leak_test_secret_xyz';
  const dir = makeBlogTempDir({
    'err-post.md': `---
title: 'Err Post'
notionId: 'page-err'
---
<div class="tldr">

## Executive TL;DR

- Bullet.

</div>

Opener text.

## Body
`,
  });

  try {
    const logs = [];
    const summary = await syncOpeners({
      blogDir: dir,
      dryRun: false,
      token: secret,
      fetchImpl: async () => ({
        ok: false,
        status: 401,
        async text() {
          return `Unauthorized: invalid Bearer ${secret} (${secret})`;
        },
      }),
      log: (m) => logs.push(m),
    });

    assert.equal(summary.errors, 1);
    const allLogs = logs.join('\n');
    assert.ok(!allLogs.includes(secret));
    assert.ok(!summary.results[0].error.includes(secret));
    assert.ok(summary.results[0].error.includes('[REDACTED]'));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
