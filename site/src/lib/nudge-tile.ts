/**
 * The small reader behind Nudge's room on the home page. It turns one sentence
 * into one or two tiles with plain rules, in the visitor's own browser. There
 * is no AI in it and nothing is sent. It's a taste of what Hey Nudge Me does,
 * not a copy of how the app does it.
 */
export type Kind = 'water' | 'count' | 'call' | 'week' | 'date' | 'plain' | 'learn';
export interface Question { q: string; options: { label: string; add: string }[] }
export interface Tile {
  kind: Kind;
  title: string;
  /** Glasses, push-ups, pages: how many make it done. */
  total?: number;
  /** The first letter of the person to call. */
  letter?: string;
  /** Monday first. */
  days?: boolean[];
  inDays?: number;
  /** What the tile says under its name: "9 PM", "Sunday", "By 3 March". */
  when?: string;
  /** The hour of the day it belongs to, 0 to 23. */
  hour?: number;
  /** One short question, when the sentence left something out. */
  ask?: Question;
}

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const NUMBERS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const DAY_RE = String.raw`(?:mon|tues?|wed(?:nes)?|thu(?:rs?)?|fri|sat(?:ur)?|sun)(?:day)?s?`;
const MONTH_RE = String.raw`(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)`;
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const MIDNIGHT = 86_400_000;

/** Someone in trouble gets a person's number, never a joke or a tile. */
export const inTrouble = (text: string) =>
  /\b(suicid\w*|kill(ing)? (myself|me)|end(ing)? (my life|it all)|hurt(ing)? myself|self.?harm\w*|want to die|cut(ting)? myself|marna chaht\w*)\b/i.test(text);

/** Days the sentence names, Monday first. */
function daysIn(t: string): boolean[] | undefined {
  if (/\b(every ?day|daily|each day|roz)\b/.test(t)) return DAYS.map(() => true);
  if (/\bweekdays?\b/.test(t)) return DAYS.map((_, i) => i < 5);
  if (/\bweekends?\b/.test(t)) return DAYS.map((_, i) => i > 4);
  const on = DAYS.map((d) => new RegExp(String.raw`\b${d.slice(0, 3)}(?:${d.slice(3)}|s|rs|nes)?s?\b`).test(t));
  return on.some(Boolean) ? on : undefined;
}

/** The hour it names, with the part of the day guessed the way people mean it. */
function timeIn(t: string, kind: Kind): { hour: number; min: number } | undefined {
  const words = t.replace(new RegExp(String.raw`\b(at|by|around) (${NUMBERS.slice(1).join('|')})\b`), (_, a, n) => `${a} ${NUMBERS.indexOf(n)}`);
  const m = words.match(/\b(\d{1,2})(?::(\d{2}))?\s*(am|pm|baje)\b/) ?? words.match(/\b(?:at|around|by)\s+(\d{1,2})(?::(\d{2}))?\b(?!\s*(?:st|nd|rd|th|%|\/))/) ?? words.match(/\b(\d{1,2}):(\d{2})\b/);
  const night = /\b(evening|tonight|night|dinner|party|movie|pm|shaam|sham|raat)\b/.test(t), dawn = /\b(morning|am|subah|breakfast|wake|alarm)\b/.test(t);
  if (m && +m[1] <= 23 && !(m[2] && +m[2] > 59)) {
    let hour = +m[1];
    if (hour <= 12) {
      const pm = m[3] === 'pm' || (m[3] !== 'am' && !dawn && (night || hour < 7 || hour === 12 || (kind === 'call' && hour < 12)));
      hour = (hour % 12) + (pm ? 12 : 0);
    }
    return { hour, min: +(m[2] ?? 0) };
  }
  if (dawn) return { hour: 8, min: 0 };
  if (/\b(noon|lunch|dopahar)\b/.test(t)) return { hour: 13, min: 0 };
  if (/\bafternoon\b/.test(t)) return { hour: 15, min: 0 };
  if (/\b(evening|shaam|sham)\b/.test(t)) return { hour: 18, min: 0 };
  if (/\b(tonight|night|bed|raat|dinner)\b/.test(t)) return { hour: 21, min: 0 };
  return undefined;
}
export const clock = (hour: number, min = 0) => `${hour % 12 || 12}${min ? `:${String(min).padStart(2, '0')}` : ''} ${hour < 12 ? 'AM' : 'PM'}`;

