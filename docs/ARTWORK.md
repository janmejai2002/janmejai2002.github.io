# Artwork

Last changed: 24 December 2026, when the site moved to dots.

Each article has one drawing of its main idea, an SVG at `site/assets-src/art/<slug>.svg`.
Nobody sees that SVG. The build lays a grid of 160 × 90 dots over it and shows white dots on
black with one part in amber (`site/scripts/lib/dots.mjs`). From that one file come:

| What | Where |
|---|---|
| The living picture at the top of the article | `<Dots slug alt />`, moved by `site/src/scripts/dots.ts` |
| The still picture, for readers without motion or JavaScript | `/dots/<slug>.webp` |
| The small square in lists | `/dots/small/<slug>.webp` |
| The picture on the share card | `/og/<slug>.png` |

**How to draw one:** `gemini/skills/waibi-artwork/SKILL.md`. It is the same guide the scheduled
writer follows, with three examples beside it. In short: three to seven big plain shapes, lines at
least 8 thick on a grid of tens, one accent in one place, one honest break, no words.

**What the pipeline checks:** `liftArtworkSvg()` in `site/scripts/lib/prose.mjs`. A drawing must be
well-formed, use colour tokens and not hex, differ from every other drawing, have an `Alt:` line, and
contain nothing that runs, loads or links. If it fails, `fallback-art.mjs` draws a stock one, so no
article ships without a picture.

The colour tokens are still named after the older palette (`{{mizu}}`, `{{ochre}}` and so on). Every
accent becomes the same amber on the site. They stay so that the 267 older drawings keep working.

To see any drawing in dots, run the site and open `/dots/<slug>.webp`.
