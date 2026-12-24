import { TEXT, SITE, draw } from './card.js';

export const $ = (id) => document.getElementById(id);
export const show = (id, on = true) => { $(id).hidden = !on; };

/** The page wears the colours of the card on it. */
export function dress(label) {
  const [stock, ink, back] = TEXT[label].stock, s = document.documentElement.style;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(back.slice(i, i + 2), 16));
  s.setProperty('--stock', stock); s.setProperty('--ink', ink); s.setProperty('--back', back);
  s.setProperty('--on', r * 0.299 + g * 0.587 + b * 0.114 > 140 ? '#1b1508' : '#fff6e6');
  document.querySelector('meta[name=theme-color]').content = back;
}

let run = 0;
/** Punches the holes in, top to bottom. */
export function punch(canvas, card) {
  const me = ++run;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return draw(canvas, card);
  let t0;
  const step = (t) => {
    if (me !== run) return;
    t0 ??= t; const k = Math.min(1, (t - t0) / 1900);
    draw(canvas, card, { shown: Math.round(k * card.rows) / card.rows });
    if (k < 1) requestAnimationFrame(step);
  };
  draw(canvas, card, { shown: 0 }); requestAnimationFrame(step);
  setTimeout(() => { if (me === run) { run++; draw(canvas, card); } }, 3200); // a hidden tab never gets animation frames
}

export const describe = (c) => `Punch card. ${TEXT[c.label].title}. ${TEXT[c.label].line(c)} ${c.prompts.toLocaleString('en')} prompts on ${c.days} days.`;
export const caption = (c) => `${TEXT[c.label].title}. ${TEXT[c.label].line(c)}\n\nMake yours: https://${SITE}`;

const picture = (c) => new Promise((ok, no) => { const k = document.createElement('canvas'); draw(k, c); k.toBlob((b) => b ? ok(b) : no(new Error('no picture')), 'image/png'); });
export const fileName = (c) => `punchcard-${c.year}.png`;
export function download(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
const say = (t) => { $('said').textContent = t; };

/** Wires Share, Save and Copy to whichever card is showing now. */
export function shareButtons(get) {
  let ready; // made ahead of the tap, because phones refuse to share after a wait
  const prepare = () => { const c = get(); ready = null; picture(c).then((b) => { if (get() === c) ready = new File([b], fileName(c), { type: 'image/png' }); }); };
  const probe = new File([new Uint8Array(1)], 'a.png', { type: 'image/png' });
  const phone = matchMedia('(pointer: coarse)').matches;
  show('share', phone && !!navigator.canShare?.({ files: [probe] }));
  show('copypic', !phone && !!(navigator.clipboard && window.ClipboardItem));
  if (!$('share').hidden) $('save').classList.remove('main');
  const file = async () => ready || new File([await picture(get())], fileName(get()), { type: 'image/png' });
  $('share').onclick = async () => {
    try { await navigator.share({ files: [ready || await file()], text: caption(get()) }); }
    catch (e) { if (e.name !== 'AbortError') { download(await file(), fileName(get())); say('Sharing didn’t open, so I saved the picture instead.'); } }
  };
  $('save').onclick = async () => { download(await file(), fileName(get())); say('Saved. Post it anywhere.'); };
  $('copypic').onclick = async () => {
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': picture(get()) })]); say('Copied. Paste it straight into a post.'); }
    catch { say('Your browser blocked copying. Use Save picture instead.'); }
  };
  return prepare;
}
