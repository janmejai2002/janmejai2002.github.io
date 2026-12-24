/**
 * Share cards for every page that is not an article: the words live here, the
 * drawing in src/lib/share-card.ts, the route in src/pages/og/page/[key].png.ts.
 *
 * One sentence each, in the reader's terms. The dots beside it are real: one for
 * each article, story, claim or unit, with the ones the page is about in amber.
 */
import { getCollection } from 'astro:content';
import { TRACKS } from './tracks';
import { TOPICS } from './topics';
import { INFERENCE_UNITS } from './inference';
import { allNews, categories, catSlug, months, monthLabel } from './news-archive';
import { newestFirst } from '../lib/posts';
import type { Card } from '../lib/share-card';
import { CLAIMS } from './agent-tracker';

export interface PageCard extends Card {
  key: string;
}

/** The path a page passes to <Base image=…>. */
export const cardFor = (key: string) => `/og/page/${key}.png`;

let built: Promise<PageCard[]> | undefined;
/** Every page card, built once per build. */
export const pageCards = () => (built ??= buildCards());
export const findCard = async (key: string) => (await pageCards()).find((c) => c.key === key);

async function buildCards(): Promise<PageCard[]> {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(newestFirst);
  // Oldest first, so the newest article is always the last dot.
  const chrono = [...posts].reverse();
  const answers = (on: (p: (typeof posts)[number], i: number) => boolean) => chrono.map(on);
  const newest = answers((_, i) => i === chrono.length - 1);
  // Thousands of stories would be dust: a card shows at most the last 400.
  const stories = (on: (s: (typeof allNews)[number], i: number) => boolean) => allNews.slice(0, 400).map(on).reverse();
  const units = INFERENCE_UNITS.map((_, i) => i === 0);

  return [
    { key: 'home', title: 'Plain answers to questions about AI.', label: `${posts.length} so far`, slug: posts[0]?.id },
    { key: 'default', title: 'Plain answers to questions about AI.', field: newest },
    { key: 'blog', title: `${posts.length} questions about AI, answered.`, label: 'Newest in amber', field: newest },
    ...TRACKS.map((t) => ({
      key: `track-${t.id}`,
      title: t.share,
      label: `${t.label} · ${posts.filter((p) => p.data.track === t.id).length} answers`,
      field: answers((p) => p.data.track === t.id),
    })),
    ...TOPICS.map((t) => {
      const slugs = (t.slugs as readonly string[]).filter((s) => posts.some((p) => p.id === s));
      return { key: `topic-${t.id}`, title: t.question, label: `${t.label} · ${slugs.length} answers`, field: answers((p) => slugs.includes(p.id)) };
    }),
    { key: 'news', title: 'What changed in business and AI, in three minutes.', label: 'Business news', field: stories((_, i) => i === 0) },
    ...categories.map((c) => ({ key: `news-${catSlug(c)}`, title: `${c}: what changed, and why it matters.`, label: 'Business news', field: stories((s) => s.category === c) })),
    ...months.map((m) => ({ key: `news-${m}`, title: `${monthLabel(m)} in business and AI.`, label: 'Business news', field: allNews.filter((s) => s.date.startsWith(m)).map((_, i) => i === 0) })),
    { key: 'about', title: 'Janmejai Singh Minhas', label: 'Who writes this', field: newest },
    { key: 'tracker', title: 'Company claims about AI, checked against the evidence.', label: `${CLAIMS.length} claims`, field: CLAIMS.map((_, i) => i === CLAIMS.length - 1) },
    { key: 'prompt-caching-calculator', title: 'Will prompt caching actually save you money?', label: 'Free calculator' },
    { key: 'crew', title: 'Who does what in making this blog.', label: 'The crew' },
    { key: 'how-it-runs', title: 'This blog runs itself. Here is how to make your own.', label: `${posts.length} articles so far`, field: newest },
    { key: 'inference', title: 'How AI actually works, from tokens to the boardroom.', label: `INFERENCE · ${INFERENCE_UNITS.length} units`, field: units },
    { key: 'inference-read', title: `${INFERENCE_UNITS.length} units on applied AI, open to read.`, label: 'INFERENCE', field: units },
    { key: 'inference-glossary', title: '116 AI and business terms, in plain words.', label: 'INFERENCE glossary', field: Array.from({ length: 116 }, (_, i) => i === 0) },
    { key: 'inference-campus', title: 'INFERENCE for B-school clubs and placement teams.', label: 'Campus' },
  ];
}
