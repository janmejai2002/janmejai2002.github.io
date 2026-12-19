/**
 * Master controller for janmejai.in V2.5:
 * 1. Arrival weaving via `<mask>` centerlines over `perfect-freehand` 5-variant ink
 * 2. Pointer ink wisp on pure #000000 glass + RK4 spring scroll camera
 * 3. Calm 3-chapter layout with expandable `You're in Business` fan-out
 * 4. Press-and-hold -> WebGL2 Prism Light Waves -> Real 3D WebGL Bowl assembly
 *    (exploded -> Tsugi gold mend -> Oops hammer strike -> real article SVG
 *    weaving + Question/Meta/TL;DR spotlight -> Crew intro -> Bowl closes ->
 *    light-woven 1-CTA header -> live rotating Bowl showcase yielding on touch).
 */

import Lenis from 'lenis';
import {
  V2_CHAPTER_NODES,
  V2_HOLD_BOX,
  V2_VIEW,
  type V2Action,
} from '../lib/v2-chapters';
import { CERAMIC_SPRING, stepSpringRK4, type SpringState } from '../lib/v2-physics';
import type { Bowl } from './bowl';
import { createV2Haptics, type V2Haptics } from './v2-haptics';
import { createMorphStage, type MorphStage } from './v2-morph-stage';

export interface V2SpotlightItem {
  slug: string;
  track: string;
  question: string;
  title: string;
  description: string;
  tldr: string[];
}

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

const HOLD_DURATION_MS = 2000;
const SEEN_KEY = 'waibi:v2-seen';

interface MaskStrokeRec {
  el: SVGPathElement;
  len: number;
  cumStart: number;
  cumEnd: number;
  isDot: boolean;
  dottedFired: boolean;
}

interface NodeRec {
  id: string;
  el: SVGGElement;
  hitEl: SVGRectElement | null;
  origin: [number, number];
  loose: { x: number; y: number; rot: number; scale: number };
  geo: { x: number; y: number; rot: number; scale: number };
  scrollStart: number;
  scrollEnd: number;
  geoStart: number;
  geoEnd: number;
  autoDraw: { start: number; end: number } | null;
  action: V2Action | null;
  strokes: MaskStrokeRec[];
  snapped: boolean;
  lastTransform: string;
}

function getMaxScroll(track: HTMLElement): number {
  return Math.max(1, track.offsetHeight - window.innerHeight);
}

function animateProgress(
  durationMs: number,
  onStep: (t: number) => void,
  aborted: () => boolean
): Promise<boolean> {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const frame = (now: number) => {
      if (aborted()) {
        resolve(false);
        return;
      }
      const p = clamp01((now - t0) / durationMs);
      onStep(p);
      if (p < 1) requestAnimationFrame(frame);
      else resolve(true);
    };
    requestAnimationFrame(frame);
  });
}