/** One date: the 1st, March 3, tomorrow, Friday. */
function dateIn(t: string, now: Date): { date: Date; label: string } | undefined {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const add = (n: number) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + n);
  if (/\b(tomorrow|kal)\b/.test(t)) return { date: add(1), label: 'Tomorrow' };
  const md = t.match(new RegExp(String.raw`\b(${MONTH_RE})\s+(\d{1,2})(?:st|nd|rd|th)?\b`)) ?? t.match(new RegExp(String.raw`\b(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(${MONTH_RE})\b`));
  if (md) {
    const [a, b] = [md[1], md[2]], day = +(/^\d/.test(a) ? a : b), name = /^\d/.test(a) ? b : a;
    const month = MONTHS.findIndex((x) => x.startsWith(name.slice(0, 3)));
    let date = new Date(today.getFullYear(), month, day);
    if (date.getMonth() !== month) return undefined;
    if (date < today) date = new Date(today.getFullYear() + 1, month, day);
    return { date, label: `${day} ${cap(MONTHS[month])}` };
  }
  const nth = t.match(/\b(?:the\s+)?(\d{1,2})(?:st|nd|rd|th)\b/) ?? (/\bthe first\b|\bon the first\b/.test(t) ? ['', '1'] : null);
  if (nth && +nth[1] >= 1 && +nth[1] <= 31) {
    const day = +nth[1];
    for (let i = 0; i < 3; i++) {
      const date = new Date(today.getFullYear(), today.getMonth() + i, day);
      if (date.getDate() === day && date >= today) return { date, label: `${day} ${cap(MONTHS[date.getMonth()])}` };
    }
  }
  const named = daysIn(t);
  if (named && named.filter(Boolean).length === 1) {
    const i = named.indexOf(true), gap = (i - ((today.getDay() + 6) % 7) + 7) % 7;
    return { date: add(gap), label: cap(DAYS[i]) };
  }
  if (/\btoday\b/.test(t)) return { date: today, label: 'Today' };
  return undefined;
}

