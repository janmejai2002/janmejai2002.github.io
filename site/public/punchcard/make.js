import { foldersToOpen, kindOf, newTally, readFile, summarise } from './read.js';
import { encode, gridFor, loadFonts, drawPoster, SITE } from './card.js';
import { $, show, dress, punch, describe, shareButtons, download } from './common.js';
import { OFFER } from './offer.js';
import qrcode from './qrcode.js';

const YEAR = 2026, KEEP = 'punchcard-2026';
const os = /Mac/.test(navigator.platform) ? 'mac' : /Win/.test(navigator.platform) ? 'win' : 'linux';
$('step1').innerHTML = {
  win: 'Press <kbd>Win</kbd> + <kbd>R</kbd>, type <code>%USERPROFILE%</code> and press Enter. Your home folder opens.',
  mac: 'In Finder, press <kbd>⇧</kbd> <kbd>⌘</kbd> <kbd>H</kbd> to open your home folder, then <kbd>⇧</kbd> <kbd>⌘</kbd> <kbd>.</kbd> to show hidden folders.',
  linux: 'Open your home folder and press <kbd>Ctrl</kbd> + <kbd>H</kbd> to show hidden folders.',
}[os];

let tally = newTally(YEAR), seen = new Set(), sum, at = 0, card, busy = false;
const state = (title, detail) => { $('state').textContent = title; $('detail').textContent = detail; };

/* ---------- finding files: dropped, picked, or listed ---------- */

const list = (dir) => new Promise((ok) => { // a folder we can't open counts as empty
  const r = dir.createReader(), all = [], more = () => r.readEntries((e) => { if (!e.length) return ok(all); all.push(...e); more(); }, () => ok(all)); more();
});
async function walkEntries(entry, path, out) {
  if (entry.isFile) { if (kindOf(path)) await new Promise((ok) => entry.file((f) => { out.push([path, f]); ok(); }, ok)); return; }
  const kids = await list(entry), open = new Set(foldersToOpen(entry.name, kids.filter((k) => k.isDirectory).map((k) => k.name)));
  for (const k of kids) if (k.isFile || open.has(k.name)) await walkEntries(k, `${path}/${k.name}`, out);
}
async function walkHandle(dir, path, out) {
  const kids = []; try { for await (const k of dir.values()) kids.push(k); } catch { return; }
  const open = new Set(foldersToOpen(dir.name, kids.filter((k) => k.kind === 'directory').map((k) => k.name)));
  for (const k of kids) {
    const p = `${path}/${k.name}`;
    if (k.kind === 'directory') { if (open.has(k.name)) await walkHandle(k, p, out); }
    else if (kindOf(p)) try { out.push([p, await k.getFile()]); } catch { /* gone or locked */ }
  }
}

/* ---------- reading ---------- */

const mb = (n) => n < 1e9 ? `${Math.max(1, Math.round(n / 1e6))} MB` : `${(n / 1e9).toFixed(1)} GB`;
async function read(found) {
  const jan1 = +new Date(YEAR, 0, 1);
  const files = found.filter(([p, f]) => { const id = `${p}|${f.size}|${f.lastModified}`; if (seen.has(id) || f.lastModified < jan1 || !f.size) return false; seen.add(id); return true; });
  if (!found.length) return state('No AI chats in there', 'Look for a folder called .claude, .codex or .gemini. The dot at the front matters.');
  const total = files.reduce((a, [, f]) => a + f.size, 0); let done = 0, bad = 0, paint = 0;
  show('bar'); show('pick', false); show('done', false);
  const tick = (n) => { done += n; const now = performance.now(); if (now - paint > 90) { paint = now; $('fill').style.width = 100 * done / total + '%'; state('Counting…', `${mb(done)} of ${mb(total)}`); } };
  const queue = files.slice(), work = async () => { for (let j; (j = queue.shift());) { try { await readFile(tally, j[1], kindOf(j[0]), tick); } catch { bad++; } await new Promise((ok) => setTimeout(ok)); } };
  await Promise.all([work(), work(), work(), work()]);
  show('bar', false); show('pick');
  sum = summarise(tally);
  const skipped = bad ? ` ${bad} file${bad === 1 ? '' : 's'} couldn’t be opened and got left out.` : '';
  if (!sum.prompts) return state(`No ${YEAR} prompts in there`, `I found the folder, but nothing you typed in ${YEAR}.${skipped} Got another one?`);
  state(`${sum.prompts.toLocaleString('en')} prompt${sum.prompts === 1 ? '' : 's'} so far`, `Add another folder, or finish here.${skipped}`);
  return true;
}
async function take(find, many) {
  if (busy) return; busy = true;
  show('done', false); state('Looking…', 'Finding your chats');
  try {
    const out = []; await find(out);
    const got = await read(out);
    if (got && many) return finish(); // dropped everything at once: go straight to the card
    if (sum?.prompts) show('done');
  } catch { state('That didn’t work', 'Try dragging the .claude folder on its own.'); }
  finally { busy = false; }
}

