/**
 * The archive bowl, as the page and the crew know it. There is one bowl: the one
 * built from its pieces in 3D (scripts/bowl-3d.ts). Where it cannot run, the
 * still of it in components/Bowl.astro simply stays, and this returns null.
 */
import { createBowl3d } from './bowl-3d';

export type BowlMode = 'time' | 'domain';

export interface PieceInfo {
  ask: string;
  title: string;
  track: string;
  meta: string;
  href: string;
  read: boolean;
  /** The crew member on this piece. */
  who?: string;
}

export interface BowlOptions {
  root: HTMLElement;
  reduced: boolean;
  info(slug: string): PieceInfo | null;
  /** Highlight a piece (and its row) while the reader explores. */
  preview(slug: string): void;
  /** The pieces the reader can currently move between, in list order. */
  order(): string[];
  isDark(): boolean;
}

type Events = {
  open: [slug: string];
  close: [slug: string];
  pick: [];
  another: [slug: string];
  ghost: [];
  mode: [mode: BowlMode];
  domain: [track: string];
  broken: [broken: boolean];
  /** Released mid-spin, in degrees per second (signed). */
  flick: [velocity: number];
  /** Every frame the bowl turns, by `delta` degrees. */
  spin: [angle: number, delta: number];
  /** The reader took hold of the bowl and started turning it. */
  grab: [];
};

export interface Bowl {
  readonly angle: number;
  readonly opened: string | null;
  readonly dragging: boolean;
  readonly mode: BowlMode;
  readonly domain: string;
  readonly broken: boolean;
  /** The piece arrow keys move from. */
  selected: string | null;
  /** Turn so the piece sits at angle `at` in the bowl (degrees, 0 = right, -90 = far side). */
  turnTo(slug: string, opts?: { at?: number; spins?: number; ms?: number; inertia?: boolean }): Promise<void>;
  /** Potter's-wheel spin with ceramic inertia, bringing the piece to the front and opening its card. */
  spinPick(slug: string): Promise<void>;
  setMode(mode: BowlMode): void;
  setDomain(track: string): void;
  setBroken(broken: boolean): void;
  open(slug: string, opts?: { focus?: boolean; mode?: 'hover' | 'pinned' }): void;
  close(): void;
  shard(slug: string): SVGElement | undefined;
  /** A point on the rim in stage pixels, with the lean of someone standing there. */
  rim(deg: number): { x: number; y: number; tilt: number };
  /** A small turn there and back, to show a first-time reader that it moves. */
  nudge(): Promise<void>;
  /** Direct frame-accurate cinematic state for V2 assembly choreography. */
  setCinematicState?(opts: { explode?: number; mendWave?: number; angle?: number; tilt?: number; domainMix?: number }): void;
  /** Gentle auto-rotation & spotlight loop that yields immediately on any user touch/drag/click. */
  startShowcase?(slugs: string[], onSpotlight: (slug: string | null) => void): () => void;
  on<K extends keyof Events>(ev: K, fn: (...a: Events[K]) => void): void;
}

export const createBowl = (o: BowlOptions): Bowl | null => createBowl3d(o);
