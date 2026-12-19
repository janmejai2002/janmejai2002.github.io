#!/usr/bin/env python3
"""
Build Janmejai's 5-variant custom Apple-Pencil handwriting alphabet
(site/src/data/janmejai-hand.ts) from Inkfree.ttf.

Each glyph stores:
  - advance: horizontal advance in 100-unit em space
  - variants: 5 distinct organic vector stroke sets (`StrokePt[][]` where
    each point is `[x, y, pressure]`), so repeated letters (`Yoooo.`, `AI`)
    never look identical and feed directly into `perfect-freehand`.
"""

from __future__ import annotations

import json
import math
from pathlib import Path
from typing import Dict, List, Optional, Tuple

import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import label
from skimage.morphology import skeletonize

FONT_PATH = r"C:\Windows\Fonts\Inkfree.ttf"
RENDER_FONT_SIZE = 160
NORM_SCALE = 100.0 / float(RENDER_FONT_SIZE)
OUTPUT_TS = Path(__file__).resolve().parent.parent / "src" / "data" / "janmejai-hand.ts"

CHARS = (
    "abcdefghijklmnopqrstuvwxyz"
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    "0123456789"
    ".,!?':&()-/"
)

NEIGHBORS_8 = [
    (-1, -1), (0, -1), (1, -1),
    (-1, 0),           (1, 0),
    (-1, 1),  (0, 1),  (1, 1),
]

Point2 = Tuple[float, float]
Point3 = Tuple[float, float, float]


def _dist(a: Point2, b: Point2) -> float:
    return math.hypot(a[0] - b[0], a[1] - b[1])


def _rdp(pts: List[Point2], eps: float) -> List[Point2]:
    if len(pts) <= 2:
        return pts
    keep = np.zeros(len(pts), dtype=bool)
    keep[0] = True
    keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        lo, hi = stack.pop()
        if hi <= lo + 1:
            continue
        ax, ay = pts[lo]
        bx, by = pts[hi]
        dx, dy = bx - ax, by - ay
        denom = math.hypot(dx, dy)
        best_d = -1.0
        best_i = -1
        for i in range(lo + 1, hi):
            px, py = pts[i]
            d = math.hypot(px - ax, py - ay) if denom < 1e-6 else abs(dy * px - dx * py + bx * ay - by * ax) / denom
            if d > best_d:
                best_d = d
                best_i = i
        if best_d > eps and best_i != -1:
            keep[best_i] = True
            stack.append((lo, best_i))
            stack.append((best_i, hi))
    return [pts[i] for i in range(len(pts)) if keep[i]]


def _build_adj(coords: List[Tuple[int, int]]) -> Dict[Tuple[int, int], List[Tuple[int, int]]]:
    s = set(coords)
    adj: Dict[Tuple[int, int], List[Tuple[int, int]]] = {}
    for y, x in coords:
        adj[(y, x)] = [(y + dy, x + dx) for dx, dy in NEIGHBORS_8 if (y + dy, x + dx) in s]
    return adj


def _prune_spurs(adj: Dict[Tuple[int, int], List[Tuple[int, int]]], max_len: int = 9) -> None:
    changed = True
    while changed:
        changed = False
        for ep in [p for p, nb in adj.items() if len(nb) == 1]:
            if ep not in adj or len(adj[ep]) != 1:
                continue
            path = [ep]
            curr = adj[ep][0]
            prev = ep
            hit_j = False
            while len(path) <= max_len:
                if curr not in adj:
                    break
                deg = len(adj[curr])
                if deg >= 3:
                    hit_j = True
                    break
                if deg == 1:
                    break
                nbrs = adj[curr]
                nxt = nbrs[0] if nbrs[1] == prev else nbrs[1]
                path.append(curr)
                prev, curr = curr, nxt
            if hit_j and len(path) <= max_len:
                for p in path:
                    for nb in list(adj.get(p, [])):
                        if nb in adj and p in adj[nb]:
                            adj[nb].remove(p)
                    adj.pop(p, None)
                changed = True


def _edge_key(a: Tuple[int, int], b: Tuple[int, int]) -> Tuple[Tuple[int, int], Tuple[int, int]]:
    return (a, b) if a <= b else (b, a)


