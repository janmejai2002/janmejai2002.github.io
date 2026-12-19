import { clock, effect, frameLoop, init, surface } from 'vgpu';
import glassDockShader from '../shaders/vgpu-glass-dock.wgsl';
import { getVgpuArbiter, vgpuSupported } from './vgpu-arbiter';

/** Below the bowl studio and the ledger light-field, above the radiance plates. */
export const GLASS_DOCK_PRIORITY = 60;
export const RAIL_PRIORITY = 40;

let dockSeq = 0;

export function mountVgpuGlassDock(dockEl: HTMLElement, priority = GLASS_DOCK_PRIORITY): () => void {
  // Touch, reduced motion, small / weak devices, Save-Data: keep the CSS surface, add nothing.
  if (!vgpuSupported()) return () => {};

  const canvas = document.createElement('canvas');
  canvas.className = 'bowl__ctrl-gpu';
  canvas.setAttribute('aria-hidden', 'true');
  dockEl.prepend(canvas);

  let targetX = 0.5;
  let targetY = 0.5;
  let curX = 0.5;
  let curY = 0.5;
  let targetHover = 0;
  let curHover = 0;

  const isDark = () =>
    document.documentElement.dataset.theme === 'dark' ||
    (!document.documentElement.dataset.theme && window.matchMedia('(prefers-color-scheme: dark)').matches);

  const onMove = (e: PointerEvent) => {
    const r = dockEl.getBoundingClientRect();
    if (!r.width || !r.height) return;
    targetX = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    targetY = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    targetHover = 1;
  };
  const onLeave = () => {
    targetHover = 0;
  };
  dockEl.addEventListener('pointermove', onMove, { passive: true });
  dockEl.addEventListener('pointerleave', onLeave, { passive: true });

  let unregister: () => void = () => {};

  const start = (): (() => void) => {
    let dead = false;
    let stopLoop: (() => void) | undefined;
    let unsubResize: (() => void) | undefined;
    let gpuDispose: (() => void) | undefined;
    const teardown = () => {
      dead = true;
      canvas.classList.remove('is-active');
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
        const canvasSurface = surface(gpu, canvas, { dpr: [1, 2] });
        const fx = effect(gpu, glassDockShader, {
          set: {
            params: {
              time: 0,
              dark: isDark() ? 1 : 0,
              hover: 0,
              pad: 0,
              pointer: [0.5, 0.5],
              texel: canvasSurface.texelSize,
            },
          },
        });
        unsubResize = canvasSurface.onResize(() => {
          fx.set({ params: { texel: canvasSurface.texelSize } });
        });
        const time = clock(gpu);
        const loop = frameLoop(gpu, (frame) => {
          curX += (targetX - curX) * 0.14;
          curY += (targetY - curY) * 0.14;
          curHover += (targetHover - curHover) * 0.12;
          fx.set({
            params: {
              time: time.time,
              dark: isDark() ? 1 : 0,
              hover: curHover,
              pointer: [curX, curY],
            },
          });
          frame.pass(canvasSurface, fx);
        });
        stopLoop = () => loop.stop();
        canvas.classList.add('is-active');
      })
      .catch(() => {
        // No usable adapter: drop the claim for good and leave the CSS surface.
        teardown();
        queueMicrotask(() => unregister());
      });

    return teardown;
  };

  unregister = getVgpuArbiter().register({
    id: `glass-dock-${++dockSeq}`,
    priority,
    el: dockEl,
    start,
  });

  return () => {
    unregister();
    dockEl.removeEventListener('pointermove', onMove);
    dockEl.removeEventListener('pointerleave', onLeave);
    canvas.remove();
  };
}

export function mountAllVgpuRails(): () => void {
  const cleanups: Array<() => void> = [];
  for (const el of document.querySelectorAll<HTMLElement>('[data-vgpu-rail]')) {
    cleanups.push(mountVgpuGlassDock(el, RAIL_PRIORITY));
  }
  return () => {
    for (const fn of cleanups) fn();
  };
}
