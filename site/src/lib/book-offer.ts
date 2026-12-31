// "Take it as a book", at the end of an article. The book itself is made and paid
// for on /book/, which keeps the picks in this browser under "jm:book". Here we only
// put this answer, and the ones that go with it, into that same note before leaving.
export const KEY = 'jm:book';
/** The book page takes six answers at most. */
export const MOST = 6;

type Note = Record<string, unknown> & { picks: string[] };
export type Step = 'new' | 'add' | 'open';

export function parse(raw: string | null): Note {
  try {
    const v = JSON.parse(raw ?? '');
    if (!v || typeof v !== 'object' || Array.isArray(v)) return { picks: [] };
    return { ...v, picks: Array.isArray(v.picks) ? v.picks.filter((s: unknown): s is string => typeof s === 'string') : [] };
  } catch {
    return { picks: [] };
  }
}

/** new: no book started. add: one is started without this answer. open: it is in already, or the book is full. */
export const stepFor = (n: Note, slug: string): Step =>
  !n.picks.length ? 'new' : n.picks.includes(slug) || n.picks.length >= MOST ? 'open' : 'add';

/** What the note says after the press. A started book keeps its name, its order and everything else. */
export function taken(n: Note, slug: string, mates: string[]): Note {
  const step = stepFor(n, slug);
  if (step === 'open') return n;
  if (step === 'add') return { ...n, picks: [...n.picks, slug] };
  return { ...n, picks: [slug, ...mates].slice(0, MOST), lead: slug };
}

/** The shop's own answer to "is the book open here, and what does it cost?". Anything odd means no offer. */
export function priceFrom(v: unknown): string {
  const p = v as { open?: unknown; label?: unknown } | null;
  return p?.open === true && typeof p.label === 'string' && /^[₹$]\d{1,5}(\.\d{2})?$/.test(p.label) ? p.label : '';
}
