import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CATEGORIES, checkBatch, merge, problems, todayInIndia } from './add-news.mjs';

const today = '2026-12-30';
const good = {
  headline: 'A maker of tea raises its prices by 4%',
  date: today,
  category: 'Operations',
  summary:
    'The company raised the price of its loose tea by 4% from January, and said that freight and leaf costs had both gone up since the summer.',
  angle: 'A panel may ask who carries the cost when freight rises: the maker, the shop or the person who drinks the tea.',
  source: 'https://example.com/tea-prices',
};
const archive = JSON.parse(readFileSync(new URL('../src/data/news.json', import.meta.url), 'utf8'));

test('a complete item passes', () => assert.deepEqual(problems(good, [], today), []));

test('each kind of mistake is named', () => {
  const says = (change, words) => {
    const found = problems({ ...good, ...change }, [], today).join(' | ');
    assert.match(found, words, JSON.stringify(change));
  };
  says({ headline: '' }, /headline is missing/);
  says({ source: undefined }, /source is missing/);
  says({ note: 'x' }, /unknown field: note/);
  says({ date: '2026-12-31' }, /in the future/);
  says({ date: '2026-12-20' }, /more than a week ago/);
  says({ date: '2026-13-40' }, /not a real day/);
  says({ category: 'Sport' }, /category must be one of/);
  says({ summary: 'Too short, 4%.' }, /summary has \d+ characters/);
  says({ summary: `${good.summary} <b>4%</b>` }, /markup/);
  says({ source: 'http://example.com/a' }, /not an https address/);
  says({ source: 'https://news.google.com/articles/abc' }, /passes readers on/);
  says({ headline: 'A maker of tea raises its prices by 9%' }, /not explained in the summary: 9/);
});

test('a number may be written with commas in one place and without in the other', () => {
  const item = { ...good, headline: 'A maker of tea buys 1,200 new carts', summary: good.summary.replace('4%', '4%, and bought 1200 carts') };
  assert.deepEqual(problems(item, [], today), []);
});

test('nothing goes in twice, not even inside one batch', () => {
  assert.match(checkBatch([good], [good], today).join(), /already in the archive/);
  assert.match(checkBatch([good, { ...good, headline: 'The same report under another title, 4%' }], [], today).join(), /item 2: this source is already used/);
  assert.match(checkBatch([], [], today).join(), /at least one item/);
});

test('the real archive keeps every item and the order the sync writes', () => {
  assert.deepEqual(merge(archive, []), archive);
  const next = merge(archive, [good]);
  assert.equal(next.length, archive.length + 1);
  for (const item of archive) assert.ok(next.includes(item));
});

test('the categories are the ones the News page has', () => {
  assert.deepEqual([...new Set(archive.map((i) => i.category))].sort(), CATEGORIES);
});

test('the day is counted in India', () => {
  assert.equal(todayInIndia(new Date('2026-12-30T19:00:00Z')), '2026-12-31');
});
