/** The Writing page: picks a piece to fit the reader, marks what they have read, sifts the shelf. */
import { drawArt } from './live-art';

const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);
const $$ = (s: string) => [...document.querySelectorAll<HTMLElement>(s)];
const load = <T>(k: string, or: T): T => {
  try {
    return JSON.parse(localStorage.getItem(k) ?? 'null') ?? or;
  } catch {
    return or;
  }
};
const keys = () => {
  try {
    return Object.keys(localStorage);
  } catch {
    return [];
  }
};
const say = (row: HTMLElement, s: string) => row.querySelector(s)?.textContent?.trim() ?? '';

export function mountReadingRoom() {
  const read = new Set(load<string[]>('waibi:read', []));
  const rows = $$('[data-of="writing"] [data-row]');
  stage(rows, read);
  resume(rows, read);
  threads(read);
  shelf(read);
}

/* ---------- one piece at a time ---------- */
function stage(rows: HTMLElement[], read: Set<string>) {
  const el = $('[data-stage]');
  const piece = $<HTMLAnchorElement>('.stage__piece');
  const art = $<SVGSVGElement>('.stage svg[data-art]');
  if (!el || !piece || !art || !rows.length) return;

  let time: [number, number] | null = null;
  let mood = '';
  let pile = rows;
  let at = 0;

  const show = () => {
    const r = pile[at];
    el.classList.add('is-turning');
    window.setTimeout(() => {
      piece.href = r.querySelector('a')!.href;
      $('[data-s-q]')!.textContent = say(r, '.row__q');
      $('[data-s-d]')!.textContent = say(r, '.row__t');
      $('[data-s-meta]')!.textContent = say(r, '.row__m').replace(/ min$/, ' minutes');
      el.classList.remove('is-turning');
      void drawArt(art, r.dataset.row);
    }, 220);
    $('[data-s-count]')!.textContent = time || mood ? (pile.length === 1 ? 'The only one like it' : `${pile.length} like it`) : '';
  };
  const choose = (): HTMLElement[] => {
    const fits = rows.filter((r) => {
      const m = Number(r.dataset.min);
      return (!time || (m >= time[0] && m <= time[1])) && (!mood || r.dataset.track === mood);
    });
    const fresh = fits.filter((r) => !read.has(r.dataset.row!));
    return fresh.length ? fresh : fits;
  };
  const pick = () => {
    pile = choose();
    if (!pile.length) {
      // Nothing is that long in that mood. Keep the mood, let go of the clock.
      time = null;
      $$('[data-time]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      pile = choose();
    }
    at = 0;
    show();
  };
  const toggle = (b: HTMLElement, group: string) => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    $$(group).forEach((x) => x.setAttribute('aria-pressed', String(x === b && on)));
    return on;
  };
  $$('[data-time]').forEach((b) =>
    b.addEventListener('click', () => {
      time = toggle(b, '[data-time]') ? (b.dataset.time!.split('-').map(Number) as [number, number]) : null;
      pick();
    })
  );
  $$('[data-mood]').forEach((b) =>
    b.addEventListener('click', () => {
      mood = toggle(b, '[data-mood]') ? b.dataset.mood! : '';
      pick();
    })
  );
  const turn = (by: number) => {
    at = (at + by + pile.length) % pile.length;
    show();
  };
  $('[data-turn]')?.addEventListener('click', () => turn(1));

  // A returning reader is not handed something they have finished.
  pile = choose();
  if (pile[0] !== rows[0]) show();

  // On a phone the stage is a deck: push a piece aside for the next one.
  let from: { x: number; y: number } | null = null;
  let swiped = false;
  piece.addEventListener('touchstart', (e) => {
    from = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    swiped = false;
  }, { passive: true });
  piece.addEventListener('touchmove', (e) => {
    if (!from) return;
    const dx = e.touches[0].clientX - from.x;
    if (Math.abs(dx) > Math.abs(e.touches[0].clientY - from.y)) piece.style.setProperty('--push', `${dx * 0.6}px`);
  }, { passive: true });
  const letGo = () => {
    from = null;
    piece.style.removeProperty('--push');
  };
  piece.addEventListener('touchcancel', letGo);
  piece.addEventListener('touchend', (e) => {
    if (!from) return;
    const dx = e.changedTouches[0].clientX - from.x;
    const dy = e.changedTouches[0].clientY - from.y;
    letGo();
    if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    swiped = true;
    turn(dx < 0 ? 1 : -1);
  }, { passive: true });
  piece.addEventListener('click', (e) => {
    if (!swiped) return;
    swiped = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
}

/* ---------- where they were ---------- */
function resume(rows: HTMLElement[], read: Set<string>) {
  const el = $('[data-resume]');
  const left = keys()
    .filter((k) => k.startsWith('waibi:place:'))
    .map((k) => ({ slug: k.slice('waibi:place:'.length), at: load<{ at?: number }>(k, {}).at ?? 0 }))
    .filter((p) => !read.has(p.slug))
    .sort((a, b) => b.at - a.at)
    .map((p) => rows.find((r) => r.dataset.row === p.slug))
    .find(Boolean);
  if (!el || !left) return;
  const a = document.createElement('a');
  a.href = left.querySelector('a')!.href;
  a.textContent = say(left, '.row__t') || say(left, '.row__q');
  el.append('You left a page turned down in ', a, '.');
  el.hidden = false;
}

/* ---------- what they have read is gold ---------- */
function threads(read: Set<string>) {
  for (const t of $$('[data-thread]')) {
    const slugs = t.dataset.thread!.split(' ');
    t.querySelectorAll('.beads i').forEach((b, i) => b.classList.toggle('gold', read.has(slugs[i])));
    const done = slugs.filter((s) => read.has(s)).length;
    if (done) t.querySelector('[data-done]')!.textContent = `${done} of ${slugs.length} read`;
  }
}

/* ---------- the shelf ---------- */
function shelf(read: Set<string>) {
  const el = $('#everything');
  const find = $<HTMLInputElement>('[data-find]');
  const unread = $<HTMLInputElement>('[data-unread]');
  const none = $('[data-none]');
  if (!el || !find || !unread || !none) return;
  const all = [...el.querySelectorAll<HTMLElement>('[data-row]')];
  const words = new Map(all.map((r) => [r, r.textContent!.toLowerCase()]));
  all.forEach((r) => r.classList.toggle('is-read', read.has(r.dataset.row!)));

  const sift = () => {
    const q = find.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let n = 0;
    for (const r of all) {
      const ok = q.every((w) => words.get(r)!.includes(w)) && !(unread.checked && r.classList.contains('is-read'));
      r.hidden = !ok;
      if (ok && r.closest<HTMLElement>('[data-of]')!.dataset.of === el.dataset.shelf) n++;
    }
    $$('.month').forEach((m) => (m.hidden = !m.querySelector('[data-row]:not([hidden])')));
    none.hidden = n > 0;
  };
  find.addEventListener('input', sift);
  unread.addEventListener('change', sift);
  $('[data-clear]')?.addEventListener('click', () => {
    find.value = '';
    unread.checked = false;
    sift();
    find.focus();
  });
  $$('[data-kind]').forEach((b) =>
    b.addEventListener('click', () => {
      el.dataset.shelf = b.dataset.kind;
      $$('[data-kind]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      sift();
    })
  );

  // The window beside the list draws whichever piece is being looked at.
  const pane = $<SVGSVGElement>('[data-window]');
  const cap = $('[data-window-cap]');
  if (!pane || !cap || !matchMedia('(min-width: 64.01rem)').matches) return;
  let wanted = '';
  let wait = 0;
  const look = (r?: HTMLElement | null) => {
    const slug = r?.dataset.windowArt;
    if (!r || !slug || slug === wanted) return;
    wanted = slug;
    clearTimeout(wait);
    wait = window.setTimeout(() => {
      cap.textContent = say(r, '.row__q');
      void drawArt(pane, slug);
    }, 140);
  };
  const rowOf = (e: Event) => (e.target as Element).closest<HTMLElement>('[data-row]');
  el.addEventListener('pointerover', (e) => look(rowOf(e)));
  el.addEventListener('focusin', (e) => look(rowOf(e)));
  const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && look(e.target as HTMLElement)), {
    rootMargin: '-38% 0px -58% 0px',
  });
  all.forEach((r) => io.observe(r));
}