for (const e of ['dragenter', 'dragover']) addEventListener(e, (ev) => { ev.preventDefault(); if (!$('ask').hidden) document.body.classList.add('over'); });
addEventListener('dragleave', (ev) => { if (!ev.relatedTarget) document.body.classList.remove('over'); });
addEventListener('drop', (ev) => {
  ev.preventDefault(); document.body.classList.remove('over');
  if ($('ask').hidden) return;
  const entries = [...ev.dataTransfer.items].map((i) => i.webkitGetAsEntry?.()).filter(Boolean);
  if (!entries.length) return state('Drop a folder, not text', 'Look for a folder called .claude.');
  take(async (out) => { for (const e of entries) await walkEntries(e, e.name, out); }, true);
});
$('pick').onclick = async () => {
  if (!window.showDirectoryPicker) return $('files').click();
  let dir; try { dir = await showDirectoryPicker(); } catch (e) { if (e.name !== 'AbortError') $('files').click(); return; }
  take((out) => walkHandle(dir, dir.name, out));
};
$('files').onchange = (e) => { const f = [...e.target.files]; e.target.value = ''; take((out) => { for (const x of f) if (kindOf(x.webkitRelativePath)) out.push([x.webkitRelativePath, x]); }); };
$('done').onclick = finish;

/* ---------- the card ---------- */

const prepare = shareButtons(() => card);
function finish() {
  tally.seen.clear(); tally.templates.clear();
  at = 0; paintCard().then(() => $('done1').focus({ preventScroll: true }));
}
async function paintCard() {
  card = { ...sum, ...sum.choices[at], ...gridFor(sum) };
  dress(card.label); show('ask', false); show('result'); show('other', sum.choices.length > 1); show('qrbox', false);
  $('said').textContent = ''; $('card').setAttribute('aria-label', describe(card));
  show('partial', sum.last - sum.first < 60);
  $('partial').textContent = 'Only have a few weeks? Claude Code deletes most chats after 30 days, so older months may be gone.';
  scrollTo(0, 0); await loadFonts().catch(() => {});
  punch($('card'), card); prepare(); offer();
}
$('other').onclick = () => { at = (at + 1) % sum.choices.length; paintCard(); };
const base = () => new URL('./', location.href).href;
$('tophone').onclick = () => {
  if ($('qrbox').hidden) { const q = qrcode(0, 'L'); q.addData(`${base()}#me=${encode(sum, at)}`); q.make(); $('qr').src = q.createDataURL(4, 8); }
  show('qrbox', $('qrbox').hidden);
};
$('link').onclick = async (e) => {
  e.preventDefault(); const url = `${base()}#c=${encode(sum, at)}`;
  try { await navigator.clipboard.writeText(url); $('said').textContent = 'Link copied. It shows this card and nothing else.'; } catch { prompt('Copy this link:', url); }
};
$('again').onclick = (e) => { e.preventDefault(); try { localStorage.removeItem(KEEP); } catch { /* fine */ } location.href = 'make.html'; };

/* ---------- the poster ---------- */

const q = new URLSearchParams(location.search), paid = q.get('paid') === '1' && !/fail|cancel/i.test(q.get('status') || '');
if (q.has('status') || q.has('email')) history.replaceState(null, '', paid ? '?paid=1' : location.pathname); // the checkout puts the buyer's email in the address
function offer() {
  if (!paid && (gridFor(sum).byDay || !OFFER.url)) return; // a few weeks don't fill a wall
  show('offer'); show('buy', !paid); show('paid', paid);
  $('paylink').textContent = `Get my poster, ${OFFER.price}`;
  if (OFFER.url) $('paylink').href = OFFER.url;
  drawPoster($('poster'), sum, at, 0.24);
}
// Only somebody on their way to pay has anything kept, and only counts, so the poster can be made when they're back.
$('paylink').onclick = () => { try { localStorage.setItem(KEEP, JSON.stringify({ ...sum, grid: [...sum.grid] })); } catch { /* private window: they can drop the folder again */ } };
$('getposter').onclick = async () => {
  const b = $('getposter'); b.disabled = true; $('postersaid').textContent = 'Drawing it…'; await new Promise((ok) => setTimeout(ok, 50));
  const k = document.createElement('canvas'); drawPoster(k, sum, at);
  k.toBlob((blob) => { b.disabled = false; if (!blob) { $('postersaid').textContent = 'This browser ran out of room for a file that big. Try Chrome or Edge on a laptop.'; return; }
    try { localStorage.removeItem(KEEP); } catch { /* nothing was kept */ }
    download(blob, `punchcard-${YEAR}-poster-A3.png`); $('postersaid').textContent = 'Saved. Print it at A3, “actual size”.'; }, 'image/png');
};

// Coming back after paying.
try { const s = JSON.parse(localStorage.getItem(KEEP)); if (s?.grid?.length === 366 * 24 && s.choices?.length) { sum = { ...s, grid: Uint32Array.from(s.grid) }; paintCard().then(() => { if (paid) $('offer').scrollIntoView(); }); } } catch { /* nothing kept */ }
if (paid && !sum) state('Welcome back', 'Drop your folder again and your poster will be below the card.');
