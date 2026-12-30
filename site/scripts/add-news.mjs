// Adds checked news items straight to src/data/news.json, without the Google Sheet.
//
//   node scripts/add-news.mjs items.json            say what is wrong, change nothing
//   node scripts/add-news.mjs items.json --write    add them if nothing is wrong
//
// items.json is a list of { headline, date, category, summary, angle, source }.
// All or nothing: one bad item stops the whole batch. sync-news.mjs keeps what is
// already in news.json and sorts it the same way, so the two can run side by side.

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const CATEGORIES = ['Consulting', 'Finance', 'Marketing', 'Operations', 'Product Management'];
export const FIELDS = ['headline', 'date', 'category', 'summary', 'angle', 'source'];
const LENGTH = { headline: [20, 110], summary: [110, 700], angle: [75, 600] };
// A page that only passes readers on is not a source.
const PASSING_ON = /^https:\/\/(news\.google\.|www\.google\.|(www\.)?bing\.|t\.co\/|bit\.ly\/|(www\.)?msn\.)/i;

export const keyOf = (r) => `${(r.date || '').trim()}|${(r.headline || '').trim().toLowerCase()}`;
export const todayInIndia = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(now);
const dayNumber = (d) => Date.parse(`${d}T00:00:00Z`) / 864e5;
const numbersIn = (t) => (t.match(/\d[\d,]*(?:\.\d+)?/g) ?? []).map((n) => n.replace(/,/g, ''));

/** What is wrong with one item. An empty list means it may go in. */
export function problems(item, existing, today = todayInIndia()) {
  const out = [];
  const extra = Object.keys(item).filter((k) => !FIELDS.includes(k));
  if (extra.length) out.push(`unknown field: ${extra.join(', ')}`);
  for (const f of FIELDS) {
    if (typeof item[f] !== 'string' || !item[f].trim()) out.push(`${f} is missing`);
    else if (item[f] !== item[f].trim()) out.push(`${f} has spaces around it`);
  }
  if (out.length) return out;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(item.date) || Number.isNaN(dayNumber(item.date))) out.push('date is not a real day');
  else if (item.date > today) out.push('date is in the future');
  else if (dayNumber(today) - dayNumber(item.date) > 7) out.push('date is more than a week ago');
  if (!CATEGORIES.includes(item.category)) out.push(`category must be one of ${CATEGORIES.join(', ')}`);
  for (const [f, [min, max]] of Object.entries(LENGTH)) {
    const n = item[f].length;
    if (n < min || n > max) out.push(`${f} has ${n} characters, allowed ${min} to ${max}`);
    if (/<[a-z/!]|\]\(|\bTODO\b|\bTBD\b/i.test(item[f])) out.push(`${f} holds markup or a leftover note`);
  }
  if (!/^https:\/\/[^\s]+\.[^\s]+$/.test(item.source)) out.push('source is not an https address');
  else if (PASSING_ON.test(item.source)) out.push('source only passes readers on, link the report itself');

  const told = new Set(numbersIn(item.summary));
  const lost = numbersIn(item.headline).filter((n) => !told.has(n));
  if (lost.length) out.push(`headline number not explained in the summary: ${lost.join(', ')}`);

  if (existing.some((e) => keyOf(e) === keyOf(item))) out.push('already in the archive');
  else if (existing.some((e) => e.source === item.source)) out.push('this source is already used in the archive');
  return out;
}

/** The archive with the new items in it, in the order sync-news.mjs writes. */
export function merge(existing, items) {
  return [...existing, ...items.map((i) => Object.fromEntries(FIELDS.map((f) => [f, i[f]])))].sort(
    (a, b) => b.date.localeCompare(a.date) || a.headline.localeCompare(b.headline),
  );
}

/** Checks a batch, each item also against the ones before it. */
export function checkBatch(items, existing, today) {
  if (!Array.isArray(items) || !items.length) return ['the file must hold a list with at least one item'];
  const seen = [...existing];
  return items.flatMap((item, i) => {
    const bad = problems(item ?? {}, seen, today).map((p) => `item ${i + 1}: ${p}`);
    if (item) seen.push(item);
    return bad;
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [file, flag] = process.argv.slice(2);
  if (!file) {
    console.error('Usage: node scripts/add-news.mjs items.json [--write]');
    process.exit(2);
  }
  const OUT = fileURLToPath(new URL('../src/data/news.json', import.meta.url));
  const existing = JSON.parse(readFileSync(OUT, 'utf8'));
  const items = JSON.parse(readFileSync(file, 'utf8'));
  const bad = checkBatch(items, existing);
  if (bad.length) {
    console.error(bad.join('\n'));
    process.exit(1);
  }
  if (flag === '--write') writeFileSync(OUT, JSON.stringify(merge(existing, items), null, 2) + '\n', 'utf8');
  console.log(`${items.length} item(s) ${flag === '--write' ? 'added' : 'ready, nothing written'}`);
}
