// What this reader likes and has read. It lives in the reader's own browser
// (localStorage "jm:reader") and is never sent anywhere.
export interface Pick { s: string; q: string; t: string; m: string; d: string }
export interface Reader {
  picks: string[];                      // track ids the reader asked for
  read: Record<string, 0 | 1>;          // slug: 0 opened, 1 finished
  days: string[];                       // local days with a finished piece
  last?: { s: string; q: string };      // the piece opened most recently
}

const KEY = 'jm:reader';
const MAX_READ = 400;
const MAX_DAYS = 60;

const strings = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);

export function parse(raw: string | null): Reader {
  try {
    const v = JSON.parse(raw ?? '');
    const read: Reader['read'] = {};
    for (const [s, n] of Object.entries(v?.read ?? {})) read[s] = n === 1 ? 1 : 0;
    const last = typeof v?.last?.s === 'string' && typeof v?.last?.q === 'string' ? { s: v.last.s, q: v.last.q } : undefined;
    return { picks: strings(v?.picks), read, days: strings(v?.days), last };
  } catch {
    return { picks: [], read: {}, days: [] };
  }
}

export function load(): Reader {
  try { return parse(localStorage.getItem(KEY)); } catch { return parse(null); }
}

export function save(r: Reader): void {
  try { localStorage.setItem(KEY, JSON.stringify(r)); } catch { /* private mode: nothing is remembered */ }
}

export const dayKey = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export function opened(r: Reader, slug: string, question: string): Reader {
  const { [slug]: before, ...others } = r.read;
  const read = Object.fromEntries([...Object.entries(others).slice(-(MAX_READ - 1)), [slug, before ?? 0]]);
  return { ...r, read, last: { s: slug, q: question } };
}

export function finished(r: Reader, slug: string, now: Date): Reader {
  const today = dayKey(now);
  const days = r.days.includes(today) ? r.days : [...r.days, today].slice(-MAX_DAYS);
  return { ...r, read: { ...r.read, [slug]: 1 }, days };
}

/** Monday to Sunday of this week: which days had a finished piece, and which is today. */
export function week(r: Reader, now: Date): { on: boolean; today: boolean }[] {
  const back = (now.getDay() + 6) % 7;
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back + i);
    return { on: r.days.includes(dayKey(d)), today: i === back };
  });
}

/** Newest unopened pieces from the chosen subjects, one subject at a time in turn. */
export function choose(pool: Pick[], r: Reader, n: number): Pick[] {
  const rows = r.picks.map((t) => pool.filter((p) => p.t === t && !(p.s in r.read)));
  const out: Pick[] = [];
  for (let i = 0; out.length < n && rows.some((x) => x[i]); i++) {
    for (const row of rows) if (row[i] && out.length < n) out.push(row[i]);
  }
  return out;
}
