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
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkArticle, formatFindings, RULES_VERSION, RULES_STAMP_RE } from './rules.mjs';
import { routeFailure, REPAIR, TRACKS } from './registry.mjs';
import { normalizeProse, activeSvg, liftArtworkSvg } from '../scripts/lib/prose.mjs';
import { gateSheetDraft } from '../scripts/lib/gate.mjs';
import { verifyRepair, rejectedAttempts, detectAndRepairRowShift, detectStarvedTracks, preFlightSheetSchema } from '../scripts/lib/repair.mjs';
import { parseHeader } from '../scripts/lib/header.mjs';
import { unsafeHtml } from '../scripts/lib/html-safety.mjs';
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

test('track health: tracks that share a writer are starved only together', () => {
  const now = Date.parse('2026-12-27T00:00:00Z');
  const row = (track, hoursAgo) => ({ properties: { Track: { select: { name: track } }, 'Published At': { date: { start: new Date(now - hoursAgo * 3.6e6).toISOString() } } } });
  const group = [['Technical', 'Business', 'Basics'], ['Talks']];
  assert.deepEqual(detectStarvedTracks(group, [row('Technical', 10), row('Basics', 85), row('Talks', 5)], [], now, 48), []);
  assert.deepEqual(detectStarvedTracks(group, [row('Technical', 60), row('Basics', 85), row('Talks', 5)], [], now, 48), [{ track: 'Technical, Business, Basics', readyCount: 0, hoursSincePublish: 60 }]);
  assert.deepEqual(detectStarvedTracks(group, [row('Technical', 10), row('Talks', 50)], [], now, 48), [{ track: 'Talks', readyCount: 0, hoursSincePublish: 50 }]);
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

// ── G-SOURCES (< 3 sources) & P4 harness hardening ──────────────────────────

const baseWithSources = (sourcesSection) =>
  `<div class="tldr">\n\n## Executive TL;DR\n- Key takeaway.\n\n</div>\n\n## Analysis\n\nSubstantive analysis paragraph.\n\n${sourcesSection}`;

test('G-SOURCES: flags missing ## Sources section or fewer than 3 distinct outbound links', () => {
  const meta = { title: 'Sources Gate Check', description: 'Check G-SOURCES threshold.' };

  const noSources = checkArticle(baseWithSources(''), meta);
  const f0 = noSources.find((f) => f.code === 'G-SOURCES');
  assert.ok(f0, 'expected G-SOURCES when ## Sources is missing');
  assert.equal(f0.class, 'warn');
  assert.match(f0.message, /0 distinct outbound link\(s\) and no "## Sources" section; at least 3 expected/);

  const twoLinks = checkArticle(
    baseWithSources('## Sources\n- [One](https://example.com/1)\n- [Two](https://example.com/2)\n'),
    meta
  );
  const f2 = twoLinks.find((f) => f.code === 'G-SOURCES');
  assert.ok(f2, 'expected G-SOURCES with only 2 links');
  assert.match(f2.message, /2 distinct outbound link\(s\); at least 3 expected/);

  const duplicateLinks = checkArticle(
    baseWithSources('## Sources\n- [A](https://example.com/same)\n- [B](https://example.com/same)\n- [C](https://example.com/same)\n'),
    meta
  );
  const fDup = duplicateLinks.find((f) => f.code === 'G-SOURCES');
  assert.ok(fDup, 'expected G-SOURCES when 3 links point to the same URL');
  assert.match(fDup.message, /1 distinct outbound link\(s\)/);

  const threeDistinct = checkArticle(
    baseWithSources('## Sources\n- [One](https://example.com/1)\n- [Two](https://example.com/2)\n- [Three](https://example.com/3)\n'),
    meta
  );
  assert.equal(threeDistinct.some((f) => f.code === 'G-SOURCES'), false);
});

test('G-SOURCES: routes as warn-only (publish) and lifts section restriction in verifyRepair', () => {
  assert.equal(routeFailure({ key: 'DR-1', codes: ['G-SOURCES'] }), 'publish');
  const v = verifyRepair(ORIGINAL, REPAIRED, DEFAULTS, ['G-ASCII', 'G-SOURCES']);
  assert.equal(v.churn.unflaggedChanged, null);
  assert.equal(v.ok, true, v.why);
});

// ── Sheets read-limit probes & malformed-row fixtures ───────────────────────

test('Sheets read-limit probe fixtures have deterministic lengths and end markers', () => {
  const a2 = fixture('probe-A2-single-line.txt');
  assert.equal(a2.length, 30000);
  assert.equal(a2.includes('\n'), false);
  assert.equal(a2.slice(93, 100), '[00100]');
  assert.equal(a2.slice(-7), '[30000]');

  const b2 = fixture('probe-B2-paragraphs.txt');
  assert.equal(b2.length, 30000); // fixture is LF-only (.gitattributes); its end marker is [30000]
  assert.equal(b2.split('\n').length, 76);
  assert.equal(b2.slice(-7), '[30000]');

  const p49 = fixture('probe-read-limit-49k.txt');
  assert.equal(p49.length, 49000);
  assert.equal(p49.slice(93, 100), '[00100]');
  assert.equal(p49.slice(-7), '[49000]');
});

test('Sheets read-limit truncation of a draft triggers REPAIR-TRUNCATED in verifyRepair', () => {
  const truncated = ORIGINAL.slice(0, Math.floor(ORIGINAL.length * 0.25));
  const v = verifyRepair(ORIGINAL, truncated, DEFAULTS, ['G-ASCII']);
  assert.equal(v.ok, false);
  assert.match(v.why, /more than half the words/);
});

test('Sheet malformed-row fixture: column-shift recovery, Draft status guard, and schema pre-flight', () => {
  const rows = JSON.parse(fixture('sheet-malformed-rows.json'));
  const tracks = TRACKS.map((t) => t.notion);

  // 1. Markdown in DocUrl + shifted Radar Title / Status
  const shiftedMd = detectAndRepairRowShift(rows.columnShiftMarkdownInDocUrl.tab, rows.columnShiftMarkdownInDocUrl.row);
  assert.equal(shiftedMd.row.DocUrl, '');
  assert.ok(shiftedMd.row.Draft.startsWith('> **Meta description:**'));
  assert.equal(shiftedMd.row.Status, 'Ready');
  assert.equal(shiftedMd.row['Radar Title'], 'Shifted Radar Title From Idea Queue');
  assert.equal(shiftedMd.anomalies.filter((a) => a.type === 'column-shift-recovered').length, 1);
  const shiftedPreflight = preFlightSheetSchema(shiftedMd.row, rows.columnShiftMarkdownInDocUrl.tab, { title: shiftedMd.row.Title, track: shiftedMd.row.Track }, tracks);
  assert.equal(shiftedPreflight.ok, true, shiftedPreflight.errors.join('; '));

  // 2. Non-URL prose > 300 chars in DocUrl
  const shiftedProse = detectAndRepairRowShift(rows.columnShiftLongProseInDocUrl.tab, rows.columnShiftLongProseInDocUrl.row);
  assert.equal(shiftedProse.row.DocUrl, '');
  assert.ok(shiftedProse.row.Draft.includes('long prose cell'));
  assert.equal(shiftedProse.anomalies.map((a) => a.type).includes('column-shift-recovered'), true);

  // 3. Status = Draft is reported and never promoted
  const unpromoted = detectAndRepairRowShift(rows.statusDraftNoPromote.tab, rows.statusDraftNoPromote.row);
  assert.equal(unpromoted.row.Status, 'Draft');
  assert.deepEqual(unpromoted.anomalies.map((a) => a.type), ['status-mismatch']);

  // 4. Invalid Date, Track, and short Draft body fail preFlightSheetSchema
  const bad = rows.invalidSchemaRow;
  const badPreflight = preFlightSheetSchema(bad.row, bad.tab, { title: bad.row.Title, track: bad.row.Track }, tracks);
  assert.equal(badPreflight.ok, false);
  assert.deepEqual(badPreflight.errors, [
    'Date must be YYYY-MM-DD',
    'invalid Track: InvalidTrack',
    'Draft body must exceed 100 characters',
  ]);

  // 5. Well-formed row passes shift detection, schema pre-flight, and the publish gate
  const valid = detectAndRepairRowShift(rows.validRow.tab, rows.validRow.row);
  assert.deepEqual(valid.anomalies, []);
  const validPreflight = preFlightSheetSchema(valid.row, rows.validRow.tab, { title: valid.row.Title, track: valid.row.Track }, tracks);
  assert.equal(validPreflight.ok, true, validPreflight.errors.join('; '));
  const gated = gateSheetDraft(valid.row.Draft, { title: valid.row.Title, track: valid.row.Track });
  assert.deepEqual(codes(gated.findings), [], explain(gated.findings));
});


test('a draft cannot carry code, forms, frames, hidden text or unsafe links onto the site', () => {
  const unsafe = [
    '<script>x=1</script>',
    '<img src="x.png" alt="chart" onerror="x=1">',
    '<div><img/src=x onerror=x=1></div>',
    '<svg onload="x=1"><title>t</title></svg>',
    '<svg><a xlink:href="javascript:x"><text>t</text></a></svg>',
    '<svg><foreignObject><p>t</p></foreignObject></svg>',
    '<svg><animate attributeName="href" to="javascript:x"/></svg>',
    '<iframe src="https://example.com"></iframe>',
    '<form action="https://example.com"><input name="card"></form>',
    '<style>body{display:none}</style>',
    '<p style="display:none">hidden</p>',
    '<p hidden>hidden</p>',
    '<div class="checkout">fake</div>',
    '<base href="https://example.com/">',
    '<meta http-equiv="refresh" content="0;url=https://example.com">',
    '[a](javascript:x)',
    '[a](JaVa&#115;cript:x)',
    '<a href="java&#10;script:x">a</a>',
    '[a][r]\n\n[r]: javascript:x',
    '<javascript:x>',
    '[a](data:text/html,x)',
    '![pixel](https://example.com/p.png)',
    // Looks like code to a simple pattern, but the backticks are escaped.
    '\\`<script>x=1</script>\\`',
    '<!-- note --><script>x=1</script>',
  ];
  for (const s of unsafe) assert.ok(unsafeHtml(`Text.\n\n${s}\n`).length, `not caught: ${s}`);

  const safe = [
    'Plain **bold**, `<script>` in code, a < b and 5 > 3.',
    '```html\n<script>x=1</script>\n```',
    '[site](/blog/x/), [web](https://example.com/a?b=c:d), [mail](mailto:a@example.com), [part](#one)',
    '| a | b |\n|---|---|\n| 1 | 2 |',
    '- [x] done\n- [ ] not done',
    'A note.[^1]\n\n[^1]: The note.',
    '<div class="tldr">\n\n## Executive TL;DR\n\n- One\n\n</div>',
    '<figure class="diagram"><svg viewBox="0 0 9 9" role="img" aria-labelledby="t"><title id="t">T</title><text x="1" y="1" font-size="2" fill="var(--ink)">a</text></svg><figcaption>c</figcaption></figure>',
  ];
  for (const s of safe) assert.deepEqual(unsafeHtml(s), [], s);
});

test('the publish gate blocks unsafe HTML and names the section', () => {
  const draft = ORIGINAL.replace(/^## Sources/m, '<script>x=1</script>\n\n## Sources');
  assert.notEqual(draft, ORIGINAL);
  const f = gateSheetDraft(draft, DEFAULTS).findings.find((x) => x.code === 'G-HTML');
  assert.equal(f?.class, 'block');
  assert.match(f.message, /<script>/);
  assert.notEqual(f.instances[0].section, '(opening)');
  assert.ok(!codes(gateSheetDraft(ORIGINAL, DEFAULTS).findings).includes('G-HTML'));
});

test('a drawing may hold shapes and nothing that runs, loads or links', () => {
  const bad = ['<svg onload="x">', '<svg><script>1</script></svg>', '<svg><svg:script/></svg>', '<svg><rect\tonclick="a()"/></svg>', '<svg/onload=x>',
    '<svg><image href="http://x"/></svg>', '<svg><a xlink:href="x"/></svg>', '<svg><rect fill="url(http://x)"/></svg>', '<svg><style>@import "http://x"</style></svg>', '<!DOCTYPE svg [<!ENTITY a "b">]><svg/>'];
  for (const s of bad) assert.ok(activeSvg(s), s);
  const dir = new URL('../assets-src/art/', import.meta.url);
  for (const f of readdirSync(dir)) assert.equal(activeSvg(readFileSync(new URL(f, dir), 'utf8')), null, f);
  const { svg } = liftArtworkSvg('## Artwork SVG\nAlt: A box.\n```xml\n<svg viewBox="0 0 1 1"><rect fill="{{paper}}" onclick="x"/></svg>\n```\n', () => {});
  assert.equal(svg, null);
});
