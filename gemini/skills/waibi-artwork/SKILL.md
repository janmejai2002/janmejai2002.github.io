---
name: waibi-artwork
description: How to draw the picture for an article on janmejai.in — the 1600×900 SVG in the "## Artwork SVG" section, which the site turns into dots. Use whenever a draft needs its Artwork brief and Artwork SVG. tokens.md has the allowed colour tokens; the three .svg.txt files are real drawings.
---

# Artwork for janmejai.in

Each article has one drawing of its main idea. **The site never shows your SVG as it is.** It lays a grid of 160 × 90 dots over it, one dot every 10 units, and shows white dots on black, with your one accent colour in amber. The dots fly together when a reader scrolls to it. The same drawing also becomes a small square in lists and the picture on share cards.

So draw for dots: **a few big, plain shapes that a stranger could name from across a room.**

## What works in dots

- **Three to seven large shapes.** Bars, blocks, rings, a curve, a gate, a stack, a path that splits. One clear subject, not a dashboard.
- **Nothing important under 40 units.** A shape 10 units wide is one dot. Small ticks, thin grids and tiny circles turn to dust.
- **Lines 8 to 16 units thick** (`stroke-width="8"` or more). Put coordinates on multiples of 10 so each line lands on one row of dots.
- **Filled shapes beat outlines** for the thing that matters. Leave at least 30 units of empty space between shapes.
- **Fill the frame.** The subject should span most of the 1600 width and at least 600 of the 900 height. No border around the picture.
- **One accent, in one place.** It is the point of the article: the bar that is too tall, the gap, the path that wins. It also decides where the small square crops, so keep it together, not scattered.
- **One honest break.** Something in the drawing is missing, offset or broken, and that is what the article is about.

## The contract (checked by code; a broken SVG is replaced by a stock drawing)

1. `viewBox="0 0 1600 900" width="1600" height="900" role="img"`, with `<title>` and `<desc>`.
2. First shape: `<rect width="1600" height="900" fill="{{paper}}"/>`.
3. Colours ONLY as tokens from `tokens.md`: `{{paper}}`, `{{ink}}`, `{{border}}` and the track's accent. No hex, no `rgb()`, no named colours.
4. Only these elements: `rect`, `circle`, `ellipse`, `line`, `polyline`, `polygon`, `path`, `g`, `title`, `desc`. No text, gradients, filters, images, scripts, links or styles.
   If a task prompt still asks for a "grain filter overlay", ignore that part: the site no longer uses it.
5. **No blank lines anywhere inside the SVG.**
6. Draw this article's idea. The system rejects geometry copied from another article, and the examples show the style, not shapes to reuse.
7. An `Alt:` line directly above the code block: one plain sentence saying what is drawn. Call the accent "amber".

## Write the brief first

```
## Artwork brief
- Argument in one sentence: the idea as a picture ("cache hits collapse when the prefix shifts")
- Geometry: the three to seven shapes, and where they sit
- Accent: <track accent token name>, on the one shape that is the point
- Deliberate imperfection: what is broken or missing, and what it means
```

Then draw exactly that, and check it against this list: Could I name it from across a room? Does it fill the frame? Is the accent in one place? Is every line at least 8 thick?
