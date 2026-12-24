/**
 * Share cards: the 1200x630 picture a link opens into on LinkedIn, X, WhatsApp
 * and the rest. Black, one sentence in the heading face, and the page's own dots.
 *
 * Satori sets the type (as outlined paths, so it looks the same on any machine)
 * and sharp draws the dots under it.
 */
import satori from 'satori';
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { dotGrid, hasDots } from './dots';
import { toSvg } from '../../scripts/lib/dots.mjs';

export const W = 1200;
export const H = 630;
const PAD = 64;
const INK = '#FFFFFF', SOFT = '#B8B8B8', SPARK = '#F5A300';

const ROOT = process.cwd();
let fonts: Parameters<typeof satori>[1]['fonts'] | undefined;
const loadFonts = () =>
  (fonts ??= [
    { name: 'Fraunces', data: readFileSync(join(ROOT, 'assets-src', 'fonts', 'fraunces-72.ttf')), weight: 400, style: 'normal' },
    { name: 'Inter', data: readFileSync(join(ROOT, 'node_modules', '@fontsource', 'inter', 'files', 'inter-latin-400-normal.woff')), weight: 400, style: 'normal' },
    { name: 'Inter', data: readFileSync(join(ROOT, 'node_modules', '@fontsource', 'inter', 'files', 'inter-latin-600-normal.woff')), weight: 600, style: 'normal' },
  ]);

type Node = { type: string; props: Record<string, unknown> } | string | null | false | undefined;
const h = (type: string, style: Record<string, unknown>, ...children: Node[]): Node => ({
  type,
  props: { style: { display: 'flex', ...style }, children: children.filter((c) => c !== null && c !== false && c !== undefined) },
});

/** The biggest size at which the sentence still fits its column. */
const sizeFor = (text: string, wide: boolean) => {
  const steps: [number, number][] = wide ? [[40, 104], [70, 84], [110, 68]] : [[36, 84], [60, 70], [85, 60], [110, 53]];
  return steps.find(([max]) => text.length <= max)?.[1] ?? 47;
};

/** One dot for each real thing, the ones that matter in amber. */
export type Field = boolean[];
function field(lit: Field, w: number, hgt: number) {
  const n = lit.length, cols = Math.max(1, Math.ceil(Math.sqrt((n * w) / hgt))), rows = Math.ceil(n / cols);
  const k = Math.min(w / cols, hgt / rows, 58), ox = (w - cols * k) / 2, oy = (hgt - rows * k) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hgt}">${lit
    .map((on, i) => `<circle cx="${(ox + ((i % cols) + 0.5) * k).toFixed(1)}" cy="${(oy + (Math.floor(i / cols) + 0.5) * k).toFixed(1)}" r="${(k * (on ? 0.4 : 0.3)).toFixed(1)}" fill="${on ? SPARK : INK}"/>`)
    .join('')}</svg>`;
}

const BOX = { left: 660, top: 60, width: 500, height: 440 };
async function picture(slug?: string, lit?: Field) {
  if (slug && hasDots(slug)) {
    return sharp(Buffer.from(toSvg(await dotGrid(slug, true), {}, 14)))
      .resize(BOX.width, BOX.height, { fit: 'contain', background: '#000' }).png().toBuffer();
  }
  return lit?.length ? sharp(Buffer.from(field(lit, BOX.width, BOX.height))).png().toBuffer() : undefined;
}

export interface Card {
  /** The one sentence. */
  title: string;
  /** The small line above the name: where this page belongs. */
  label?: string;
  slug?: string;
  field?: Field;
}

export async function card(c: Card) {
  const pic = await picture(c.slug, c.field), size = sizeFor(c.title, !pic);
  const text = await satori(
    h('div', { width: W - 2 * PAD, height: H - 2 * PAD + 14, margin: `${PAD - 6}px ${PAD}px`, flexDirection: 'column', justifyContent: 'space-between' },
      h('div', { width: pic ? 590 : W - 2 * PAD, fontFamily: 'Fraunces', fontSize: size, lineHeight: 1.08, letterSpacing: -size * 0.02, color: INK }, c.title),
      h('div', { alignItems: 'center', justifyContent: 'space-between', width: W - 2 * PAD, fontFamily: 'Inter', fontSize: 30, color: INK },
        h('div', { alignItems: 'center', fontWeight: 600 }, 'janmejai.in', h('div', { width: 12, height: 12, marginLeft: 8, marginTop: 10, borderRadius: 6, background: SPARK })),
        c.label && h('div', { fontWeight: 400, fontSize: 26, color: SOFT }, c.label)
      )
    ) as never,
    { width: W, height: H, fonts: loadFonts() }
  );
  return sharp({ create: { width: W, height: H, channels: 3, background: '#000' } })
    .composite([...(pic ? [{ input: pic, left: BOX.left, top: BOX.top }] : []), { input: Buffer.from(text), left: 0, top: 0 }])
    // Few colours, so every card stays far under WhatsApp's 300 KB limit.
    .png({ palette: true, quality: 90, effort: 4, compressionLevel: 9 })
    .toBuffer();
}

export const png = (buf: Buffer) => new Response(new Uint8Array(buf), { headers: { 'Content-Type': 'image/png' } });