function applyActionToBlog(action: V2Action | null) {
  if (!action || action.kind === 'hold') return;
  requestAnimationFrame(() => {
    if (action.kind === 'track' || action.kind === 'business-hub') {
      const btn = document.querySelector<HTMLButtonElement>(`[data-door="${action.value}"]`);
      if (btn) {
        btn.click();
        document.getElementById('writing')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    const input = document.querySelector<HTMLInputElement>('[data-cs-in]');
    if (!input) return;
    document.getElementById('blog-start')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    input.focus({ preventScroll: true });
    if (action.kind === 'search' && action.value) {
      input.value = action.value;
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });
}

async function waitForBowl(timeoutMs = 2600): Promise<Bowl | null> {
  const win = window as unknown as { __waibiV2Bowl?: Bowl | null };
  if (win.__waibiV2Bowl) return win.__waibiV2Bowl;
  return new Promise((resolve) => {
    const timer = window.setTimeout(() => resolve(win.__waibiV2Bowl ?? null), timeoutMs);
    window.addEventListener(
      'waibi:bowl-ready',
      (e) => {
        clearTimeout(timer);
        resolve((e as CustomEvent<Bowl | null>).detail ?? win.__waibiV2Bowl ?? null);
      },
      { once: true }
    );
  });
}

export function mountV2Opening(): void {
  const track = document.querySelector<HTMLElement>('[data-v2-track]');
  const svg = document.querySelector<SVGSVGElement>('[data-v2-svg]');
  const nib = document.querySelector<SVGCircleElement>('[data-v2-nib]');
  const holdBtn = document.querySelector<HTMLButtonElement>('[data-v2-hold]');
  const scrollCue = document.querySelector<HTMLElement>('[data-v2-scroll-cue]');
  const progressBar = document.querySelector<HTMLElement>('[data-v2-progress-bar]');
  const muteBtn = document.querySelector<HTMLButtonElement>('[data-v2-mute]');
  const skipBtn = document.querySelector<HTMLButtonElement>('[data-v2-skip]');
  const bizFan = document.querySelector<HTMLElement>('[data-v2-biz-fan]');
  const wispPath = document.querySelector<SVGPathElement>('[data-v2-wisp-path]');

  const morphLayer = document.querySelector<HTMLElement>('[data-v2-morph-layer]');
  const morphSvg = document.querySelector<SVGSVGElement>('[data-v2-morph-svg]');

  if (!track || !svg || !holdBtn) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const haptics: V2Haptics = createV2Haptics();
  const root = document.documentElement;

  let active = root.classList.contains('v2-intro');
  let rafId = 0;
  let storyAborted = false;
  let inStory = false;
  let arrivalStartedAt = performance.now();
  let scrollSpring: SpringState = { x: 0, v: 0 };
  let lastFrameMs = performance.now();
  let userScrolled = false;
  let selectedAction: V2Action | null = null;
  let lastSelectedId = '';
  let bizFanOpen = false;
  let stopShowcase: (() => void) | null = null;
  let morphStage: MorphStage | null = null;

  // Smooth scroll only exists while the intro is live. It used to be created once and
  // its requestAnimationFrame loop ran (and hijacked the wheel) for the whole visit.
  let lenis: Lenis | null = null;
  let lenisRaf = 0;
  const startLenis = () => {
    if (reducedMotion || lenis) return;
    const instance = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis = instance;
    const tick = (t: number) => {
      if (lenis !== instance) return;
      instance.raf(t);
      lenisRaf = requestAnimationFrame(tick);
    };
    lenisRaf = requestAnimationFrame(tick);
  };
  const stopLenis = () => {
    cancelAnimationFrame(lenisRaf);
    lenisRaf = 0;
    lenis?.destroy();
    lenis = null;
  };
  if (active) startLenis();

  // The scroll range only changes when the viewport does: measure it off the frame
  // loop (one coalesced read per resize) instead of forcing layout every frame.
  const holdNode = svg.querySelector<SVGGElement>('[data-v2-node="c3-holdbox"]');
  let maxScroll = getMaxScroll(track);
  let maxRaf = 0;
  const refreshMax = () => {
    maxRaf = 0;
    maxScroll = getMaxScroll(track);
  };
  const queueMax = () => {
    if (!maxRaf) maxRaf = requestAnimationFrame(refreshMax);
  };
  if ('ResizeObserver' in window) new ResizeObserver(queueMax).observe(track);
  window.addEventListener('resize', queueMax, { passive: true });
  let lastWispD = '';

  // Pointer ink wisp trail
  const wispPts: { x: number; y: number; t: number }[] = [];
  window.addEventListener(
    'pointermove',
    (e) => {
      if (!active || inStory || !wispPath) return;
      wispPts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      if (wispPts.length > 18) wispPts.shift();
    },
    { passive: true }
  );

  // Cache sketch node DOM refs
  const nodeRecs: NodeRec[] = V2_CHAPTER_NODES.map((n) => {
    const el = svg.querySelector<SVGGElement>(`[data-v2-node="${n.id}"]`)!;
    const hitEl = svg.querySelector<SVGRectElement>(`[data-v2-hit="${n.id}"]`);
    const maskEls = [...svg.querySelectorAll<SVGPathElement>(`[data-v2-mask-stroke="${n.id}"]`)];
    const lens = maskEls.map((p) => Number(p.dataset.len) || p.getTotalLength() || 1);
    const totalLen = lens.reduce((acc, v) => acc + Math.max(v, 4), 0) || 1;

    let acc = 0;
    const strokes: MaskStrokeRec[] = maskEls.map((p, i) => {
      const len = lens[i];
      const w = Math.max(len, 4);
      const cumStart = acc / totalLen;
      acc += w;
      const cumEnd = acc / totalLen;
      p.style.strokeDasharray = `${len} ${len + 2}`;
      p.style.strokeDashoffset = String(len);
      return {
        el: p,
        len,
        cumStart,
        cumEnd,
        isDot: p.dataset.dot === '1',
        dottedFired: false,
      };
    });

    return {
      id: n.id,
      el,
      hitEl,
      origin: n.origin,
      loose: n.loosePose,
      geo: n.geoPose,
      scrollStart: n.scrollStart,
      scrollEnd: n.scrollEnd,
      geoStart: n.geoStart,
      geoEnd: n.geoEnd,
      autoDraw: n.autoDraw ?? null,
      action: n.action ?? null,
      strokes,
      snapped: false,
      lastTransform: '',
    };
  });

  // Spotlight binding for live rotating 3D Bowl Hero
  const spotlightBox = document.querySelector<HTMLElement>('[data-v2-spotlight]');
  const spotlightDataEl = document.querySelector<HTMLElement>('[data-v2-spotlights]');
  const spotlights: V2SpotlightItem[] = (() => {
    try {
      return JSON.parse(spotlightDataEl?.dataset.v2Spotlights || '[]');
    } catch {
      return [];
    }
  })();
  const spotlightMap = new Map(spotlights.map((s) => [s.slug, s]));
  const artCache = new Map<string, Promise<string | null>>();
  let spotlightIdx = 0;

  const stripMd = (raw: string) => {
    const cleaned = raw
      .replace(/^[-*]\s+/, '')
      .replace(/\[([^\]]+)\]\((?:[^()]+|\([^()]*\))*\)/g, '$1')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/\(\s*\)/g, '')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/\*(.*?)\*/g, '$1')
      .replace(/\s+/g, ' ')
      .trim();
    if (cleaned.length <= 130) return cleaned;
    return cleaned.slice(0, 129).replace(/\s+\S*$/, '') + '…';
  };

  const fetchArticleSvg = (slug: string) => {
    if (!artCache.has(slug)) {
      artCache.set(
        slug,
        fetch(`/bowl-art/${slug}.txt`)
          .then((r) => (r.ok ? r.text() : null))
          .catch(() => null)
      );
    }
    return artCache.get(slug)!;
  };

  const renderSpotlight = async (slug: string | null) => {
    if (!spotlightBox) return;
    let item = slug ? spotlightMap.get(slug) : spotlights[0];
    if (!item && slug) {
      const row = document.querySelector<HTMLElement>(`[data-q="${slug}"]`);
      if (row) {
        item = {
          slug,
          track: (row.dataset.meta || '').split(' · ')[0] || 'Applied AI',
          question: row.querySelector('.q__ask')?.textContent?.trim() || '',
          title: row.querySelector('.q__title')?.textContent?.trim() || '',
          description: row.dataset.d || '',
          tldr: [],
        };
      }
    }
    if (!item) item = spotlights[0];
    if (!item) return;

    const foundIdx = spotlights.findIndex((s) => s.slug === item!.slug);
    if (foundIdx >= 0) spotlightIdx = foundIdx;

    // Retrigger staggered weaving entrance
    spotlightBox.classList.remove('is-weaving');
    void spotlightBox.offsetWidth;
    spotlightBox.classList.add('is-weaving');

    const eyebrow = spotlightBox.querySelector<HTMLElement>('[data-sp-track]');
    const idxEl = spotlightBox.querySelector<HTMLElement>('[data-sp-idx]');
    const qEl = spotlightBox.querySelector<HTMLElement>('[data-sp-q]');
    const descEl = spotlightBox.querySelector<HTMLElement>('[data-sp-desc]');
    const tldrEl = spotlightBox.querySelector<HTMLElement>('[data-sp-tldr]');
    const goEl = spotlightBox.querySelector<HTMLAnchorElement>('[data-sp-go]');
    const svgWrap = spotlightBox.querySelector<HTMLElement>('[data-sp-svg]');

    if (eyebrow) eyebrow.textContent = item.track;
    if (idxEl && spotlights.length) {
      const cur = String(spotlightIdx + 1).padStart(2, '0');
      const tot = String(spotlights.length).padStart(2, '0');
      idxEl.textContent = `${cur} / ${tot}`;
    }
    if (qEl) qEl.textContent = stripMd(item.question);
    if (descEl) descEl.textContent = stripMd(item.description);
    if (goEl) goEl.href = `/blog/${item.slug}/`;
    if (tldrEl) {
      const bullets = item.tldr.slice(0, 1).map(stripMd).filter(Boolean);
      tldrEl.innerHTML = bullets.map((b) => `<li>${b}</li>`).join('');
      tldrEl.hidden = bullets.length === 0;
    }
    if (svgWrap) {
      const markup = await fetchArticleSvg(item.slug);
      if (markup) {
        svgWrap.classList.remove('is-assembled');
        svgWrap.innerHTML = `<svg class="v2-sp-svg" viewBox="0 0 1600 900" aria-hidden="true">${markup}</svg>`;
        void svgWrap.offsetWidth;
        requestAnimationFrame(() => {
          svgWrap.classList.add('is-assembled');
        });
      }
    }
  };

  if (spotlightBox && spotlights.length) {
    spotlightBox.querySelector('[data-sp-prev]')?.addEventListener('click', () => {
      spotlightIdx = (spotlightIdx - 1 + spotlights.length) % spotlights.length;
      void renderSpotlight(spotlights[spotlightIdx].slug);
    });
    spotlightBox.querySelector('[data-sp-next]')?.addEventListener('click', () => {
      spotlightIdx = (spotlightIdx + 1) % spotlights.length;
      void renderSpotlight(spotlights[spotlightIdx].slug);
    });
  }

  // Alive pointer sheen on lifted shard card
  const bowlCard = document.querySelector<HTMLElement>('[data-bowl-card]');
  bowlCard?.addEventListener('pointermove', (e) => {
    const r = bowlCard.getBoundingClientRect();
    if (!r.width || !r.height) return;
    bowlCard.style.setProperty('--mx', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
    bowlCard.style.setProperty('--my', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
  });

  const markSeen = () => {
    try {
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      // Ignore
    }
  };

  const beginLiveShowcase = (bowl: Bowl | null) => {
    if (spotlights.length) void renderSpotlight(spotlights[0].slug);
    if (!bowl || !bowl.startShowcase || !spotlights.length) return;
    stopShowcase?.();
    stopShowcase = bowl.startShowcase(
      spotlights.map((s) => s.slug),
      (slug) => {
        if (slug) void renderSpotlight(slug);
      }
    );
  };

  window.addEventListener('waibi:bowl-spotlight', (e) => {
    const slug = (e as CustomEvent<string>).detail;
    if (slug) void renderSpotlight(slug);
  });

  const weaveHeaderCTA = () => {
    const rect = document.querySelector<SVGRectElement>('.v2-cta__wire rect');
    if (!rect) return;
    rect.style.strokeDashoffset = '420';
    rect.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.22, 1, 0.36, 1)';
    requestAnimationFrame(() => {
      rect.style.strokeDashoffset = '0';
    });
  };

  const finishToBlog = (action: V2Action | null = null) => {
    storyAborted = true;
    inStory = false;
    active = false;
    isHolding = false;
    holdProgress = 0;
    haptics.holdStop();
    cancelAnimationFrame(rafId);
    stopLenis();
    morphStage?.dispose();
    morphStage = null;
    if (morphLayer) morphLayer.hidden = true;
    document.body.classList.remove('v2-story-active');
    markSeen();
    root.classList.remove('v2-intro');
    const resetTop = () => {
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    };
    resetTop();
    requestAnimationFrame(resetTop);
    window.dispatchEvent(new CustomEvent('waibi:v2-mount-bowl'));
    void waitForBowl(1800).then((bowl) => {
      bowl?.setCinematicState?.({ explode: 0, mendWave: -1 });
      beginLiveShowcase(bowl);
      weaveHeaderCTA();
    });
    applyActionToBlog(action);
  };

  // Also initialize showcase if user landed directly on the blog (`?intro=0` or return visit)
  if (!active) {
    void waitForBowl(2200).then((bowl) => beginLiveShowcase(bowl));
  }

  // Unlock audio + haptics on first gesture
  const unlockOnce = () => haptics.unlock();
  window.addEventListener('pointerdown', unlockOnce, { passive: true, once: true });
  window.addEventListener('keydown', unlockOnce, { passive: true, once: true });

  // Constellation clicks
  for (const n of nodeRecs) {
    if (!n.hitEl || !n.action || n.action.kind === 'hold') continue;
    const handlePick = () => {
      haptics.nodeSnap();
      if (n.action!.kind === 'business-hub') {
        bizFanOpen = !bizFanOpen;
        bizFan?.classList.toggle('on', bizFanOpen);
        selectedAction = n.action;
        for (const other of nodeRecs) {
          other.el.classList.toggle('is-selected', other.id === n.id);
        }
        if (lastSelectedId === n.id) {
          finishToBlog(n.action);
          return;
        }
        lastSelectedId = n.id;
        return;
      }
      // Single crisp click on a Chapter 2 branch leads straight to the site
      lastSelectedId = n.id;
      selectedAction = n.action;
      for (const other of nodeRecs) {
        other.el.classList.toggle('is-selected', other.id === n.id);
      }
      window.setTimeout(() => finishToBlog(n.action), 140);
    };
    n.hitEl.addEventListener('click', handlePick);
    n.hitEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handlePick();
      }
    });
  }

  // Business sub-pill picks
  bizFan?.addEventListener('click', (e) => {
    const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-v2-biz-pick]');
    if (!btn) return;
    haptics.nodeSnap();
    const kind = (btn.dataset.kind as 'track' | 'search') || 'search';
    const value = btn.dataset.v2BizPick || '';
    finishToBlog({ kind, value, label: btn.textContent?.trim() || 'Business' });
  });

  // Mute / Skip / Replay
  muteBtn?.addEventListener('click', () => {
    const next = !haptics.isMuted();
    haptics.setMuted(next);
    muteBtn.setAttribute('aria-pressed', String(next));
    muteBtn.textContent = next ? 'Sound off' : 'Sound on';
  });

  skipBtn?.addEventListener('click', () => {
    haptics.nodeSnap();
    finishToBlog(selectedAction);
  });

  const resetSketchState = () => {
    storyAborted = true;
    inStory = false;
    stopShowcase?.();
    stopShowcase = null;
    morphStage?.dispose();
    morphStage = null;
    arrivalStartedAt = performance.now();
    lastFrameMs = arrivalStartedAt;
    scrollSpring = { x: 0, v: 0 };
    userScrolled = false;
    isHolding = false;
    holdProgress = 0;
    selectedAction = null;
    lastSelectedId = '';
    bizFanOpen = false;
    bizFan?.classList.remove('on');
    if (morphLayer) morphLayer.hidden = true;
    holdBtn.style.setProperty('--hold-p', '0');
    holdBtn.classList.remove('holding', 'ready');
    const c3HoldNode = holdNode;
    if (c3HoldNode) c3HoldNode.style.opacity = '1';
    scrollCue?.classList.remove('hidden');

    for (const n of nodeRecs) {
      n.snapped = false;
      n.lastTransform = '';
      n.el.classList.remove('is-selected');
      for (const s of n.strokes) {
        s.dottedFired = false;
        s.el.style.strokeDashoffset = String(s.len);
      }
    }
    svg.setAttribute('viewBox', `0 0 ${V2_VIEW.width} ${V2_VIEW.height}`);
  };

  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement | null;
    if (!target?.closest('[data-v2-replay]')) return;
    e.preventDefault();
    haptics.nodeSnap();
    resetSketchState();
    root.classList.add('v2-intro');
    refreshMax();
    window.scrollTo({ top: 0, behavior: 'auto' });
    active = true;
    startLenis();
    startLoop();
  });

  // Hold button interactions
  let isHolding = false;
  let holdProgress = 0;
  let holdLastTick = 0;
  let holdPointerId: number | null = null;

  const beginHold = (pointerId: number | null) => {
    if (!active || inStory) return;
    if (pointerId !== null) {
      holdPointerId = pointerId;
      try {
        holdBtn.setPointerCapture(pointerId);
      } catch {
        // Ignore
      }
    }
    if (!isHolding) {
      isHolding = true;
      holdLastTick = performance.now();
      holdBtn.classList.add('holding');
      haptics.holdStart();
    }
  };

  const endHold = (pointerId: number | null) => {
    if (pointerId !== null && holdPointerId !== null && pointerId !== holdPointerId) return;
    holdPointerId = null;
    if (!isHolding) return;
    isHolding = false;
    holdBtn.classList.remove('holding');
    haptics.holdStop();
  };

  holdBtn.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    beginHold(e.pointerId);
  });
  holdBtn.addEventListener('pointerup', (e) => endHold(e.pointerId));
  holdBtn.addEventListener('pointercancel', (e) => endHold(e.pointerId));
  holdBtn.addEventListener('lostpointercapture', (e) => endHold(e.pointerId));
  holdBtn.addEventListener('contextmenu', (e) => e.preventDefault());
  holdBtn.addEventListener('keydown', (e) => {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (!e.repeat) beginHold(null);
    }
  });
  holdBtn.addEventListener('keyup', (e) => {
    if (e.key === ' ' || e.key === 'Enter') endHold(null);
  });

  // Main 60fps loop (RK4 spring scroll camera + mask-reveal 5-variant handwriting + pointer wisp)
  const frame = (now: number) => {
    if (!active || inStory) return;

    const dtSec = Math.min(0.033, Math.max(0.001, (now - lastFrameMs) / 1000));
    lastFrameMs = now;
    const elapsedSec = (now - arrivalStartedAt) / 1000;

    const rawScroll = clamp01(window.scrollY / maxScroll);
    if (rawScroll > 0.02) userScrolled = true;
    scrollSpring = stepSpringRK4(scrollSpring, rawScroll, dtSec, CERAMIC_SPRING);
    const smoothScroll = scrollSpring.x;

    const camY = smoothScroll * V2_VIEW.maxCamY;
    svg.setAttribute('viewBox', `0 ${camY.toFixed(1)} ${V2_VIEW.width} ${V2_VIEW.height}`);

    if (progressBar) progressBar.style.transform = `scaleY(${smoothScroll.toFixed(4)})`;
    scrollCue?.classList.toggle('hidden', userScrolled || smoothScroll > 0.04);

    // Position Business fan-out cleanly beneath "You're in Business"
    if (bizFan) {
      const fanTopPct = ((1668 - camY) / V2_VIEW.height) * 100;
      bizFan.style.top = `${fanTopPct.toFixed(2)}%`;
      if (smoothScroll < 0.25 || smoothScroll > 0.72) bizFan.classList.remove('on');
      else if (bizFanOpen) bizFan.classList.add('on');
    }

    // Update fleeting pointer ink wisp
    if (wispPath) {
      while (wispPts.length && now - wispPts[0].t > 380) wispPts.shift();
      const wispD =
        wispPts.length >= 2
          ? `M${wispPts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('L')}`
          : '';
      if (wispD !== lastWispD) {
        lastWispD = wispD;
        wispPath.setAttribute('d', wispD);
      }
    }

    let nibPos: { x: number; y: number } | null = null;

    for (const n of nodeRecs) {
      const gRaw = clamp01((smoothScroll - n.geoStart) / Math.max(0.001, n.geoEnd - n.geoStart));
      const gEase = easeOutCubic(gRaw);
      const tx = n.loose.x + (n.geo.x - n.loose.x) * gEase;
      const ty = n.loose.y + (n.geo.y - n.loose.y) * gEase;
      const rot = n.loose.rot + (n.geo.rot - n.loose.rot) * gEase;
      const sc = n.loose.scale + (n.geo.scale - n.loose.scale) * gEase;
      const [ox, oy] = n.origin;
      const tf = `translate(${tx.toFixed(1)} ${ty.toFixed(1)}) translate(${ox} ${oy}) rotate(${rot.toFixed(2)}) scale(${sc.toFixed(3)}) translate(${-ox} ${-oy})`;
      if (tf !== n.lastTransform) {
        n.el.setAttribute('transform', tf);
        n.lastTransform = tf;
      }

      if (gRaw >= 0.92 && !n.snapped && n.action && n.action.kind !== 'hold') {
        n.snapped = true;
        if (userScrolled) haptics.nodeSnap();
      }

      let nodeP = 0;
      const isAuto = Boolean(n.autoDraw);
      if (isAuto) {
        const ad = n.autoDraw!;
        const autoP = clamp01((elapsedSec - ad.start) / Math.max(0.01, ad.end - ad.start));
        const scrollP = clamp01((smoothScroll - n.scrollStart) / Math.max(0.01, n.scrollEnd - n.scrollStart));
        nodeP = userScrolled && smoothScroll > 0.06 ? Math.max(autoP, scrollP) : autoP;
      } else {
        nodeP = clamp01((smoothScroll - n.scrollStart) / Math.max(0.01, n.scrollEnd - n.scrollStart));
      }

      for (const s of n.strokes) {
        const localP = clamp01((nodeP - s.cumStart) / Math.max(0.001, s.cumEnd - s.cumStart));
        if (localP <= 0) {
          s.el.style.strokeDashoffset = String(s.len);
          continue;
        }
        const drawEase = s.isDot ? 1 : easeOutCubic(localP);
        s.el.style.strokeDashoffset = (s.len * (1 - drawEase)).toFixed(1);

        if (isAuto && !userScrolled && localP > 0 && localP < 0.99 && !s.isDot) {
          try {
            const pt = s.el.getPointAtLength(s.len * drawEase);
            nibPos = { x: pt.x + tx, y: pt.y + ty };
          } catch {
            // Ignore
          }
        }
        if (s.isDot && localP >= 0.5 && !s.dottedFired) {
          s.dottedFired = true;
          if (isAuto && elapsedSec < 3.4) haptics.penDot();
        }
      }
    }

    if (nib) {
      if (nibPos && elapsedSec < 3.2 && !userScrolled) {
        nib.setAttribute('cx', nibPos.x.toFixed(1));
        nib.setAttribute('cy', nibPos.y.toFixed(1));
        nib.classList.add('on');
      } else {
        nib.classList.remove('on');
      }
    }

    const c3HoldNode = holdNode;
    const holdTopPct = ((V2_HOLD_BOX.y - camY) / V2_VIEW.height) * 100;
    holdBtn.style.top = `${holdTopPct.toFixed(2)}%`;
    holdBtn.classList.toggle('ready', smoothScroll >= 0.85);

    const dt = Math.min(80, Math.max(0, now - holdLastTick));
    holdLastTick = now;
    if (isHolding) {
      holdProgress = clamp01(holdProgress + dt / HOLD_DURATION_MS);
      haptics.holdPulse(holdProgress);
    } else if (holdProgress > 0) {
      holdProgress = Math.max(0, holdProgress - dt * 0.0018);
    }
    holdBtn.style.setProperty('--hold-p', holdProgress.toFixed(4));
    c3HoldNode?.classList.toggle('is-inviting', smoothScroll >= 0.84 && !isHolding && holdProgress <= 0.01);
    c3HoldNode?.classList.toggle('is-charging', isHolding || holdProgress > 0.01);
    c3HoldNode?.style.setProperty('--hold-p', holdProgress.toFixed(4));

    // Button's own hand-drawn frame opens up and morphs via Flubber into 1 golden lightning streak
    if (c3HoldNode) {
      const boxOpacity = holdProgress > 0.12 ? Math.max(0, 1 - clamp01((holdProgress - 0.12) / 0.35)) : 1;
      c3HoldNode.style.opacity = boxOpacity.toFixed(3);
    }

    if (holdProgress > 0.02 && morphLayer && morphSvg) {
      if (!morphStage) {
        morphLayer.hidden = false;
        morphStage = createMorphStage(morphSvg);
      }
      morphStage.setHoldCharge(holdProgress);
    } else if (holdProgress <= 0.01 && morphStage && !inStory) {
      morphStage.dispose();
      morphStage = null;
      if (morphLayer) morphLayer.hidden = true;
    }

    if (holdProgress >= 1) {
      holdBtn.classList.remove('holding');
      isHolding = false;
      void runMorphAndBowlChoreography(selectedAction);
      return;
    }

    rafId = requestAnimationFrame(frame);
  };

  const startLoop = () => {
    cancelAnimationFrame(rafId);
    lastFrameMs = performance.now();
    holdLastTick = lastFrameMs;
    rafId = requestAnimationFrame(frame);
  };

  // =========================================================================
  // POST-HOLD CHOREOGRAPHY: Lightning Streak -> Bowl Wireframe -> 3D Bowl
  // =========================================================================
  const runMorphAndBowlChoreography = async (action: V2Action | null) => {
    inStory = true;
    storyAborted = false;
    haptics.holdComplete();
    markSeen();
    const aborted = () => storyAborted;

    if (morphLayer && morphSvg) {
      morphLayer.hidden = false;
      if (!morphStage) {
        morphStage = createMorphStage(morphSvg);
      }
      morphStage.setHoldCharge(1);
    }

    // Mount real homepage behind the morph layer so real 3D WebGL Bowl initializes cleanly
    document.body.classList.add('v2-story-active');
    root.classList.remove('v2-intro');
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    window.dispatchEvent(new CustomEvent('waibi:v2-mount-bowl'));

    const bowlPromise = waitForBowl(2400);

    const ok = morphStage
      ? await morphStage.playBowlConstruction(() => {
          void bowlPromise.then((bowl) => {
            if (aborted()) return;
            bowl?.setCinematicState?.({ explode: 0.45, mendWave: 0.25, angle: -25, tilt: 4 });
            if (spotlights.length) void renderSpotlight(spotlights[0].slug);
          });
        })
      : true;

    const bowl = await bowlPromise;
    if (aborted() || !ok) return;

    // Gently lock the 3D bowl closed as the golden construction lines dissolve
    await animateProgress(
      900,
      (p) => {
        const e = easeOutCubic(p);
        bowl?.setCinematicState?.({
          explode: Math.max(0, 0.45 * (1 - e)),
          mendWave: p < 0.85 ? 0.25 + p * 0.75 : -1,
          angle: -25 + e * 25,
          tilt: 4 * (1 - e),
        });
      },
      aborted
    );

    morphStage?.dispose();
    morphStage = null;
    if (morphLayer) morphLayer.hidden = true;
    document.body.classList.remove('v2-story-active');

    if (aborted()) return;
    haptics.goldMend();
    inStory = false;
    active = false;
    stopLenis();
    bowl?.setCinematicState?.({ explode: 0, mendWave: -1 });
    beginLiveShowcase(bowl);
    weaveHeaderCTA();
    applyActionToBlog(action);
  };

  if (active) {
    startLoop();
  }
}
