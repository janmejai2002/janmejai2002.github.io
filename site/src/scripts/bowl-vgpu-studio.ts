import { clock, effect, frameLoop, init, surface } from 'vgpu';
import bowlStudioShader from '../shaders/bowl-studio.wgsl';
import { getVgpuArbiter } from './vgpu-arbiter';

export interface BowlStudioState {
  angle: number;
  explode: number;
  dark: boolean;
  lightX: number;
  lightY: number;
}

/** Highest priority: the bowl studio is the hero, so it wins the single GPU slot. */
export const BOWL_STUDIO_PRIORITY = 100;

/**
 * Claims the shared WebGPU slot for the bowl's studio-light canvas. The GPU is
 * only initialised while the bowl is on screen, the tab is visible and nothing
 * more important holds the slot; everywhere else the CSS surface shows through.
 * Returns a disposer.
 */
export function mountBowlVgpuStudio(canvas: HTMLCanvasElement, getState: () => BowlStudioState): () => void {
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
        const initial = getState();
        const studio = effect(gpu, bowlStudioShader, {
          set: {
            params: {
              time: 0,
              angle: initial.angle,
              explode: initial.explode,
              dark: initial.dark ? 1 : 0,
              light: [initial.lightX, initial.lightY],
              texel: canvasSurface.texelSize,
            },
          },
        });
        unsubResize = canvasSurface.onResize(() => {
          studio.set({ params: { texel: canvasSurface.texelSize } });
        });
        const time = clock(gpu);
        const loop = frameLoop(gpu, (frame) => {
          const s = getState();
          studio.set({
            params: {
              time: time.time,
              angle: s.angle,
              explode: s.explode,
              dark: s.dark ? 1 : 0,
              light: [s.lightX, s.lightY],
            },
          });
          frame.pass(canvasSurface, studio);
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
    id: 'bowl-studio',
    priority: BOWL_STUDIO_PRIORITY,
    el: canvas.parentElement ?? canvas,
    start,
  });
  return () => unregister();
}
