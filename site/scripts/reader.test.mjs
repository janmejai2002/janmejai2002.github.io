import test from 'node:test';
import assert from 'node:assert/strict';
import { parse, opened, finished, week, choose, dayKey } from '../src/lib/reader.ts';

const p = (s, t) => ({ s, t, q: s, m: '', d: '' });

test('damaged or missing storage gives an empty reader', () => {
  for (const raw of [null, '', '{', 'null', '[]', '{"picks":3,"read":null,"days":{}}']) {
    assert.equal(JSON.stringify(parse(raw)), '{"picks":[],"read":{},"days":[]}');
  }
});

test('opening again does not undo a finished piece', () => {
  const now = new Date(2026, 11, 24, 9);
  const r = opened(finished(opened(parse(null), 'a', 'A?'), 'a', now), 'a', 'A?');
  assert.equal(r.read.a, 1);
  assert.deepEqual(r.days, ['2026-12-24']);
});

test('two pieces on one day count as one day', () => {
  const now = new Date(2026, 11, 24, 9);
  assert.equal(finished(finished(parse(null), 'a', now), 'b', now).days.length, 1);
});

test('history stays bounded', () => {
  let r = parse(null);
  for (let i = 0; i < 450; i++) r = opened(r, `s${i}`, 'q');
  assert.equal(Object.keys(r.read).length, 400);
  assert.ok('s449' in r.read);
});

test('the week runs Monday to Sunday, on a Sunday too', () => {
  const sunday = new Date(2026, 11, 27, 23, 30);
  const r = finished(finished(parse(null), 'a', new Date(2026, 11, 21, 1)), 'b', sunday);
  const w = week(r, sunday);
  assert.deepEqual(w.map((x) => x.on), [true, false, false, false, false, false, true]);
  assert.equal(w[6].today, true);
  assert.equal(dayKey(sunday), '2026-12-27');
});

test('picks take turns between subjects and skip what was opened', () => {
  const pool = [p('b1', 'basics'), p('b2', 'basics'), p('b3', 'basics'), p('t1', 'talks')];
  const r = { ...opened(parse(null), 'b1', 'q'), picks: ['basics', 'talks'] };
  assert.deepEqual(choose(pool, r, 3).map((x) => x.s), ['b2', 't1', 'b3']);
  assert.deepEqual(choose(pool, { ...r, picks: [] }, 3), []);
});
