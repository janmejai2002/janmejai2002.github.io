/* The console's behaviour, shared by the home page and the ⌘K dialog.
 *
 * Fast, forgiving and keyboard first, with the mouse working just as well.
 * It searches the published index and never generates text. */
import type { ConsoleEntry } from '../lib/console-index';

type Umami = { track?: (event: string, data?: Record<string, string | number>) => void };
const track = (event: string, data?: Record<string, string | number>) => {
  try {
    (window as unknown as { umami?: Umami }).umami?.track?.(event, data);
  } catch {
    // Analytics is optional. Nothing depends on it.
  }
};

let indexPromise: Promise<ConsoleEntry[]> | null = null;
const loadIndex = () =>
  (indexPromise ??= fetch('/console.json')
    .then((r) => (r.ok ? (r.json() as Promise<ConsoleEntry[]>) : []))
    .catch(() => {
      indexPromise = null;
      return [] as ConsoleEntry[];
    }));

const STOP = new Set(
  'a an and are about actually as at be been but by can could did do does for from had has have how i i\'m im in into is it its like me my new of on or so tell than that the their them then there these they this to was we what when where which who why will with would you your ai'.split(' ')
);
const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s.-]/gu, ' ');
const stem = (w: string) => (w.length > 4 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w);
const tokens = (q: string) => [...new Set(norm(q).split(/\s+/).filter((w) => w && !STOP.has(w)).map(stem))];

interface Scored { e: ConsoleEntry; score: number }

