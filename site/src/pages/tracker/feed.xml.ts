import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { claimsNewestFirst } from '../../data/agent-tracker';

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export async function GET(context: APIContext) {
  const claims = claimsNewestFirst();
  const site = context.site ?? new URL('https://janmejai.in');
  const origin = site.href.replace(/\/$/, '');

  return rss({
    title: 'AI claims tracker | janmejai.in',
    description:
      'Public claims about AI deployments compared with primary-source evidence, with a verdict and citation permalink for each.',
    site,
    items: claims.map((c) => {
      const sourceLinks = c.sources
        .map(([label, url]) => `<li><a href="${escapeHtml(url)}">${escapeHtml(label)}</a></li>`)
        .join('');
      const content = [
        `<p><strong>Subject:</strong> ${escapeHtml(c.who)} · <strong>Status:</strong> ${escapeHtml(c.status)} · <strong>Verdict:</strong> ${escapeHtml(c.verdict)}</p>`,
        `<p><strong>Claim.</strong> ${escapeHtml(c.claim)}</p>`,
        `<p><strong>Evidence.</strong> ${escapeHtml(c.evidence)}</p>`,
        `<p><a href="${origin}/blog/${escapeHtml(c.article)}/">Full analysis on janmejai.in</a></p>`,
        `<ul>${sourceLinks}</ul>`,
      ].join('');

      return {
        title: `${c.who}: ${c.verdict}`,
        description: `Claim: ${c.claim} Verdict (${c.status}): ${c.verdict}.`,
        pubDate: new Date(`${c.reviewed}T00:00:00Z`),
        link: `/tracker/claim/${c.id}/`,
        content,
      };
    }),
    customData: '<language>en-in</language>',
  });
}
