import test from 'node:test';
import assert from 'node:assert/strict';
import { LINES, lineFor } from '../src/data/zeros.ts';

test("a visitor's language is picked from their browser's own list", () => {
  assert.equal(lineFor(['hi-IN', 'en-IN']), 'en');
  assert.equal(lineFor(['hi', 'mr']), 'mr');
  assert.equal(lineFor(['ta-IN', 'en']), 'ta');
  assert.equal(lineFor(['zh-TW']), 'zh-Hant');
  assert.equal(lineFor(['zh-Hant-HK']), 'zh-Hant');
  assert.equal(lineFor(['zh-CN']), 'zh-Hans');
  assert.equal(lineFor(['xx', 'fr-CA']), 'fr');
  assert.equal(lineFor([]), 'en');
});

test('every language has one line', () => {
  assert.equal(new Set(LINES.map((l) => l.id)).size, LINES.length);
  for (const l of LINES) assert.ok(l.name && l.text, l.id);
});
