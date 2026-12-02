/**
 * Regression tests for the publish gate and the repair loop:
 *   npm --prefix site test        (also the first step of npm run build)
 *
 * The fixtures are exact copies of the Sheet cells from the first live repair
 * (DR-20261111-9f8879, 2026-11-11). Each draft goes through the same path a real
 * one does: Sheet markdown → Notion blocks → markdown → the publish gate
 * (scripts/lib/gate.mjs, shared with publish-article and sync-drafts).
 * See docs/HARNESS-REPAIR-PLAN.md for why each expectation matters.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkArticle, formatFindings, RULES_VERSION, RULES_STAMP_RE } from './rules.mjs';
import { routeFailure, REPAIR } from './registry.mjs';
import { normalizeProse, liftArtworkSvg } from '../scripts/lib/prose.mjs';
import { gateSheetDraft } from '../scripts/lib/gate.mjs';
import { verifyRepair, rejectedAttempts, detectAndRepairRowShift, detectStarvedTracks } from '../scripts/lib/repair.mjs';
import { parseHeader } from '../scripts/lib/header.mjs';
import {
  cadenceStatus,
  hoursSince,
  newestPublishMs,
  queueCounts,
} from '../scripts/lib/cadence.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const fixture = (name) => readFileSync(join(here, 'fixtures', name), 'utf8');
const ORIGINAL = fixture('DR-20261111-9f8879.original.md');
const REPAIRED = fixture('DR-20261111-9f8879.repaired.md');
const DEFAULTS = { title: 'Flaky Agent Evals Force CI Shift from LLM Judges to Trajectory Gates', track: 'Technical' };
// The codes the row actually carried into the live repair (two were stale).
const LIVE_CODES = ['G-ASCII', 'G-LATEX', 'G-LENGTH', 'G-STYLE'];

const codes = (findings) => findings.map((f) => f.code).sort();
const explain = (findings) => findings.map((f) => `${f.code}: ${f.message}`).join('\n');

/** The repair the harness should have asked for: swap the one diagram for a list. */
const SURGICAL = ORIGINAL.replace(/```[^\n]*\n\[Git PR \/ Agent Prompt\][\s\S]*?```/, '1. The pull request triggers the agent run.\n2. The gate replays recorded tool calls and runs the tests.\n3. The merge is blocked on any regression.');

test('Sheet shift detection recovers markdown and reports Draft status without promoting it', () => {
  const recovered = detectAndRepairRowShift('Drafts', { _row: 4, DocUrl: '# Draft\n\n' + 'body '.repeat(40), Draft: '', Status: 'Draft', 'Radar Title': 'Ready' });
  assert.equal(recovered.row.Draft.startsWith('# Draft'), true);
  assert.equal(recovered.row.DocUrl, '');
  assert.equal(recovered.row.Status, 'Draft');
  assert.ok(recovered.anomalies.some((a) => a.type === 'column-shift-recovered'));
  assert.ok(recovered.anomalies.some((a) => a.type === 'status-mismatch'));
});

test('repair truncation guard refuses removal of more than half the draft', () => {
  const prev = `## Opening\n\n${'substantive sentence '.repeat(120)}\n\n## Architecture\n\n${'more content '.repeat(120)}`;
  const next = `## Opening\n\n${'substantive sentence '.repeat(15)}\n\n## Architecture\n\n${'more content '.repeat(15)}`;
  const verdict = verifyRepair(prev, next, DEFAULTS, ['G-ASCII']);
  assert.equal(verdict.ok, false);
  assert.match(verdict.why, /more than half the words/);
});

test('per-track starvation is detected even when other tracks publish recently', () => {
  const now = Date.parse('2026-12-03T00:00:00Z');
  const published = [{ properties: { Track: { select: { name: 'Talks' } }, 'Published At': { date: { start: '2026-12-02T00:00:00Z' } } } },
    { properties: { Track: { select: { name: 'Technical' } }, 'Published At': { date: { start: '2026-11-30T00:00:00Z' } } } }];
  assert.deepEqual(detectStarvedTracks(['Talks', 'Technical'], published, [], now, 48), [{ track: 'Technical', readyCount: 0, hoursSincePublish: 72 }]);
});

