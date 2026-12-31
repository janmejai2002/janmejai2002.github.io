import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse, priceFrom, stepFor, taken } from '../src/lib/book-offer.ts';
import { HOLD, matesFrom } from './make-book-mates.mjs';

test('damaged or missing storage starts a fresh book', () => {
  for (const raw of [null, '', '{', 'null', '[]', '3', '{"picks":7}', '{"picks":[1,null]}']) assert.deepEqual(parse(raw).picks, []);
});

test('a first press puts this answer in front, with the three that go with it', () => {
  const n = taken(parse(null), 'a', ['b', 'c', 'd']);
  assert.deepEqual(n.picks, ['a', 'b', 'c', 'd']);
  assert.equal(n.lead, 'a');
});

test('a started book gets one answer more and keeps all else', () => {
  const was = { picks: ['x', 'y'], title: 'For Dad', forLine: 'with love', lead: 'y', mine: [{ tok: 't' }] };
  assert.deepEqual(taken(parse(JSON.stringify(was)), 'a', ['b', 'c', 'd']), { ...was, picks: ['x', 'y', 'a'] });
});

test('nothing is lost when it is in already, or the book is full', () => {
  const full = { picks: ['1', '2', '3', '4', '5', '6'], title: 'T' };
  assert.equal(stepFor(full, 'a'), 'open');
  assert.deepEqual(taken(full, 'a', ['b']), full);
  assert.deepEqual(taken({ picks: ['a'] }, 'a', ['b']), { picks: ['a'] });
});

test('no offer unless the shop says open, with a price', () => {
  assert.equal(priceFrom({ open: true, label: '₹99' }), '₹99');
  assert.equal(priceFrom({ open: true, label: '$3' }), '$3');
  for (const v of [null, {}, { open: false, label: '₹99' }, { open: 'true', label: '₹99' }, { open: true }, { open: true, label: '' }, { open: true, label: '<b>' }]) assert.equal(priceFrom(v), '');
});

test('every offer in the data has three different answers beside it, all in the data too', () => {
  const all = JSON.parse(readFileSync(new URL('../src/data/book-mates.json', import.meta.url), 'utf8'));
  for (const [slug, { with: w }] of Object.entries(all)) {
    assert.ok(w.length === 0 || new Set([slug, ...w]).size === 4, slug);
    for (const m of w) assert.ok(all[m], `${slug} names ${m}`);
    for (const h of HOLD) assert.ok(!w.includes(h) && !(slug === h && w.length), `${h} is on hold`);
  }
});

test('the maker takes the three closest and leaves out an article with fewer', () => {
  const row = (s, who, near) => [s, '', '', '', 'idea', who, 5, '', 1, 1, near];
  const out = matesFrom([row('a', 'build', [[1, 1], [2, 9], [3, 5], [4, 7]]), row('b', 'new', [[0, 1]]), row('c', 'new', []), row('d', 'new', []), row('e', 'new', [])]);
  assert.deepEqual(out, { a: { with: ['c', 'e', 'd'], work: 1 } });
  assert.deepEqual(matesFrom([row('a', 'build', [[1, 9], [2, 1]]), row('b', 'new', []), row('c', 'new', [])], ['b']), { a: { with: [], work: 1 } });
});
