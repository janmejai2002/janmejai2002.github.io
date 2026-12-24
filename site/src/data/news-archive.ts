import news from './news.json';

export type NewsItem = {
  headline: string;
  date: string;
  category: string;
  summary: string;
  angle: string;
  source: string | null;
};

export const allNews = (news as NewsItem[]).slice().sort((a, b) => b.date.localeCompare(a.date));

/** Each interview function's accent token, shared by the archive pages and their share cards. */
export const NEWS_ACCENT: Record<string, string> = {
  Finance: 'ochre',
  Marketing: 'mizu',
  Operations: 'moss',
  'Product Management': 'plum',
  Consulting: 'hanko',
};

export const catSlug = (c: string) => c.toLowerCase().replace(/[^a-z0-9]+/g, '-');

export const categories = [...new Set(allNews.map((i) => i.category))].sort();

// A month with a handful of stories would be a thin page; those stories are
// still reachable through their function's archive.
const monthCounts = allNews.reduce<Record<string, number>>((acc, i) => {
  const m = i.date.slice(0, 7);
  acc[m] = (acc[m] ?? 0) + 1;
  return acc;
}, {});
export const months = Object.keys(monthCounts)
  .filter((m) => monthCounts[m] >= 10)
  .sort((a, b) => b.localeCompare(a));

export const monthLabel = (m: string) =>
  new Date(`${m}-01T00:00:00Z`).toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });

export const NEWS_ARCHIVE_PAGE_SIZE = 150;

export type NewsArchive = {
  archive: string;
  isCategory: boolean;
  categoryName: string | null;
  heading: string;
  title: string;
  description: string;
  items: NewsItem[];
};

export const newsArchives: NewsArchive[] = [
  ...categories.map((category) => ({
    archive: catSlug(category),
    isCategory: true,
    categoryName: category,
    heading: `${category} Intelligence`,
    title: `${category} News for B-School Interviews | janmejai.in`,
    description: `${category} stories curated for Indian B-school interview prep, each with the strategic angle an interviewer is primed to push on.`,
    items: allNews.filter((item) => item.category === category),
  })),
  ...months.map((month) => ({
    archive: month,
    isCategory: false,
    categoryName: null,
    heading: monthLabel(month),
    title: `B-School Business News, ${monthLabel(month)} | janmejai.in`,
    description: `Business news from ${monthLabel(month)} for Indian B-school interviews, with the angle an interviewer is likely to push on.`,
    items: allNews.filter((item) => item.date.startsWith(month)),
  })),
];

export const paginateNews = <T>(items: T[], pageSize = NEWS_ARCHIVE_PAGE_SIZE): T[][] => {
  if (!Number.isInteger(pageSize) || pageSize < 1) throw new RangeError('pageSize must be a positive integer');
  return Array.from({ length: Math.ceil(items.length / pageSize) }, (_, index) =>
    items.slice(index * pageSize, (index + 1) * pageSize)
  );
};
