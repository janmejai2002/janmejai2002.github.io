/**
 * /llms-full.txt — single-file Executive TL;DR digest of all published blog
 * posts (newest first) for coding agents. Reads raw markdown bodies directly
 * from the content collection, strips any HTML tags, and enforces a 400 KB cap.
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
// @ts-expect-error — plain .mjs registry shared across scripts and Astro pages
import { SITE_URL } from '../../harness/registry.mjs';
import { newestFirst } from '../lib/posts';

const MAX_BYTES = 400 * 1024;
const TLDR_SECTION_RE =
  /(?:^|\r?\n)##\s+Executive\s+TL;?DR[^\r\n]*\r?\n([\s\S]*?)(?=\r?\n##\s|\r?\n<\/div>|$)/i;

const encoder = new TextEncoder();
const byteLength = (text: string) => encoder.encode(text).length;

function stripHtmlTags(text: string): string {
  return text.replace(/<\/?[a-zA-Z][a-zA-Z0-9-]*(?:\s[^<>]*)?\/?>/g, '');
}

function extractTldrBullets(body: string): string[] {
  const match = TLDR_SECTION_RE.exec(body);
  if (!match) return [];

  const cleanedSection = stripHtmlTags(match[1]);
  const lines = cleanedSection.split(/\r?\n/);
  const bullets = lines
    .filter((line) => /^\s*[-*]\s+\S/.test(line))
    .map((line) => `- ${line.replace(/^\s*[-*]\s+/, '').trim()}`);

  if (bullets.length > 0) return bullets;

  return lines
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => `- ${line}`);
}

export const GET: APIRoute = async (context) => {
  const origin = (context.site?.href ?? SITE_URL).replace(/\/$/, '');
  const generatedAt = new Date().toISOString();

  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(newestFirst);

  const makeHeader = (included: number, total: number) =>
    [
      '# janmejai.in: Full Executive TL;DR Digest',
      '',
      `> Contains the title, canonical URL, description, and Executive TL;DR bullets for ${included} of ${total} published articles on janmejai.in (newest first, capped at 400 KB). See ${origin}/llms.txt for the full site map.`,
      `> Generated: ${generatedAt}`,
    ].join('\n');

  const truncationNote = (included: number, total: number) =>
    `[Truncated at 400 KB cap: included ${included} of ${total} published articles, newest first.]`;

  const maxHeaderBytes = byteLength(makeHeader(posts.length, posts.length));
  const maxFooterBytes = byteLength(truncationNote(posts.length, posts.length)) + 2;
  const separatorBytes = 2; // '\n\n'
  const trailingNewlineBytes = 1; // '\n'

  let usedBytes = maxHeaderBytes + trailingNewlineBytes;
  const blocks: string[] = [];
  let truncated = false;

  for (const post of posts) {
    const slug = post.id.replace(/\.md$/, '');
    const url = `${origin}/blog/${slug}/`;
    const bullets = extractTldrBullets(post.body ?? '');

    const blockLines = [
      `## ${post.data.title}`,
      `URL: ${url}`,
      `Description: ${post.data.description}`,
    ];
    if (bullets.length > 0) {
      blockLines.push('', ...bullets);
    }
    const block = blockLines.join('\n');
    const blockBytes = separatorBytes + byteLength(block);

    // Reserve footer space so adding a truncation notice never overflows MAX_BYTES.
    if (usedBytes + blockBytes + maxFooterBytes > MAX_BYTES) {
      truncated = true;
      break;
    }

    blocks.push(block);
    usedBytes += blockBytes;
  }

  const header = makeHeader(blocks.length, posts.length);
  const parts = [header, ...blocks];
  if (truncated) {
    parts.push(truncationNote(blocks.length, posts.length));
  }

  const output = parts.join('\n\n') + '\n';

  return new Response(output, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
