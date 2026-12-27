/**
 * Repair verification, shared by sync-drafts.mjs and the regression tests.
 * See HARNESS-REPAIR-PLAN §2 ("Apply") — never apply a repair that makes the
 * draft worse or touches what it was not asked to touch.
 */
import { REPAIR, FAILURES, SECTIONS } from '../../harness/registry.mjs';
import { splitSections, splitDraft, joinDraft } from '../../harness/rules.mjs';
import { gateSheetDraft } from './gate.mjs';
import { parseDraft } from '../import-draft.mjs';

const numbers = (s = '') => String(s).split(',').map((n) => Number(n.trim())).filter((n) => n > 0);

/** Attempt numbers listed in a "Repair rejected (attempts 2, 3): …" Blocked Reason. */
export function rejectedAttempts(reason = '') {
  if (!reason.startsWith(REPAIR.rejectedPrefix)) return [];
  return numbers(reason.slice(REPAIR.rejectedPrefix.length).split(')')[0]);
}

/**
 * Every refused attempt for a row: the durable "Rejected Attempts" property,
 * plus any listed in Blocked Reason (rows refused before the property existed).
 * Same rule as rejectedFor_ in gas/Conductor.js.
 */
export function rejectedFor(rejectedProp = '', reason = '') {
  return [...new Set([...numbers(rejectedProp), ...rejectedAttempts(reason)])].sort((a, b) => a - b);
}

/** "PATCHES: 2" → 2; a full draft → null. */
export function patchCount(draftCell = '') {
  const t = String(draftCell).trim();
  if (!t.startsWith(SECTIONS.patchMarker)) return null;
  return Number(t.slice(SECTIONS.patchMarker.length).trim()) || 0;
}

