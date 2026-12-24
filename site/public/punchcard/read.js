// Reads AI coding logs and keeps only counts. No prompt text is stored, shown or returned.

export const TOOLS = ['Claude Code', 'Codex', 'Antigravity'];

/* ---------- which files matter ---------- */

const SKIP = new Set(['node_modules', '.git', 'subagents', 'tool-results', 'memory']);

/** Which folders to open next, given where we are. Keeps us out of everything unrelated. */
export function foldersToOpen(name, children) {
  const homes = children.filter((c) => ['.claude', '.codex', '.gemini'].includes(c));
  if (homes.length) return homes;
  if (name === '.claude') return children.filter((c) => c === 'projects');
  if (name === '.codex') return children.filter((c) => c === 'sessions' || c === 'archived_sessions');
  if (name === '.gemini') return children.filter((c) => c.startsWith('antigravity'));
  if (/^antigravity(-|$)/.test(name)) return children.filter((c) => c === 'brain');
  if (children.includes('.system_generated')) return ['.system_generated'];
  if (name === '.system_generated') return children.filter((c) => c === 'logs');
  return children.filter((c) => !SKIP.has(c));
}

/** What kind of log a path is, or null. */
export function kindOf(path) {
  const p = path.replace(/\\/g, '/');
  const file = p.slice(p.lastIndexOf('/') + 1);
  if (/(^|\/)(subagents|tool-results|node_modules)\//.test(p)) return null;
  if (file === 'history.jsonl') return 'history';
  if (file === 'transcript.jsonl') return 'antigravity';
  if (/^rollout-.*\.jsonl$/.test(file)) return 'codex';
  if (/^[0-9a-f]{8}-[0-9a-f-]{27}\.jsonl$/i.test(file)) return 'claude';
  return null;
}

/* ---------- one line in, one prompt out ---------- */

const MACHINE = /^\s*(<(command-|local-command|task-notification|system-reminder|bash-|environment_context|user_instructions|permissions|turn_aborted|session-start)|\[Request interrupted|# AGENTS\.md|Caveat: The messages below|This session is being continued)/i;
const textOf = (c) => typeof c === 'string' ? c
  : Array.isArray(c) ? c.filter((b) => b && typeof b.text === 'string').map((b) => b.text).join(' ') : '';

/** Cheap test so we only parse lines that could hold a prompt. */
export function worthParsing(kind, line) {
  if (kind === 'claude') return line.includes('"type":"user"') && !line.includes('"type":"tool_result"');
  if (kind === 'codex') return line.includes('session_meta') || line.includes('user_message') || line.includes('UserMessage') || line.includes('"role":"user"');
  if (kind === 'antigravity') return line.includes('USER_EXPLICIT');
  return line.length > 2;
}

/** Returns {tool, time, text}, 'automated' when the whole file was run by a script, or null. */
export function promptFrom(kind, o) {
  if (!o || typeof o !== 'object') return null;
  let tool, time, text;
  if (kind === 'history') {
    if (typeof o.display === 'string') { tool = 0; time = o.timestamp; text = o.display; }
    else if (typeof o.text === 'string' && o.ts) { tool = 1; time = o.ts * 1000; text = o.text; }
  } else if (kind === 'claude') {
    if (/^sdk/.test(o.entrypoint || '')) return 'automated';
    if (o.type !== 'user' || o.isMeta || o.isSidechain || o.isCompactSummary || o.promptSource === 'system') return null;
    tool = 0; time = Date.parse(o.timestamp); text = textOf(o.message?.content);
  } else if (kind === 'codex') {
    const p = o.payload || {};
    if (o.type === 'session_meta') return p.originator === 'codex_exec' || (p.source && typeof p.source === 'object') ? 'automated' : null;
    if (p.type === 'user_message') text = p.message;
    else if (p.item?.type === 'UserMessage') text = textOf(p.item.content);
    else if (p.role === 'user') text = textOf(p.content);
    tool = 1; time = Date.parse(o.timestamp);
  } else if (kind === 'antigravity') {
    if (o.source !== 'USER_EXPLICIT' || o.type !== 'USER_INPUT') return null;
    const raw = textOf(o.content);
    const m = raw.match(/<USER_REQUEST>\s*([\s\S]*?)\s*<\/USER_REQUEST>/);
    tool = 2; time = Date.parse(o.created_at);
    text = m ? m[1] : raw.replace(/<ADDITIONAL_METADATA>[\s\S]*?<\/ADDITIONAL_METADATA>/g, '');
  }
  if (typeof text !== 'string' || !text.trim() || !Number.isFinite(time)) return null;
  text = text.trim();
  if (MACHINE.test(text) || /^\/[\w:-]+$/.test(text)) return null;
  return { tool, time, text };
}

/* ---------- counting ---------- */

const POLITE = /\b(please|pls|plz|thanks|thank you|thx)\b/i;
const STUCK = /\b(still (not|isn'?t|doesn'?t|broken|failing|wrong|the same)|not working|(doesn'?t|does not|didn'?t|did not) work|try again)\b/i;

export const dayOfYear = (d) => Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 1)) / 864e5);
export const dateOf = (year, doy) => new Date(Date.UTC(year, 0, 1 + doy));

function smallHash(s) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  return (b >>> 0) * 2097152 + ((a >>> 0) >>> 11);
}

