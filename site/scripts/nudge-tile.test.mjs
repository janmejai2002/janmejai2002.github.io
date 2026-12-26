import test from 'node:test';
import assert from 'node:assert/strict';
import { inTrouble, says, tilesFrom } from '../src/lib/nudge-tile.ts';

const now = new Date(2026, 11, 26, 21, 0); // Saturday 26 December 2026
const t = (s) => tilesFrom(s, now)[0];

test('water becomes glasses to count', () => {
  assert.deepEqual([t('8 glasses of water').kind, t('8 glasses of water').total], ['water', 8]);
  assert.equal(t('drink water').total, 8);
  assert.notEqual(t('water the plants every Sunday').kind, 'water');
  assert.equal(t('six glasses of water a day').total, 6);
  assert.equal(t('paani 10 glass').total, 10);
});
test('a call has a face and a time', () => {
  const c = t('Call Papa at 9');
  assert.deepEqual([c.kind, c.title, c.letter, c.when, c.hour], ['call', 'Call Papa', 'P', '9 PM', 21]);
  assert.equal(t('papa ko call karna raat 9 baje').title, 'Call Papa');
  assert.equal(t('papa ko call karna raat 9 baje').hour, 21);
  assert.equal(t('wake me at 6').when, '6 AM');
  assert.equal(t('dinner with Riya at 8').when, '8 PM');
  assert.equal(t('call Mom on Sunday at 11 am').when, 'Sunday, 11 AM');
  assert.equal(t('Call Mom every night at eight').when, 'Every day, 8 PM');
});
test('it asks one short question when the time is missing', () => {
  assert.equal(t('call Riya').ask.q, 'What time?');
  assert.equal(t('gym').ask.q, 'Which days?');
  assert.equal(t('pay the electricity bill').ask.q, 'By when?');
  const add = t('call Riya').ask.options[2].add;
  assert.equal(t(`call Riya ${add}`).when, '9 PM');
  for (const s of ['call Riya', 'gym', 'pay the electricity bill', 'buy a cake', 'walk the dog'])
    for (const o of t(s).ask.options) assert.equal(t(`${s} ${o.add}`).ask, undefined, `${s} ${o.add}`);
});
test('days make a week', () => {
  const g = t('Gym on Mon, Wed and Fri at 7');
  assert.deepEqual(g.days, [true, false, true, false, true, false, false]);
  assert.deepEqual([g.title, g.when], ['Gym', '7 AM']);
  assert.equal(says([g]), 'I’ll leave the other four days alone.');
  assert.equal(t('yoga every day').days.every(Boolean), true);
});
test('dates count down', () => {
  assert.deepEqual([t('rent on the 1st').title, t('rent on the 1st').inDays], ['Rent', 6]);
  assert.deepEqual([t('renew my passport by March 3').title, t('renew my passport by March 3').inDays], ['Renew my passport', 67]);
  assert.equal(t('submit assignment tomorrow').inDays, 1);
  assert.equal(t('Ashas birthday 14 February').inDays, 50);
  assert.equal(t('pay fees on 31 february'). kind, 'date');
});
test('one sentence can hold two things, and no more than it says', () => {
  assert.deepEqual(tilesFrom('call Mom at 8 and rent is due on the first', now).map((x) => [x.kind, x.title]), [['call', 'Call Mom'], ['date', 'Rent']]);
  assert.equal(tilesFrom('call Mom and Dad', now).length, 1);
  assert.equal(tilesFrom('buy milk, eggs and bread', now).length, 1);
  assert.equal(tilesFrom('buy milk, eggs and bread at 6', now).length, 1);
  assert.equal(tilesFrom('Gym Monday, Wednesday, Friday at 7', now).length, 1);
});
test('learning is a tile too, and "learn guitar" is not about AI', () => {
  assert.equal(t('Teach me one thing about AI').kind, 'learn');
  assert.notEqual(t('learn guitar').kind, 'learn');
  assert.notEqual(t('email the captain').kind, 'learn');
});
test('someone in trouble is noticed', () => {
  assert.ok(inTrouble('i want to kill myself'));
  assert.ok(!inTrouble('kill the lights at 9'));
});
test('odd input never throws and never comes back empty', () => {
  for (const s of ['.', '???', '9', 'at 9', 'on', 'का काम', '<b>hi</b>', 'call', 'call at 9', 'x'.repeat(500), 'and and and', 'tomorrow', 'every', '25:99', '1st'])
    for (const x of tilesFrom(s, now)) { assert.ok(x.title.length > 0 && x.title.length < 40, s); assert.ok(x.ask || typeof says([x]) === 'string'); }
  assert.deepEqual(tilesFrom('   ', now), []);
});