/** What is left of the sentence once the times, dates and politeness are gone. */
function nameOf(raw: string): string {
  let s = raw
    .replace(/^\s*(?:(?:hey|hi|please|nudge|okay|ok)[, ]+)*(?:(?:can you |could you )?(?:remind|nudge|tell) me (?:to |about |of )?|i (?:need|have|want) to |don['’]?t (?:let me )?forget (?:to )?|remember to |mujhe )/i, '')
    .replace(new RegExp(String.raw`\b(?:by|on|before|every|each|at|this|next|due)?\s*(?:the\s+)?(?:\d{1,2}(?:st|nd|rd|th)?\s+(?:of\s+)?${MONTH_RE}|${MONTH_RE}\s+\d{1,2}(?:st|nd|rd|th)?)\b`, 'gi'), ' ')
    .replace(/\b(?:by|on|before|due on|due)?\s*(?:the\s+)?(?:\d{1,2}(?:st|nd|rd|th)|first)\b(?:\s+of (?:every|each|the) month)?/gi, ' ')
    .replace(new RegExp(String.raw`\b(?:on |every |each |this |next |by )*${DAY_RE}\b(?:\s*(?:,|and|&)\s*(?=${DAY_RE}\b))?`, 'gi'), ' ')
    .replace(new RegExp(String.raw`\b(?:at|by|around)\s+(?:\d{1,2}(?::\d{2})?|${NUMBERS.slice(1).join('|')})\b(?:\s*(?:am|pm|baje|o['’]?clock))?`, 'gi'), ' ')
    .replace(/\b\d{1,2}(?::\d{2})?\s*(?:am|pm|baje)\b|\b\d{1,2}:\d{2}\b/gi, ' ')
    .replace(/\b(?:in the |every |this |at |by )*(?:morning|afternoon|evening|night|noon|tonight|today|tomorrow|every ?day|daily|weekdays?|weekends?|subah|shaam|sham|raat|dopahar|roz|kal|any time)\b/gi, ' ')
    .replace(/\b(?:is|are)\s*(?:due)?\s*$/i, ' ')
    .replace(/(['’]s)?\s+due\s*$/i, ' ')
    .replace(/[\s,.;:!?-]+$/g, '').replace(/^[\s,.;:!?-]+/g, '').replace(/\s+/g, ' ').trim();
  s = s.replace(/^my\s+/i, '');
  if (s.length > 34) s = s.slice(0, 34).replace(/\s+\S*$/, '') + '…';
  return cap(s);
}

const TIME: Question = { q: 'What time?', options: [{ label: 'Morning', add: 'at 8 am' }, { label: 'Evening', add: 'at 6 pm' }, { label: 'Night', add: 'at 9 pm' }] };
const WHICH: Question = { q: 'Which days?', options: [{ label: 'Mon, Wed, Fri', add: 'Monday, Wednesday, Friday' }, { label: 'Every day', add: 'every day' }, { label: 'Weekends', add: 'on weekends' }] };
const DUE: Question = { q: 'By when?', options: [{ label: 'Tomorrow', add: 'tomorrow' }, { label: 'Friday', add: 'on Friday' }, { label: 'The 1st', add: 'on the 1st' }] };

function one(raw: string, now: Date): Tile {
  const t = ` ${raw.toLowerCase()} `;
  if (/\bai\b|\bteach me\b|sikha/.test(t)) return { kind: 'learn', title: 'One question about AI', when: 'Every day', hour: 8 };

  if (/\b(water|paani|pani)\b(?! (?:the|my|our|bill|filter|tank)\b)/.test(t)) {
    const n = +(t.match(/\b(\d{1,2})\b(?!\s*(?::|am|pm|baje|ml|l\b|lit))/)?.[1] ?? NUMBERS.findIndex((w, i) => i > 1 && new RegExp(`\\b${w}\\b`).test(t)));
    return { kind: 'water', title: 'Water', total: n >= 2 && n <= 12 ? n : 8, hour: 9 };
  }
  const count = t.match(/\b(\d{1,3})\s+(push-?ups?|sit-?ups?|squats?|pull-?ups?|pages?|laps?|minutes? of \w+)\b/);
  if (count && +count[1] > 1) return { kind: 'count', title: cap(count[2]), total: +count[1], hour: timeIn(t, 'count')?.hour ?? 8 };

  const who = raw.match(/\b([\p{L}]+)\s+ko\s+(?:call|phone|message)\b/iu)?.[1] ?? raw.match(/\b(?:call|ring|phone|text|message|ping|write to)\s+(?:up\s+)?(?:my\s+)?([\p{L}]+)/iu)?.[1];
  if (who && !/^(back|at|on|in|the|a|every|about|for)$/i.test(who)) {
    const verb = /\b(text|message|ping|write)\b/.test(t) ? 'Text' : 'Call', at = timeIn(t, 'call'), days = daysIn(t);
    const title = `${verb} ${cap(who)}`;
    if (!at) return { kind: 'call', title, letter: cap(who)[0], ask: TIME };
    const day = dateIn(t, now)?.label ?? (days?.every(Boolean) || /\b(every|each) (night|evening|morning)\b/.test(t) ? 'Every day' : '');
    return { kind: 'call', title, letter: cap(who)[0], hour: at.hour, when: [day, clock(at.hour, at.min)].filter(Boolean).join(', ') };
  }

  const days = daysIn(t), habit = /\b(gym|yoga|run|running|walk|swim|swimming|class|practice|workout|exercise|meditate|football|cricket|tennis|dance|stretch|read|reading|guitar|piano|journal)\b/.test(t);
  if ((days && (days.filter(Boolean).length > 1 || /\b(every|each)\b/.test(t))) || (habit && !dateIn(t, now))) {
    const title = nameOf(raw) || 'Every week';
    if (!days) return { kind: 'week', title, days: DAYS.map(() => false), ask: WHICH, hour: 18 };
    const at = timeIn(t, 'week');
    return { kind: 'week', title, days, hour: at?.hour ?? 18, when: at ? clock(at.hour, at.min) : '' };
  }

  const due = dateIn(t, now), money = /\b(rent|bill|fee|fees|emi|invoice|tax|taxes|insurance|passport|licen[cs]e|visa|renew|submit|deadline|assignment|exam|birthday|anniversary|return|deliver|pay)\b/.test(t);
  if (due || money) {
    const title = nameOf(raw) || 'Something to do';
    if (!due) return { kind: 'date', title, ask: DUE, hour: 13 };
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return { kind: 'date', title, inDays: Math.round((due.date.getTime() - today.getTime()) / MIDNIGHT), when: due.label, hour: timeIn(t, 'date')?.hour ?? 13 };
  }
  const at = timeIn(t, 'plain'), title = nameOf(raw) || 'One thing';
  return at ? { kind: 'plain', title, hour: at.hour, when: clock(at.hour, at.min) } : { kind: 'plain', title, ask: TIME };
}

/** One sentence can hold two things. "Call Mom and Dad" is one, "call Mom at 8 and pay rent on the 1st" is two. */
function split(text: string, now: Date): string[] {
  for (const cut of text.matchAll(/\s*[,;]\s*(?:and\s+)?|\s+(?:and|aur)\s+/gi)) {
    const a = text.slice(0, cut.index), b = text.slice(cut.index + cut[0].length);
    const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
    if (words(a) < 2 || words(b) < 2 || new RegExp(String.raw`^(?:${DAY_RE}|at|on|by|every|\d+\s*(?:am|pm)?)\b`, 'i').test(b)) continue;
    if (/^(?:please|hey|hi|nudge)\b/i.test(a) && words(a) < 4) continue;
    // "Buy milk, eggs and bread" is one errand: the second half has to stand on its own.
    if (one(b, now).kind === 'plain') continue;
    return [a, b];
  }
  return [text];
}

export function tilesFrom(text: string, now = new Date()): Tile[] {
  const clean = text.replace(/\s+/g, ' ').trim().slice(0, 120);
  if (!clean) return [];
  const parts = split(clean, now).map((p) => one(p, now));
  // Two things at once: no question back, a tile for each.
  return parts.length > 1 ? parts.map(({ ask: _, ...t }) => t) : parts;
}

/** What Nudge says when the tile is there. */
export function says(tiles: Tile[]): string {
  if (tiles.length > 1) return 'Two things, so two tiles.';
  const t = tiles[0];
  switch (t.kind) {
    case 'water': return 'You drink. I’ll do the counting.';
    case 'count': return 'All at once or a few at a time.';
    case 'call': return `At ${t.when?.split(', ').pop()}, I’ll ask. You can say “not today”.`;
    case 'week': { const n = t.days!.filter(Boolean).length; return n === 7 ? 'Every day. I’ll be gentle about it.' : `I’ll leave the other ${NUMBERS[7 - n]} ${n === 6 ? 'day' : 'days'} alone.`; }
    case 'date': return t.inDays === 0 ? 'That’s today. Shall we?' : 'I’ll count the days, so you don’t have to.';
    case 'learn': return 'One a day. Here’s today’s.';
    default: return 'It has a tile of its own now.';
  }
}
