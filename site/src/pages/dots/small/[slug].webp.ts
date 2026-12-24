import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { dotSmall, hasDots } from '../../../lib/dots';

export async function getStaticPaths() {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts
    .map((p) => p.id.replace(/\.md$/, ''))
    .filter(hasDots)
    .map((slug) => ({ params: { slug } }));
}

export const GET: APIRoute = async ({ params }) =>
  new Response(new Uint8Array(await dotSmall(params.slug!)), { headers: { 'Content-Type': 'image/webp' } });