// ── Phase 1 ──────────────────────────────────────────────────────────────────

test('original draft: the only real defect is the ASCII diagram', () => {
  const { findings } = gateSheetDraft(ORIGINAL, DEFAULTS);
  assert.deepEqual(codes(findings), ['G-ASCII'], explain(findings));
});

test('repaired draft: clears every gate', () => {
  const { findings } = gateSheetDraft(REPAIRED, DEFAULTS);
  assert.deepEqual(codes(findings), [], explain(findings));
});

test('normaliser converts inline LaTeX with decimals, percent and maths symbols', () => {
  const out = normalizeProse('A step succeeds with $p_{step} = 0.95$, so $0.95^{12} = 54.0\\%$ and $x \\le 1$.');
  assert.equal(out, 'A step succeeds with `p_step = 0.95`, so `0.95^12 = 54.0%` and `x ≤ 1`.');
  assert.deepEqual(checkArticle(out).filter((f) => f.code === 'G-LATEX'), []);
});

test('normaliser leaves currency alone', () => {
  const s = 'Per-commit cost drops from $38.40 to $45 and then $6.15.';
  assert.equal(normalizeProse(s), s);
  assert.equal(normalizeProse('It costs $38.40 to $45 a run.'), 'It costs $38.40 to $45 a run.');
});

test('routing: warnings alone never queue a repair', () => {
  assert.equal(routeFailure({ key: 'DR-1', codes: ['G-LENGTH'] }), 'publish');
  assert.equal(routeFailure({ key: 'DR-1', codes: ['G-LENGTH', 'G-STYLE'] }), 'publish');
  assert.equal(routeFailure({ key: 'DR-1', codes: ['G-ASCII', 'G-LENGTH'] }), 'repair');
  assert.equal(routeFailure({ key: 'DR-1', codes: ['G-BUILD'] }), 'human');
  assert.equal(routeFailure({ key: 'DR-1', attempts: 4, codes: ['G-ASCII'] }), 'human');
  assert.equal(routeFailure({ key: '', codes: ['G-ASCII'] }), 'legacy');
});

// ── Phase 2 ──────────────────────────────────────────────────────────────────

test('findings name the section and quote the text', () => {
  const [ascii] = gateSheetDraft(ORIGINAL, DEFAULTS).findings;
  assert.deepEqual(ascii.instances, [{ section: 'Architecture of a Deterministic Trajectory Gate', excerpt: 'code block starting "[Git PR / Agent Prompt]"' }]);
  const style = checkArticle('<div class="tldr">\n\n## Executive TL;DR\n- x\n\n</div>\n\n## Costs\n\nWe delve into it — fast.\n', { title: 't', description: 'd' }).find((f) => f.code === 'G-STYLE');
  assert.deepEqual(style.instances.map((i) => i.section), ['Costs', 'Costs']);
  assert.match(style.instances[0].excerpt, /delve/);
});

test('Blocked Reason carries every finding with its place, stamped with the rules version', () => {
  const reason = formatFindings(gateSheetDraft(ORIGINAL, DEFAULTS).findings);
  assert.match(reason, /^G-ASCII: .* Where: "Architecture of a Deterministic Trajectory Gate"/);
  assert.equal(RULES_STAMP_RE.exec(reason)?.[1], RULES_VERSION);
  const many = Array.from({ length: 30 }, (_, i) => ({ code: `G-X${i}`, class: i % 2 ? 'warn' : 'block', message: 'x'.repeat(200), instances: [] }));
  const long = formatFindings(many);
  assert.ok(long.length <= 1900, `${long.length} chars`);
  for (const f of many) assert.ok(long.includes(`${f.code}:`), `${f.code} dropped`);
});

