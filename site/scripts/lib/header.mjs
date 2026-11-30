import { blocks, plain } from './notion.mjs';

/**
 * The writer routine opens every draft with a callout holding slug + meta.
 *
 * Notion splits a multi-line callout across the block's own rich_text and its
 * children, so reading only the block itself silently loses the slug — which is
 * how the first test run produced a 69-character filename from the title.
 */
/**
 * Reads the metadata header the writer routine puts above the article.
 *
 * It accepts a **callout or a quote**, and a run of them, because that is what
 * the routine actually produces. Notion turns `> **Meta description:** ...` into
 * a quote, not a callout, and the two drafts approved on 2026-08-25 were both
 * rejected as "no Meta description found" when they had a perfectly good one —
 * it was just in the other block type. Insisting on `callout` was the bug.
 *
 * A multi-line callout is also split across the block's own rich_text *and its
 * children*; reading only the block silently loses the slug. See HANDOFF §6.
 */
export const HEADER_TYPES = new Set(['callout', 'quote']);

// Some writer runs emit the metadata twice: once as a quote, once as separate
// plain paragraphs ("Meta description: …", "Slug: …", "Reader Question: …").
// Those paragraphs are metadata, not an opening — leaving them in the body made
// preflight read the article as not starting with its Executive TL;DR (G-TLDR)
// and would have printed the raw labels above the first paragraph.
export const HEADER_PARAGRAPH = /^\s*\**\s*(?:meta description|slug|reader question)\s*\**\s*:/i;

export async function parseHeader(list, getChildren = blocks) {
  // Consume the leading run — the description and slug are sometimes one block
  // with a line break, sometimes two consecutive blocks.
  let end = 0;
  while (
    end < list.length &&
    (HEADER_TYPES.has(list[end]?.type) ||
      (list[end]?.type === 'paragraph' && HEADER_PARAGRAPH.test(plain(list[end].paragraph?.rich_text))))
  )
    end++;
  if (end === 0) return { header: null, body: list };

  const parts = [];
  for (const block of list.slice(0, end)) {
    parts.push(plain(block[block.type]?.rich_text));
    if (block.has_children) {
      for (const child of await getChildren(block.id)) {
        parts.push(plain(child[child.type]?.rich_text));
      }
    }
  }
  const text = parts.filter(Boolean).join('\n');

  // Tolerates "Meta description:", "**Meta description:**", and stray bold
  // markers, and stops at the end of the line so the slug does not get swept in.
  const grab = (label) =>
    text.match(new RegExp(`\\**\\s*${label}\\s*\\**\\s*:?\\s*\\**\\s*([^\\n]+)`, 'i'))?.[1]
      ?.replace(/\*+$/, '')
      .trim() || null;

  return {
    header: { description: grab('Meta description'), slug: grab('Slug') },
    body: list.slice(end),
  };
}
