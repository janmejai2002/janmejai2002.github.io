/**
 * Merges Bing Webmaster and Google Search Console JSON reports into a
 * committed weekly Markdown summary + sibling JSON snapshot for deltas.
 *
 *   node site/scripts/telemetry-summary.mjs
 *   node site/scripts/telemetry-summary.mjs --dry-run --dir=docs/telemetry/baseline
 *   node site/scripts/telemetry-summary.mjs --date=2026-11-30 --out=docs/telemetry
 *
 * Dependency-free Node 22 ESM script. Never reads or prints secrets.
 * Exits 0 on success (including when one engine is missing), and exits 1
 * only when both Bing and GSC inputs are missing or arguments are invalid.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseBingDate } from './bing-telemetry.mjs';

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(SCRIPT_DIR, '../..');

export const DEFAULT_INPUT_DIR = resolve(REPO_ROOT, 'site', 'reports');
export const DEFAULT_OUTPUT_DIR = resolve(REPO_ROOT, 'docs', 'telemetry');

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isValidIsoDate(dateStr) {
  if (!DATE_RE.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === dateStr;
}

export function parseArgs(argv, now = new Date()) {
  let dir = DEFAULT_INPUT_DIR;
  let out = DEFAULT_OUTPUT_DIR;
  let dryRun = false;
  let date = now.toISOString().slice(0, 10);

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg.startsWith('--dir=')) {
      const value = arg.slice('--dir='.length);
      if (!value) throw new Error('--dir must not be empty');
      dir = resolve(value);
    } else if (arg === '--dir') {
      if (i + 1 >= argv.length) throw new Error('--dir requires a value');
      const value = argv[++i];
      if (!value) throw new Error('--dir must not be empty');
      dir = resolve(value);
    } else if (arg.startsWith('--out=')) {
      const value = arg.slice('--out='.length);
      if (!value) throw new Error('--out must not be empty');
      out = resolve(value);
    } else if (arg === '--out') {
      if (i + 1 >= argv.length) throw new Error('--out requires a value');
      const value = argv[++i];
      if (!value) throw new Error('--out must not be empty');
      out = resolve(value);
    } else if (arg.startsWith('--date=')) {
      date = arg.slice('--date='.length);
    } else if (arg === '--date') {
      if (i + 1 >= argv.length) throw new Error('--date requires a value');
      date = argv[++i];
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  if (!isValidIsoDate(date)) {
    throw new Error(`--date must be a valid YYYY-MM-DD date (got "${date}")`);
  }

  return { dir, out, dryRun, date };
}

function cleanText(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function escapeMdCell(value) {
  return cleanText(value).replace(/\|/g, '\\|');
}

function normalizePropertyKey(site) {
  const cleaned = cleanText(site).toLowerCase();
  return cleaned || '(default)';
}

function resolveTimestampMs(data, filePath) {
  const fetchedMs = data?.fetchedAt ? Date.parse(String(data.fetchedAt)) : Number.NaN;
  if (Number.isFinite(fetchedMs)) {
    return fetchedMs;
  }
  return statSync(filePath).mtimeMs;
}

function pickNewestPerProperty(candidates) {
  const byProperty = new Map();
  for (const item of candidates) {
    const key = normalizePropertyKey(item.data?.site);
    const existing = byProperty.get(key);
    if (!existing) {
      byProperty.set(key, item);
      continue;
    }
    if (item.timestampMs > existing.timestampMs) {
      byProperty.set(key, item);
    } else if (item.timestampMs === existing.timestampMs && item.mtimeMs > existing.mtimeMs) {
      byProperty.set(key, item);
    } else if (
      item.timestampMs === existing.timestampMs &&
      item.mtimeMs === existing.mtimeMs &&
      item.name.localeCompare(existing.name) > 0
    ) {
      byProperty.set(key, item);
    }
  }
  return [...byProperty.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export function discoverTelemetryInputs(inputDir) {
  if (!existsSync(inputDir)) {
    return { bingFiles: [], gscFiles: [] };
  }

  const entries = readdirSync(inputDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.json'));

  const bingCandidates = [];
  const gscCandidates = [];

  for (const entry of entries) {
    const lower = entry.name.toLowerCase();
    const isBing = lower.includes('bing');
    const isGsc = lower.includes('search-telemetry');
    if (!isBing && !isGsc) continue;

    const fullPath = resolve(inputDir, entry.name);
    let data;
    try {
      data = JSON.parse(readFileSync(fullPath, 'utf8'));
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      throw new Error(`Failed to parse telemetry JSON "${fullPath}": ${msg}`);
    }

    const mtimeMs = statSync(fullPath).mtimeMs;
    const timestampMs = resolveTimestampMs(data, fullPath);
    const candidate = { path: fullPath, name: entry.name, data, timestampMs, mtimeMs };

    if (isBing) {
      bingCandidates.push(candidate);
    } else if (isGsc) {
      gscCandidates.push(candidate);
    }
  }

  return {
    bingFiles: pickNewestPerProperty(bingCandidates),
    gscFiles: pickNewestPerProperty(gscCandidates),
  };
}

function addQueryMetric(map, rawQuery, impressions, clicks, position, sourceLabel) {
  const display = cleanText(rawQuery);
  if (!display) return;
  const key = display.toLowerCase();
  const imp = Number(impressions) || 0;
  const clk = Number(clicks) || 0;
  const pos = Number(position);

  const cur = map.get(key) ?? {
    query: display,
    impressions: 0,
    clicks: 0,
    posWeightedSum: 0,
    posWeight: 0,
    sources: new Set(),
  };

  cur.impressions += imp;
  cur.clicks += clk;
  if (Number.isFinite(pos) && pos > 0) {
    const weight = imp > 0 ? imp : 1;
    cur.posWeightedSum += pos * weight;
    cur.posWeight += weight;
  }
  if (sourceLabel) {
    cur.sources.add(sourceLabel);
  }
  map.set(key, cur);
}

function addPageMetric(map, rawUrl, impressions, clicks, sourceLabel) {
  const url = cleanText(rawUrl);
  if (!url) return;
  const imp = Number(impressions) || 0;
  const clk = Number(clicks) || 0;

  const cur = map.get(url) ?? {
    page: url,
    impressions: 0,
    clicks: 0,
    sources: new Set(),
  };

  cur.impressions += imp;
  cur.clicks += clk;
  if (sourceLabel) {
    cur.sources.add(sourceLabel);
  }
  map.set(url, cur);
}

function finalizeQueries(map) {
  return [...map.values()]
    .map((entry) => ({
      query: entry.query,
      impressions: entry.impressions,
      clicks: entry.clicks,
      avgPosition: entry.posWeight > 0 ? entry.posWeightedSum / entry.posWeight : null,
      sources: [...entry.sources],
    }))
    .sort((a, b) => {
      if (b.impressions !== a.impressions) return b.impressions - a.impressions;
      if (b.clicks !== a.clicks) return b.clicks - a.clicks;
      const posA = a.avgPosition ?? Number.POSITIVE_INFINITY;
      const posB = b.avgPosition ?? Number.POSITIVE_INFINITY;
      if (posA !== posB) return posA - posB;
      return a.query.localeCompare(b.query);
    });
}

function finalizePages(map) {
  return [...map.values()]
    .map((entry) => ({
      page: entry.page,
      impressions: entry.impressions,
      clicks: entry.clicks,
      ctr: entry.impressions > 0 ? (entry.clicks / entry.impressions) * 100 : 0,
      sources: [...entry.sources],
    }))
    .sort((a, b) => {
      if (b.impressions !== a.impressions) return b.impressions - a.impressions;
      if (b.clicks !== a.clicks) return b.clicks - a.clicks;
      return a.page.localeCompare(b.page);
    });
}

export function parseBingReports(bingEntries) {
  if (!bingEntries || bingEntries.length === 0) {
    return {
      present: false,
      files: [],
      properties: [],
      propertyTotals: [],
      window: null,
      impressions: 0,
      clicks: 0,
      ctr: 0,
      distinctQueries: 0,
      distinctPages: 0,
      queries: [],
      pages: [],
    };
  }

  const properties = [];
  const propertyTotals = [];
  const files = [];
  const trafficDates = new Set();
  const fallbackDates = new Set();
  const queryMap = new Map();
  const pageMap = new Map();

  let trafficImpressions = 0;
  let trafficClicks = 0;
  let hasTrafficRows = false;
  let queryImpressions = 0;
  let queryClicks = 0;

  for (const entry of bingEntries) {
    const data = entry.data ?? {};
    const site = cleanText(data.site) || basename(entry.path);
    properties.push(site);
    files.push(entry.name ?? basename(entry.path));

    const traffic = Array.isArray(data.traffic) ? data.traffic : [];
    const queries = Array.isArray(data.queries) ? data.queries : [];
    const pages = Array.isArray(data.pages) ? data.pages : [];

    let propImp = 0;
    let propClk = 0;

    if (traffic.length > 0) {
      hasTrafficRows = true;
      for (const row of traffic) {
        const imp = Number(row?.Impressions) || 0;
        const clk = Number(row?.Clicks) || 0;
        trafficImpressions += imp;
        trafficClicks += clk;
        propImp += imp;
        propClk += clk;
        const parsedDate = parseBingDate(row?.Date);
        if (parsedDate) trafficDates.add(parsedDate);
      }
    }

    for (const row of queries) {
      const imp = Number(row?.Impressions) || 0;
      const clk = Number(row?.Clicks) || 0;
      queryImpressions += imp;
      queryClicks += clk;
      if (traffic.length === 0) {
        propImp += imp;
        propClk += clk;
      }
      const rawPos = Number(row?.AvgImpressionPosition);
      const fallbackPos = Number(row?.AvgClickPosition);
      const pos = Number.isFinite(rawPos) && rawPos > 0
        ? rawPos
        : Number.isFinite(fallbackPos) && fallbackPos > 0
          ? fallbackPos
          : null;
      addQueryMetric(queryMap, row?.Query, imp, clk, pos, 'Bing');
      const parsedDate = parseBingDate(row?.Date);
      if (parsedDate) fallbackDates.add(parsedDate);
    }

    for (const row of pages) {
      // Real Bing GetPageStats returns the page URL in Query; test fixtures may use DocumentUrl.
      const pageUrl = row?.DocumentUrl ?? row?.Query;
      addPageMetric(pageMap, pageUrl, row?.Impressions, row?.Clicks, 'Bing');
      const parsedDate = parseBingDate(row?.Date);
      if (parsedDate) fallbackDates.add(parsedDate);
    }

    propertyTotals.push({ site, impressions: propImp, clicks: propClk });
  }

  const impressions = hasTrafficRows ? trafficImpressions : queryImpressions;
  const clicks = hasTrafficRows ? trafficClicks : queryClicks;
  const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;

  const activeDates = (trafficDates.size > 0 ? [...trafficDates] : [...fallbackDates]).sort();
  const window =
    activeDates.length > 0
      ? `${activeDates[0]} .. ${activeDates[activeDates.length - 1]} (${activeDates.length} days)`
      : '(no dated rows)';

  const queries = finalizeQueries(queryMap);
  const pages = finalizePages(pageMap);

  return {
    present: true,
    files,
    properties,
    propertyTotals,
    window,
    impressions,
    clicks,
    ctr,
    distinctQueries: queries.length,
    distinctPages: pages.length,
    queries,
    pages,
  };
}

/** Clicks and impressions per week (Monday to Sunday), oldest first. */
export function weeksFromDateRows(dateRows, endDate) {
  const weeks = new Map();
  for (const row of dateRows ?? []) {
    const day = new Date(`${row?.keys?.[0]}T00:00:00Z`);
    if (Number.isNaN(day.getTime())) continue;
    day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
    const weekStart = day.toISOString().slice(0, 10);
    const cur = weeks.get(weekStart) ?? { weekStart, impressions: 0, clicks: 0 };
    cur.impressions += Number(row.impressions) || 0;
    cur.clicks += Number(row.clicks) || 0;
    weeks.set(weekStart, cur);
  }
  // Google's figures run two to three days late, so a week is only final once
  // three days have passed since its Sunday.
  const end = Date.parse(`${endDate}T00:00:00Z`);
  return [...weeks.values()]
    .sort((a, b) => a.weekStart.localeCompare(b.weekStart))
    .map((w) => ({ ...w, complete: end - Date.parse(`${w.weekStart}T00:00:00Z`) >= 9 * 86_400_000 }));
}

