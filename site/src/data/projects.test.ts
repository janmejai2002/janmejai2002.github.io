import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ACTIVE_WORK_IDS,
  PROJECT_BANK,
  projects,
  validateProjectBank,
  type ProjectBank,
} from './projects.ts';

test('Project Bank active tier has strictly the 7 approved projects', () => {
  assert.equal(PROJECT_BANK.maxActive, 7);
  assert.equal(projects.length, 7);
  assert.deepEqual(
    projects.map((p) => p.id),
    [...ACTIVE_WORK_IDS]
  );
  assert.doesNotThrow(() => validateProjectBank(PROJECT_BANK));
});

test('silentauction2026 references the verified Vercel URL and notes private source', () => {
  const sa = projects.find((p) => p.id === 'silentauction2026');
  assert.ok(sa);
  assert.equal(sa.links[0]?.href, 'https://silentauction2026.vercel.app');
  assert.match(sa.constraint.toLowerCase(), /private|unlisted/);
});

test('validateProjectBank rejects >7 active projects, unknown IDs, and missing evidence', () => {
  const extra: ProjectBank = {
    ...PROJECT_BANK,
    active: [...PROJECT_BANK.active, PROJECT_BANK.active[0]],
  };
  assert.throws(() => validateProjectBank(extra), /maxActive/);

  const unknown: ProjectBank = {
    ...PROJECT_BANK,
    active: [
      ...PROJECT_BANK.active.slice(0, 6),
      { ...PROJECT_BANK.active[6], id: 'unknown-project' as never },
    ],
  };
  assert.throws(() => validateProjectBank(unknown), /Unexpected active project id/);

  const noEvidence: ProjectBank = {
    ...PROJECT_BANK,
    active: [
      ...PROJECT_BANK.active.slice(0, 6),
      { ...PROJECT_BANK.active[6], evidence: [] },
    ],
  };
  assert.throws(() => validateProjectBank(noEvidence), /Missing evidence/);
});
