/**
 * GSAP + Flubber Organic SVG Morph Stage:
 * 1. During the 2-second hold, `Click & hold me`'s own hand-drawn frame
 *    smoothly morphs via `flubber.interpolate` into ONE luminous golden
 *    lightning streak arcing upward across the black void.
 * 2. Upon activation, 11 cohesive jagged golden lightning streaks branch out
 *    from that streak via a GSAP timeline to construct the 3D Kintsugi bowl
 *    rim, stoneware wall, foot, and Voronoi shard seams line by line.
 */

import gsap from 'gsap';
import { interpolate } from 'flubber';

const NS = 'http://www.w3.org/2000/svg';

// Exact rounded hand-drawn rectangle of `Click & hold me` in 1200x800 viewport space
const BOX_PATH =
  'M 418 554 C 510 548 690 548 782 554 C 796 556 800 574 800 600 C 800 626 796 644 782 646 C 690 652 510 652 418 646 C 404 644 400 626 400 600 C 400 574 404 556 418 554 Z';

// Razor-sharp jagged golden lightning ribbon arcing upward from (600, 608) to (600, 210)
const STREAK_PATH =
  'M 600 608 L 584 548 L 614 494 L 578 432 L 622 368 L 586 306 L 608 252 L 600 210 L 612 252 L 591 306 L 627 368 L 583 432 L 619 494 L 589 548 Z';

// 11 cohesive golden streaks branching out to construct the Kintsugi bowl
const BOWL_STREAKS: string[] = [
  // 1-2: Upper elliptical rim (left & right halves branching from center)
  'M 600 258 Q 445 256 328 326 Q 305 344 334 368',
  'M 600 258 Q 755 256 872 326 Q 895 344 866 368',
  // 3-4: Front rim lip completing the ellipse
  'M 334 368 Q 455 432 600 434',
  'M 866 368 Q 745 432 600 434',
  // 5-6: Curved stoneware bowl wall (left & right)
  'M 326 352 Q 354 478 492 530',
  'M 874 352 Q 846 478 708 530',
  // 7: Unglazed clay foot ring
  'M 492 530 Q 600 554 708 530',
  // 8-11: Internal Voronoi-style jagged kintsugi shard fractures
  'M 600 258 L 582 318 L 618 372 L 592 434 L 608 492 L 600 540',
  'M 438 286 L 478 338 L 448 396 L 496 456 L 492 530',
  'M 762 286 L 722 338 L 752 396 L 704 456 L 708 530',
  'M 364 388 L 456 382 L 538 416 L 600 372 L 686 408 L 836 388',
];

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export interface MorphStage {
  setHoldCharge(p: number): void;
  playBowlConstruction(onHalfway: () => void): Promise<boolean>;
  reset(): void;
  dispose(): void;
}

export function createMorphStage(svgEl: SVGSVGElement): MorphStage {
  const mainPath = svgEl.querySelector<SVGPathElement>('[data-v2-morph-main]');
  const bowlGroup = svgEl.querySelector<SVGGElement>('[data-v2-morph-bowl]');
  const morphFn = interpolate(BOX_PATH, STREAK_PATH, { maxSegmentLength: 8 });

  let tl: gsap.core.Timeline | null = null;
  let aborted = false;
  // Settles a pending playBowlConstruction() when the stage is reset or disposed,
  // so awaiting callers are released instead of hanging forever.
  let settle: ((ok: boolean) => void) | null = null;

  // getTotalLength() throws on an element that is not rendered (display:none layer).
  const lengthOf = (p: SVGPathElement): number => {
    try {
      return p.getTotalLength() || 1;
    } catch {
      return 1;
    }
  };

  const ensureBowlPaths = (): SVGPathElement[] => {
    if (!bowlGroup) return [];
    if (bowlGroup.children.length === 0) {
      for (const d of BOWL_STREAKS) {
        const p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d);
        p.setAttribute('class', 'v2-morph-streak');
        p.setAttribute('fill', 'none');
        bowlGroup.appendChild(p);
      }
    }
    return [...bowlGroup.querySelectorAll<SVGPathElement>('path')];
  };

  const reset = () => {
    aborted = true;
    tl?.kill();
    tl = null;
    settle?.(false);
    settle = null;
    gsap.killTweensOf(svgEl);
    if (mainPath) {
      gsap.killTweensOf(mainPath);
      mainPath.setAttribute('d', BOX_PATH);
      mainPath.style.opacity = '0';
      mainPath.style.stroke = 'var(--v2-cyan)';
      mainPath.style.fill = 'transparent';
    }
    for (const p of ensureBowlPaths()) {
      gsap.killTweensOf(p);
      const len = lengthOf(p);
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
      p.style.opacity = '0';
    }
    svgEl.style.opacity = '1';
  };

  reset();
  aborted = false;

  const setHoldCharge = (p: number) => {
    if (!mainPath) return;
    const clamped = Math.max(0, Math.min(1, p));
    const t = easeInOut(clamped);
    mainPath.setAttribute('d', morphFn(t));
    mainPath.style.opacity = Math.min(1, clamped * 2.8).toFixed(3);
    mainPath.style.stroke = clamped > 0.32 ? 'var(--v2-gold-hi)' : 'var(--v2-cyan)';
    mainPath.style.strokeWidth = (3.4 - clamped * 0.8).toFixed(2);
    mainPath.style.fill = clamped > 0.65 ? 'rgba(247, 227, 163, 0.38)' : 'transparent';
  };

  const playBowlConstruction = (onHalfway: () => void): Promise<boolean> => {
    aborted = false;
    tl?.kill();
    const streaks = ensureBowlPaths();
    for (const p of streaks) {
      const len = lengthOf(p);
      p.style.strokeDasharray = `${len}`;
      p.style.strokeDashoffset = `${len}`;
      p.style.opacity = '1';
    }

    return new Promise((resolve) => {
      settle = resolve;
      let halfwayCalled = false;
      tl = gsap.timeline({
        onComplete: () => {
          settle = null;
          if (!aborted) resolve(true);
        },
      });

      if (mainPath) {
        tl.to(
          mainPath,
          {
            opacity: 1,
            duration: 0.55,
            ease: 'power2.out',
          },
          0
        );
      }

      if (streaks.length) {
        tl.to(
          streaks,
          {
            strokeDashoffset: 0,
            duration: 1.15,
            stagger: 0.085,
            ease: 'power2.inOut',
          },
          0.45
        );
      }

      // Reveal real 3D WebGL Bowl behind the golden construction streaks
      tl.call(
        () => {
          if (!aborted && !halfwayCalled) {
            halfwayCalled = true;
            onHalfway();
          }
        },
        [],
        1.85
      );

      // Fuse the golden construction lines into the real 3D bowl
      if (mainPath) {
        tl.to(
          mainPath,
          {
            opacity: 0,
            duration: 0.65,
            ease: 'power2.out',
          },
          2.05
        );
      }

      tl.to(
        svgEl,
        {
          opacity: 0,
          duration: 0.95,
          ease: 'power2.out',
        },
        2.35
      );
    });
  };

  const dispose = () => {
    reset();
  };

  return { setHoldCharge, playBowlConstruction, reset, dispose };
}
