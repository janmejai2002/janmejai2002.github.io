import { clock, effect, frameLoop, init, surface } from 'vgpu';
import glassDockShader from '../shaders/vgpu-glass-dock.wgsl';

export function mountVgpuGlassDock(dockEl: HTMLElement): () => void {
  if (typeof navigator === 'undefined' || !('gpu' in navigator)) return () => {};
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  const canvas = document.createElement('canvas');
  canvas.className = 'bowl__ctrl-gpu';
  canvas.setAttribute('aria-hidden', 'true');
  dockEl.prepend(canvas);

  let disposed = false;
  let visible = true;
  let stopFn: (() => void) | undefined;
  let unsubResize: (() => void) | undefined;
  let gpuDispose: (() => void) | undefined;

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries.some((e) => e.isIntersecting);
    },
    { threshold: 0.02 }
  );
  io.observe(dockEl);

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

  init()
    .then((gpu) => {
      if (disposed) {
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
        if (!visible) return;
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
      stopFn = loop.stop;
      canvas.classList.add('is-active');
    })
    .catch(() => {
      canvas.remove();
    });

  return () => {
    disposed = true;
    io.disconnect();
    dockEl.removeEventListener('pointermove', onMove);
    dockEl.removeEventListener('pointerleave', onLeave);
    stopFn?.();
    unsubResize?.();
    gpuDispose?.();
    canvas.remove();
  };
}

export function mountAllVgpuRails(): () => void {
  const cleanups: Array<() => void> = [];
  for (const el of document.querySelectorAll<HTMLElement>('[data-vgpu-rail]')) {
    cleanups.push(mountVgpuGlassDock(el));
  }
  return () => {
    for (const fn of cleanups) fn();
  };
}
