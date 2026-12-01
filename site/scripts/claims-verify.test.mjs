/**
 * Unit tests for tracker claim verification logic:
 *   node --test site/scripts/claims-verify.test.mjs
 *
 * Covers classifyVerdict, buildClaimPrompt, parseVerificationReply,
 * extractClaimResult, loadAndValidateClaims, and --dry-run without network calls.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  CLAIM_STATUSES,
} from '../src/data/agent-tracker.ts';

import {
  STATUS_CRITERIA,
  buildClaimPrompt,
  classifyVerdict,
  extractClaimResult,
  loadAndValidateClaims,
  parseVerificationReply,
  run,
} from './verify-claims.mjs';

const ALL_STATUSES = ['holds', 'partly', 'walked back', 'unsupported', 'mechanism open'];

test('ALL_STATUSES matches CLAIM_STATUSES from agent-tracker.ts', () => {
  assert.deepEqual([...CLAIM_STATUSES], ALL_STATUSES);
  for (const status of ALL_STATUSES) {
    assert.ok(STATUS_CRITERIA[status], `STATUS_CRITERIA missing status "${status}"`);
  }
});

// ── classifyVerdict matrix: 5 statuses × 4 outcomes ───────────────────────────

for (const status of ALL_STATUSES) {
  test(`classifyVerdict("${status}"): confirms=true with quote -> supported`, () => {
    const verdict = classifyVerdict(status, {
      confirms: true,
      quote: 'Primary filing reports the exact statement.',
      reason: 'Matches tracker assessment for this status.',
    });
    assert.equal(verdict, 'supported');
  });

  test(`classifyVerdict("${status}"): confirms=false with quote -> drifted`, () => {
    const verdict = classifyVerdict(status, {
      confirms: false,
      quote: 'Primary filing contradicts the tracker row assessment.',
      reason: 'Source has diverged from our row.',
    });
    assert.equal(verdict, 'drifted');
  });

  test(`classifyVerdict("${status}"): confirms="unclear" with quote -> unverifiable`, () => {
    const verdict = classifyVerdict(status, {
      confirms: 'unclear',
      quote: 'Archived landing page mentions the product without numbers.',
      reason: 'Retrieved page does not contain enough evidence.',
    });
    assert.equal(verdict, 'unverifiable');
  });

  test(`classifyVerdict("${status}"): missing/blank quote -> unverifiable`, () => {
    assert.equal(
      classifyVerdict(status, { confirms: true, quote: '', reason: 'No quote' }),
      'unverifiable',
    );
    assert.equal(
      classifyVerdict(status, { confirms: true, quote: '   \n\t  ', reason: 'Whitespace quote' }),
      'unverifiable',
    );
    assert.equal(
      classifyVerdict(status, { confirms: false, reason: 'Omitted quote' }),
      'unverifiable',
    );
    assert.equal(
      classifyVerdict(status, { confirms: true, quote: null, reason: 'Null quote' }),
      'unverifiable',
    );
  });
}

test('classifyVerdict: invalid status, non-object modelAnswer, or unknown confirms -> unverifiable', () => {
  assert.equal(
    classifyVerdict('unknown-status', { confirms: true, quote: 'Some quote', reason: 'Ok' }),
    'unverifiable',
  );
  assert.equal(classifyVerdict('holds', null), 'unverifiable');
  assert.equal(classifyVerdict('holds', undefined), 'unverifiable');
  assert.equal(classifyVerdict('holds', 'not json'), 'unverifiable');
  assert.equal(
    classifyVerdict('holds', { confirms: 'maybe', quote: 'Some quote', reason: 'Bad enum' }),
    'unverifiable',
  );
});

// ── buildClaimPrompt ──────────────────────────────────────────────────────────

for (const status of ALL_STATUSES) {
  test(`buildClaimPrompt("${status}") explains status rule and requests JSON schema`, () => {
    const prompt = buildClaimPrompt({
      id: `sample-${status.replace(/\s+/g, '-')}`,
      who: 'TestOrg',
      claim: 'Headline circulating claim text.',
      status,
      verdict: 'Tracker verdict summary',
      evidence: 'Tracker evidence note',
      article: 'sample-article-slug',
      sources: [['Primary Filing', 'https://example.com/filing']],
    });

    assert.match(prompt, new RegExp(`Tracker status: ${status}`));
    assert.ok(prompt.includes(STATUS_CRITERIA[status].confirmsTrue));
    assert.ok(prompt.includes(STATUS_CRITERIA[status].confirmsFalse));
    assert.ok(prompt.includes('"confirms": true | false | "unclear"'));
    assert.ok(prompt.includes('"quote"'));
    assert.ok(prompt.includes('"reason"'));
    assert.ok(prompt.includes('Tracker evidence note: Tracker evidence note'));
  });
}

// ── parseVerificationReply & extractClaimResult (regression cases) ────────────

test('parseVerificationReply handles fenced JSON and string boolean coercion', () => {
  const fenced = [
    '```json',
    JSON.stringify({
      confirms: 'true',
      quote: 'would have been closer to $15 million, versus the "nearly $20 million" figure',
      reason: 'Form 8-K confirms GitLab revised the Q1 FY27 figure down to ~$15M.',
    }),
    '```',
  ].join('\n');

  const parsed = parseVerificationReply(fenced, 'walked back');
  assert.equal(parsed.verdict, 'supported');
  assert.match(parsed.evidence, /closer to \$15 million/);
});

test('parseVerificationReply maps missing quote or non-JSON reply to unverifiable', () => {
  const noQuote = JSON.stringify({
    confirms: true,
    quote: '   ',
    reason: 'Model forgot to include a quote.',
  });
  assert.equal(parseVerificationReply(noQuote, 'holds').verdict, 'unverifiable');
  assert.equal(parseVerificationReply('SUPPORTS THE CLAIM', 'holds').verdict, 'unverifiable');
  assert.equal(parseVerificationReply('', 'holds').verdict, 'unverifiable');
});

test('extractClaimResult regression: walked back and unsupported claims classify as supported when source confirms row status', () => {
  const cases = [
    {
      claim: {
        id: 'gitlab-duo-crr-walked-back',
        who: 'GitLab',
        status: 'walked back',
        sources: [['GitLab Form 8-K', 'https://example.com/8k']],
      },
      modelJson: {
        confirms: true,
        quote: "would have been closer to $15 million, versus the 'nearly $20 million' figure",
        reason: 'The 8-K documents the downward revision from ~$20M to ~$15M.',
      },
      expectedVerdict: 'supported',
    },
    {
      claim: {
        id: 'uber-querygpt-140k-hours-unsupported',
        who: 'Uber',
        status: 'unsupported',
        sources: [['Uber Engineering', 'https://example.com/querygpt']],
      },
      modelJson: {
        confirms: true,
        quote: 'Query authoring dropped from ~10 to ~3 minutes across ~300 daily users and 1.2M monthly queries.',
        reason: 'Primary post never states 70% faster or 140,000 engineer-hours.',
      },
      expectedVerdict: 'supported',
    },
    {
      claim: {
        id: 'big-four-graduate-hiring-cuts-ai',
        who: 'Big Four',
        status: 'unsupported',
        sources: [['Varsity', 'https://example.com/varsity']],
      },
      modelJson: {
        confirms: true,
        quote: 'EY reduced graduate hiring by 11% and PwC by 6%, with no causal breakdown isolating AI.',
        reason: 'Hiring drops are reported, but AI causation is not substantiated in primary filings.',
      },
      expectedVerdict: 'supported',
    },
  ];

  for (const tc of cases) {
    const responseJson = {
      candidates: [
        {
          content: { parts: [{ text: JSON.stringify(tc.modelJson) }] },
          groundingMetadata: {
            groundingChunks: [{ web: { uri: tc.claim.sources[0][1] } }],
          },
        },
      ],
    };

    const result = extractClaimResult(responseJson, tc.claim, '2026-12-01');
    assert.equal(result.verdict, tc.expectedVerdict, tc.claim.id);
    assert.deepEqual(Object.keys(result), [
      'id',
      'who',
      'verdict',
      'evidence',
      'checked_at',
      'sources_checked',
      'grounding_hosts',
    ]);
  }
});

// ── loadAndValidateClaims & --dry-run ─────────────────────────────────────────

test('loadAndValidateClaims validates all CLAIMS in agent-tracker.ts and rejects missing status', () => {
  const validated = loadAndValidateClaims();
  assert.ok(validated.length >= 45);
  for (const c of validated) {
    assert.ok(ALL_STATUSES.includes(c.status), `Invalid status on ${c.id}: ${c.status}`);
  }

  assert.throws(
    () =>
      loadAndValidateClaims([
        {
          id: 'bad-claim',
          who: 'Org',
          claim: 'Claim',
          status: 'bogus',
          article: 'slug',
          sources: [['Src', 'https://example.com']],
        },
      ]),
    /invalid status/i,
  );
});

test('run --dry-run makes zero network calls', async () => {
  let fetchCalled = false;
  const mockFetch = async () => {
    fetchCalled = true;
    throw new Error('fetch should not be called during --dry-run');
  };

  const out = await run(['--dry-run', '--limit=3'], {}, mockFetch);
  assert.equal(fetchCalled, false);
  assert.equal(out.dryRun, true);
  assert.equal(out.plannedClaims, 3);
});
