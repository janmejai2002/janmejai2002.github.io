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

test('projects with no page to open carry no link', () => {
  for (const id of ['deckpilot', '3harness', 'unstop-mcp', 'silentauction2026']) {
    const project = projects.find((p) => p.id === id);
    assert.ok(project);
    assert.deepEqual(project.links, []);
    assert.ok(project.evidence.every((e) => !e.href));
  }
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
