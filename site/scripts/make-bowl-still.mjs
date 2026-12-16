/**
 * Photographs the 3D bowl for components/Bowl.astro, once per theme, with the
 * background left clear. Run it after the bowl's look changes, or now and then
 * as articles are added (a still a few pieces behind is fine).
 *
 *   npm run dev            (in another terminal)
 *   node scripts/make-bowl-still.mjs [http://localhost:4321]
 *
 * Needs Playwright, which is not a dependency of the site: install it globally
 * and set NODE_PATH to the global node_modules.
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const { chromium } = createRequire(import.meta.url)('playwright');
const base = process.argv[2] ?? 'http://localhost:4321';
const W = 660;
const H = Math.round((W * 172) / 220);

const browser = await chromium.launch();
try {
  for (const theme of ['light', 'dark']) {
    // Reduced motion keeps the bowl from nudging itself mid-photograph.
    const page = await browser.newPage({
      viewport: { width: 1280, height: 900 },
      deviceScaleFactor: 2,
      colorScheme: theme,
      reducedMotion: 'reduce',
    });
    await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
    await page.addStyleTag({
      content: `
        html, body { background: none !important; }
        body * { visibility: hidden !important; }
        .bowl__body { position: fixed !important; left: 0; top: 0; width: ${W}px !important; height: ${H}px !important; z-index: 9999; }
        .bowl__3d { visibility: visible !important; opacity: 1 !important; transition: none !important; }`,
    });
    await page.waitForSelector('.bowl.live3d', { state: 'attached', timeout: 90_000 });
    await page.waitForTimeout(1500);
    const png = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: W, height: H } });
    const file = fileURLToPath(new URL(`../public/bowl-still-${theme}.webp`, import.meta.url));
    const { size } = await sharp(png).webp({ quality: 82, alphaQuality: 90 }).toFile(file);
    console.log(`${file} ${(size / 1024).toFixed(0)} KB`);
    await page.close();
  }
} finally {
  await browser.close();
}
