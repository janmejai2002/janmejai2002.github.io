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
import { notify } from './notify.mjs';

const dryRun = process.argv.includes('--dry-run');

// AUTO_TRACKS lives in site/harness/registry.mjs.
import { AUTO_TRACKS } from '../harness/registry.mjs';
// How long an unattended row may sit ready before it counts as stuck. Generous
// on purpose: GitHub throttles scheduled workflows on quiet repos and gaps of
// several hours are normal, so this is set well beyond that.
const STALE_HOURS = 12;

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
const dateOf = (page) => {
  const d = page.properties['Publish Date']?.date?.start;
  return d ? new Date(d).getTime() : new Date(page.last_edited_time).getTime();
};
const lastPublish = published.length ? Math.max(...published.map(dateOf)) : 0;
const cadenceH = lastPublish ? (Date.now() - lastPublish) / 3.6e6 : Infinity;
const nonPublishing = await queryAll(PRODUCTION_DS);
const queue = nonPublishing
  .filter((page) => (page.properties['Draft Status']?.select?.name ?? '') !== 'Published')
  .reduce((acc, page) => {
    const s = page.properties['Draft Status']?.select?.name ?? '(none)';
    acc[s] = (acc[s] ?? 0) + 1;
    return acc;
  }, {});

if (cadenceH >= CADENCE_HOURS) {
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
