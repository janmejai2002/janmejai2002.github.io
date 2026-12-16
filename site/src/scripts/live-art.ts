/**
 * How pictures arrive here. An article's drawing is not faded in as an image:
 * its marks come in as hot gold, find their places and cool to their own
 * colours. Any `<svg data-art="slug">` on any page gets this, from the same
 * files the archive bowl uses (/bowl-art/<slug>.txt, built from lib/art.ts), so
 * a new article's art works everywhere without being told to.
 */
const cache = new Map<string, Promise<string>>();
const stillTimers = new WeakMap<SVGSVGElement, number>();
const fetchArt = (slug: string) => {
  let p = cache.get(slug);
  if (!p) {
    p = fetch(`/bowl-art/${slug}.txt`).then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.text();
    });
    cache.set(slug, p);
  }
  return p;
};

export async function drawArt(svg: SVGSVGElement, slug = svg.dataset.art ?? '') {
  svg.dataset.art = slug;
  const prev = stillTimers.get(svg);
  if (prev) {
    clearTimeout(prev);
    stillTimers.delete(svg);
  }
  svg.classList.remove('is-drawn', 'is-still', 'is-missing');
  try {
    const markup = await fetchArt(slug);
    if (svg.dataset.art !== slug) return; // another piece was asked for meanwhile
    svg.innerHTML = markup;
    svg.classList.add('is-drawn');
    // Wait past the slowest mark's cooling animation (--d * 0.6 + 450ms + 900ms).
    let maxDelay = 1200;
    for (const p of svg.querySelectorAll<SVGGElement>('.p')) {
      const d = parseFloat(p.style.getPropertyValue('--d'));
      if (d > maxDelay) maxDelay = d;
    }
    const settleMs = Math.round(maxDelay * 0.6 + 1420);
    const id = window.setTimeout(() => {
      stillTimers.delete(svg);
      if (svg.dataset.art === slug) svg.classList.add('is-still');
    }, settleMs);
    stillTimers.set(svg, id);
  } catch {
    svg.classList.add('is-missing');
  }
}

export function mountLiveArt(scope: ParentNode = document) {
  const arts = [...scope.querySelectorAll<SVGSVGElement>('svg[data-art]:not(.is-drawn)')].filter((s) => s.dataset.art);
  if (!arts.length) return;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue;
        io.unobserve(e.target);
        void drawArt(e.target as SVGSVGElement);
      }
    },
    { rootMargin: '0px 0px -6% 0px' }
  );
  arts.forEach((a) => io.observe(a));
}
