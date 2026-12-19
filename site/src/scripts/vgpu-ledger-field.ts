import { clock, effect, frameLoop, init, surface } from 'vgpu';
import ledgerFieldShader from '../shaders/vgpu-ledger-field.wgsl';
import { getVgpuArbiter, vgpuSupported } from './vgpu-arbiter';

/** Second to the bowl studio: the ledger wall is the next most important surface. */
export const LEDGER_FIELD_PRIORITY = 50;

const TRACK_RGB: Record<string, [number, number, number]> = {
  technical: [0.31, 0.80, 0.85],
  business: [0.87, 0.71, 0.40],
  basics: [0.71, 0.58, 0.74],
  'case-studies': [0.61, 0.73, 0.56],
  talks: [0.91, 0.48, 0.39],
};

export function mountVgpuLedgerField(): () => void {
  const shelf = document.querySelector<HTMLElement>('#writing .shelf');
  if (!shelf) return () => {};

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const cards = [...shelf.querySelectorAll<HTMLElement>('.q')];

  // 1. Organic scroll-reveal entrance (opt-in via .will-reveal so no-JS/SSR stays visible).
  //    Only cards still below the fold are hidden: hiding what is already on screen
  //    made the first cards blink out and back in on every cold load.
  let revealIo: IntersectionObserver | null = null;
  if (!reduced && 'IntersectionObserver' in window) {
    const fold = window.innerHeight || 800;
    const below = cards.filter((c) => c.getBoundingClientRect().top > fold);
    if (below.length) {
      revealIo = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting || e.boundingClientRect.top < 0) {
              e.target.classList.add('is-in');
              revealIo?.unobserve(e.target);
            }
          }
        },
        { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
      );
      for (const c of below) {
        c.classList.add('will-reveal');
        revealIo.observe(c);
      }
    }
  }

  // 2. Per-card pointer spotlight + subtle 3D ceramic tilt (fine pointers only)
  const cleanups: Array<() => void> = [];
  let targetX = 0.5;
  let targetY = 0.25;
  let targetActive = 0;
  let targetRgb: [number, number, number] = [0.87, 0.71, 0.40];

  if (finePointer && !reduced) {
    const onShelfMove = (e: PointerEvent) => {
      const r = shelf.getBoundingClientRect();
      if (!r.width || !r.height) return;
      targetX = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      targetY = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      targetActive = 1;
    };
    const onShelfLeave = () => {
      targetActive = 0;
    };
    shelf.addEventListener('pointermove', onShelfMove, { passive: true });
    shelf.addEventListener('pointerleave', onShelfLeave, { passive: true });
    cleanups.push(() => {
      shelf.removeEventListener('pointermove', onShelfMove);
      shelf.removeEventListener('pointerleave', onShelfLeave);
    });

    for (const card of cards) {
      const onMove = (e: PointerEvent) => {
        const r = card.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
        const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        card.style.setProperty('--rx', `${((0.5 - py) * 3.2).toFixed(2)}deg`);
        card.style.setProperty('--ry', `${((px - 0.5) * 3.6).toFixed(2)}deg`);
        const tr = card.dataset.track ?? 'business';
        targetRgb = TRACK_RGB[tr] ?? targetRgb;
      };
      const onLeave = () => {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      };
      card.addEventListener('pointermove', onMove, { passive: true });
      card.addEventListener('pointerleave', onLeave, { passive: true });
      cleanups.push(() => {
        card.removeEventListener('pointermove', onMove);
        card.removeEventListener('pointerleave', onLeave);
      });
    }
  }

  // 3. WebGPU ambient ceramic light-field behind .shelf, through the single-slot arbiter.
  //    Ineligible devices (touch, narrow, reduced motion, low-end, Save-Data) get no canvas.
  let canvas: HTMLCanvasElement | null = null;
  let unregister: () => void = () => {};

  if (vgpuSupported()) {
    const gpuCanvas = document.createElement('canvas');
    canvas = gpuCanvas;
    gpuCanvas.className = 'shelf__gpu';
    gpuCanvas.setAttribute('aria-hidden', 'true');
    shelf.prepend(gpuCanvas);

    let curX = targetX;
    let curY = targetY;
    let curActive = 0;
    let curRgb: [number, number, number] = [...targetRgb];

    const start = (): (() => void) => {
      let dead = false;
      let stopLoop: (() => void) | undefined;
      let unsubResize: (() => void) | undefined;
      let gpuDispose: (() => void) | undefined;
      const teardown = () => {
        dead = true;
        gpuCanvas.classList.remove('is-active');
        stopLoop?.();
        unsubResize?.();
        gpuDispose?.();
        stopLoop = unsubResize = gpuDispose = undefined;
      };

      init()
        .then((gpu) => {
          if (dead) {
            gpu.dispose();
            return;
          }
          gpuDispose = () => gpu.dispose();
          const canvasSurface = surface(gpu, gpuCanvas, { dpr: [1, 1.5] });
          const fx = effect(gpu, ledgerFieldShader, {
            set: {
              params: {
                time: 0,
                engage: 0,
                pointer: [curX, curY],
                texel: canvasSurface.texelSize,
                pad0: [0, 0],
                accent: curRgb,
                pad1: 0,
              },
            },
          });
          unsubResize = canvasSurface.onResize(() => {
            fx.set({ params: { texel: canvasSurface.texelSize } });
          });
          const time = clock(gpu);
          const loop = frameLoop(gpu, (frame) => {
            curX += (targetX - curX) * 0.08;
            curY += (targetY - curY) * 0.08;
            curActive += (targetActive - curActive) * 0.08;
            curRgb = [
              curRgb[0] + (targetRgb[0] - curRgb[0]) * 0.08,
              curRgb[1] + (targetRgb[1] - curRgb[1]) * 0.08,
              curRgb[2] + (targetRgb[2] - curRgb[2]) * 0.08,
            ];
            fx.set({
              params: {
                time: time.time,
                engage: curActive,
                pointer: [curX, curY],
                accent: curRgb,
              },
            });
            frame.pass(canvasSurface, fx);
          });
          stopLoop = () => loop.stop();
          gpuCanvas.classList.add('is-active');
        })
        .catch(() => {
          // No usable adapter: drop the claim for good and leave the CSS surface.
          teardown();
          queueMicrotask(() => unregister());
        });

      return teardown;
    };

    unregister = getVgpuArbiter().register({
      id: 'ledger-field',
      priority: LEDGER_FIELD_PRIORITY,
      el: shelf,
      start,
    });
  }

  return () => {
    revealIo?.disconnect();
    for (const fn of cleanups) fn();
    unregister();
    canvas?.remove();
  };
}