def _trace_component(coords: List[Tuple[int, int]]) -> List[List[Tuple[int, int]]]:
    adj = _build_adj(coords)
    _prune_spurs(adj, max_len=9)
    if not adj:
        return []
    to_remove = []
    for p, nbrs in adj.items():
        py, px = p
        for q in nbrs:
            qy, qx = q
            if py != qy and px != qx:
                if ((py, qx) in adj[p] and (py, qx) in adj[q]) or ((qy, px) in adj[p] and (qy, px) in adj[q]):
                    to_remove.append(_edge_key(p, q))
    for a, b in set(to_remove):
        if a in adj and b in adj[a]:
            adj[a].remove(b)
        if b in adj and a in adj[b]:
            adj[b].remove(a)

    visited = set()
    all_edges = {_edge_key(p, q) for p, nbrs in adj.items() for q in nbrs}

    def unvis(node: Tuple[int, int]) -> List[Tuple[int, int]]:
        return [q for q in adj.get(node, []) if _edge_key(node, q) not in visited]

    def pick_next(prev: Optional[Tuple[int, int]], curr: Tuple[int, int], cands: List[Tuple[int, int]]) -> Tuple[int, int]:
        if len(cands) == 1 or prev is None:
            return min(cands, key=lambda q: (q[1] - curr[1]) * -0.4 + abs(q[0] - curr[0]) * 0.1)
        vy, vx = curr[0] - prev[0], curr[1] - prev[1]
        vn = math.hypot(vx, vy) or 1.0
        return max(
            cands,
            key=lambda q: ((vx * (q[1] - curr[1]) + vy * (q[0] - curr[0])) / (vn * (math.hypot(q[1] - curr[1], q[0] - curr[0]) or 1.0))),
        )

    def walk(start: Tuple[int, int]) -> List[Tuple[int, int]]:
        path = [start]
        prev = None
        curr = start
        while True:
            cands = unvis(curr)
            if not cands:
                break
            nxt = pick_next(prev, curr, cands)
            visited.add(_edge_key(curr, nxt))
            path.append(nxt)
            prev, curr = curr, nxt
        return path

    polylines: List[List[Tuple[int, int]]] = []
    for ep in sorted([p for p, nb in adj.items() if len(nb) == 1], key=lambda p: (p[1], p[0])):
        if unvis(ep):
            pl = walk(ep)
            if len(pl) >= 2:
                polylines.append(pl)

    while len(visited) < len(all_edges):
        rem = {n for a, b in all_edges - visited for n in (a, b)}
        start = min(rem, key=lambda p: (p[1], p[0]))
        pl = walk(start)
        if len(pl) >= 2:
            polylines.append(pl)
        else:
            break
    return polylines