export function newTally(year) {
  return { year, grid: new Uint32Array(366 * 24), prompts: 0, tools: [0, 0, 0], polite: 0, stuck: 0, lengths: new Uint32Array(2001), seen: new Map(), files: 0, templates: new Map() };
}

/**
 * Adds a prompt. The same one is often written in two files (a history list and the chat itself), so across
 * files we treat the same words within a minute, or anything within two seconds, as one. Inside one file
 * people do repeat themselves ("yes", "yes"), so there only a copy at the same moment is dropped.
 */
export function add(t, p, file = 0) {
  const d = new Date(p.time);
  if (d.getFullYear() !== t.year) return false;
  const sec = Math.floor(p.time / 1000), slot = Math.floor(sec / 60), head = smallHash(p.tool + '|' + p.text.slice(0, 80).replace(/\s+/g, ' '));
  for (let k = slot - 1; k <= slot + 1; k++) for (const e of t.seen.get(head + ':' + k) || []) { const gap = Math.abs(e.sec - sec); if (gap <= 2 || (e.file !== file && gap <= 60)) return false; }
  for (let k = sec - 2; k <= sec + 2; k++) { const f = t.seen.get(p.tool + '@' + k); if (f !== undefined && f !== file) return false; }
  const key = head + ':' + slot; t.seen.set(key, [...(t.seen.get(key) || []), { sec, file }]); t.seen.set(p.tool + '@' + sec, file);
  // Nobody types the same long opening over and over: that's a script filling in a template.
  if (p.text.length >= 200) {
    const k = smallHash(p.text.slice(0, 80)), n = (t.templates.get(k) || 0) + 1; t.templates.set(k, n);
    if (n > 10) return false;
  }
  t.prompts++; t.tools[p.tool]++;
  t.grid[dayOfYear(d) * 24 + d.getHours()]++;
  t.lengths[Math.min(2000, p.text.split(/\s+/).length)]++;
  if (p.text.length <= 1500) { if (POLITE.test(p.text)) t.polite++; if (STUCK.test(p.text)) t.stuck++; }
  return true;
}

/** Reads one file as a stream, so a very big history never has to fit in memory. */
export async function readFile(t, file, kind, onBytes = () => {}) {
  const reader = file.stream().getReader(), dec = new TextDecoder();
  let parts = [], found = [], automated = false;
  const line = (l) => {
    if (!worthParsing(kind, l)) return;
    let o; try { o = JSON.parse(l); } catch { return; }
    const p = promptFrom(kind, o);
    if (p === 'automated') automated = true; else if (p) found.push(p);
  };
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    onBytes(value.length);
    const s = dec.decode(value, { stream: true });
    let from = 0, at;
    while ((at = s.indexOf('\n', from)) >= 0) {
      parts.push(s.slice(from, at)); line(parts.length === 1 ? parts[0] : parts.join('')); parts = []; from = at + 1;
      if (automated) { reader.cancel(); return; }
    }
    if (from < s.length) parts.push(s.slice(from));
  }
  if (parts.length) line(parts.join('') + dec.decode());
  const id = ++t.files;
  if (!automated) for (const p of found) add(t, p, id);
}

/* ---------- what the counts say ---------- */

export function summarise(t) {
  const { grid, year } = t, N = t.prompts, day = new Uint32Array(366), hour = new Uint32Array(24);
  let weekend = 0;
  for (let d = 0; d < 366; d++) for (let h = 0; h < 24; h++) {
    const n = grid[d * 24 + h]; if (!n) continue;
    day[d] += n; hour[h] += n; if ([0, 6].includes(dateOf(year, d).getUTCDay())) weekend += n;
  }
  let first = -1, last = 0, days = 0, best = 0;
  day.forEach((n, d) => { if (n) { if (first < 0) first = d; last = d; days++; if (n > day[best]) best = d; } });
  let median = 0; for (let c = 0; median < 2000; median++) { c += t.lengths[median]; if (c * 2 >= N) break; }
  const sum = (hs) => hs.reduce((a, h) => a + hour[h], 0), pct = (n) => Math.round(100 * n / N);
  const night = pct(sum([22, 23, 0, 1, 2, 3, 4])), dawn = pct(sum([5, 6, 7, 8]));
  const peak = hour.indexOf(Math.max(...hour));
  // [label, how strongly it was earned, number on the card, second number]
  const c = [];
  if (N >= 30) {
    if (night >= 28) c.push(['night', night / 28, night]);
    if (dawn >= 14) c.push(['early', dawn / 14, dawn]);
    if (pct(weekend) >= 36) c.push(['weekend', pct(weekend) / 36, pct(weekend)]);
    if (t.polite / N >= 0.08) c.push(['polite', t.polite / N / 0.08, t.polite]);
    if (t.stuck >= 5 && t.stuck / N >= 0.03) c.push(['stuck', t.stuck / N / 0.03, t.stuck]);
    if (median <= 8) c.push(['few', 9 / Math.max(1, median), median]);
    if (median >= 60) c.push(['essay', median / 60, median]);
    if (day[best] >= 50 && day[best] >= 4 * N / days) c.push(['marathon', day[best] / (4 * N / days), day[best], best]);
    c.sort((a, b) => b[1] - a[1]);
    c.push([peak >= 5 && peak < 18 ? 'day' : 'evening', 0, peak]);
  } else if (N) c.push(['new', 0, days]);
  return { year, prompts: N, days, first, last, tools: t.tools.map((n) => n > 0), grid, choices: c.map(([label, , a, b]) => ({ label, a, b: b || 0 })) };
}