export function parseGscReports(gscEntries) {
  if (!gscEntries || gscEntries.length === 0) {
    return {
      present: false,
      files: [],
      properties: [],
      triedSites: [],
      window: null,
      impressions: 0,
      clicks: 0,
      ctr: 0,
      distinctQueries: 0,
      distinctPages: 0,
      queries: [],
      pages: [],
    };
  }

  const properties = [];
  const files = [];
  const triedSites = [];
  const windows = [];
  const queryMap = new Map();
  const pageMap = new Map();

  let impressions = 0;
  let clicks = 0;
  let weeks = [];
  let posWeightedSum = 0;

  for (const entry of gscEntries) {
    const data = entry.data ?? {};
    const site = cleanText(data.site) || '(unspecified property)';
    properties.push(site);
    files.push(entry.name ?? basename(entry.path));

    if (Array.isArray(data.triedSites)) {
      for (const tried of data.triedSites) {
        triedSites.push(tried);
      }
    }

    if (data.startDate && data.endDate) {
      windows.push(`${data.startDate} .. ${data.endDate}`);
    } else if (data.fetchedAt) {
      windows.push(`fetched ${String(data.fetchedAt).slice(0, 10)}`);
    }

    // Google withholds rare searches from the query rows, so they never add up
    // to the real total. Use the property total; sum rows only when it is absent.
    const rows = Array.isArray(data.rows) ? data.rows : [];
    const sum = (key) => rows.reduce((s, r) => s + (Number(r?.[key]) || 0), 0);
    const siteImpressions = data.totals ? Number(data.totals.impressions) || 0 : sum('impressions');
    impressions += siteImpressions;
    clicks += data.totals ? Number(data.totals.clicks) || 0 : sum('clicks');
    posWeightedSum += (Number(data.totals?.position) || 0) * siteImpressions;
    if (Array.isArray(data.dateRows)) weeks = weeksFromDateRows(data.dateRows, data.endDate);
    for (const row of data.pageRows ?? []) {
      addPageMetric(pageMap, row?.keys?.[0], row?.impressions, row?.clicks, 'GSC');
    }

    for (const row of rows) {
      const imp = Number(row?.impressions) || 0;
      const clk = Number(row?.clicks) || 0;

      const keys = Array.isArray(row?.keys) ? row.keys : [];
      if (keys[0]) {
        addQueryMetric(queryMap, keys[0], imp, clk, row?.position, 'GSC');
      }
      if (keys[1]) {
        addPageMetric(pageMap, keys[1], imp, clk, 'GSC');
      }
    }
  }

  const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
  const uniqueWindows = [...new Set(windows)];
  const window = uniqueWindows.length > 0 ? uniqueWindows.join(', ') : '(date window not recorded in JSON)';
  const queries = finalizeQueries(queryMap);
  const pages = finalizePages(pageMap);

  return {
    present: true,
    files,
    properties,
    triedSites,
    window,
    impressions,
    clicks,
    ctr,
    position: posWeightedSum > 0 ? posWeightedSum / impressions : null,
    weeks,
    distinctQueries: queries.length,
    distinctPages: pages.length,
    queries,
    pages,
  };
}