test('verify: the live repair (rewrote ~75% of the article) is refused', () => {
  const v = verifyRepair(ORIGINAL, REPAIRED, DEFAULTS, LIVE_CODES);
  assert.equal(v.ok, false);
  assert.match(v.why, /changed section\(s\) no finding named/);
  assert.match(v.why, /Where Deterministic Trajectory Gates Break Down/);
  assert.ok(v.churn.unflaggedChanged >= 5, JSON.stringify(v.churn));
});

test('verify: a surgical repair of the flagged section is applied, with zero unflagged churn', () => {
  assert.notEqual(SURGICAL, ORIGINAL, 'fixture changed: the diagram block was not found');
  const v = verifyRepair(ORIGINAL, SURGICAL, DEFAULTS, LIVE_CODES);
  assert.equal(v.ok, true, v.why);
  assert.equal(v.churn.unflaggedChanged, 0);
  assert.equal(v.churn.sectionsChanged, 1);
  assert.deepEqual(codes(v.next.findings), []);
});

test('verify: a repair that adds a blocking problem is refused', () => {
  const worse = SURGICAL.replace('1. The pull request', '```\n[A] --> [B]\n```\n\n1. The pull request');
  const v = verifyRepair(SURGICAL, worse, DEFAULTS, ['G-LATEX']);
  assert.equal(v.ok, false);
  assert.match(v.why, /adds blocking code\(s\) G-ASCII/);
});

test('verify: codes with no single place lift the section restriction', () => {
  const v = verifyRepair(ORIGINAL, REPAIRED, DEFAULTS, ['G-ASCII', 'G-HTML']);
  assert.equal(v.churn.unflaggedChanged, null);
  assert.equal(v.ok, true, v.why);
});

test('rejected attempts round-trip through Blocked Reason', () => {
  assert.deepEqual(rejectedAttempts(`${REPAIR.rejectedPrefix} 2, 3): it changed …`), [2, 3]);
  assert.deepEqual(rejectedAttempts('G-ASCII: 1 code block …'), []);
});

// ── Phase 3: section patches ────────────────────────────────────────────────
import { createHash } from 'node:crypto';
import vm from 'node:vm';
import { splitDraft, joinDraft, findingsJson } from './rules.mjs';
import { applyPatches, draftAt, patchCount } from '../scripts/lib/repair.mjs';

