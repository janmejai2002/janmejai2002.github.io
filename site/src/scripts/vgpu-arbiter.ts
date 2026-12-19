/**
 * Single-slot WebGPU arbiter.
 *
 * Every decorative vgpu canvas on the site (bowl studio, glass dock rails,
 * ledger light-field, radiance plates) used to call `init()` on its own, so a
 * single page could hold five GPU devices and five live frame loops at once.
 * Now each canvas only *claims* the slot. The arbiter keeps the claims on
 * `globalThis` and lets AT MOST ONE of them run at any moment:
 *
 *  - the winner is the visible claim with the highest priority (ties go to the
 *    claim already running, then to the one with more of itself on screen);
 *  - a claim that scrolls out of view, a hidden tab, or a higher-priority claim
 *    entering the viewport stops the running one: its frame loop ends and its
 *    GPU device is disposed, so nothing idles in the background;
 *  - on touch / coarse-pointer / narrow screens, reduced motion, Save-Data, or
 *    low-memory / low-core devices no claim is ever registered, so the crisp CSS
 *    surfaces underneath stay in place (no canvas, no layout shift, no errors).
 *
 * Plain TypeScript with lazy global lookups so it can be unit-tested in Node.
 */

export interface VgpuClaim {
  /** Stable name, shown in diagnostics (`globalThis.__waibiVgpu`). */
  id: string;
  /** Higher wins the slot while both are on screen. */
  priority: number;
  /** Observed for visibility; must be an element that is laid out when shown. */
  el: Element;
  /**
   * Called when the claim gets the slot. Must start the GPU work and return a
   * stop function that synchronously (and idempotently) ends the frame loop and
   * disposes the device, even if `init()` is still pending.
   */
  start: () => () => void;
}

interface Entry {
  claim: VgpuClaim;
  visible: boolean;
  area: number;
  stop: (() => void) | null;
  io: IntersectionObserver | null;
}

export interface VgpuArbiter {
  /** Register a claim. Returns an unregister function (also stops it if running). */
  register(claim: VgpuClaim): () => void;
  /** Id of the claim currently running, or null. */
  activeId(): string | null;
  /** Number of claims currently running (always 0 or 1). */
  activeCount(): number;
  /** Re-run the election (visibility / media / hidden tab changed). */
  evaluate(): void;
  /** Stop whatever is running. */
  stopAll(): void;
}

const KEY = '__waibiVgpu';
const MAX_WIDTH = 820;

type Anyish = Record<string, any>;
const g = () => globalThis as unknown as Anyish;

const matches = (query: string): boolean => {
  try {
    return Boolean(g().matchMedia?.(query)?.matches);
  } catch {
    return false;
  }
};

/**
 * Can this device run the decorative WebGPU surfaces at all?
 * False means: do not register, keep the CSS fallback.
 */
export function vgpuSupported(): boolean {
  const nav = g().navigator as Anyish | undefined;
  if (!nav || !('gpu' in nav) || !nav.gpu) return false;
  if (matches('(prefers-reduced-motion: reduce)')) return false;
  if (matches('(pointer: coarse)') || matches('(hover: none)')) return false;
  const width = g().innerWidth;
  if (typeof width === 'number' && width <= MAX_WIDTH) return false;
  if (typeof nav.deviceMemory === 'number' && nav.deviceMemory < 4) return false;
  if (typeof nav.hardwareConcurrency === 'number' && nav.hardwareConcurrency < 4) return false;
  if (nav.connection && nav.connection.saveData) return false;
  return true;
}

export function createVgpuArbiter(): VgpuArbiter {
  const entries = new Set<Entry>();
  let active: Entry | null = null;
  let wired = false;

  const stopActive = () => {
    const e = active;
    if (!e) return;
    active = null;
    const stop = e.stop;
    e.stop = null;
    try {
      stop?.();
    } catch {
      /* a failing teardown must never take the page down */
    }
    publish();
  };

  const publish = () => {
    const slot = g()[KEY] as Anyish | undefined;
    if (!slot) return;
    slot.active = active ? active.claim.id : null;
    slot.activeCount = active ? 1 : 0;
    slot.claims = entries.size;
  };

  const better = (a: Entry, b: Entry) =>
    a.claim.priority !== b.claim.priority ? a.claim.priority > b.claim.priority : a.area > b.area;

  const evaluate = () => {
    const doc = g().document as Anyish | undefined;
    let winner: Entry | null = null;
    if (!(doc && doc.hidden) && vgpuSupported()) {
      for (const e of entries) {
        if (!e.visible) continue;
        if (!winner || better(e, winner)) winner = e;
      }
      // Stickiness: never swap on a pure tie, it would make the slot flap.
      if (winner && active && active.visible && winner !== active && winner.claim.priority === active.claim.priority) {
        winner = active;
      }
    }
    if (winner === active) return;
    stopActive();
    if (!winner) return;
    active = winner;
    try {
      winner.stop = winner.claim.start();
    } catch {
      active = null;
      winner.stop = null;
    }
    publish();
  };

  let resizeRaf = 0;
  const wire = () => {
    if (wired) return;
    wired = true;
    const doc = g().document as Document | undefined;
    const win = globalThis as unknown as Window;
    doc?.addEventListener?.('visibilitychange', evaluate);
    win.addEventListener?.('pagehide', stopAll);
    win.addEventListener?.('resize', () => {
      if (resizeRaf) return;
      const raf = g().requestAnimationFrame as ((cb: () => void) => number) | undefined;
      if (!raf) return evaluate();
      resizeRaf = raf(() => {
        resizeRaf = 0;
        evaluate();
      });
    });
    for (const q of ['(prefers-reduced-motion: reduce)', '(pointer: coarse)', '(hover: none)']) {
      try {
        g().matchMedia?.(q)?.addEventListener?.('change', evaluate);
      } catch {
        /* older engines */
      }
    }
  };

  function stopAll() {
    stopActive();
  }

  const register = (claim: VgpuClaim): (() => void) => {
    const IO = g().IntersectionObserver as typeof IntersectionObserver | undefined;
    if (!IO || !vgpuSupported()) return () => {};
    if (!g()[KEY]) g()[KEY] = { active: null, activeCount: 0, claims: 0 };
    wire();

    const entry: Entry = { claim, visible: false, area: 0, stop: null, io: null };
    entries.add(entry);
    entry.io = new IO(
      (list) => {
        const last = list[list.length - 1];
        if (!last) return;
        entry.visible = last.isIntersecting;
        entry.area = last.isIntersecting ? last.intersectionRect.width * last.intersectionRect.height : 0;
        evaluate();
      },
      { threshold: [0, 0.01, 0.1, 0.25, 0.5, 0.75, 1] }
    );
    entry.io.observe(claim.el);
    publish();

    return () => {
      if (!entries.has(entry)) return;
      entry.io?.disconnect();
      entry.io = null;
      if (active === entry) stopActive();
      entries.delete(entry);
      publish();
      evaluate();
    };
  };

  return {
    register,
    activeId: () => (active ? active.claim.id : null),
    activeCount: () => (active ? 1 : 0),
    evaluate,
    stopAll,
  };
}

/** The one arbiter for the whole page, shared through `globalThis`. */
export function getVgpuArbiter(): VgpuArbiter {
  const slot = g();
  if (!slot.__waibiVgpuArbiter) slot.__waibiVgpuArbiter = createVgpuArbiter();
  return slot.__waibiVgpuArbiter as VgpuArbiter;
}
