# The look of janmejai.in

One look from the first screen to the last article: **dots on black for pictures,
ink on white for reading.** It began on the personal page (`/me/`), where one set of
white dots builds every scene. The blog tells its pictures the same way.

Last changed: 24 December 2026. Built in `site/src/styles/look-c.css` (the kit),
`site/src/styles/global.css` (the tokens) and `site/scripts/lib/dots.mjs` (the dots).

## The rules

1. **Two voices.** Fraunces, weight 400, for headings and nothing else. Inter for everything
   you read or press, at 400 or 600. A monospace face appears only inside code.
   The heading font is one fixed cut (`src/styles/fraunces.css`): Safari's engine drew the adjustable
   one far too heavy. Check new pages in WebKit as well as Chromium.
2. **One set of sizes.** Use `--t-small`, `--t-body`, `--t-lead`, `--t-h4`, `--t-h3`, `--t-h2`,
   `--t-h1`. Nothing is smaller than `--t-small` (15px). No capitals-only labels, no letterspacing.
3. **Black, white, and one amber.** `--spark` is a mark: a dot, an underline, the accent in a
   drawing. Never text on white, never a button, never a background.
4. **Pictures are dots on black.** `<Dots slug alt />` for a big one, `/dots/small/<slug>.webp` in a list.
   Both are made from the article's own SVG at build time. Nobody draws dots by hand.
5. **Lines, not boxes.** Lists are divided by a hairline, sections by space. A row of dots
   (`--dotline`) where a new section starts. No cards, shadows, gradients, pills with colours, or torn edges.
6. **Motion once.** The dots gather when a picture comes into view and move out of the way of a finger.
   Nothing else moves by itself, except on `/me/`: when nobody has touched the page for four seconds,
   the picture comes loose at its edges and gathers again. With reduced motion, the still picture is shown.
7. **Phone first.** 390px wide is the real design. Everything pressable is 44px tall or more.

## The parts

| Class or component | What it is |
|---|---|
| `.lc-page`, `.lc-page__h1`, `.lc-page__dek` | A page's frame, its one heading, its one sentence |
| `.lc-sec`, `.lc-sec__head` | A section and its heading row |
| `.lc-h2`, `.lc-h3`, `.lc-p`, `.lc-k` | Headings, text and the small grey line outside an article |
| `.prose` | Anything long enough to read: headings, lists, tables, code, quotes |
| `.lc-night` | A black band across the page |
| `.lc-fig` | A big number |
| `.lc-btn`, `.lc-chips`, `.lc-link` | Buttons, a row of them, an underlined link |
| `<QList posts />` | A list of articles |
| `<Dots slug alt />` | An article's drawing, alive |

`scripts/check-design.mjs` fails the build on any colour or typeface that is not a token.