/** The real gas/Conductor.js + Registry.js, with Apps Script globals stubbed. */
function loadConductor() {
  const gas = (f) => readFileSync(join(here, '..', '..', 'gas', f), 'utf8');
  const ctx = vm.createContext({
    PropertiesService: { getScriptProperties: () => ({ getProperty: () => null, setProperty: () => {} }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' },
      Charset: { UTF_8: 'utf8' },
      computeDigest: (alg, s) => [...createHash(alg).update(s, 'utf8').digest()].map((b) => (b > 127 ? b - 256 : b)),
    },
  });
  vm.runInContext(gas('Registry.js') + '\n' + gas('Conductor.js') + '\n' + gas('RepairTest.js'), ctx);
  return ctx;
}
const GAS = loadConductor();
const ARCH = 'Architecture of a Deterministic Trajectory Gate';
const plain = (x) => JSON.parse(JSON.stringify(x)); // vm objects → this realm

test('Node and the Conductor split drafts identically', () => {
  for (const d of [ORIGINAL, REPAIRED]) {
    const node = splitDraft(d).map(({ id, heading, text }) => ({ id, heading, text }));
    assert.deepEqual(plain(GAS.splitDraft_(d)), node);
    assert.equal(GAS.joinDraft_(node), joinDraft(node));
    const squash = (s) => s.replace(/\s+/g, ' ').trim();
    assert.equal(squash(joinDraft(splitDraft(d))), squash(d.replace(/\r\n/g, '\n')), 'split + join loses text');
  }
});

test('the Conductor sends only the flagged section, or the whole draft when a code has no place', () => {
  const findings = JSON.parse(findingsJson(gateSheetDraft(ORIGINAL, DEFAULTS).findings));
  const plan = plain(GAS.sectionPlan_(['G-ASCII'], findings, ORIGINAL));
  assert.deepEqual(plan.map((s) => s.heading), [ARCH]);
  assert.match(plan[0].findings, /^G-ASCII: code block starting/);
  assert.ok(plan[0].text.startsWith(`## ${ARCH}`));
  assert.ok(plan[0].text.length < ORIGINAL.length / 3, `${plan[0].text.length} of ${ORIGINAL.length} chars`);
  assert.equal(GAS.sectionPlan_(['G-ASCII', 'G-HTML'], findings, ORIGINAL), null);
  assert.equal(GAS.sectionPlan_(['G-ASCII'], null, ORIGINAL), null);
  assert.equal(GAS.sectionPlan_(['G-ASCII'], [{ c: 'G-ASCII', s: 'No such heading', e: '' }], ORIGINAL), null);
});

test('a section patch round-trips: Conductor plan → Repairer patch → Node apply → verify', () => {
  const findings = JSON.parse(findingsJson(gateSheetDraft(ORIGINAL, DEFAULTS).findings));
  const [section] = plain(GAS.sectionPlan_(['G-ASCII'], findings, ORIGINAL));
  const fixed = section.text.replace(/```[^\n]*\n\[Git PR \/ Agent Prompt\][\s\S]*?```/, '1. The pull request triggers the agent run.\n2. The gate replays recorded tool calls.\n3. The merge is blocked on any regression.');
  const patches = [{ Key: 'K', Attempt: '1', 'Section ID': section.id, Text: fixed }];
  const node = applyPatches(ORIGINAL, patches);
  assert.deepEqual(node.unknown, []);
  assert.equal(GAS.applyPatches_(ORIGINAL, patches), node.draft);
  const v = verifyRepair(ORIGINAL, node.draft, DEFAULTS, ['G-ASCII']);
  assert.equal(v.ok, true, v.why);
  assert.equal(v.churn.unflaggedChanged, 0);
  assert.deepEqual(codes(v.next.findings), []);
  // A patch that drops its heading line gets it back.
  const bare = applyPatches(ORIGINAL, [{ 'Section ID': section.id, Text: fixed.replace(/^## [^\n]*\n+/, '') }]).draft;
  assert.equal(bare, node.draft);
  assert.deepEqual(applyPatches(ORIGINAL, [{ 'Section ID': 'S99-000000', Text: 'x' }]).unknown, ['S99-000000']);
});

test('the current draft is rebuilt the same way in Node and the Conductor, skipping refused attempts', () => {
  const [section] = splitDraft(ORIGINAL).filter((s) => s.heading === ARCH);
  const outbox = [
    { Key: 'K', Attempt: '1', Draft: REPAIRED }, // refused
    { Key: 'K', Attempt: '2', Draft: 'PATCHES: 1' },
    { Key: 'X', Attempt: '2', Draft: 'PATCHES: 1' },
  ];
  const patches = [{ Key: 'K', Attempt: '2', 'Section ID': section.id, Text: `## ${ARCH}\n\nShort.` }];
  const node = draftAt({ source: ORIGINAL, outbox, patches, key: 'K', upTo: 2, rejected: [1] });
  assert.equal(GAS.draftAt_(ORIGINAL, outbox, patches, 'K', 2, [1]), node);
  assert.ok(node.includes(`## ${ARCH}\n\nShort.`) && node.includes('## Where Deterministic Trajectory Gates Break Down'));
  assert.equal(draftAt({ source: ORIGINAL, outbox, patches, key: 'K', upTo: 1, rejected: [] }), REPAIRED);
  assert.equal(patchCount('PATCHES: 3'), 3);
  assert.equal(patchCount(ORIGINAL), null);
  assert.deepEqual(plain(GAS.rejectedFor_('1, 3', `${REPAIR.rejectedPrefix} 2): x`)), [1, 2, 3]);
});

test('the one-click repair test article has exactly one fix to make, in one section', () => {
  const draft = readFileSync(join(here, '..', '..', REPAIR.testFixture), 'utf8');
  const { findings } = gateSheetDraft(draft, { title: 'TEST 2026-11-11 14:05 Repair loop check', track: 'Technical' });
  assert.deepEqual(codes(findings), ['G-ASCII', 'G-STYLE'], explain(findings));
  const plan = plain(GAS.sectionPlan_(['G-ASCII', 'G-STYLE'], JSON.parse(findingsJson(findings)), draft));
  assert.deepEqual(plan.map((s) => s.heading), [ARCH]);
  assert.equal(typeof GAS.startRepairTest, 'function');
});

// ── Artwork SVG XML well-formedness (Nov-2026 incident guard) ────────────────

const wrapArt = (svg, alt = 'Geometric plate on warm paper.') =>
  `Body paragraph.\n\n## Artwork SVG\n\nAlt: ${alt}\n\n\`\`\`svg\n${svg}\n\`\`\`\n`;

test('liftArtworkSvg: accepts a valid 1600x900 SVG with palette tokens', () => {
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900">',
    '  <rect width="1600" height="900" fill="{{paper}}"/>',
    '  <g stroke="{{ink}}" fill="none">',
    '    <circle cx="800" cy="450" r="180" stroke="{{mizu}}"/>',
    '  </g>',
    '</svg>',
  ].join('\n');
  const warns = [];
  const res = liftArtworkSvg(wrapArt(svg), (w) => warns.push(w));
  assert.equal(res.svg, svg);
  assert.equal(res.alt, 'Geometric plate on warm paper.');
  assert.equal(res.markdown, 'Body paragraph.\n');
  assert.deepEqual(warns, []);
});

test('liftArtworkSvg: rejects an SVG with an unclosed <circle> start tag', () => {
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">',
    '  <rect width="1600" height="900" fill="{{paper}}"/>',
    '  <circle cx="800" cy="450" r="180" fill="{{mizu}}"',
    '  <line x1="100" y1="450" x2="1500" y2="450" stroke="{{ink}}"/>',
    '</svg>',
  ].join('\n');
  const warns = [];
  const res = liftArtworkSvg(wrapArt(svg), (w) => warns.push(w));
  assert.equal(res.svg, null);
  assert.equal(res.alt, null);
  assert.equal(res.markdown, 'Body paragraph.\n');
  assert.equal(warns.length, 1);
  assert.match(warns[0], /malformed SVG:.*circle/i);
});

test('liftArtworkSvg: rejects an SVG with a mismatched closing tag', () => {
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">',
    '  <rect width="1600" height="900" fill="{{paper}}"/>',
    '  <circle cx="800" cy="450" r="180" fill="{{mizu}}"></rect>',
    '</svg>',
  ].join('\n');
  const warns = [];
  const res = liftArtworkSvg(wrapArt(svg), (w) => warns.push(w));
  assert.equal(res.svg, null);
  assert.equal(res.alt, null);
  assert.equal(warns.length, 1);
  assert.match(warns[0], /malformed SVG:.*<\/rect> closes <circle>/);
});

test('liftArtworkSvg: allows XML PI, DOCTYPE, comments, CDATA, self-closing tags, and > or / in quoted attrs', () => {
  const svg = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">',
    '<!-- Plate with special XML constructs: <not-a-tag> -->',
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" data-expr="a > b / c">',
    '  <style><![CDATA[ .mark { fill: {{ink}}; } /* <ignored> > / */ ]]></style>',
    '  <rect width="1600" height="900" fill="{{paper}}"/>',
    '  <circle cx="800" cy="450" r="120" fill="{{mizu}}" />',
    '</svg>',
  ].join('\n');
  const warns = [];
  const res = liftArtworkSvg(wrapArt(svg), (w) => warns.push(w));
  assert.equal(res.svg, svg);
  assert.equal(res.alt, 'Geometric plate on warm paper.');
  assert.deepEqual(warns, []);
});

test('liftArtworkSvg: rejects a truncated SVG that ends before </svg>', () => {
  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">',
    '  <rect width="1600" height="900" fill="{{paper}}"/>',
    '  <circle cx="800" cy="450" r="120" fill="{{mizu}}"/>',
  ].join('\n');
  const warns = [];
  const res = liftArtworkSvg(wrapArt(svg), (w) => warns.push(w));
  assert.equal(res.svg, null);
  assert.equal(res.alt, null);
  assert.equal(warns.length, 1);
  assert.match(warns[0], /malformed SVG:.*<\/svg>/);
});

