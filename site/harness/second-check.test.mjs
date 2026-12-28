import test from 'node:test';
import assert from 'node:assert/strict';
import { AUTO_TRACKS, SECOND_CHECK, goesStraightToMain } from './registry.mjs';

test('the second check is on', () => assert.equal(SECOND_CHECK, true));
for (const t of AUTO_TRACKS) {
  test(`${t}: Draft Ready waits`, () => assert.equal(goesStraightToMain(t, 'Draft Ready'), false));
  test(`${t}: Approved goes straight to main`, () => assert.equal(goesStraightToMain(t, 'Approved'), true));
  test(`${t}: with the check off, Draft Ready publishes`, () => assert.equal(goesStraightToMain(t, 'Draft Ready', false), true));
}
test('an unknown track never publishes itself', () => {
  assert.equal(goesStraightToMain('', 'Approved'), false);
  assert.equal(goesStraightToMain('Other', 'Draft Ready', false), false);
});