/** Every token found somewhere scores; the title counts most. Ties go to the newer piece. */
function search(all: ConsoleEntry[], q: string, room?: string): Scored[] {
  const toks = tokens(q);
  if (!toks.length) return [];
  // "What is…", "explain…": someone new to it. Start them at the basics.
  const newcomer = /^\s*(what\s+is|what\s+are|what's|explain|define|meaning\s+of|how\s+do(es)?\s+\w+\s+work)\b/i.test(q);
  const phrase = toks.join(' ');
  const out: Scored[] = [];
  for (const e of all) {
    if (room && e.r !== room && e.k !== room) continue;
    const t = norm(e.t);
    const s = norm(e.s);
    const x = norm(`${e.x ?? ''} ${e.r}`);
    let score = 0;
    let hit = 0;
    for (const w of toks) {
      const inT = t.includes(w);
      const inS = s.includes(w);
      const inX = x.includes(w);
      if (inT || inS || inX) hit++;
      score += (inT ? 5 : 0) + (inS ? 3 : 0) + (inX ? 1 : 0);
      if (inT && new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(t)) score += 2;
    }
    // Most of what was asked has to be there, not one stray word.
    if (hit < Math.max(1, Math.ceil(toks.length * 0.5))) continue;
    score += hit * 4;
    if (e.k === 'piece') score += 1;
    if (toks.length > 1 && t.includes(phrase)) score += 6;
    if (newcomer && (e.r === 'Basics' || e.r === 'INFERENCE')) score += 6;
    out.push({ e, score });
  }
  return out.sort((a, b) => b.score - a.score || (b.e.at ?? 0) - (a.e.at ?? 0));
}

/** Shortcuts for people who like them. A lone "/" lists them. */
const COMMANDS: { cmd: string; does: string; run: (all: ConsoleEntry[]) => ConsoleEntry[] | string }[] = [
  { cmd: '/new', does: 'The newest pieces', run: (all) => all.filter((e) => e.k === 'piece').sort((a, b) => (b.at ?? 0) - (a.at ?? 0)).slice(0, 8) },
  { cmd: '/basics', does: 'Start from zero', run: (all) => all.filter((e) => e.k === 'piece' && e.r === 'Basics').slice(0, 10) },
  { cmd: '/verdicts', does: 'Company claims, checked', run: (all) => all.filter((e) => e.k === 'verdict').slice(0, 12) },
  { cmd: '/work', does: 'What he has built', run: (all) => all.filter((e) => e.k === 'work') },
  { cmd: '/inference', does: 'The course, unit by unit', run: (all) => all.filter((e) => e.k === 'inference').slice(0, 12) },
  { cmd: '/random', does: 'Any piece, at random', run: (all) => {
    const p = all.filter((e) => e.k === 'piece');
    return p.length ? p[Math.floor(Math.random() * p.length)].u : '/blog/';
  } },
  { cmd: '/news', does: 'BSchool News', run: () => '/news/' },
  { cmd: '/about', does: 'Who writes this', run: () => '/about/' },
];

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function rowHTML(e: ConsoleEntry, i: number, id: string) {
  return `<li class="cs__row" role="option" id="${id}-o${i}" aria-selected="false"><a href="${esc(e.u)}" style="--acc:var(--${esc(e.a)})" data-umami-event="console-open" data-umami-event-kind="${e.k}">`
    + `<span class="cs__room">${esc(e.r)}</span>`
    + `<span class="cs__t">${esc(e.t)}</span>`
    + (e.v ? `<span class="cs__seal">${esc(e.v)}</span>` : '')
    + `<span class="cs__s">${esc(e.s)}</span>`
    + (e.m ? `<span class="cs__m">${esc(e.m)}</span>` : '')
    + `</a></li>`;
}

function setup(root: HTMLElement) {
  const input = root.querySelector<HTMLInputElement>('[data-cs-in]');
  const list = root.querySelector<HTMLOListElement>('[data-cs-list]');
  const status = root.querySelector<HTMLElement>('[data-cs-status]');
  const startsBox = root.querySelector<HTMLElement>('[data-cs-starts]');
  if (!input || !list) return null;
  const listId = list.id;
  const restStatus = status?.textContent ?? '';
  const home = root.dataset.console === 'home';
  const cs = root.classList.contains('cs') ? root : root.querySelector<HTMLElement>('.cs')!;

  // Rotate the starting points once a day, never while someone is looking.
  if (home && startsBox) {
    const items = [...startsBox.querySelectorAll<HTMLElement>('li')];
    const day = Math.floor(Date.now() / 864e5);
    const pick = new Set<number>();
    for (let k = 0; pick.size < Math.min(6, items.length); k++) pick.add((day * 7 + k * 3) % items.length);
    items.forEach((li, i) => (li.hidden = !pick.has(i)));
  }

  let override = '';
  let active = -1;
  let shown: ConsoleEntry[] = [];
  let lastQ = '';
  let unmatchedTimer = 0;

  const select = (i: number) => {
    const rows = [...list.querySelectorAll<HTMLElement>('.cs__row')];
    if (!rows.length) return;
    active = (i + rows.length) % rows.length;
    rows.forEach((r, n) => r.setAttribute('aria-selected', String(n === active)));
    input.setAttribute('aria-activedescendant', rows[active].id);
    rows[active].scrollIntoView({ block: 'nearest' });
  };

  const paint = (items: ConsoleEntry[], note: string) => {
    shown = items.slice(0, 8);
    active = -1;
    input.removeAttribute('aria-activedescendant');
    list.innerHTML = shown.map((e, i) => rowHTML(e, i, listId)).join('');
    // Rows settle in when the list first opens, not on every keystroke after.
    list.classList.toggle('cs__list--in', list.hidden);
    list.hidden = false;
    input.setAttribute('aria-expanded', 'true');
    if (status) status.textContent = note;
  };

  const reset = () => {
    list.hidden = true;
    list.innerHTML = '';
    shown = [];
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    cs.classList.remove('cs--typed');
    if (status) status.textContent = restStatus;
    root.dispatchEvent(new CustomEvent('console:query', { bubbles: true, detail: '' }));
  };

  const run = async () => {
    const raw = input.value.trim();
    const q = override || raw;
    if (!raw) return reset();
    cs.classList.add('cs--typed');
    const all = await loadIndex();
    if (input.value.trim() !== raw) return; // the reader has typed on

    if (q.startsWith('/')) {
      const word = q.split(/\s+/)[0].toLowerCase();
      const match = COMMANDS.filter((c) => c.cmd.startsWith(word));
      if (word === '/' || match.length > 1 || !match.length) {
        list.innerHTML = (match.length ? match : COMMANDS)
          .map((c, i) => `<li class="cs__row" role="option" id="${listId}-o${i}" aria-selected="false"><a href="#" data-cmd="${c.cmd}"><span class="cs__room">Shortcut</span><span class="cs__t">${c.cmd}</span><span class="cs__s">${c.does}</span></a></li>`)
          .join('');
        list.hidden = false;
        shown = [];
        input.setAttribute('aria-expanded', 'true');
        if (status) status.textContent = 'Shortcuts. Pick one, or keep typing.';
        return;
      }
      const out = match[0].run(all);
      if (typeof out === 'string') {
        if (status) status.textContent = `Opening ${out}`;
        return;
      }
      return paint(out, `${match[0].does}. Enter opens the first.`);
    }

    const hits = search(all, q);
    root.dispatchEvent(new CustomEvent('console:query', { bubbles: true, detail: override ? '' : raw }));
    if (hits.length) {
      const n = hits.length;
      return paint(hits.map((h) => h.e), `${n} ${n === 1 ? 'match' : 'matches'}${n > 8 ? ', best 8 shown' : ''}. Enter opens the first.`);
    }
    // Never a dead end: say so, show the nearest, and note the question.
    const loose = search(all, tokens(q).slice(0, 1).join(' '));
    list.innerHTML = `<li class="cs__none">Nothing here answers that yet. ${loose.length ? 'The closest:' : ''} <a href="https://www.linkedin.com/in/janmejai" rel="noopener">Ask it on LinkedIn</a> and it may become a piece.</li>`
      + loose.slice(0, 3).map((h, i) => rowHTML(h.e, i, listId)).join('');
    shown = loose.slice(0, 3).map((h) => h.e);
    list.hidden = false;
    if (status) status.textContent = 'No match yet.';
    clearTimeout(unmatchedTimer);
    unmatchedTimer = window.setTimeout(() => {
      if (raw !== lastQ && raw.length <= 80) track('console-unmatched', { q: raw.slice(0, 80) });
      lastQ = raw;
    }, 1500);
  };

  const go = (href: string) => {
    if (href.startsWith('/') || href.startsWith('http')) location.assign(href);
  };

  input.addEventListener('focus', () => void loadIndex(), { once: true });
  input.addEventListener('input', () => {
    override = '';
    void run();
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); select(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); select(active - 1); }
    else if (e.key === 'Enter') {
      e.preventDefault();
      const rows = [...list.querySelectorAll<HTMLAnchorElement>('.cs__row > a')];
      const a = rows[Math.max(0, active)];
      if (!a) {
        // A one-word command that resolved to a page.
        const cmd = COMMANDS.find((c) => c.cmd === input.value.trim().toLowerCase());
        if (cmd) void loadIndex().then((all) => { const out = cmd.run(all); if (typeof out === 'string') go(out); });
        return;
      }
      a.click();
    } else if (e.key === 'Escape') {
      if (input.value) { e.preventDefault(); input.value = ''; override = ''; reset(); }
    }
  });

  list.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[data-cmd]');
    if (!a) return;
    e.preventDefault();
    input.value = a.dataset.cmd!;
    input.focus();
    void run().then(() => {
      const cmd = COMMANDS.find((c) => c.cmd === a.dataset.cmd);
      if (cmd) void loadIndex().then((all) => { const out = cmd.run(all); if (typeof out === 'string') go(out); });
    });
  });

  startsBox?.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-cs-start]');
    if (!b) return;
    const q = b.dataset.csStart!;
    track('console-start', { q: b.textContent?.trim().slice(0, 60) ?? '' });
    if (q.startsWith('/')) {
      input.value = q;
      override = '';
    } else {
      input.value = b.textContent?.trim() ?? q;
      override = q;
    }
    input.focus();
    void run();
  });

  return { input, home };
}