// ── Notion header parsing (5c5d011 regression guard) ─────────────────────────

const block = (type, text, extra = {}) => ({
  id: extra.id ?? 'id',
  type,
  ...extra,
  [type]: { rich_text: text === null ? [] : [{ plain_text: text }] },
});

test('parseHeader: quote-only header extracts description and slug and leaves trailing body', async () => {
  const quote = block('quote', '**Meta description:** Why evals drift in CI.\n**Slug:** evals-drift-ci');
  const h2 = block('heading_2', 'Executive TL;DR');
  const p = block('paragraph', 'Body opening.');
  const res = await parseHeader([quote, h2, p]);
  assert.deepEqual(res.header, {
    description: 'Why evals drift in CI.',
    slug: 'evals-drift-ci',
  });
  assert.deepEqual(res.body, [h2, p]);
});

test('parseHeader: consumes duplicated metadata paragraphs after a quote (5c5d011 regression)', async () => {
  const quote = block('quote', '**Meta description:** Hybrid retrieval with BM25 and agents.\n**Slug:** bm25-to-agentic-rag');
  const dupMeta = block('paragraph', 'Meta description: Hybrid retrieval with BM25 and agents.');
  const dupSlug = block('paragraph', '**Slug:** bm25-to-agentic-rag');
  const dupQuestion = block('paragraph', 'Reader Question: When does BM25 still beat dense vectors?');
  const h2 = block('heading_2', 'Executive TL;DR');
  const p = block('paragraph', 'First real paragraph.');
  const res = await parseHeader([quote, dupMeta, dupSlug, dupQuestion, h2, p]);
  assert.deepEqual(res.header, {
    description: 'Hybrid retrieval with BM25 and agents.',
    slug: 'bm25-to-agentic-rag',
  });
  assert.deepEqual(res.body, [h2, p]);
});

