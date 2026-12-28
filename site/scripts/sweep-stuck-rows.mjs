/**
 * The backstop check: an unattended article that should be live and is not.
 *
 *   node scripts/sweep-stuck-rows.mjs            # flag stuck rows in Notion
 *   node scripts/sweep-stuck-rows.mjs --dry-run  # report only
 *
 * Everything else in the pipeline reports a *specific* failure — a rejected
 * draft, a failed build, a URL that will not serve. This catches the case where
 * none of those fired and the article still is not live: a poll that silently
 * stopped, a dispatch token that expired, a manifest step that never ran. It
 * knows nothing about *why*; it only knows the row has been ready too long.
 *
 * Scope is deliberately just the unattended tracks (Talks, Case Studies,
 * Basics). Those publish within an hour or two of reaching `Draft Ready` or
 * `Approved`, with no human in the path — so "ready for half a day and not
 * live" is unambiguous. A `Technical` or `Business` row sitting at `Approved`
 * is waiting on a human to merge its PR, which can legitimately take days; those
 * are left alone.
 *
 * Flags each stuck row's `Blocked Reason` once. A row that already carries a
 * reason is skipped, so this does not re-stamp the same rows every day.
 */
import { queryAll, plain, flagBlocked, PRODUCTION_DS } from './lib/notion.mjs';
import { cadenceStatus, hoursSince, newestPublishMs, queueCounts } from './lib/cadence.mjs';
import { notify } from './notify.mjs';

const dryRun = process.argv.includes('--dry-run');

// AUTO_TRACKS lives in site/harness/registry.mjs.
import { AUTO_TRACKS, TRACKS, SHEET } from '../harness/registry.mjs';
import { fetchSheet } from './lib/sheet.mjs';
import { detectStarvedTracks } from './lib/repair.mjs';
import { sheetKey } from '../harness/rules.mjs';
// How long an unattended row may sit ready before it counts as stuck. Generous
// on purpose: GitHub throttles scheduled workflows on quiet repos and gaps of
// several hours are normal, so this is set well beyond that.
// 36, not 12, because a draft now also waits for its second check.
const STALE_HOURS = 36;

const rows = await queryAll(PRODUCTION_DS, {
  and: [
    {
      or: [
        { property: 'Draft Status', select: { equals: 'Draft Ready' } },
        { property: 'Draft Status', select: { equals: 'Approved' } },
      ],
    },
    { or: AUTO_TRACKS.map((t) => ({ property: 'Track', select: { equals: t } })) },
  ],
});

const now = Date.now();
const stuck = [];

for (const page of rows) {
  const p = page.properties;
  const title = plain(p.Name?.title).trim() || '(untitled)';
  const status = p['Draft Status']?.select?.name ?? '?';
  const track = p['Track']?.select?.name ?? '?';

  // Age from the last edit — the write that filed it, or the owner's Approve.
  const ageH = (now - new Date(page.last_edited_time).getTime()) / 3.6e6;
  if (ageH < STALE_HOURS) continue;

  const alreadyFlagged = plain(p['Blocked Reason']?.rich_text).trim().length > 0;
  stuck.push({ id: page.id, title, status, track, ageH: Math.round(ageH), alreadyFlagged });
}

// ---- cadence: something must land every day --------------------------------
// The stuck-row check above only knows about rows that exist. A writer task that
// stopped filing drafts leaves an empty queue, no failure code and no row to
// flag — the blog simply goes quiet. This is the only check that would have
// noticed the 2026-11 silence on its own, so it runs on every sweep.
const CADENCE_HOURS = Number(process.env.CADENCE_HOURS ?? 30);
const published = await queryAll(PRODUCTION_DS, {
  property: 'Draft Status',
  select: { equals: 'Published' },
});
const lastPublish = newestPublishMs(published);
const cadenceH = hoursSince(lastPublish);
const nonPublishing = await queryAll(PRODUCTION_DS);
const { byStatus: queue } = queueCounts(nonPublishing);
const readyPages = nonPublishing.filter((p) => ['Draft Ready', 'Approved'].includes(p.properties['Draft Status']?.select?.name));
const TRACK_STALE_HOURS = Number(process.env.TRACK_STALE_HOURS ?? 48);
// One writer task files one article a day across Technical, Business and Basics
// (editor's brief, 25 December 2026), so tracks that share a task are judged together.
const writerGroups = [...new Set(TRACKS.map((t) => t.task))].map((task) => TRACKS.filter((t) => t.task === task).map((t) => t.notion));
const starvedTracks = detectStarvedTracks(writerGroups, published, readyPages, now, TRACK_STALE_HOURS);
for (const item of starvedTracks) console.log(`! track stalled: ${item.track}, no ready rows, last publish ${item.hoursSincePublish ?? 'never'}h`);