let mounted = false;
export function mountConsole() {
  if (mounted) return;
  mounted = true;
  const homeEl = document.querySelector<HTMLElement>('[data-console="home"]');
  const dlg = document.querySelector<HTMLDialogElement>('dialog[data-console="overlay"]');
  const home = homeEl ? setup(homeEl) : null;
  const overlay = dlg ? setup(dlg) : null;

  const open = () => {
    if (home) {
      home.input.focus();
      home.input.scrollIntoView({ block: 'center', behavior: 'smooth' });
      return;
    }
    if (!dlg || !overlay) return;
    if (!dlg.open) {
      dlg.showModal();
      track('console-overlay');
    }
    overlay.input.focus();
    overlay.input.select();
  };

  dlg?.addEventListener('click', (e) => {
    if (e.target === dlg) dlg.close(); // a click on the backdrop
  });
  dlg?.querySelector('[data-cs-close]')?.addEventListener('click', () => dlg.close());
  document.querySelectorAll('[data-console-open]').forEach((b) => b.addEventListener('click', open));

  addEventListener('keydown', (e) => {
    const el = e.target as HTMLElement;
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      open();
    } else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      open();
    }
  });

  // On the home page, use the idle time after load to fetch the index, so the
  // first keystroke answers at once.
  if (homeEl) {
    const warm = () => void loadIndex();
    if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 4000 });
    else setTimeout(warm, 2500);
  }
}
