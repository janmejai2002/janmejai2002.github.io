/* One index of everything on janmejai.in, for the console.
 *
 * The console is the site's front door and its ⌘K search everywhere else. It
 * searches what is already published, never generates an answer: every result
 * is a page someone wrote and checked. The index is built once at build time
 * and served as /console.json, so the console costs nothing until it is used. */
import { getCollection } from 'astro:content';
import { TRACKS } from '../data/tracks';
import { CLAIMS } from '../data/agent-tracker';
import { projects, ACTIVE_WORK_IDS } from '../data/projects';
import { INFERENCE_UNITS } from '../data/inference';
import { newestFirst } from './posts';

/** What a result is. The console shows this as the result's room. */
export type ConsoleKind = 'piece' | 'verdict' | 'work' | 'inference' | 'page';

export interface ConsoleEntry {
  /** kind */
  k: ConsoleKind;
  /** the line shown first: a question where there is one */
  t: string;
  /** the second line */
  s: string;
  /** url */
  u: string;
  /** room label: a track, "Verdict", "Work", "INFERENCE", "Page" */
  r: string;
  /** accent token name, e.g. "mizu" */
  a: string;
  /** verdict seal, where there is one */
  v?: string;
  /** meta line: read time · date */
  m?: string;
  /** extra words to match on, never shown */
  x?: string;
  /** publish time, for "newest" */
  at?: number;
}

/** The claims tracker's status, as the seal readers see. */
export const SEAL: Record<string, string> = {
  holds: 'Holds up',
  partly: 'Partly true',
  'walked back': 'Walked back',
  unsupported: 'Unsupported',
  'mechanism open': 'Unproven',
};

const dateOf = (d: Date) =>
  d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** Pages that are not posts but people look for by name. */
const PAGES: ConsoleEntry[] = [
  { k: 'page', t: 'About Janmejai Singh Minhas', s: 'Who writes this, and the portfolio you are invited to break.', u: '/about/', r: 'About', a: 'hanko', x: 'about me author portfolio cv resume contact janmejai who' },
  { k: 'page', t: 'Every piece, newest first', s: 'The full archive of the writing.', u: '/blog/', r: 'Writing', a: 'ochre', x: 'archive all articles blog writing posts' },
  { k: 'page', t: 'The AI claims tracker', s: 'Company claims about AI, checked against filings and data, with a verdict each.', u: '/tracker/', r: 'Verdicts', a: 'ochre', x: 'tracker claims verdicts true false checked' },
  { k: 'page', t: 'BSchool News', s: 'A daily business-news digest for placement prep, with the angle an interviewer pushes on.', u: '/news/', r: 'News', a: 'indigo', x: 'news bschool b-school placement interview gd current affairs daily mba' },
  { k: 'page', t: 'Things built around a constraint', s: 'Seven working systems, each with its mechanism and receipts.', u: '/work/', r: 'Work', a: 'moss', x: 'work projects portfolio built tools systems' },
  { k: 'page', t: 'INFERENCE, the applied AI compendium', s: 'A book-length course for business, product and placement rooms.', u: '/inference/', r: 'INFERENCE', a: 'plum', x: 'inference book course compendium learn placements consulting' },
  { k: 'page', t: 'Every question answered here', s: 'Each question on the site with its short answer.', u: '/questions/', r: 'Writing', a: 'ochre', x: 'questions faq answers' },
  { k: 'page', t: 'Prompt caching calculator', s: 'What prompt caching saves on your own traffic.', u: '/tools/prompt-caching-calculator/', r: 'Tools', a: 'mizu', x: 'calculator tool cache caching cost tokens price' },
  { k: 'page', t: 'How this blog builds itself', s: 'Found, researched, drafted, gated, published: the pipeline behind the site.', u: '/blog/how-this-blog-builds-itself/', r: 'Writing', a: 'ochre', x: 'pipeline harness how made automation gemini' },
];

export async function buildConsoleIndex(): Promise<ConsoleEntry[]> {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(newestFirst);
  const trackOf = Object.fromEntries(TRACKS.map((t) => [t.id, t]));
  const slugOf = (id: string) => id.replace(/\.md$/, '');
  const live = new Set(posts.map((p) => slugOf(p.id)));

  // A piece the tracker has a verdict on carries that verdict as its seal.
  const verdictOf = new Map<string, string>();
  for (const c of CLAIMS) {
    const seal = SEAL[c.status];
    if (seal && !verdictOf.has(c.article)) verdictOf.set(c.article, seal);
  }

  const pieces: ConsoleEntry[] = posts.map((p) => {
    const t = trackOf[p.data.track];
    const slug = slugOf(p.id);
    return {
      k: 'piece',
      t: p.data.question ?? p.data.title,
      s: p.data.title,
      u: `/blog/${slug}/`,
      r: t?.label ?? 'Writing',
      a: t?.accent ?? 'ochre',
      v: verdictOf.get(slug),
      m: [p.data.readingTime?.replace(' read', ''), dateOf(p.data.pubDate)].filter(Boolean).join(' · '),
      x: [p.data.description, ...(p.data.keywords ?? [])].join(' ').slice(0, 260),
      at: p.data.pubDate.valueOf(),
    };
  });

  const verdicts: ConsoleEntry[] = CLAIMS.filter((c) => live.has(c.article)).map((c) => ({
    k: 'verdict',
    t: `${c.who}: ${c.teaserClaim ?? c.claim}`,
    s: c.verdict,
    u: `/tracker/claim/${c.id}/`,
    r: 'Verdict',
    a: 'ochre',
    v: SEAL[c.status],
    x: `${c.who} ${c.claim} ${c.evidence}`.slice(0, 260),
  }));

  const active = new Set<string>(ACTIVE_WORK_IDS);
  const work: ConsoleEntry[] = projects
    .filter((p) => active.has(p.id))
    .map((p) => ({
      k: 'work',
      t: p.question,
      s: `${p.name}: ${p.kind}`,
      u: `/work/#project-${p.id}`,
      r: 'Work',
      a: p.earth ?? 'moss',
      m: p.stateLabel,
      x: `${p.name} ${p.mechanism} ${p.constraint}`,
    }));

  const inference: ConsoleEntry[] = INFERENCE_UNITS.map((u) => ({
    k: 'inference',
    t: u.title,
    s: u.deck,
    u: u.isFree && u.freeSlug ? `/inference/read/${u.freeSlug}/` : '/inference/',
    r: 'INFERENCE',
    a: u.accent,
    m: [u.unitNumber, u.trackLabel, u.isFree ? 'Free' : ''].filter(Boolean).join(' · '),
    x: u.questions.join(' ').slice(0, 260),
  }));

  return [...pieces, ...verdicts, ...work, ...inference, ...PAGES];
}
