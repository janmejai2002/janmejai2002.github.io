// Build-time side of the dots: finds an article's drawing and hands back the
// two forms the page uses. The maths is in scripts/lib/dots.mjs.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import { dots, halve, small, toData, toSvg } from '../../scripts/lib/dots.mjs';

const DIR = join(process.cwd(), 'assets-src', 'art');
const fileOf = (slug: string) => join(DIR, `${slug}.svg`);
export const hasDots = (slug: string) => existsSync(fileOf(slug));

type Grid = { size: Uint8Array; accent: Uint8Array; cols: number; rows: number };
const kept = new Map<string, Promise<Grid>>();
const grid = (slug: string) => {
  let g = kept.get(slug);
  if (!g) kept.set(slug, (g = dots(readFileSync(fileOf(slug), 'utf8')) as Promise<Grid>));
  return g;
};

/** One pixel a dot, as a data URI, for the page to bring to life. */
export const dotData = async (slug: string) => {
  const g = await grid(slug);
  return { src: (await toData(g)) as string, cols: g.cols, rows: g.rows };
};

/** The still picture: what a crawler, a feed or a reader without scripts gets. */
export const dotStill = async (slug: string) =>
  sharp(Buffer.from(toSvg(await grid(slug), {}, 9)))
    .resize(1280, 720, { fit: 'contain', background: '#000' })
    .webp({ quality: 80, effort: 3 })
    .toBuffer();

/** The square one beside a question in a list. */
export const dotSmall = async (slug: string) =>
  sharp(Buffer.from(toSvg(small(await grid(slug)), {}, 12))).resize(288, 288).webp({ quality: 82 }).toBuffer();

/** The grid itself, for the share cards. */
export const dotGrid = async (slug: string, big = false) => (big ? (halve(await grid(slug)) as Grid) : grid(slug));