export function mergeTelemetryReports({ bing, gsc, date }) {
  const queryMap = new Map();
  const pageMap = new Map();

  for (const q of bing?.queries ?? []) {
    addQueryMetric(queryMap, q.query, q.impressions, q.clicks, q.avgPosition, 'Bing');
  }
  for (const q of gsc?.queries ?? []) {
    addQueryMetric(queryMap, q.query, q.impressions, q.clicks, q.avgPosition, 'GSC');
  }

  for (const p of bing?.pages ?? []) {
    addPageMetric(pageMap, p.page, p.impressions, p.clicks, 'Bing');
  }
  for (const p of gsc?.pages ?? []) {
    addPageMetric(pageMap, p.page, p.impressions, p.clicks, 'GSC');
  }

  const allQueries = finalizeQueries(queryMap);
  const allPages = finalizePages(pageMap);
  const topQueries = allQueries.slice(0, 20);
  const rankingButInvisible = allQueries.filter(
    (q) => q.avgPosition !== null && q.avgPosition <= 10 && q.clicks === 0,
  );
  const topPages = allPages.slice(0, 10);

  const totalImpressions = (bing?.impressions ?? 0) + (gsc?.impressions ?? 0);
  const totalClicks = (bing?.clicks ?? 0) + (gsc?.clicks ?? 0);
  const totalCtr = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;

  return {
    date,
    bing,
    gsc,
    totals: {
      impressions: totalImpressions,
      clicks: totalClicks,
      ctr: totalCtr,
      distinctQueries: allQueries.length,
      distinctPages: allPages.length,
    },
    allQueries,
    topQueries,
    rankingButInvisible,
    topPages,
  };
}

