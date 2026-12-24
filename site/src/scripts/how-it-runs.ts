// One set of dots becomes every picture on /how-it-runs/, led by the scroll.
// It reads the pictures from the page's own SVGs, sleeps when nothing changes
// or when it is off screen, and never starts for a reader who wants less motion.
type Target = { x: Float32Array; y: Float32Array; r: Float32Array };

const root = document.documentElement;
const stage = document.querySelector<HTMLElement>('[data-stage]');
const cv = stage?.querySelector('canvas');
const g = cv?.getContext('2d');

const read = (path: SVGPathElement | null) => {
  const out: [number, number][] = [];
  for (const m of (path?.getAttribute('d') ?? '').matchAll(/M([\d.]+) ([\d.]+)h([\d.]+)/g))
    for (let i = 0; i <= Math.floor(+m[3]); i++) out.push([+m[1] + i, +m[2]]);
  return out;
};
/** A fixed shuffle, so a dot's next place is anywhere in the next picture. */
const mix = <T,>(a: T[], seed: number) => {
  let s = seed;
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const start = (stage: HTMLElement, cv: HTMLCanvasElement, g: CanvasRenderingContext2D) => {
  const steps = [...stage.querySelectorAll<HTMLElement>('[data-step]')];
  const seat = stage.querySelector<HTMLElement>('[data-seat]')!;
  const raw = steps.map((s, i) => {
    const svg = s.querySelector('svg')!;
    return { size: +svg.dataset.size!, white: mix(read(svg.querySelector('[data-white]')), 11 + i), amber: mix(read(svg.querySelector('[data-amber]')), 71 + i) };
  });
  // The first dots are the amber ones, so the amber mark really does travel.
  const gold = Math.max(...raw.map((s) => s.amber.length)), n = gold + Math.max(...raw.map((s) => s.white.length));
  const spots: Target[] = raw.map((s) => {
    const t = { x: new Float32Array(n), y: new Float32Array(n), r: new Float32Array(n) };
    for (let i = 0; i < n; i++) {
      const own = i < gold ? s.amber : s.white, from = own.length ? own : i < gold ? s.white : s.amber;
      const p = from[(i < gold ? i : i - gold) % from.length];
      t.x[i] = p[0]; t.y[i] = p[1]; t.r[i] = own.length ? s.size / 2 : 0;
    }
    return t;
  });
  const late = new Float32Array(n), side = new Float32Array(n), dx = new Float32Array(n), dy = new Float32Array(n);
  for (let i = 0; i < n; i++) { late[i] = ((i * 7919) % 997) / 997; side[i] = ((i * 104729) % 991) / 991 - 0.5; }

  const css = getComputedStyle(stage), white = css.getPropertyValue('--dot').trim(), amber = css.getPropertyValue('--spark').trim();
  const last = steps.length - 1;
  let top = 0, w = 0, h = 0, k = 1, ox = 0, oy = 0, at = 0, on = -1, raf = 0, seen = false, pushed = false, moving = 0, px = 0, py = 0, touch = 0, born = 0;

  const fit = () => {
    const a = cv.getBoundingClientRect(), b = seat.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    w = a.width; h = a.height;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    g.setTransform(d, 0, 0, d, 0, 0);
    top = parseFloat(getComputedStyle(cv.parentElement!).top) || 0;
    k = b.width / 80; ox = b.left - a.left; oy = b.top - a.top;
  };
  /** Where the scroll is, in steps: 2.5 is half way through the third one. */
  const want = () => {
    const r = stage.getBoundingClientRect();
    return Math.max(0, Math.min(last, (top - r.top) / ((r.height - h) / (last + 0.5))));
  };
  const say = (i: number) => {
    if (i === on) return;
    on = i;
    steps.forEach((s, j) => s.classList.toggle('is-on', j === i));
  };

  const paint = (now: number) => {
    const i = Math.min(last, Math.floor(at)), f = at - i, t = Math.max(0, Math.min(1, (f - 0.5) / 0.44));
    say(f > 0.7 ? Math.min(last, i + 1) : i);
    const a = spots[i], b = spots[Math.min(last, i + 1)], reach = Math.max(36, 80 * k * 0.13), age = now - born;
    let busy = false;
    pushed = false;
    g.clearRect(0, 0, w, h);
    for (const [from, to, colour] of [[gold, n, white], [0, gold, amber]] as const) {
      g.fillStyle = colour;
      g.beginPath();
      for (let j = from; j < to; j++) {
        // On arrival the first picture is typed in, line by line.
        if (at < 0.4 && age < 1900 && age < a.y[j] * 21 + a.x[j] * 2) { busy = true; continue; }
        let u = Math.max(0, Math.min(1, t * 1.5 - late[j] * 0.5));
        u = u * u * (3 - 2 * u);
        const out = Math.sin(u * Math.PI);
        let x = ox + (a.x[j] + (b.x[j] - a.x[j]) * u + side[j] * out * 34) * k;
        let y = oy + (a.y[j] + (b.y[j] - a.y[j]) * u + (late[j] - 0.5) * out * 26) * k;
        if (touch) {
          const ex = x + dx[j] - px, ey = y + dy[j] - py, d2 = ex * ex + ey * ey;
          if (d2 < reach * reach && d2 > 0.01) { const d = Math.sqrt(d2), s = ((1 - d / reach) * 7) / d; dx[j] += ex * s; dy[j] += ey * s; }
        }
        if (dx[j] || dy[j]) {
          dx[j] *= 0.88; dy[j] *= 0.88;
          if (Math.abs(dx[j]) + Math.abs(dy[j]) < 0.2) dx[j] = dy[j] = 0; else pushed = true;
          x += dx[j]; y += dy[j];
        }
        const r = (a.r[j] + (b.r[j] - a.r[j]) * u) * k;
        if (r < 0.2) continue;
        g.moveTo(x + r, y); g.arc(x, y, r, 0, 6.2832);
      }
      g.fill();
    }
    return busy;
  };
  const loop = (now: number) => {
    raf = 0;
    if (!seen) return;
    const to = want(), gap = to - at;
    // Follow the finger closely, but catch up a long jump at once.
    at = Math.abs(gap) > 1.6 ? to - Math.sign(gap) * 0.4 : Math.abs(gap) < 0.002 ? to : at + gap * 0.2;
    moving = Math.abs(to - at);
    if (paint(now) || moving || pushed || touch) raf = requestAnimationFrame(loop);
  };
  const wake = () => { if (!raf && seen) raf = requestAnimationFrame(loop); };

  fit();
  at = want();
  born = performance.now();
  new IntersectionObserver((es) => { seen = es.some((e) => e.isIntersecting); wake(); }).observe(stage);
  new ResizeObserver(() => { fit(); wake(); }).observe(cv);
  addEventListener('scroll', wake, { passive: true });
  let gone = 0;
  const move = (e: PointerEvent) => {
    const r = cv.getBoundingClientRect();
    px = e.clientX - r.left; py = e.clientY - r.top; touch = 1; wake();
    clearTimeout(gone);
    gone = window.setTimeout(() => { touch = 0; }, 200);
  };
  stage.addEventListener('pointermove', move, { passive: true });
  stage.addEventListener('pointerdown', move, { passive: true });
  // A link reached with the keyboard brings its own step into view.
  steps.forEach((s, i) => s.addEventListener('focusin', () => {
    if (on === i) return;
    const r = stage.getBoundingClientRect(), per = (r.height - h) / (last + 0.5);
    scrollTo({ top: scrollY + r.top - top + i * per + 2 });
  }));
  say(Math.round(at));
};

if (stage && cv && g && root.classList.contains('hr-live')) {
  try { start(stage, cv, g); root.classList.add('hr-ready'); } catch { root.classList.remove('hr-live'); }
}

const copy = document.querySelector<HTMLButtonElement>('[data-copy]');
if (copy && navigator.clipboard) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const said = copy.textContent;
    try {
      await navigator.clipboard.writeText(document.querySelector('[data-prompt]')!.textContent!.trim());
      copy.textContent = 'Copied';
    } catch { copy.textContent = 'Press and hold the text to copy'; }
    setTimeout(() => { copy.textContent = said; }, 2000);
  });
}
