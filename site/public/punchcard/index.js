import { decode, gridFor, loadFonts, SITE } from './card.js';
import { sample } from './sample.js';
import { $, show, dress, punch, describe, shareButtons } from './common.js';

/** Sends a fixed address and a fixed word. Never the real address, which can hold somebody's card. */
const count = (name) => { try { window.umami?.track((p) => ({ website: p.website, hostname: location.hostname, language: p.language, screen: p.screen, title: 'Punchcard', url: '/punchcard/', ...(name && { name: 'punchcard-' + name }) })); } catch { /* counting never matters more than the page */ } };
addEventListener('load', () => { const k = (location.hash.match(/^#(c|me)=/) || [])[1]; count(); if (k) count(k === 'me' ? 'opened-on-phone' : 'opened-friends-card'); });

let card;
const phone = matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 820;
const prepare = shareButtons(() => card);

async function open() {
  const [, who, code] = location.hash.match(/^#(c|me)=(.*)$/) || [], got = decode(code);
  if (got) card = got; else { const s = sample(); card = { ...s, ...s.choices[0], ...gridFor(s) }; }
  const own = got && who === 'me';
  if (own) { $('title').textContent = 'Your card, ready to post'; $('lead').textContent = 'Share it from here, or save the picture.'; }
  else if (got) { $('title').textContent = 'What does yours look like?'; $('lead').textContent = 'Every hole is an hour somebody spent asking an AI for something. Hours go across, weeks go down.'; }
  if (got?.byDay) $('lead').textContent = $('lead').textContent.replace('weeks go down', 'days go down');
  if (code && !got) $('said').textContent = 'That card’s link got cut short, so here’s an example instead.';
  show('mine', !!own); show('make', !phone); show('tolaptop', phone && !own); show('phone', phone && !own);
  dress(card.label); $('card').setAttribute('aria-label', describe(card));
  await loadFonts().catch(() => {});
  punch($('card'), card); if (own) prepare();
}
$('make').onclick = () => count('make-mine');
$('tolaptop').onclick = async () => {
  count('send-to-laptop');
  const url = `https://${SITE}`;
  try {
    if (navigator.share) return await navigator.share({ title: 'Punchcard', url });
    await navigator.clipboard.writeText(url); $('said').textContent = 'Link copied. Open it on your laptop.';
  } catch (e) { if (e.name !== 'AbortError') $('said').textContent = `Open ${SITE} on your laptop.`; }
};
for (const id of ['share', 'save']) $(id).addEventListener('click', () => count(id));
addEventListener('hashchange', open);
open();
