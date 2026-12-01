/**
 * /blog/<slug>.md — raw Markdown endpoint for every published blog post.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection, type CollectionEntry } from 'astro:content';
// @ts-expect-error — plain .mjs registry shared across scripts and Astro pages
import { SITE_URL } from '../../../harness/registry.mjs';

function formatDate(value: Date | string): string {
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  return String(value).slice(0, 10);
}

function yamlString(value: string): string {
  return JSON.stringify(value);
}

export const getStaticPaths: GetStaticPaths = async () => {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.map((post) => ({
    params: { slug: post.id.replace(/\.md$/, '') },
    props: { post },
  }));
};

export const GET: APIRoute = async ({ props, params, site }) => {
  const post = props.post as CollectionEntry<'blog'>;
  const slug = params.slug ?? post.id.replace(/\.md$/, '');
  const origin = (site?.href ?? SITE_URL).replace(/\/$/, '');
  const canonicalUrl = `${origin}/blog/${slug}/`;
  const data = post.data;

  const frontmatter: string[] = [
    `title: ${yamlString(data.title)}`,
    `description: ${yamlString(data.description)}`,
    `pubDate: ${formatDate(data.pubDate)}`,
  ];

  if (data.updatedDate) {
    frontmatter.push(`updatedDate: ${formatDate(data.updatedDate)}`);
  }

  if (data.track) {
    frontmatter.push(`track: ${yamlString(data.track)}`);
  }

  if (data.question) {
    frontmatter.push(`question: ${yamlString(data.question)}`);
  }

  if (Array.isArray(data.keywords)) {
    if (data.keywords.length === 0) {
      frontmatter.push('keywords: []');
    } else {
      frontmatter.push('keywords:');
      for (const keyword of data.keywords) {
        frontmatter.push(`  - ${yamlString(keyword)}`);
      }
    }
  }

  frontmatter.push(`canonicalUrl: ${canonicalUrl}`);

  const body = (post.body ?? '').replace(/^\r?\n+/, '');
  const trailing = body.endsWith('\n') ? '' : '\n';
  const markdown = `---\n${frontmatter.join('\n')}\n---\n\n${body}${trailing}`;

  return new Response(markdown, {
    headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
  });
};
