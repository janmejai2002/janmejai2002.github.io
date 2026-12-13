/**
 * /llms.txt — a minimal machine-readable map of the site, per the llms.txt
 * proposal (H1, blockquote summary, H2-grouped links).
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
// @ts-expect-error — plain .mjs registry shared across scripts and Astro pages
import { SITE_URL, TRACKS as REGISTRY_TRACKS } from '../../harness/registry.mjs';
import { TOPICS } from '../data/topics';
import { trackById } from '../data/tracks';
import { newestFirst } from '../lib/posts';

export const GET: APIRoute = async (context) => {
  const origin = (context.site?.href ?? SITE_URL).replace(/\/$/, '');

  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(newestFirst);
  const freeInference = (await getCollection('inference')).sort(
    (a, b) => a.data.order - b.data.order
  );

  const trackLines = (REGISTRY_TRACKS as Array<{ id: string; notion: string }>).map((t) => {
    const meta = (trackById as Record<string, { label?: string; blurb?: string }>)[t.id];
    const label = meta?.label ?? t.notion;
    const note = meta?.blurb ?? `${t.notion} articles on wAIbi-sabi.`;
    return `- [${label}](${origin}/${t.id}/): ${note}`;
  });

  const topicLines = TOPICS.map((topic) => {
    const dot = topic.intro.indexOf('.');
    const summary = dot === -1 ? topic.intro : topic.intro.slice(0, dot + 1);
    return `- [${topic.label}](${origin}/topics/${topic.id}/): ${topic.question} ${summary}`;
  });

  const lines = [
    '# wAIbi-sabi',
    '',
    '> An applied-AI blog by Janmejai Singh Minhas. Every article answers a question a working professional actually asked, opens with an Executive TL;DR of the findings, and cites primary sources. Evidence is graded and corrections are published, not hidden.',
    '',
    '## Author',
    `- [Janmejai Singh Minhas](${origin}/about/): Works on the economics, production reliability and governance of AI: what AI costs and returns, what holds up with real users, and where it breaks. Flagship MBA at XLRI; former engineer and peer-reviewed researcher in medical imaging. Co-author of INFERENCE.`,
    '',
    '## Tracks',
    ...trackLines,
    '',
    '## Topics',
    ...topicLines,
    '',
    '## Tools & Archives',
    `- [BSchool News Archive](${origin}/news/): Daily business news curated for Indian B-school interviews across finance, marketing, operations, product, and consulting, with the angle interviewers push on.`,
    `- [Projects & Systems](${origin}/work/): Production architectures and empirical research by Janmejai Singh Minhas: autonomous AI publishing pipelines, frontier model red-teaming, credit risk RAG, bio-imaging, and sovereign edge computing.`,
    `- [AI Deployment Claims Tracker](${origin}/tracker/): Public claims about AI deployments compared with the evidence behind them, with a verdict and primary source for each.`,
    `- [Prompt Caching Cost Calculator](${origin}/tools/prompt-caching-calculator/): Interactive calculator to work out whether prompt caching saves money on your workload, monthly savings, and break-even call count.`,
    '',
    '## INFERENCE Free Edition',
    `- [INFERENCE 2027 Edition Overview](${origin}/inference/): 150,033-word applied-AI compendium across 36 units and 7 business domains by Janmejai Singh Minhas and Chaitanya Sharma.`,
    `- [INFERENCE Free Edition Hub](${origin}/inference/read/): Five complete free units plus the 36-unit syllabus roadmap.`,
    ...freeInference.map(
      (u) => `- [${u.data.unitNumber}: ${u.data.title}](${origin}/inference/read/${u.id}/): ${u.data.deck}`
    ),
    `- [INFERENCE 116-Term Glossary](${origin}/inference/glossary/): Searchable AI and business glossary cross-linked to compendium tracks.`,
    `- [INFERENCE Campus & PlaceCom Licensing](${origin}/inference/campus/): Bulk cohort seat licensing for B-school placement committees and clubs.`,
    '',
    '## Articles',
    ...posts.map((p) => {
      const slug = p.id.replace(/\.md$/, '');
      return `- [${p.data.title}](${origin}/blog/${slug}/): ${p.data.description}`;
    }),
    '',
    '## Optional',
    `- [Full Executive TL;DR Digest](${origin}/llms-full.txt): Single-file digest of all published article Executive TL;DRs for coding agents.`,
    `- [Sitemap](${origin}/sitemap-index.xml)`,
    `- [RSS](${origin}/rss.xml)`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
