/**
 * Tactile RK4 Second-Order Spring-Damper Physics.
 * Implements `m*x'' + c*x' + k*(x - target) = 0` from
 * `docs/canon/domain_g_tactile_acoustics_and_physics.md` with
 * damping ratios >= 0.85 so porcelain, ink, and crew elements settle
 * with dense ceramic weight and zero cartoonish bounce.
 */

export interface SpringState {
  x: number;
  v: number;
}

export interface SpringConfig {
  mass?: number;
  stiffness?: number;
  dampingRatio?: number;
}

export const CERAMIC_SPRING: Required<SpringConfig> = {
  mass: 1.0,
  stiffness: 220,
  dampingRatio: 0.9,
};

export const CREW_SPRING: Required<SpringConfig> = {
  mass: 1.2,
  stiffness: 185,
  dampingRatio: 0.89,
};

export const MAGNETIC_SPRING: Required<SpringConfig> = {
  mass: 0.8,
  stiffness: 280,
  dampingRatio: 0.92,
};

export function stepSpringRK4(
  state: SpringState,
  target: number,
  dtSec: number,
  cfg: SpringConfig = CERAMIC_SPRING
): SpringState {
  const m = cfg.mass ?? 1.0;
  const k = cfg.stiffness ?? 220;
  const zeta = Math.max(0.75, cfg.dampingRatio ?? 0.9);
  const c = 2 * zeta * Math.sqrt(k * m);
  const dt = Math.min(0.033, Math.max(0.001, dtSec));

  const accel = (x: number, v: number) => (-k * (x - target) - c * v) / m;

  const x1 = state.x;
  const v1 = state.v;
  const a1 = accel(x1, v1);

  const x2 = x1 + 0.5 * v1 * dt;
  const v2 = v1 + 0.5 * a1 * dt;
  const a2 = accel(x2, v2);

  const x3 = x1 + 0.5 * v2 * dt;
  const v3 = v1 + 0.5 * a2 * dt;
  const a3 = accel(x3, v3);

  const x4 = x1 + v3 * dt;
  const v4 = v1 + a3 * dt;
  const a4 = accel(x4, v4);

  const nextX = x1 + ((v1 + 2 * v2 + 2 * v3 + v4) * dt) / 6;
  const nextV = v1 + ((a1 + 2 * a2 + 2 * a3 + a4) * dt) / 6;

  if (Math.abs(nextX - target) < 0.0005 && Math.abs(nextV) < 0.0005) {
    return { x: target, v: 0 };
  }
  return { x: nextX, v: nextV };
}
