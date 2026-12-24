import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import wgslVitePlugin from '@vgpu/wgsl/loader-vite';
import { rehypeFigure } from './plugins/rehype-figure.mjs';
import { rehypeInternalLinks } from './plugins/rehype-internal-links.mjs';
import { rehypeTableSemantics } from './plugins/rehype-table-semantics.mjs';
import { rehypeEscapeText } from './plugins/rehype-escape-text.mjs';

const resolveLocal = (rel) =>
  new URL(rel, import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');

// Post dates, read straight off the markdown so the sitemap can carry lastmod.
// The content collection is not available this early — the config is evaluated
// before Astro loads it — so this reads the frontmatter directly. Crawlers use
// lastmod to decide what is worth re-fetching; without it every URL looks
// equally stale and a corrected article can sit on an old snapshot for weeks.
const BLOG_DIR = resolveLocal('./src/content/blog');
const INFERENCE_DIR = resolveLocal('./src/content/inference');

function postDates() {
  const map = new Map();
  let files = [];
  try {
    files = readdirSync(BLOG_DIR).filter((f) => f.endsWith('.md'));
  } catch {
    return map; // no posts yet is not an error
  }
  for (const file of files) {
    const raw = readFileSync(join(BLOG_DIR, file), 'utf8');
    const fm = raw.slice(0, raw.indexOf('\n---', 3));
    const updated = /^updatedDate:\s*'?([\d-]+)'?/m.exec(fm)?.[1];
    const published = /^pubDate:\s*'?([\d-]+)'?/m.exec(fm)?.[1];
    const date = updated ?? published;
    if (date) map.set(`/blog/${file.replace(/\.md$/, '')}/`, new Date(date).toISOString());
  }
  return map;
}

function fileLastmod(filePath) {
  try {
    const raw = readFileSync(filePath, 'utf8');
    const fmEnd = raw.indexOf('\n---', 3);
    if (fmEnd > 0) {
      const fm = raw.slice(0, fmEnd);
      const updated = /^updatedDate:\s*'?([\d-]+)'?/m.exec(fm)?.[1];
      const published = /^pubDate:\s*'?([\d-]+)'?/m.exec(fm)?.[1];
      if (updated ?? published) return new Date(updated ?? published).toISOString();
    }
  } catch {}
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cI', '--', filePath], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (out) return new Date(out).toISOString();
  } catch {}
  try {
    return statSync(filePath).mtime.toISOString();
  } catch {
    return undefined;
  }
}

const INFERENCE_ACTIVE_WAVE = 1;
const INFERENCE_WAVE_1 = new Set([
  'ai-in-one-sitting',
  'kinds-of-ai',
  'state-of-play',
  'india-briefing',
  'ai-casebook-preview',
]);

function inferenceIndexMap() {
  const map = new Map();
  let files = [];
  try {
    files = readdirSync(INFERENCE_DIR).filter((f) => f.endsWith('.md'));
  } catch {
    return map;
  }
  for (const file of files) {
    const slug = file.replace(/\.md$/, '');
    if (INFERENCE_WAVE_1.has(slug)) {
      map.set(`/inference/read/${slug}/`, true);
      continue;
    }
    try {
      const raw = readFileSync(join(INFERENCE_DIR, file), 'utf8');
      const fm = raw.slice(0, raw.indexOf('\n---', 3));
      const wave = Number(/^indexWave:\s*(\d+)/m.exec(fm)?.[1] ?? 2);
      map.set(`/inference/read/${slug}/`, wave <= INFERENCE_ACTIVE_WAVE);
    } catch {
      map.set(`/inference/read/${slug}/`, false);
    }
  }
  return map;
}

const INFERENCE_INDEXED = inferenceIndexMap();

function inferenceDates() {
  const map = new Map();
  let files = [];
  try {
    files = readdirSync(INFERENCE_DIR).filter((f) => f.endsWith('.md'));
  } catch {
    return map;
  }
  for (const file of files) {
    const lastmod = fileLastmod(join(INFERENCE_DIR, file));
    if (lastmod) map.set(`/inference/read/${file.replace(/\.md$/, '')}/`, lastmod);
  }
  return map;
}

function trackerDates() {
  const claimMap = new Map();
  let latest = '';
  try {
    const src = readFileSync(resolveLocal('./src/data/agent-tracker.ts'), 'utf8');
    const claimRe = /id:\s*'([^']+)'[\s\S]*?reviewed:\s*'(\d{4}-\d{2}-\d{2})'/g;
    for (const match of src.matchAll(claimRe)) {
      const [, id, reviewed] = match;
      claimMap.set(`/tracker/claim/${id}/`, new Date(`${reviewed}T00:00:00Z`).toISOString());
      if (reviewed > latest) latest = reviewed;
    }
  } catch {}
  return {
    claimMap,
    latest: latest ? new Date(`${latest}T00:00:00Z`).toISOString() : undefined,
  };
}

