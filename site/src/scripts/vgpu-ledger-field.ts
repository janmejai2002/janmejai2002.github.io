import { clock, effect, frameLoop, init, surface } from 'vgpu';
import ledgerFieldShader from '../shaders/vgpu-ledger-field.wgsl';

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

  // 1. Organic scroll-reveal entrance (opt-in via .will-reveal so no-JS/SSR stays visible)
  let revealIo: IntersectionObserver | null = null;
  if (!reduced && 'IntersectionObserver' in window) {
    cards.forEach((c) => c.classList.add('will-reveal'));
    revealIo = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            revealIo?.unobserve(e.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    cards.forEach((c) => revealIo?.observe(c));
  }

  // 2. Per-card pointer spotlight + subtle 3D ceramic tilt on desktop
  const cleanups: Array<() => void> = [];
  let targetX = 0.5;
  let targetY = 0.25;
  let targetActive = 0;
  let targetRgb: [number, number, number] = [0.87, 0.71, 0.40];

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

  if (finePointer && !reduced) {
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

  // 3. WebGPU ambient ceramic light-field behind .shelf
  let disposed = false;
  let visible = true;
  let stopFn: (() => void) | undefined;
  let unsubResize: (() => void) | undefined;
  let gpuDispose: (() => void) | undefined;
  let canvas: HTMLCanvasElement | null = null;
  let shelfIo: IntersectionObserver | null = null;

  if (!reduced && typeof navigator !== 'undefined' && 'gpu' in navigator) {
    canvas = document.createElement('canvas');
    canvas.className = 'shelf__gpu';
    canvas.setAttribute('aria-hidden', 'true');
    shelf.prepend(canvas);

    shelfIo = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.02 }
    );
    shelfIo.observe(shelf);

    let curX = targetX;
    let curY = targetY;
    let curActive = 0;
    let curRgb: [number, number, number] = [...targetRgb];

    init()
      .then((gpu) => {
        if (disposed || !canvas) {
          gpu.dispose();
          return;
        }
        gpuDispose = () => gpu.dispose();
        const canvasSurface = surface(gpu, canvas, { dpr: [1, 1.5] });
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
          if (!visible) return;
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
        stopFn = loop.stop;
        canvas.classList.add('is-active');
      })
      .catch(() => {
        canvas?.remove();
      });
  }

  return () => {
    disposed = true;
    revealIo?.disconnect();
    shelfIo?.disconnect();
    for (const fn of cleanups) fn();
    stopFn?.();
    unsubResize?.();
    gpuDispose?.();
    canvas?.remove();
  };
}
