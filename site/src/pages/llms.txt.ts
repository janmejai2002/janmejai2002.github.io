/**
 * /llms.txt — a minimal machine-readable map of the site, per the llms.txt
 * proposal (H1, blockquote summary, H2-grouped links).
 */
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
// @ts-expect-error — plain .mjs registry shared across scripts and Astro pages
import { SITE_URL, TRACKS as REGISTRY_TRACKS } from '../../harness/registry.mjs';
import { TOPICS } from '../data/topics';
import { projects } from '../data/projects';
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
    const note = meta?.blurb ?? `${t.notion} articles on janmejai.in.`;
    return `- [${label}](${origin}/${t.id}/): ${note}`;
  });

  const topicLines = TOPICS.map((topic) => {
    const dot = topic.intro.indexOf('.');
    const summary = dot === -1 ? topic.intro : topic.intro.slice(0, dot + 1);
    return `- [${topic.label}](${origin}/topics/${topic.id}/): ${topic.question} ${summary}`;
  });

  const projectLines = projects.map((p) => {
    const primaryHref = p.links[0]?.href ?? '/work/';
    const url = primaryHref.startsWith('http') ? primaryHref : `${origin}${primaryHref}`;
    return `  - [${p.name}](${url}): ${p.kind} (${p.stateLabel}). ${p.mechanism}`;
  });

  const lines = [
    '# janmejai.in',
    '',
    '> An applied-AI blog by Janmejai Singh Minhas. Every article answers a question a working professional actually asked, opens with an Executive TL;DR of the findings, and cites primary sources. Evidence is graded and corrections are published, not hidden.',
    '',
    '## Author',
    '- **Janmejai Singh Minhas** (also published as **Janmejai Singh**): Builds things with AI and works out what AI costs, and where it breaks. Writes janmejai.in (earlier called wAIbi-sabi) and co-author of INFERENCE; MBA at XLRI; B.E. in Information Technology from UIET, Panjab University.',
    `- [Things Janmejai has built](${origin}/me/): The portfolio, from a 2020 hand reader to Cordis, Runbay, DeckPilot and INFERENCE.`,
    `- [About Janmejai Singh Minhas](${origin}/about/): Work, research, path and contact links.`,
    '- [ORCID 0000-0003-2341-7872](https://orcid.org/0000-0003-2341-7872): Persistent researcher profile.',
    '- Peer-reviewed research:',
    '  - [Fused framework for glaucoma diagnosis using OCT images](https://doi.org/10.1016/j.eswa.2022.117202) — *Expert Systems with Applications* (Elsevier, 2022), DOI `10.1016/j.eswa.2022.117202`.',
    '  - [Denoising techniques for cephalometric X-ray images: a comprehensive review](https://doi.org/10.1007/s11042-023-17495-z) — *Multimedia Tools and Applications* (Springer, 2023), DOI `10.1007/s11042-023-17495-z`.',
    '- Key production systems:',
    ...projectLines,
    '',
    '## Tracks',
    ...trackLines,
    '',
    '## Topics',
    ...topicLines,
    '',
    '## Tools & Archives',
    `- [Questions & Direct Answers](${origin}/questions/): Answer-first index of every question answered on janmejai.in, grouped by editorial track with direct summaries and links to full analyses.`,
    `- [BSchool News Archive](${origin}/news/): Daily business news curated for Indian B-school interviews across finance, marketing, operations, product, and consulting, with the angle interviewers push on.`,
    `- [Projects & Systems](${origin}/work/): Production architectures and empirical research by Janmejai Singh Minhas: autonomous AI publishing pipelines, frontier model red-teaming, bio-imaging, and sovereign edge computing.`,
    `- [AI Deployment Claims Tracker](${origin}/tracker/): Public claims about AI deployments compared with the evidence behind them, with a verdict and primary source for each.`,
    `- [How this blog runs itself](${origin}/how-it-runs/): How the site finds questions, writes, checks and publishes with scheduled Gemini tasks, a Google Sheet and GitHub, and how to make one like it.`,
    `- [Prompt Caching Cost Calculator](${origin}/tools/prompt-caching-calculator/): Interactive calculator to work out whether prompt caching saves money on your workload, monthly savings, and break-even call count.`,
    '',
    '## INFERENCE, the library',
    `- [INFERENCE 2027 Edition Overview](${origin}/inference/): 150,033-word applied-AI compendium across 36 units and 7 business domains by Janmejai Singh Minhas and Chaitanya Sharma.`,
    `- [All 36 units](${origin}/inference/read/): Every unit, open to read.`,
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
    `- [About the author](${origin}/about/)`,
    '',
  ];

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
