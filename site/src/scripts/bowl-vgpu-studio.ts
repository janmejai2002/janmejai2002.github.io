import { clock, effect, frameLoop, init, surface } from 'vgpu';
import bowlStudioShader from '../shaders/bowl-studio.wgsl';

export interface BowlStudioState {
  angle: number;
  explode: number;
  dark: boolean;
  lightX: number;
  lightY: number;
}

export async function mountBowlVgpuStudio(
  canvas: HTMLCanvasElement,
  getState: () => BowlStudioState
): Promise<{ dispose: () => void } | null> {
  if (typeof navigator === 'undefined' || !('gpu' in navigator)) return null;

  try {
    const gpu = await init();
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

    const unsubResize = canvasSurface.onResize(() => {
      studio.set({ params: { texel: canvasSurface.texelSize } });
    });

    const time = clock(gpu);
    const stopLoop = frameLoop(gpu, (frame) => {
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

    canvas.classList.add('is-active');

    return {
      dispose: () => {
        stopLoop.stop?.();
        unsubResize();
        gpu.dispose();
      },
    };
  } catch {
    return null;
  }
}
