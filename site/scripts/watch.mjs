/**
 * Looks for a reason to start a run, and starts one only when there is one.
 * No AI, no build, no install. Run by .github/workflows/watch.yml.
 *
 *   node scripts/watch.mjs look    fingerprint the Sheet and the ready queue
 *   node scripts/watch.mjs start   decide, and dispatch at most one workflow
 *
 * Between the two, the workflow asks the Actions cache whether each fingerprint
 * has been seen before. That is the only memory this needs.
 */
import { createHash } from 'node:crypto';
import { appendFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { AUTO_TRACKS, SHEET } from '../harness/registry.mjs';

/** Ceilings on triggered runs over any rolling 24 hours. The daily backups come on top. */
export const LIMITS = { news: 10, publish: 20 };
const SETTLE_MS = 20 * 60_000;
const DAY_MS = 24 * 3600_000;

const hash = (value) => createHash('sha256').update(value).digest('hex').slice(0, 24);

/**
 * Which run to start, if any. A news run publishes at its end, so it always wins
 * over a publish-only run, and both ceilings apply to it.
 * Runs are newest first: { event, status, conclusion, createdAt, updatedAt }.
 */
export function decide({ sheetNew, readyNew, news, publish, now = Date.now() }) {
  const live = (runs) => runs.some((r) => r.status !== 'completed');
  if (live(news) || live(publish)) return { start: null, why: 'a run is already going' };

  const today = (runs) => runs.filter((r) => r.event !== 'schedule' && now - Date.parse(r.createdAt) < DAY_MS).length;
  const failed = (r) => ['failure', 'timed_out', 'startup_failure'].includes(r?.conclusion);
  // Retry a failure, but stop after three in a row: by then it needs a person.
  const retry = (runs) => failed(runs[0]) && !runs.slice(0, 3).every(failed);
  const publishFull = today(publish) >= LIMITS.publish;

  const newsWhy = sheetNew ? 'the Sheet changed' : retry(news) ? 'the last news run failed' : null;
  if (newsWhy) {
    if (today(news) >= LIMITS.news || publishFull) return { start: null, why: `${newsWhy}, but the daily limit is reached` };
    return { start: 'sync-news.yml', why: newsWhy };
  }

  // Rows stay "ready" for a few minutes after they publish, until the deploy
  // confirms the page is live. Without this pause that would start a second run.
  const settling = publish[0] && now - Date.parse(publish[0].updatedAt) < SETTLE_MS;
  const publishWhy = retry(publish) ? 'the last publishing run failed' : readyNew ? 'an article is ready' : null;
  if (!publishWhy) return { start: null, why: 'nothing new' };
  if (settling) return { start: null, why: `${publishWhy}, waiting for the last run to settle` };
  if (publishFull) return { start: null, why: `${publishWhy}, but the daily limit is reached` };
  return { start: 'publish-from-notion.yml', why: publishWhy };
}

async function look() {
  const { fetchSheet } = await import('./lib/sheet.mjs');
  const { queryAll, PRODUCTION_DS } = await import('./lib/notion.mjs');
  // Every tab a writer fills in, except their own run log.
  const tabs = Object.keys(SHEET.tabs).filter((t) => SHEET.tabs[t].owner === 'agent' && t !== 'Runs');
  const id = process.env.GOOGLE_SHEET_ID || SHEET.id;
  const parts = [];
  for (const tab of tabs) {
    const res = await fetchSheet(`https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&sheet=${encodeURIComponent(tab)}`);
    parts.push(`${tab}:${hash(await res.text())}`);
  }
  // The same rows publish-article.mjs would pick up.
  const ready = await queryAll(PRODUCTION_DS, {
    or: [
      { property: 'Draft Status', select: { equals: 'Approved' } },
      ...AUTO_TRACKS.map((t) => ({
        and: [
          { property: 'Draft Status', select: { equals: 'Draft Ready' } },
          { property: 'Track', select: { equals: t } },
        ],
      })),
    ],
  });
  const queue = ready.map((p) => `${p.id}@${p.last_edited_time}`).sort().join('|');
  writeFileSync('.watch-seen', 'seen\n');
  appendFileSync(process.env.GITHUB_OUTPUT, `sheet=${hash(parts.join('|'))}\nready=${ready.length ? hash(queue) : 'none'}\n`);
  console.log(`Looked at ${tabs.length} tabs; ${ready.length} article(s) ready.`);
}

async function start() {
  const { GITHUB_REPOSITORY: repo, GITHUB_TOKEN: token } = process.env;
  const call = async (path, options = {}) => {
    const res = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/${path}`, {
      ...options,
      headers: { Authorization: `Bearer ${token}`, Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) throw new Error(`GitHub ${res.status} on ${path}`);
    return res.status === 204 ? null : res.json();
  };
  const runs = async (file) =>
    (await call(`${file}/runs?branch=main&per_page=50`)).workflow_runs.map((r) => ({
      event: r.event, status: r.status, conclusion: r.conclusion, createdAt: r.created_at, updatedAt: r.updated_at,
    }));
  const [news, publish] = await Promise.all([runs('sync-news.yml'), runs('publish-from-notion.yml')]);
  const verdict = decide({
    sheetNew: process.env.SHEET_SEEN !== 'true',
    readyNew: process.env.READY !== 'none' && process.env.READY_SEEN !== 'true',
    news,
    publish,
  });
  const dry = process.env.DRY_RUN === 'true';
  if (verdict.start && !dry) await call(`${verdict.start}/dispatches`, { method: 'POST', body: JSON.stringify({ ref: 'main' }) });
  const line = verdict.start ? `${dry ? 'Would start' : 'Started'} ${verdict.start}: ${verdict.why}.` : `Started nothing: ${verdict.why}.`;
  console.log(line);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n`);
  // Remember a fingerprint only once a run has been started for it, so a change
  // that arrives during another run is picked up at the next look.
  const done = dry ? null : verdict.start;
  appendFileSync(process.env.GITHUB_OUTPUT, `save_sheet=${done === 'sync-news.yml'}\nsave_ready=${done === 'publish-from-notion.yml'}\n`);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const step = { look, start }[process.argv[2]];
  if (!step) throw new Error('usage: watch.mjs look|start');
  await step();
}