test('parseHeader: genuine opening paragraph starting "Meta description is ..." stays in body', async () => {
  const quote = block('quote', 'Meta description: Short summary.\nSlug: short-summary');
  const intro = block('paragraph', 'Meta description is often treated as an afterthought by engineering teams.');
  const res = await parseHeader([quote, intro]);
  assert.deepEqual(res.header, { description: 'Short summary.', slug: 'short-summary' });
  assert.deepEqual(res.body, [intro]);
});

test('parseHeader: reads child blocks via getChildren when has_children is true', async () => {
  const callout = block('callout', 'Meta description: Child block test.', { id: 'callout-1', has_children: true });
  const h2 = block('heading_2', 'Executive TL;DR');
  const seen = [];
  const getChildren = async (id) => {
    seen.push(id);
    return [block('paragraph', 'Slug: from-child-block')];
  };
  const res = await parseHeader([callout, h2], getChildren);
  assert.deepEqual(seen, ['callout-1']);
  assert.deepEqual(res.header, { description: 'Child block test.', slug: 'from-child-block' });
  assert.deepEqual(res.body, [h2]);
});

test('parseHeader: missing labels return nulls without throwing', async () => {
  const quoteWithoutLabels = block('quote', 'Just an epigraph with no metadata labels.');
  const p = block('paragraph', 'Opening.');
  const withQuote = await parseHeader([quoteWithoutLabels, p]);
  assert.deepEqual(withQuote.header, { description: null, slug: null });
  assert.deepEqual(withQuote.body, [p]);

  const noHeader = await parseHeader([p]);
  assert.deepEqual(noHeader.header, null);
  assert.deepEqual(noHeader.body, [p]);
});

// ── Cadence arithmetic (shared by doctor.mjs & sweep-stuck-rows.mjs) ─────────

