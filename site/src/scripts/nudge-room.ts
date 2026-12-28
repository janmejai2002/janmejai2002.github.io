// Nudge's room: wake him, run his day to the hour that was asked for, make the
// tile. Umami hears that he was woken and how (picked or typed), never the words.
import { inTrouble, says, tilesFrom, type Tile } from '../lib/nudge-tile';

type U = Window & { umami?: { track?: (e: string, d?: Record<string, string>) => void } };
const send = (e: string, d?: Record<string, string>) => { try { (window as U).umami?.track?.(e, d); } catch { /* no counter, no matter */ } };

/** Where in the film each part of the day stands still, in seconds. */
const STOPS = { asleep: 1.9, morning: 4.15, water: 5.85, midday: 8.35, evening: 11.65, night: 14.9 };
const stopFor = (t: Tile) =>
  t.kind === 'water' ? STOPS.water : t.hour === undefined ? STOPS.morning
    : t.hour < 4 || t.hour >= 20 ? STOPS.night : t.hour >= 16 ? STOPS.evening : t.hour >= 10 ? STOPS.midday : STOPS.morning;

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
};

// While he sleeps there is nothing to run: the room is only a picture.
const room = document.querySelector<HTMLElement>('[data-room]:not(.nr--still)');
if (room) {
  const $ = <T extends HTMLElement>(s: string) => room.querySelector<T>(s)!;
  const film = $<HTMLVideoElement>('video'), ask = $<HTMLFormElement>('[data-room-ask]'), input = $<HTMLInputElement>('#nr-in');
  const made = $('[data-room-made]'), shelf = $('[data-room-tiles]'), line = $('[data-room-says]'), acts = $('[data-room-acts]'), note = $('[data-room-note]');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const plainNote = note.textContent ?? '';
  let run = 0;

  // The film is half a megabyte, so it comes after the page is ready.
  const fetchFilm = () => { if (!film.src) { film.src = '/nudge/room.mp4'; film.preload = 'auto'; film.load(); } };
  const later = () => setTimeout(fetchFilm, 600);
  if (!(navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) {
    if (document.readyState === 'complete') later(); else addEventListener('load', later, { once: true });
  }
  film.addEventListener('error', () => { room.dataset.film = 'off'; });

  const ready = () => new Promise<boolean>((done) => {
    fetchFilm();
    if (film.readyState >= 2) return done(true);
    const t = setTimeout(() => done(false), 2500);
    film.addEventListener('loadeddata', () => { clearTimeout(t); done(true); }, { once: true });
    film.addEventListener('error', () => { clearTimeout(t); done(false); }, { once: true });
  });

  /** Runs the day forward to a moment. Going back in time is a cut. */
  async function dayTo(at: number) {
    const mine = ++run;
    if (!(await ready()) || mine !== run) return;
    const from = film.currentTime < STOPS.asleep || film.currentTime > at + 0.1 ? STOPS.asleep : film.currentTime;
    if (calm.matches) { film.currentTime = at; room!.dataset.film = 'on'; return; }
    if (Math.abs(film.currentTime - from) > 0.05) {
      film.currentTime = from;
      await new Promise<void>((r) => { const t = setTimeout(r, 700); film.addEventListener('seeked', () => { clearTimeout(t); r(); }, { once: true }); });
    }
    if (mine !== run) return;
    room!.dataset.film = 'on';
    if (at - from < 0.1) return;
    film.playbackRate = Math.min(6, Math.max(1.15, (at - from) / 2.3));
    try { await film.play(); } catch { film.currentTime = at; return; }
    const began = performance.now();
    await new Promise<void>((done) => {
      const look = () => {
        if (mine !== run) return done();
        if (film.currentTime >= at || film.ended || performance.now() - began > 4500) { film.pause(); if (film.currentTime < at - 0.3) film.currentTime = at; return done(); }
        requestAnimationFrame(look);
      };
      look();
    });
  }

  /** One tile, drawn for its kind. Returns the tile and what "done" does to it. */
  function draw(t: Tile) {
    const box = el('div', `nt nt--${t.kind}`), pic = el('div', 'nt__pic'), foot = el('div', 'nt__foot');
    let n = 0;
    const big = el('b', 'nt__n');
    const name = el('span', 'nt__name', t.title);
    if (t.title.length > 13) name.classList.add('nt__name--long');
    const count = () => { big.textContent = `${n}`; big.append(el('small', '', `/${t.total}`)); [...pic.children].forEach((c, i) => c.classList.toggle('is-on', i < n * pic.children.length / t.total!)); };
    if (t.kind === 'water' || t.kind === 'count') {
      const drawn = t.kind === 'water' ? t.total! : Math.min(10, t.total!);
      for (let i = 0; i < drawn; i++) pic.append(el('i'));
      foot.append(big, name); count();
    } else if (t.kind === 'week') {
      const today = (new Date().getDay() + 6) % 7;
      'MTWTFSS'.split('').forEach((d, i) => { const c = el('i', [t.days![i] && 'is-due', i === today && 'is-today'].filter(Boolean).join(' '), d); pic.append(c); });
      foot.append(name);
    } else if (t.kind === 'date') {
      big.textContent = t.inDays === undefined ? '?' : `${t.inDays}`;
      if (t.inDays !== undefined) big.append(el('small', '', t.inDays === 1 ? ' day' : ' days'));
      pic.append(big); foot.append(name);
    } else if (t.kind === 'call') {
      pic.append(el('b', 'nt__face', t.letter)); foot.append(name);
    } else if (t.kind === 'learn') {
      pic.append(el('b', 'nt__q', '?')); foot.append(name);
    } else { pic.append(el('b', 'nt__q', '!')); foot.append(name); }
    if (t.when) foot.append(el('span', 'nt__when', t.when));
    box.append(pic, foot);
    const total = t.total ?? 1;
    const step = () => {
      n = Math.min(total, n + (t.kind === 'count' ? Math.max(1, Math.round(total / 10)) : 1));
      if (t.total) count();
      const full = n >= total;
      box.classList.toggle('is-done', full);
      return full;
    };
    return { box, step };
  }

  const button = (text: string, press: () => void, cls = '') => {
    const b = el('button', cls, text);
    b.type = 'button';
    b.addEventListener('click', press);
    return b;
  };
  const link = (text: string, href: string, event: string) => {
    const a = el('a', '', text);
    a.href = href; a.dataset.umamiEvent = event;
    return a;
  };

  const again = () => {
    run++;
    film.pause();
    made.hidden = true; ask.hidden = false; note.textContent = plainNote;
    room.dataset.state = 'awake';
    input.value = '';
    input.focus({ preventScroll: true });
  };
  const onward = () => {
    const today = document.getElementById('today');
    return today ? link('Now one for you: today’s question', '#today', 'room-to-today') : link('All the questions', '/blog/', 'room-to-today');
  };

  async function make(words: string, how: 'picked' | 'typed' | 'answered') {
    const say = words.trim();
    if (!say) return void input.focus();
    if (inTrouble(say)) {
      run++;
      room!.dataset.state = 'quiet'; // his grin has no place here, so the room goes dark
      ask.hidden = true; made.hidden = false; shelf.replaceChildren(); acts.replaceChildren(button('Back', again));
      made.classList.add('is-plain');
      line.textContent = 'This is only a toy, and you matter more than it does. Please talk to someone now. In India, Tele-MANAS is free at any hour: 14416. Anywhere else, call your local emergency number.';
      note.textContent = 'Nothing you typed was sent or kept.';
      return;
    }
    const tiles = tilesFrom(say);
    if (!tiles.length) return;
    if (how !== 'answered') send('room-wake', { how });
    made.classList.remove('is-plain');
    made.classList.toggle('is-two', tiles.length > 1);
    ask.hidden = true; made.hidden = false;
    room!.dataset.state = 'thinking';
    acts.replaceChildren();
    line.textContent = `“${say.length > 60 ? `${say.slice(0, 57)}…` : say}”`;
    const drawn = tiles.map(draw);
    shelf.replaceChildren(...drawn.map((d) => d.box));
    note.textContent = 'Just a small toy. It all happens on this page: nothing you type is sent, and nothing will ring later.';
    await Promise.race([dayTo(stopFor(tiles[0])), new Promise((r) => setTimeout(r, how === 'answered' ? 900 : 2700))]);
    if (made.hidden) return;
    room!.dataset.state = 'made';

    const [t] = tiles;
    if (t.ask) {
      line.textContent = t.ask.q;
      acts.replaceChildren(...t.ask.options.map((o) => button(o.label, () => void make(`${say} ${o.add}`, 'answered'))));
      return;
    }
    line.textContent = says(tiles);
    const more = [button('Tell him another', again, 'is-quiet')];
    if (t.kind === 'learn' && room!.dataset.leadHref) {
      line.textContent = room!.dataset.leadQ ?? '';
      acts.replaceChildren(link(`Read it${room!.dataset.leadMin ? `, ${room!.dataset.leadMin}` : ''}`, room!.dataset.leadHref, 'room-learn'), ...more);
      return;
    }
    if (tiles.length > 1) { acts.replaceChildren(onward(), ...more); return; }
    const over = (text: string) => { line.textContent = text; acts.replaceChildren(onward(), ...more); };
    const done = button(t.kind === 'water' ? 'Drank one' : t.kind === 'count' ? 'Did some' : 'Done', () => {
      if (!drawn[0].step()) return;
      room!.dataset.state = 'glad';
      over(t.kind === 'water' ? `All ${t.total}. Look at you.` : 'Done. I’m a little proud.');
    }, 'is-main');
    acts.replaceChildren(done, button('Not today', () => over('That’s an answer too. I’ll leave it there.')), ...more);
  }

  ask.addEventListener('submit', (e) => { e.preventDefault(); input.blur(); void make(input.value, 'typed'); });
  room.querySelectorAll<HTMLButtonElement>('[data-say]').forEach((b) => b.addEventListener('click', () => { input.value = b.dataset.say!; void make(b.dataset.say!, 'picked'); }));
}
