/**
 * Shared cadence arithmetic for the daily-publish checks in `doctor.mjs` and
 * `sweep-stuck-rows.mjs`. Kept pure (no Notion I/O, injectable `now`) so both
 * scripts share one source of truth and regression tests can cover every edge.
 */
import { plain } from './notion.mjs';

const MS_PER_HOUR = 3.6e6;

/**
 * Matches the fixture rows the Conductor's one-click repair self-test
 * (`gas/RepairTest.js`) files into Production. Those rows are test fixtures,
 * never real articles waiting to publish.
 */
export function isRepairSelfTest(page) {
  const title = plain(page?.properties?.Name?.title).trim();
  return /^TEST\b.*Repair loop check/i.test(title);
}

/**
 * Returns the newest publish timestamp (epoch ms) among Published rows,
 * falling back to `last_edited_time` when `Publish Date` is missing.
 * Returns `0` if there are no published rows with a valid timestamp.
 */
export function newestPublishMs(pages) {
  let newest = 0;
  for (const page of pages ?? []) {
    const ds = page?.properties?.['Draft Status'];
    if (ds !== undefined && ds?.select?.name !== 'Published') continue;
    const raw = page?.properties?.['Publish Date']?.date?.start || page?.last_edited_time;
    if (!raw) continue;
    const ms = new Date(raw).getTime();
    if (Number.isFinite(ms) && ms > newest) newest = ms;
  }
  return newest;
}

/**
 * Hours elapsed between `ms` and `now` (defaults to `Date.now()`).
 * Returns `Infinity` when `ms` is missing or non-finite.
 */
export function hoursSince(ms, now = Date.now()) {
  if (!ms || !Number.isFinite(ms)) return Infinity;
  return (now - ms) / MS_PER_HOUR;
}

/**
 * Counts non-Published rows in Notion Production, ignoring repair self-test
 * fixtures. Returns per-status counts (`byStatus`) plus the grouped counts
 * (`ready`, `drafting`, `needsRevision`) used by the doctor summary.
 */
export function queueCounts(pages) {
  const byStatus = {};
  for (const page of pages ?? []) {
    if (isRepairSelfTest(page)) continue;
    const status = page?.properties?.['Draft Status']?.select?.name ?? '(none)';
    if (status === 'Published') continue;
    byStatus[status] = (byStatus[status] ?? 0) + 1;
  }
  const ready = (byStatus['Draft Ready'] ?? 0) + (byStatus['Approved'] ?? 0);
  const drafting =
    (byStatus['Queued'] ?? 0) + (byStatus['Researching'] ?? 0) + (byStatus['Writing'] ?? 0);
  const needsRevision = byStatus['Needs Revision'] ?? 0;
  return { byStatus, ready, drafting, needsRevision };
}

/**
 * Maps hours since the last publish to `'ok' | 'warn' | 'fail'`.
 */
export function cadenceStatus(hours, { warnH = 26, failH = 50 } = {}) {
  if (!Number.isFinite(hours) || hours >= failH) return 'fail';
  if (hours >= warnH) return 'warn';
  return 'ok';
}