def extract_base_glyph(ch: str, font: ImageFont.FreeTypeFont) -> Tuple[float, List[List[Point2]]]:
    dummy = Image.new("L", (16, 16), 0)
    dd = ImageDraw.Draw(dummy)
    adv_px = float(dd.textlength(ch, font=font))
    bbox = dd.textbbox((0, 0), ch, font=font)
    ascent, descent = font.getmetrics()

    pad = 44
    w = max(80, int(math.ceil(max(adv_px, bbox[2] - bbox[0]) + pad * 2)))
    h = int(math.ceil(ascent + descent + pad * 2))
    img = Image.new("L", (w, h), 0)
    ImageDraw.Draw(img).text((pad, pad), ch, fill=255, font=font)

    mask = np.array(img) > 110
    skel = skeletonize(mask)
    labeled, num = label(skel, structure=np.ones((3, 3), dtype=int))

    origin_x = float(pad)
    baseline_y = float(pad + ascent)

    items = []
    for cid in range(1, num + 1):
        cy, cx = np.where(labeled == cid)
        if len(cy) == 0:
            continue
        items.append((int(cx.min()), int(cy.min()), int(cx.max()), int(cy.max()), list(zip(cy.tolist(), cx.tolist()))))
    items.sort(key=lambda it: (it[0] // 8, it[1]))

    strokes: List[List[Point2]] = []
    for min_x, min_y, max_x, max_y, coords in items:
        if len(coords) <= 24 and max(max_x - min_x, max_y - min_y) <= 22:
            mx = (sum(p[1] for p in coords) / len(coords) - origin_x) * NORM_SCALE
            my = (sum(p[0] for p in coords) / len(coords) - baseline_y) * NORM_SCALE
            strokes.append([(round(mx, 1), round(my, 1)), (round(mx + 0.5, 1), round(my + 0.5, 1))])
            continue

        pls = _trace_component(coords)
        pls.sort(key=lambda pl: (min(p[1] for p in pl), min(p[0] for p in pl)))
        for pl in pls:
            pts = [((px - origin_x) * NORM_SCALE, (py - baseline_y) * NORM_SCALE) for py, px in pl]
            simp = _rdp(pts, 1.35)
            if len(simp) >= 2:
                strokes.append([(round(x, 1), round(y, 1)) for x, y in simp])

    advance = round(max(18.0, adv_px * NORM_SCALE), 1)
    return advance, strokes


def make_variant(
    base_strokes: List[List[Point2]],
    advance: float,
    v_idx: int,
    char_seed: int,
) -> List[List[Point3]]:
    """Create one of 5 natural Apple-Pencil variants with realistic downstroke pressure."""
    slants = [0.0, 0.032, -0.042, 0.018, -0.022]
    x_scales = [1.0, 0.98, 1.01, 0.99, 1.04]
    y_lifts = [0.0, -0.7, 0.8, -1.1, 0.6]
    p_biases = [0.0, 0.06, -0.04, 0.03, -0.02]

    slant = slants[v_idx]
    xs = x_scales[v_idx]
    yl = y_lifts[v_idx]
    pb = p_biases[v_idx]
    cx = advance * 0.5

    out: List[List[Point3]] = []
    for s_idx, pts in enumerate(base_strokes):
        n = len(pts)
        v_pts: List[Point3] = []
        is_dot = n == 2 and _dist(pts[0], pts[1]) < 1.5
        for i, (px, py) in enumerate(pts):
            t = i / max(1, n - 1)
            # Subtle 2-harmonic organic hand tremor unique to (char, variant, stroke)
            seed = char_seed * 0.37 + v_idx * 1.91 + s_idx * 0.73
            wx = 0.0 if is_dot else 0.9 * math.sin(t * 6.283 + seed) + 0.45 * math.cos(t * 11.4 + seed * 1.7)
            wy = 0.0 if is_dot else 0.75 * math.cos(t * 5.2 + seed * 1.3) + 0.35 * math.sin(t * 9.8 + seed)

            nx = cx + (px - cx) * xs - py * slant + wx
            ny = py + yl + wy

            # Apple Pencil pressure: heavier on downstrokes (dy > 0), tapered at entry/lift
            if is_dot:
                pres = 0.78
            else:
                prev_y = pts[max(0, i - 1)][1]
                next_y = pts[min(n - 1, i + 1)][1]
                dy = next_y - prev_y
                down = max(-0.18, min(0.22, dy * 0.022))
                taper = math.sin(t * math.pi) ** 0.42
                pres = max(0.18, min(0.95, 0.42 + 0.28 * taper + down + pb))

            v_pts.append([round(nx, 1), round(ny, 1), round(pres, 2)])  # type: ignore[arg-type]
        out.append(v_pts)
    return out


def main() -> None:
    font = ImageFont.truetype(FONT_PATH, RENDER_FONT_SIZE)
    glyphs: Dict[str, object] = {}
    for idx, ch in enumerate(CHARS):
        adv, base = extract_base_glyph(ch, font)
        variants = [make_variant(base, adv, v, idx + 1) for v in range(5)]
        glyphs[ch] = {"advance": adv, "variants": variants}

    header = """/**
 * Generated by site/scripts/build-janmejai-hand.py — do not hand-edit.
 * Janmejai's custom 5-variant Apple-Pencil brand alphabet (`[x, y, pressure][]`
 * in 100-unit baseline space) for `perfect-freehand`.
 */

export type HandPoint = [number, number, number]; // [x, y, pressure]

export interface HandGlyph {
  advance: number;
  variants: [HandPoint[][], HandPoint[][], HandPoint[][], HandPoint[][], HandPoint[][]];
}

export const JANMEJAI_HAND: Record<string, HandGlyph> = """
    payload = header + json.dumps(glyphs, separators=(",", ":")) + ";\n"
    OUTPUT_TS.write_text(payload, encoding="utf-8")
    print(f"Wrote {OUTPUT_TS} ({len(glyphs)} chars x 5 variants, {len(payload):,} bytes)")


if __name__ == "__main__":
    main()