const notionRow = ({ name = 'Article', status, publishDate, lastEdited }) => ({
  last_edited_time: lastEdited,
  properties: {
    Name: { title: name ? [{ plain_text: name }] : [] },
    ...(status !== undefined ? { 'Draft Status': { select: status ? { name: status } : null } } : {}),
    ...(publishDate !== undefined ? { 'Publish Date': { date: publishDate ? { start: publishDate } : null } } : {}),
  },
});

test('newestPublishMs: newest date wins across Published rows and ignores non-Published rows', () => {
  const older = notionRow({ status: 'Published', publishDate: '2026-11-27T10:00:00Z', lastEdited: '2026-11-27T10:00:00Z' });
  const newer = notionRow({ status: 'Published', publishDate: '2026-11-29T14:30:00Z', lastEdited: '2026-11-29T15:00:00Z' });
  const draft = notionRow({ status: 'Draft Ready', publishDate: '2026-11-30T12:00:00Z', lastEdited: '2026-11-30T12:00:00Z' });
  assert.equal(newestPublishMs([older, draft, newer]), Date.parse('2026-11-29T14:30:00Z'));
  assert.equal(newestPublishMs([draft]), 0);
  assert.equal(newestPublishMs([]), 0);
});

test('newestPublishMs: missing or undefined Publish Date falls back to last_edited_time', () => {
  const withNullDate = notionRow({ status: 'Published', publishDate: null, lastEdited: '2026-11-28T08:00:00Z' });
  const withoutProp = notionRow({ status: 'Published', lastEdited: '2026-11-29T09:15:00Z' });
  assert.equal(newestPublishMs([withNullDate]), Date.parse('2026-11-28T08:00:00Z'));
  assert.equal(newestPublishMs([withNullDate, withoutProp]), Date.parse('2026-11-29T09:15:00Z'));
});

test('hoursSince: computes elapsed hours against a fixed now and returns Infinity when missing', () => {
  const now = Date.parse('2026-11-30T12:00:00Z');
  assert.equal(hoursSince(Date.parse('2026-11-29T10:00:00Z'), now), 26);
  assert.equal(hoursSince(Date.parse('2026-11-30T10:30:00Z'), now), 1.5);
  assert.equal(hoursSince(0, now), Infinity);
  assert.equal(hoursSince(undefined, now), Infinity);
});

test('queueCounts: counts non-Published statuses and ignores repair self-test rows', () => {
  const pages = [
    notionRow({ name: 'Live Post', status: 'Published' }),
    notionRow({ name: 'Ready A', status: 'Draft Ready' }),
    notionRow({ name: 'Approved B', status: 'Approved' }),
    notionRow({ name: 'Drafting C', status: 'Writing' }),
    notionRow({ name: 'Queued D', status: 'Queued' }),
    notionRow({ name: 'Broken E', status: 'Needs Revision' }),
    notionRow({ name: 'Unset F', status: null }),
    notionRow({ name: 'TEST 2026-11-30 10:00 Repair loop check', status: 'Needs Revision' }),
    notionRow({ name: 'TEST 2026-11-30 10:05 Repair loop check', status: 'Queued' }),
  ];
  assert.deepEqual(queueCounts(pages), {
    byStatus: {
      'Draft Ready': 1,
      Approved: 1,
      Writing: 1,
      Queued: 1,
      'Needs Revision': 1,
      '(none)': 1,
    },
    ready: 2,
    drafting: 2,
    needsRevision: 1,
  });
});

test('cadenceStatus: enforces 26h warn / 50h fail boundaries and custom thresholds', () => {
  assert.equal(cadenceStatus(0), 'ok');
  assert.equal(cadenceStatus(25.9), 'ok');
  assert.equal(cadenceStatus(26), 'warn');
  assert.equal(cadenceStatus(49.9), 'warn');
  assert.equal(cadenceStatus(50), 'fail');
  assert.equal(cadenceStatus(Infinity), 'fail');
  assert.equal(cadenceStatus(29.9, { warnH: 30, failH: 30 }), 'ok');
  assert.equal(cadenceStatus(30, { warnH: 30, failH: 30 }), 'fail');
});