/** Recover the two known Sheet column shifts without promoting parked rows. */
export function detectAndRepairRowShift(tab, row) {
  const repaired = { ...row };
  const anomalies = [];
  const markdown = /^(---|#|>|\s*\*\*Meta description)/m.test(repaired.DocUrl || '') ||
    ((repaired.DocUrl || '').length > 300 && !/^https?:\/\//i.test(repaired.DocUrl));
  if (!repaired.Draft && markdown) {
    repaired.Draft = repaired.DocUrl;
    repaired.DocUrl = '';
    if (/^ready$/i.test(repaired['Radar Title'] || '') && repaired.Status && !/^(ready|draft|hold|test)$/i.test(repaired.Status)) {
      repaired['Radar Title'] = repaired.Status;
      repaired.Status = 'Ready';
    }
    anomalies.push({ tab, row: row._row, key: row.Key || '', type: 'column-shift-recovered', detail: 'Markdown in DocUrl moved into Draft' });
  }
  if (/^ready$/i.test(repaired['Radar Title'] || '') && (repaired.Status || '').length > 15) {
    repaired['Radar Title'] = repaired.Status;
    repaired.Status = 'Ready';
    anomalies.push({ tab, row: row._row, key: row.Key || '', type: 'column-shift-recovered', detail: 'Radar Title and Status restored' });
  } else if (/^draft$/i.test(repaired.Status || '')) {
    anomalies.push({ tab, row: row._row, key: row.Key || '', title: row.Title, status: row.Status, type: 'status-mismatch', detail: 'Status Draft is reported and never auto-promoted' });
  }
  return { row: repaired, anomalies };
}

export function preFlightSheetSchema(row, tab, defaults, tracks) {
  const errors = [];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(row.Date || '') || Number.isNaN(Date.parse(row.Date))) errors.push('Date must be YYYY-MM-DD');
  if (!tracks.includes(defaults.track)) errors.push(`invalid Track: ${defaults.track || '(empty)'}`);
  try {
    const parsed = parseDraft(row.Draft, defaults);
    if (parsed.body.trim().length <= 100) errors.push('Draft body must exceed 100 characters');
  } catch (error) { errors.push(`Draft parse failed: ${error.message}`); }
  return { ok: errors.length === 0, errors, tab };
}

/**
 * Tracks with nothing ready and no recent article.
 * @param tracks each entry is a track name, or an array of names that share one
 *   writer. A shared group is starved only when none of its tracks has published,
 *   because that writer files one article a day in whichever track fits best.
 */
export function detectStarvedTracks(tracks, published, readyPages, now = Date.now(), thresholdHours = 48) {
  return tracks.flatMap((entry) => {
    const names = [entry].flat();
    const track = names.join(', ');
    const inGroup = (p) => names.includes(p.properties.Track?.select?.name);
    const readyCount = readyPages.filter(inGroup).length;
    const latest = published.filter(inGroup)
      .map((p) => Date.parse(p.properties['Published At']?.date?.start || p.last_edited_time)).filter(Number.isFinite).sort((a, b) => b - a)[0];
    const elapsed = latest == null ? Infinity : (now - latest) / 3.6e6;
    return readyCount === 0 && elapsed > thresholdHours ? [{ track, readyCount, hoursSincePublish: Number.isFinite(elapsed) ? Math.round(elapsed) : null }] : [];
  });
}

/**
 * Swap patched sections into a draft by Section ID. A patch without its
 * "## " heading line gets the original one back. Same rule as applyPatches_ in
 * gas/Conductor.js.
 * @param patches [{ 'Section ID', Text }]  (later rows win)
 * @returns {{ draft, unknown: string[] }}
 */
export function applyPatches(draft, patches) {
  const sections = splitDraft(draft);
  const unknown = [];
  for (const p of patches) {
    const s = sections.find((x) => x.id === String(p['Section ID']).trim());
    if (!s) { unknown.push(String(p['Section ID'])); continue; }
    let text = String(p.Text ?? '').replace(/\r\n/g, '\n').trim();
    if (s.heading !== SECTIONS.opening && !/^##\s+/.test(text)) text = `## ${s.heading}\n\n${text}`;
    s.text = text;
  }
  return { draft: joinDraft(sections), unknown };
}

/**
 * The draft a row holds after applying every accepted attempt up to `upTo`:
 * the original Sheet draft, then each non-refused Outbox attempt in order (a
 * full draft replaces it; a PATCHES row patches it). Same rule as draftAt_ in
 * gas/Conductor.js.
 */
export function draftAt({ source, outbox, patches, key, upTo, rejected = [] }) {
  let draft = source ?? null;
  const rows = outbox
    .filter((o) => o.Key === key && Number(o.Attempt) <= upTo && !rejected.includes(Number(o.Attempt)) && o.Draft)
    .sort((a, b) => Number(a.Attempt) - Number(b.Attempt));
  for (const o of rows) {
    if (patchCount(o.Draft) === null) draft = o.Draft;
    else if (draft != null) draft = applyPatches(draft, patches.filter((p) => p.Key === key && Number(p.Attempt) === Number(o.Attempt))).draft;
  }
  return draft;
}

/**
 * Should a repair be applied? Gates both drafts with today's rules.
 * @param prevDraft  the draft the repair started from (Sheet markdown)
 * @param nextDraft  the repaired draft
 * @param defaults   { title, question, track } for the gate
 * @param rowCodes   Failure Codes on the Notion row (may include build-time codes)
 * @returns {{ ok, why, prev, next, churn }}
 */
export function verifyRepair(prevDraft, nextDraft, defaults, rowCodes = [], nextTitle = null) {
  const prev = gateSheetDraft(prevDraft, defaults);
  const next = gateSheetDraft(nextDraft, { ...defaults, title: nextTitle || defaults.title });
  const before = new Set([...prev.findings.map((f) => f.code), ...rowCodes]);
  const added = [...new Set(next.findings.filter((f) => f.class === 'block' && !before.has(f.code)).map((f) => f.code))];

  // Which sections the findings allow the repair to touch. A code with no single
  // place (scope 'article', or unknown) lifts the restriction entirely.
  const located = [...before].every((c) => FAILURES[c] && FAILURES[c].scope !== 'article');
  const allowed = new Set(prev.findings.filter((f) => FAILURES[f.code]?.scope === 'section').flatMap((f) => f.instances.map((i) => i.section)));

  const sections = (raw) => {
    const map = new Map();
    for (const s of splitSections(parseDraft(raw).body)) map.set(s.heading, ((map.get(s.heading) ?? '') + ' ' + s.text).replace(/\s+/g, ' ').trim());
    return map;
  };
  const a = sections(prevDraft);
  const b = sections(nextDraft);
  const changed = [...a.keys()].filter((h) => a.get(h) !== b.get(h));
  const offLimits = located ? changed.filter((h) => !allowed.has(h)) : [];
  const words = (raw) => parseDraft(raw).body.split(/\s+/).filter((w) => /\w/.test(w)).length;
  const churn = {
    codesIn: [...before],
    codesOut: [...new Set(next.findings.map((f) => f.code))],
    sectionsChanged: changed.length,
    sectionsTotal: a.size,
    unflaggedChanged: located ? offLimits.length : null,
    wordsRemoved: Math.max(0, words(prevDraft) - words(nextDraft)),
  };

  if (churn.wordsRemoved > words(prevDraft) * 0.5) {
    // G-LENGTH may explicitly require a shorter article; all other repairs must
    // not silently replace a full draft with a truncated Sheet cell.
    if (!before.has('G-LENGTH')) added.push('REPAIR-TRUNCATED');
  }

  const why = [
    added.length && `it adds blocking code(s) ${added.join(', ')}`,
    offLimits.length && `it changed section(s) no finding named: ${offLimits.map((h) => `"${h}"`).join(', ')}`,
    added.includes('REPAIR-TRUNCATED') && `it removed more than half the words (${churn.wordsRemoved})`,
  ].filter(Boolean);
  return { ok: !why.length, why: why.join('; '), prev, next, churn };
}

export const churnLine = (c) =>
  `codes in ${c.codesIn.join(',') || '-'} → out ${c.codesOut.join(',') || 'none'}; ${c.sectionsChanged}/${c.sectionsTotal} sections changed` +
  (c.unflaggedChanged == null ? '' : ` (${c.unflaggedChanged} unflagged)`) +
  `; ${c.wordsRemoved} words removed`;