export function findPreviousSnapshot(outDir, currentDate) {
  if (!existsSync(outDir)) return null;
  const candidates = readdirSync(outDir, { withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => {
      const match = /^(\d{4}-\d{2}-\d{2})\.json$/.exec(entry.name);
      return match ? { date: match[1], name: entry.name } : null;
    })
    .filter((item) => item && item.date < currentDate)
    .sort((a, b) => b.date.localeCompare(a.date));

  if (candidates.length === 0) return null;
  const chosen = candidates[0];
  const fullPath = resolve(outDir, chosen.name);
  try {
    const data = JSON.parse(readFileSync(fullPath, 'utf8'));
    return { date: chosen.date, path: fullPath, data };
  } catch {
    return null;
  }
}

function formatSignedInt(delta) {
  if (delta > 0) return `+${delta}`;
  return String(delta);
}

function formatSignedPp(delta) {
  const fixed = delta.toFixed(2);
  if (delta > 0) return `+${fixed} pp`;
  return `${fixed} pp`;
}

export function computeWeekOverWeekDeltas(current, previousData) {
  if (!previousData) return null;

  const calcDelta = (cur, prev) => {
    if (!cur || !prev) return null;
    return {
      impressions: (cur.impressions ?? 0) - (prev.impressions ?? 0),
      clicks: (cur.clicks ?? 0) - (prev.clicks ?? 0),
      ctrPp: (cur.ctr ?? 0) - (prev.ctr ?? 0),
      distinctQueries: (cur.distinctQueries ?? 0) - (prev.distinctQueries ?? 0),
      distinctPages: (cur.distinctPages ?? 0) - (prev.distinctPages ?? 0),
    };
  };

  return {
    previousDate: previousData.date,
    combined: calcDelta(current.totals, previousData.totals),
    bing: current.bing?.present && previousData.sources?.bing?.present
      ? calcDelta(current.bing, previousData.sources.bing)
      : null,
    gsc: current.gsc?.present && previousData.sources?.gsc?.present
      ? calcDelta(current.gsc, previousData.sources.gsc)
      : null,
  };
}

export function buildWhatToDoNext(merged, deltas) {
  const actions = [];

  if (!merged.gsc?.present) {
    actions.push(
      'Google Search Console input (`*search-telemetry*.json`) was missing from this run; verify the Search telemetry job ran and uploaded `search-telemetry.json`.',
    );
  } else if (merged.gsc.impressions === 0) {
    const tried = merged.gsc.triedSites?.length
      ? ` (tried: ${merged.gsc.triedSites.map((t) => `${t.site} [${t.visible ? '0 rows' : 'not visible'}]`).join(', ')})`
      : '';
    actions.push(
      `Google Search Console returned 0 rows for ${merged.gsc.properties.join(', ')}${tried}; grant the service account access to historical properties or wait for the new domain to accrue search history.`,
    );
  }

  if (!merged.bing?.present) {
    actions.push(
      'Bing Webmaster input (`*bing*.json`) was missing from this run; verify the Bing telemetry job ran.',
    );
  } else if (merged.bing.propertyTotals.length > 1) {
    const split = merged.bing.propertyTotals
      .map((p) => `${p.site}: ${p.impressions} imp / ${p.clicks} clicks`)
      .join('; ');
    const hasZeroProp = merged.bing.propertyTotals.some((p) => p.impressions === 0);
    const hasActiveProp = merged.bing.propertyTotals.some((p) => p.impressions > 0);
    if (hasZeroProp && hasActiveProp) {
      actions.push(`Bing traffic split shows migration gap (${split}); monitor the new domain until impressions shift.`);
    }
  }

  if (merged.rankingButInvisible.length > 0) {
    const topRbi = merged.rankingButInvisible
      .slice(0, 5)
      .map((q) => `"${q.query}" (${q.impressions} imp, pos ${q.avgPosition.toFixed(1)})`)
      .join(', ');
    actions.push(
      `${merged.rankingButInvisible.length} queries rank on page 1 (pos <= 10) with 0 clicks — prioritize title/meta/opening-answer CTR fixes starting with: ${topRbi}.`,
    );
  }

  const zeroClickTopPages = merged.topPages.filter((p) => p.impressions > 0 && p.clicks === 0);
  if (zeroClickTopPages.length > 0) {
    const topZero = zeroClickTopPages
      .slice(0, 3)
      .map((p) => `${p.page} (${p.impressions} imp)`)
      .join(', ');
    actions.push(`Top-impression pages with 0 clicks to audit for snippet/intent match: ${topZero}.`);
  }

  if (deltas?.combined) {
    const d = deltas.combined;
    actions.push(
      `Week-over-week change vs ${deltas.previousDate}: ${formatSignedInt(d.impressions)} impressions, ${formatSignedInt(d.clicks)} clicks (${formatSignedPp(d.ctrPp)} CTR).`,
    );
  }

  if (actions.length === 0) {
    actions.push('Telemetry inputs present with no zero-click page-1 anomalies detected; continue tracking weekly deltas.');
  }

  return actions;
}

export function buildSummaryJson(merged) {
  const roundCtr = (val) => Number((val ?? 0).toFixed(4));
  return {
    date: merged.date,
    generatedAt: new Date().toISOString(),
    sources: {
      bing: {
        present: Boolean(merged.bing?.present),
        properties: merged.bing?.properties ?? [],
        window: merged.bing?.window ?? null,
        impressions: merged.bing?.impressions ?? 0,
        clicks: merged.bing?.clicks ?? 0,
        ctr: roundCtr(merged.bing?.ctr),
        distinctQueries: merged.bing?.distinctQueries ?? 0,
        distinctPages: merged.bing?.distinctPages ?? 0,
      },
      gsc: {
        present: Boolean(merged.gsc?.present),
        properties: merged.gsc?.properties ?? [],
        window: merged.gsc?.window ?? null,
        impressions: merged.gsc?.impressions ?? 0,
        clicks: merged.gsc?.clicks ?? 0,
        ctr: roundCtr(merged.gsc?.ctr),
        distinctQueries: merged.gsc?.distinctQueries ?? 0,
        distinctPages: merged.gsc?.distinctPages ?? 0,
        position: merged.gsc?.position ? Number(merged.gsc.position.toFixed(1)) : null,
        weeks: merged.gsc?.weeks ?? [],
        pages: (merged.gsc?.pages ?? [])
          .slice(0, 100)
          .map(({ page, impressions, clicks }) => ({ page, impressions, clicks })),
      },
    },
    totals: {
      impressions: merged.totals.impressions,
      clicks: merged.totals.clicks,
      ctr: roundCtr(merged.totals.ctr),
      distinctQueries: merged.totals.distinctQueries,
      distinctPages: merged.totals.distinctPages,
    },
  };
}

export function formatSummaryMarkdown(merged, deltas = null) {
  const lines = [];
  const presentEngines = [];
  if (merged.bing?.present) presentEngines.push('Bing');
  if (merged.gsc?.present) presentEngines.push('GSC');
  const missingEngines = [];
  if (!merged.bing?.present) missingEngines.push('Bing (`*bing*.json` not found)');
  if (!merged.gsc?.present) missingEngines.push('GSC (`*search-telemetry*.json` not found)');

  lines.push(`# Search Telemetry Summary — ${merged.date}`);
  lines.push('');
  lines.push(`- **Sources present:** ${presentEngines.join(', ')}`);
  if (missingEngines.length > 0) {
    lines.push(`- **Missing sources:** ${missingEngines.join('; ')}`);
  }
  if (merged.bing?.present) {
    lines.push(`- **Bing window:** ${merged.bing.window}`);
    lines.push(`- **Bing properties:** ${merged.bing.properties.join(', ')}`);
  }
  if (merged.gsc?.present) {
    lines.push(`- **GSC window:** ${merged.gsc.window}`);
    lines.push(`- **GSC properties:** ${merged.gsc.properties.join(', ')}`);
    if (merged.gsc.impressions === 0 && merged.gsc.triedSites?.length > 0) {
      const triedDesc = merged.gsc.triedSites
        .map((t) => `${t.site} (${t.visible ? '0 rows' : 'not visible'})`)
        .join(', ');
      lines.push(`- **GSC properties tried:** ${triedDesc}`);
    }
  }

  lines.push('');
  lines.push('## Totals by Engine');
  lines.push('');
  lines.push('| Engine | Impressions | Clicks | CTR | Distinct Queries | Distinct Pages |');
  lines.push('|---|---:|---:|---:|---:|---:|');
  if (merged.bing?.present) {
    const b = merged.bing;
    lines.push(
      `| Bing | ${b.impressions} | ${b.clicks} | ${b.ctr.toFixed(2)}% | ${b.distinctQueries} | ${b.distinctPages} |`,
    );
  } else {
    lines.push('| Bing | missing | — | — | — | — |');
  }
  if (merged.gsc?.present) {
    const g = merged.gsc;
    lines.push(
      `| GSC | ${g.impressions} | ${g.clicks} | ${g.ctr.toFixed(2)}% | ${g.distinctQueries} | ${g.distinctPages} |`,
    );
  } else {
    lines.push('| GSC | missing | — | — | — | — |');
  }
  const t = merged.totals;
  lines.push(
    `| **Combined** | **${t.impressions}** | **${t.clicks}** | **${t.ctr.toFixed(2)}%** | **${t.distinctQueries}** | **${t.distinctPages}** |`,
  );

  if (merged.gsc?.weeks?.length > 0) {
    lines.push('');
    lines.push('## Google Clicks per Week');
    lines.push('');
    lines.push('| Week starting | Clicks | Impressions | |');
    lines.push('|---|---:|---:|---|');
    for (const w of merged.gsc.weeks) {
      lines.push(`| ${w.weekStart} | ${w.clicks} | ${w.impressions} | ${w.complete ? '' : 'not final'} |`);
    }
  }

  lines.push('');
  lines.push('## Week-over-Week Deltas');
  lines.push('');
  if (!deltas) {
    lines.push('No earlier `YYYY-MM-DD.json` telemetry snapshot found — this report establishes the baseline.');
  } else {
    lines.push(`Comparing against earlier report from **${deltas.previousDate}**:`);
    lines.push('');
    lines.push('| Scope | Impressions | Clicks | CTR | Distinct Queries | Distinct Pages |');
    lines.push('|---|---:|---:|---:|---:|---:|');
    const pushDeltaRow = (label, d) => {
      if (!d) return;
      lines.push(
        `| ${label} | ${formatSignedInt(d.impressions)} | ${formatSignedInt(d.clicks)} | ${formatSignedPp(d.ctrPp)} | ${formatSignedInt(d.distinctQueries)} | ${formatSignedInt(d.distinctPages)} |`,
      );
    };
    pushDeltaRow('Bing', deltas.bing);
    pushDeltaRow('GSC', deltas.gsc);
    pushDeltaRow('**Combined**', deltas.combined);
  }

  lines.push('');
  lines.push('## Top 20 Queries by Impressions');
  lines.push('');
  if (merged.topQueries.length === 0) {
    lines.push('_No query rows available._');
  } else {
    lines.push('| Query | Impressions | Clicks | Avg Impression Position | Sources |');
    lines.push('|---|---:|---:|---:|---|');
    for (const q of merged.topQueries) {
      const posStr = q.avgPosition !== null ? q.avgPosition.toFixed(1) : '—';
      lines.push(
        `| ${escapeMdCell(q.query)} | ${q.impressions} | ${q.clicks} | ${posStr} | ${q.sources.join(', ')} |`,
      );
    }
  }

  lines.push('');
  lines.push('## Ranking but Invisible (Avg Position <= 10, Clicks = 0)');
  lines.push('');
  if (merged.rankingButInvisible.length === 0) {
    lines.push('_No queries matched avg position <= 10 with 0 clicks._');
  } else {
    lines.push(`${merged.rankingButInvisible.length} queries rank in positions 1–10 with 0 clicks (top 40 shown):`);
    lines.push('');
    lines.push('| Query | Impressions | Clicks | Avg Impression Position | Sources |');
    lines.push('|---|---:|---:|---:|---|');
    for (const q of merged.rankingButInvisible.slice(0, 40)) {
      lines.push(
        `| ${escapeMdCell(q.query)} | ${q.impressions} | ${q.clicks} | ${q.avgPosition.toFixed(1)} | ${q.sources.join(', ')} |`,
      );
    }
  }

  lines.push('');
  lines.push('## Top 10 Pages by Impressions');
  lines.push('');
  if (merged.topPages.length === 0) {
    lines.push('_No page rows available._');
  } else {
    lines.push('| Page | Impressions | Clicks | CTR | Sources |');
    lines.push('|---|---:|---:|---:|---|');
    for (const p of merged.topPages) {
      lines.push(
        `| ${escapeMdCell(p.page)} | ${p.impressions} | ${p.clicks} | ${p.ctr.toFixed(2)}% | ${p.sources.join(', ')} |`,
      );
    }
  }

  lines.push('');
  lines.push('## What to Do Next');
  lines.push('');
  for (const item of buildWhatToDoNext(merged, deltas)) {
    lines.push(`- ${item}`);
  }
  lines.push('');

  return lines.join('\n');
}

export async function run(argv = process.argv.slice(2)) {
  const { dir, out, dryRun, date } = parseArgs(argv);
  const { bingFiles, gscFiles } = discoverTelemetryInputs(dir);

  if (bingFiles.length === 0 && gscFiles.length === 0) {
    throw new Error(
      `No telemetry JSON files (*bing*.json or *search-telemetry*.json) found in "${dir}".`,
    );
  }

  const bing = parseBingReports(bingFiles);
  const gsc = parseGscReports(gscFiles);
  const merged = mergeTelemetryReports({ bing, gsc, date });

  const previous = findPreviousSnapshot(out, date);
  const deltas = computeWeekOverWeekDeltas(merged, previous?.data ?? null);
  const markdown = formatSummaryMarkdown(merged, deltas);
  const summaryJson = buildSummaryJson(merged);

  if (dryRun) {
    console.log(markdown);
    return {
      dryRun: true,
      date,
      dir,
      out,
      merged,
      deltas,
      markdown,
      summaryJson,
    };
  }

  mkdirSync(out, { recursive: true });
  const mdPath = resolve(out, `${date}.md`);
  const jsonPath = resolve(out, `${date}.json`);
  writeFileSync(mdPath, markdown, 'utf8');
  writeFileSync(jsonPath, `${JSON.stringify(summaryJson, null, 2)}\n`, 'utf8');

  console.log(`Telemetry summary written to: ${mdPath}`);
  console.log(`Telemetry snapshot written to: ${jsonPath}`);

  return {
    dryRun: false,
    date,
    dir,
    out,
    mdPath,
    jsonPath,
    merged,
    deltas,
    markdown,
    summaryJson,
  };
}

const isMain =
  Boolean(process.argv[1]) &&
  existsSync(process.argv[1]) &&
  realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url));

if (isMain) {
  run().catch((err) => {
    console.error(err instanceof Error ? err.message : String(err));
    process.exit(1);
  });
}
