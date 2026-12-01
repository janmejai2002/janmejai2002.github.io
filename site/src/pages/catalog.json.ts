/**
 * /catalog.json — machine-readable index of all published blog posts.
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
// @ts-expect-error — plain .mjs registry shared across scripts and Astro pages
import { SITE_URL } from '../../harness/registry.mjs';
import { newestFirst } from '../lib/posts';

function formatDate(value: Date | string): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function countWords(body: string | undefined): number {
  const trimmed = (body ?? '').trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

export const GET: APIRoute = async (context) => {
  const origin = (context.site?.href ?? SITE_URL).replace(/\/$/, '');
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(newestFirst);

  const catalog = {
    _about: 'Site-specific index, not a standard. One object per published post.',
    site: origin,
    generated: new Date().toISOString(),
    count: posts.length,
    tracker: '/tracker/',
    trackerFeed: '/tracker/feed.xml',
    calculator: '/tools/prompt-caching-calculator/',
    posts: posts.map((post) => {
      const slug = post.id.replace(/\.md$/, '');
      const data = post.data;
      return {
        url: `/blog/${slug}/`,
        markdown: `/blog/${slug}.md`,
        title: data.title,
        description: data.description,
        track: data.track,
        published: formatDate(data.pubDate),
        ...(data.updatedDate ? { updated: formatDate(data.updatedDate) } : {}),
        words: countWords(post.body),
      };
    }),
  };

  return new Response(JSON.stringify(catalog, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