function topicDates(blogDates, fallback) {
  const map = new Map();
  try {
    const src = readFileSync(resolveLocal('./src/data/topics.ts'), 'utf8');
    const topicRe = /id:\s*'([^']+)'[\s\S]*?slugs:\s*\[([\s\S]*?)\]/g;
    for (const match of src.matchAll(topicRe)) {
      const [, id, slugsBlock] = match;
      let newest = '';
      for (const slugMatch of slugsBlock.matchAll(/'([^']+)'/g)) {
        const d = blogDates.get(`/blog/${slugMatch[1]}/`);
        if (d && d > newest) newest = d;
      }
      map.set(`/topics/${id}/`, newest || fallback);
    }
  } catch {}
  return map;
}

const DATES = postDates();
// The newest post is the best available signal for how fresh the index is.
const NEWEST = [...DATES.values()].sort().pop() ?? new Date().toISOString();
const INFERENCE_DATES = inferenceDates();
const INFERENCE_LATEST = [...INFERENCE_DATES.values()].sort().pop() ?? NEWEST;
const { claimMap: CLAIM_DATES, latest: TRACKER_LATEST = NEWEST } = trackerDates();
const TOPIC_DATES = topicDates(DATES, NEWEST);

const newsFile = resolveLocal('./src/data/news.json');
const NEWS_LATEST = JSON.parse(readFileSync(newsFile, 'utf8'))
  .map((item) => item.date)
  .sort()
  .pop();

// GitHub Pages custom domain. Pages publishes via Actions with the custom domain
// configured in repository Settings → Pages (no CNAME file needed).
export default defineConfig({
  site: 'https://janmejai.in',
  // Static hosting has no server redirects, so Astro emits a page with an
  // instant refresh and a canonical pointing at the destination.
  redirects: {
    '/blog/klarna-ai-customer-service-case-study/': '/blog/klarna-ai-customer-service-graded-honestly/',
    '/topics/': '/blog/',
    // Overwrite stale orphan /unstop-mcp/ page still indexed by search engines.
    '/unstop-mcp/': '/blog/what-is-mcp-model-context-protocol/',
  },
  integrations: [
    sitemap({
      // /about/ is a standalone static build in public/about/ (source: janmejai2002/janmejai-about),
      // so Astro does not see it as a page; list it here. Same for public/punchcard/.
      customPages: ['https://janmejai.in/about/', 'https://janmejai.in/punchcard/', 'https://janmejai.in/me/'],
      filter: (page) => {
        if (page.endsWith('/status/') || page.endsWith('/work/') || page.endsWith('/inference/campus/')) {
          return false;
        }
        const path = new URL(page).pathname;
        if (path.startsWith('/inference/read/') && path !== '/inference/read/') {
          return INFERENCE_INDEXED.get(path) === true;
        }
        return true;
      },
      serialize(item) {
        const path = new URL(item.url).pathname;
        const lastmod = DATES.get(path);
        if (lastmod) {
          // An article: dated, and worth recrawling when it changes.
          return { ...item, lastmod, changefreq: 'monthly', priority: 0.8 };
        }
        if (path === '/') {
          return { ...item, lastmod: NEWEST, changefreq: 'weekly', priority: 1.0 };
        }
        // /news/ moves daily; the rest are effectively static.
        if (path === '/news/') {
          return { ...item, lastmod: new Date(NEWS_LATEST).toISOString(), changefreq: 'daily', priority: 0.7 };
        }
        if (path === '/tracker/') {
          return { ...item, lastmod: TRACKER_LATEST, changefreq: 'weekly', priority: 0.8 };
        }
        const claimLastmod = CLAIM_DATES.get(path);
        if (claimLastmod) {
          return { ...item, lastmod: claimLastmod, changefreq: 'monthly', priority: 0.6 };
        }
        if (path.startsWith('/topics/')) {
          return { ...item, lastmod: TOPIC_DATES.get(path) ?? NEWEST, changefreq: 'weekly', priority: 0.8 };
        }
        if (path === '/inference/read/') {
          return { ...item, lastmod: INFERENCE_LATEST, changefreq: 'monthly', priority: 0.7 };
        }
        const infLastmod = INFERENCE_DATES.get(path);
        if (infLastmod) {
          return { ...item, lastmod: infLastmod, changefreq: 'monthly', priority: 0.7 };
        }
        if (path === '/about/') {
          return { ...item, changefreq: 'monthly', priority: 0.8 };
        }
        if (path.startsWith('/tools/')) {
          return { ...item, changefreq: 'weekly', priority: 0.8 };
        }
        return { ...item, changefreq: 'monthly', priority: 0.5 };
      },
    }),
  ],
  markdown: {
    shikiConfig: { theme: 'github-dark-dimmed', wrap: true },
    rehypePlugins: [rehypeFigure, rehypeInternalLinks, rehypeTableSemantics, rehypeEscapeText],
  },
  vite: {
    plugins: [wgslVitePlugin()],
  },
});
