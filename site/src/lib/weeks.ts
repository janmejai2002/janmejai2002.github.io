/**
 * The week on one page. Everything here is counted or quoted from what was
 * already published that week: no summary is written, so none can be wrong.
 * Weeks run Monday to Sunday and are named by their Monday.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { CLAIMS, type TrackerClaim } from '../data/agent-tracker';
import { allNews, categories, type NewsItem } from '../data/news-archive';
import { newestFirst } from './posts';

const DAY = 86_400_000;
/** Fewer pieces than this is not a week worth a page of its own. */
const LEAST = 2;

const iso = (d: Date) => d.toISOString().slice(0, 10);
const mondayOf = (d: Date) => iso(new Date(d.getTime() - ((d.getUTCDay() + 6) % 7) * DAY));

export interface Week {
  id: string;
  label: string;
  posts: CollectionEntry<'blog'>[];
  claims: TrackerClaim[];
  /** One story from each business function, the newest that week. */
  news: NewsItem[];
  newsCount: number;
}

const label = (id: string) => {
  const from = new Date(`${id}T00:00:00Z`);
  const to = new Date(from.getTime() + 6 * DAY);
  const f = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('en-GB', { timeZone: 'UTC', ...o });
  const same = from.getUTCMonth() === to.getUTCMonth();
  return `${f(from, same ? { day: 'numeric' } : { day: 'numeric', month: 'long' })} to ${f(to, { day: 'numeric', month: 'long', year: 'numeric' })}`;
};

export async function getWeeks(): Promise<Week[]> {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(newestFirst);
  const byWeek = new Map<string, CollectionEntry<'blog'>[]>();
  for (const p of posts) {
    const k = mondayOf(p.data.pubDate);
    byWeek.set(k, [...(byWeek.get(k) ?? []), p]);
  }
  return [...byWeek]
    .filter(([, ps]) => ps.length >= LEAST)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([id, ps]) => {
      const end = iso(new Date(Date.parse(`${id}T00:00:00Z`) + 6 * DAY));
      const stories = allNews.filter((n) => n.date >= id && n.date <= end);
      const slugs = new Set(ps.map((p) => p.id));
      return {
        id,
        label: label(id),
        posts: ps,
        claims: CLAIMS.filter((c) => slugs.has(c.article)),
        news: categories.flatMap((c) => stories.find((n) => n.category === c) ?? []),
        newsCount: stories.length,
      };
    });
}

/** Minutes to read, from the frontmatter or else from the words themselves. */
export const minutesOf = (p: { body?: string; data: { readingTime?: string } }) =>
  parseInt(p.data.readingTime ?? '', 10) || Math.max(1, Math.round((p.body ?? '').split(/\s+/).length / 230));
