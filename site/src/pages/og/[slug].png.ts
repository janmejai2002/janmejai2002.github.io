/** One share card per article: the reader's question, and the article's own dots. */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { trackById } from '../../data/tracks';
import { card, png } from '../../lib/share-card';

export async function getStaticPaths() {
  const posts = await getCollection('blog', ({ data }) => !data.draft);
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}

export const GET: APIRoute = async ({ props }) => {
  const { title, question, track, readingTime } = props.post.data;
  const label = [trackById[track as keyof typeof trackById].label, readingTime].filter(Boolean).join(' · ');
  return png(await card({ title: question ?? title, label, slug: props.post.id }));
};
