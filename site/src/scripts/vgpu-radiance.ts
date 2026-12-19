import { clock, effect, frameLoop, init, surface } from 'vgpu';
import radianceShader from '../shaders/vgpu-radiance.wgsl';

export function mountVgpuRadiance(
  container: HTMLElement,
  accentRgb: [number, number, number] = [0.32, 0.72, 0.78]
): () => void {
  if (typeof navigator === 'undefined' || !('gpu' in navigator)) return () => {};
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};

  const canvas = document.createElement('canvas');
  canvas.className = 'vgpu-radiance-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.prepend(canvas);

  let disposed = false;
  let visible = true;
  let stopFn: (() => void) | undefined;
  let unsubResize: (() => void) | undefined;
  let gpuDispose: (() => void) | undefined;

  let targetX = 0.72;
  let targetY = 0.34;
  let curX = 0.72;
  let curY = 0.34;

  const onMove = (e: PointerEvent) => {
    const r = container.getBoundingClientRect();
    if (!r.width || !r.height) return;
    targetX = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    targetY = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
  };
  container.addEventListener('pointermove', onMove, { passive: true });

  const io = new IntersectionObserver(
    (entries) => {
      visible = entries.some((e) => e.isIntersecting);
    },
    { threshold: 0.02 }
  );
  io.observe(container);

  init()
    .then((gpu) => {
      if (disposed) {
        gpu.dispose();
        return;
      }
      gpuDispose = () => gpu.dispose();
      const canvasSurface = surface(gpu, canvas, { dpr: [1, 1.5] });
      const fx = effect(gpu, radianceShader, {
        set: {
          params: {
            time: 0,
            intensity: 0.85,
            pointer: [curX, curY],
            texel: canvasSurface.texelSize,
            accent: accentRgb,
            pad: 0,
          },
        },
      });

      unsubResize = canvasSurface.onResize(() => {
        fx.set({ params: { texel: canvasSurface.texelSize } });
      });

      const time = clock(gpu);
      const loop = frameLoop(gpu, (frame) => {
        if (!visible) return;
        curX += (targetX - curX) * 0.06;
        curY += (targetY - curY) * 0.06;
        fx.set({
          params: {
            time: time.time,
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
    container.removeEventListener('pointermove', onMove);
    stopFn?.();
    unsubResize?.();
    gpuDispose?.();
    canvas.remove();
  };
}

export function mountAllVgpuRadiance(): () => void {
  const cleanups: Array<() => void> = [];
  for (const el of document.querySelectorAll<HTMLElement>('[data-vgpu-radiance]')) {
    const raw = el.dataset.vgpuAccent;
    let rgb: [number, number, number] = [0.32, 0.72, 0.78];
    if (raw === 'ochre') rgb = [0.86, 0.67, 0.29];
    else if (raw === 'plum') rgb = [0.71, 0.49, 0.82];
    else if (raw === 'moss') rgb = [0.51, 0.74, 0.56];
    else if (raw === 'hanko') rgb = [0.86, 0.44, 0.36];
    cleanups.push(mountVgpuRadiance(el, rgb));
  }
  return () => {
    for (const fn of cleanups) fn();
  };
}