// Audit the three source tabs for rows skipped by the importer.
const sheetSkipped = [];
if (process.env.GOOGLE_SHEET_ID || SHEET.id) {
  for (const tab of ['Drafts', 'Case Studies', 'Talks']) {
    const url = `https://docs.google.com/spreadsheets/d/${process.env.GOOGLE_SHEET_ID || SHEET.id}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tab)}`;
    const res = await fetchSheet(url).catch(() => null); // logged there; the other alerts still go out
    if (!res) continue;
    const data = await res.text();
    const parsed = [];
    let cells = [], cell = '', quoted = false;
    for (let i = 0; i < data.length; i++) {
      const ch = data[i];
      if (ch === '"') { if (quoted && data[i + 1] === '"') { cell += '"'; i++; } else quoted = !quoted; }
      else if (ch === ',' && !quoted) { cells.push(cell); cell = ''; }
      else if ((ch === '\n' || ch === '\r') && !quoted) { if (ch === '\r' && data[i + 1] === '\n') i++; cells.push(cell); if (cells.some(Boolean)) parsed.push(cells); cells = []; cell = ''; }
      else cell += ch;
    }
    if (cell || cells.length) { cells.push(cell); parsed.push(cells); }
    const headers = (parsed.shift() || []).map((v) => v.trim());
    for (const [i, values] of parsed.entries()) {
      const row = Object.fromEntries(headers.map((h, j) => [h, (values[j] || '').trim()]));
      if (!row.Title || !row.Date || ['hold', 'test'].includes((row.Status || '').toLowerCase())) continue;
      const rowDate = Date.parse(row.Date);
      if (!Number.isFinite(rowDate) || now - rowDate < 12 * 60 * 60 * 1000) continue;
      if (!row.Draft || (row.Status && !/^ready$/i.test(row.Status))) sheetSkipped.push({ tab, row: i + 2, key: sheetKey(tab, row.Date, row.Title), track: row.Track, status: row.Status || '(empty)', title: row.Title });
    }
  }
}
if (sheetSkipped.length) console.log(`! Sheet skipped rows: ${sheetSkipped.length} (${sheetSkipped.map((r) => `${r.tab} row ${r.row} ${r.status}`).join('; ')})`);

if (cadenceStatus(cadenceH, { warnH: CADENCE_HOURS, failH: CADENCE_HOURS }) !== 'ok') {
  const summary = `Last article went live ${Number.isFinite(cadenceH) ? Math.round(cadenceH) + 'h ago' : 'never'}` +
    ` (threshold ${CADENCE_HOURS}h). Notion queue: ${Object.entries(queue).map(([k, v]) => `${k} ${v}`).join(', ') || 'empty'}.`;
  console.log(`! cadence: ${summary}`);
  if (!dryRun) {
    await notify(
      'Nothing published in over a day',
      `${summary} The publish poll is separate from the writer: check that the Gemini writer is still filing drafts into the Sheet, then that the Sheet has rows at Draft Ready.`,
      { url: 'https://github.com/janmejai2002/janmejai2002.github.io/actions/workflows/publish-from-notion.yml' }
    );
  }
} else {
  console.log(`✓ cadence: last article ${Math.round(cadenceH)}h ago`);
}

if ((starvedTracks.length || sheetSkipped.length) && !dryRun) {
  const details = [
    ...starvedTracks.map((t) => `Track ${t.track}: no ready rows; last publish ${t.hoursSincePublish ?? 'never'}h ago`),
    ...sheetSkipped.map((r) => `${r.tab} row ${r.row}: Sheet Key=${r.key}; Track=${r.track || '?'}; Status=${r.status}; Title=${r.title}`),
  ].join('\n');
  await notify('Pipeline track or Sheet rows stalled', details, { url: 'https://github.com/janmejai2002/janmejai2002.github.io/actions' });
  if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPOSITORY) {
    const headers = { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' };
    const api = `https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/issues`;
    const labelsUrl = `https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}/labels`;
    const labelsRes = await fetch(`${labelsUrl}?per_page=100`, { headers });
    const labels = labelsRes.ok ? await labelsRes.json() : [];
    if (!labels.some((label) => label.name === 'pipeline-alert')) await fetch(labelsUrl, { method: 'POST', headers, body: JSON.stringify({ name: 'pipeline-alert', color: 'd93f0b', description: 'Automated pipeline health alert' }) });
    const open = await fetch(`${api}?state=open&labels=pipeline-alert`, { headers });
    const issues = open.ok ? await open.json() : [];
    const title = 'Pipeline alert: track starvation or skipped Sheet rows';
    if (issues.length) await fetch(`${api}/${issues[0].number}/comments`, { method: 'POST', headers, body: JSON.stringify({ body: `Updated ${new Date().toISOString()}\n\n${details}` }) });
    else await fetch(api, { method: 'POST', headers, body: JSON.stringify({ title, body: details, labels: ['pipeline-alert'] }) });
  }
}

if (!stuck.length) {
  console.log(`No unattended row has been ready longer than ${STALE_HOURS}h. Pipeline looks healthy.`);
  process.exit(0);
}

let flagged = 0;
for (const s of stuck) {
  const line = `${s.title} — ${s.track}, ${s.status}, ${s.ageH}h old`;
  if (s.alreadyFlagged) {
    console.log(`· already flagged: ${line}`);
    continue;
  }
  if (dryRun) {
    console.log(`+ would flag: ${line}`);
    flagged++;
    continue;
  }
  const ok = await flagBlocked(
    s.id,
    `This ${s.track} draft has been "${s.status}" for about ${s.ageH} hours and is still not live. ` +
      `Unattended tracks normally publish within an hour or two, so the publish pipeline itself may be stuck — ` +
      `check that the "Publish from Notion" workflow is still running (Actions tab) and that its schedule has not been disabled.`
  );
  if (ok) {
    flagged++;
    console.log(`+ flagged: ${line}`);
  }
}

console.log(`\n${stuck.length} stuck row(s), ${flagged} newly flagged.`);

if (flagged > 0 && !dryRun) {
  const names = stuck.filter((s) => !s.alreadyFlagged).map((s) => s.title).slice(0, 3).join(', ');
  await notify(
    'An article is stuck in the pipeline',
    `${flagged} unattended draft(s) have been ready >${STALE_HOURS}h and are still not live: ${names}. ` +
      `The publish workflow itself may have stopped — check the Actions tab.`,
    { url: 'https://github.com/janmejai2002/janmejai2002.github.io/actions' }
  );
}
// A real red run here would be useful — but this job also runs `continue-on-error`
// in CI so it can never itself break anything, and the signal that matters is
// already on the Notion rows.
process.exit(0);
