#!/usr/bin/env python3
"""
Generate true single-stroke Apple-Pencil SVG handwriting & 4-beat spatial canvas
data for janmejai.in V2 (site/src/data/v2-sketch.ts).

Extracts skeletonized centerlines from Windows' Inkfree.ttf, preserves tiny
isolated components (periods, i-dots, exclamation dots, smiley eyes), prunes
short skeletonization spurs, traces continuous human-order paths with minimal
turn angle at junctions, simplifies with Ramer-Douglas-Peucker, and emits
smooth Catmull-Rom cubic Bezier SVG paths plus organic parametric boxes,
ovals, underlines, arrows, bangs, and smiley strokes.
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
RENDER_FONT_SIZE = 150
OUTPUT_TS = (
    Path(__file__).resolve().parent.parent / "src" / "data" / "v2-sketch.ts"
)

Point = Tuple[float, float]
Stroke = Dict[str, object]

NEIGHBORS_8 = [
    (-1, -1), (0, -1), (1, -1),
    (-1, 0),           (1, 0),
    (-1, 1),  (0, 1),  (1, 1),
]


def _dist(a: Point, b: Point) -> float:
    return math.hypot(a[0] - b[0], a[1] - b[1])


def _rdp(pts: List[Point], eps: float) -> List[Point]:
    if len(pts) <= 2:
        return pts
    # Iterative RDP to avoid recursion limit on long loops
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
            if denom < 1e-6:
                d = math.hypot(px - ax, py - ay)
            else:
                d = abs(dy * px - dx * py + bx * ay - by * ax) / denom
            if d > best_d:
                best_d = d
                best_i = i
        if best_d > eps and best_i != -1:
            keep[best_i] = True
            stack.append((lo, best_i))
            stack.append((best_i, hi))
    return [pts[i] for i in range(len(pts)) if keep[i]]


def _catmull_rom_to_svg(pts: List[Point], closed: bool = False) -> Tuple[str, float]:
    if len(pts) == 1:
        x, y = pts[0]
        return f"M{x:.1f} {y:.1f}l0.6 0.6", 1.2
    if len(pts) == 2:
        x0, y0 = pts[0]
        x1, y1 = pts[1]
        length = max(1.0, _dist(pts[0], pts[1]))
        return f"M{x0:.1f} {y0:.1f}L{x1:.1f} {y1:.1f}", round(length, 1)

    total_len = 0.0
    for i in range(len(pts) - 1):
        total_len += _dist(pts[i], pts[i + 1])
    if closed:
        total_len += _dist(pts[-1], pts[0])

    n = len(pts)
    def get_p(idx: int) -> Point:
        if closed:
            return pts[idx % n]
        if idx < 0:
            return (2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1])
        if idx >= n:
            return (2 * pts[-1][0] - pts[-2][0], 2 * pts[-1][1] - pts[-2][1])
        return pts[idx]

    seg_count = n if closed else n - 1
    parts = [f"M{pts[0][0]:.1f} {pts[0][1]:.1f}"]
    tension = 1.0 / 6.0
    for i in range(seg_count):
        p0 = get_p(i - 1)
        p1 = get_p(i)
        p2 = get_p(i + 1)
        p3 = get_p(i + 2)
        c1x = p1[0] + (p2[0] - p0[0]) * tension
        c1y = p1[1] + (p2[1] - p0[1]) * tension
        c2x = p2[0] - (p3[0] - p1[0]) * tension
        c2y = p2[1] - (p3[1] - p1[1]) * tension
        parts.append(f"C{c1x:.1f} {c1y:.1f} {c2x:.1f} {c2y:.1f} {p2[0]:.1f} {p2[1]:.1f}")
    return "".join(parts), round(max(1.2, total_len), 1)


def _polyline_length(pts: List[Point]) -> float:
    return sum(_dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1))


def _build_adj(coords: List[Tuple[int, int]]) -> Dict[Tuple[int, int], List[Tuple[int, int]]]:
    s = set(coords)
    adj: Dict[Tuple[int, int], List[Tuple[int, int]]] = {}
    for y, x in coords:
        nbrs = []
        for dx, dy in NEIGHBORS_8:
            ny, nx = y + dy, x + dx
            if (ny, nx) in s:
                nbrs.append((ny, nx))
        adj[(y, x)] = nbrs
    return adj


def _prune_spurs(adj: Dict[Tuple[int, int], List[Tuple[int, int]]], max_len: int = 9) -> None:
    """Iteratively prune dead-end spur branches shorter than max_len attached to a junction."""
    changed = True
    while changed:
        changed = False
        endpoints = [p for p, nbrs in adj.items() if len(nbrs) == 1]
        for ep in endpoints:
            if ep not in adj or len(adj[ep]) != 1:
                continue
            path = [ep]
            curr = adj[ep][0]
            prev = ep
            hit_junction = False
            while len(path) <= max_len:
                if curr not in adj:
                    break
                deg = len(adj[curr])
                if deg >= 3:
                    hit_junction = True
                    break
                if deg == 1:
                    break
                nbrs = adj[curr]
                nxt = nbrs[0] if nbrs[1] == prev else nbrs[1]
                path.append(curr)
                prev, curr = curr, nxt
            if hit_junction and len(path) <= max_len:
                # Remove path pixels, keeping junction `curr`
                for p in path:
                    for nb in list(adj.get(p, [])):
                        if nb in adj and p in adj[nb]:
                            adj[nb].remove(p)
                    adj.pop(p, None)
                changed = True


def _edge_key(a: Tuple[int, int], b: Tuple[int, int]) -> Tuple[Tuple[int, int], Tuple[int, int]]:
    return (a, b) if a <= b else (b, a)


def _trace_component(coords: List[Tuple[int, int]]) -> List[List[Tuple[int, int]]]:
    """Trace a skeleton component into continuous human-order polylines."""
    adj = _build_adj(coords)
    _prune_spurs(adj, max_len=9)

    if not adj:
        return []

    # Avoid double-crossing tiny diagonal triangles on 8-connected skeletons:
    # remove diagonal edges that are bridged by two orthogonal edges.
    to_remove = []
    for p, nbrs in adj.items():
        py, px = p
        for q in nbrs:
            qy, qx = q
            if py != qy and px != qx:
                if (py, qx) in adj[p] and (py, qx) in adj[q]:
                    to_remove.append(_edge_key(p, q))
                elif (qy, px) in adj[p] and (qy, px) in adj[q]:
                    to_remove.append(_edge_key(p, q))
    for a, b in set(to_remove):
        if a in adj and b in adj[a]:
            adj[a].remove(b)
        if b in adj and a in adj[b]:
            adj[b].remove(a)

    visited_edges = set()
    all_edges = set()
    for p, nbrs in adj.items():
        for q in nbrs:
            all_edges.add(_edge_key(p, q))

    def unvisited_nbrs(node: Tuple[int, int]) -> List[Tuple[int, int]]:
        return [q for q in adj.get(node, []) if _edge_key(node, q) not in visited_edges]

    def pick_next(prev: Optional[Tuple[int, int]], curr: Tuple[int, int], cands: List[Tuple[int, int]]) -> Tuple[int, int]:
        if len(cands) == 1 or prev is None:
            # Prefer moving left-to-right slightly downward (natural hand flow)
            return min(cands, key=lambda q: (q[1] - curr[1]) * -0.4 + abs(q[0] - curr[0]) * 0.1)
        vy = curr[0] - prev[0]
        vx = curr[1] - prev[1]
        vnorm = math.hypot(vx, vy) or 1.0
        def score(q: Tuple[int, int]) -> float:
            wy = q[0] - curr[0]
            wx = q[1] - curr[1]
            wnorm = math.hypot(wx, wy) or 1.0
            dot = (vx * wx + vy * wy) / (vnorm * wnorm)
            return dot
        return max(cands, key=score)

    def walk_from(start: Tuple[int, int]) -> List[Tuple[int, int]]:
        path = [start]
        prev = None
        curr = start
        while True:
            cands = unvisited_nbrs(curr)
            if not cands:
                break
            nxt = pick_next(prev, curr, cands)
            visited_edges.add(_edge_key(curr, nxt))
            path.append(nxt)
            prev, curr = curr, nxt
        return path

    polylines: List[List[Tuple[int, int]]] = []

    # 1. Start from true endpoints (degree 1), ordered top-left -> bottom-right
    endpoints = sorted(
        [p for p, nbrs in adj.items() if len(nbrs) == 1],
        key=lambda p: (p[1], p[0]),
    )
    for ep in endpoints:
        if unvisited_nbrs(ep):
            pl = walk_from(ep)
            if len(pl) >= 2:
                polylines.append(pl)

    # 2. Remaining edges (closed loops like 'o' or internal branches at junctions)
    while len(visited_edges) < len(all_edges):
        rem_nodes = set()
        for a, b in all_edges - visited_edges:
            rem_nodes.add(a)
            rem_nodes.add(b)
        start = min(rem_nodes, key=lambda p: (p[1], p[0]))
        pl = walk_from(start)
        if len(pl) >= 2:
            polylines.append(pl)
        else:
            break

    return polylines


def text_to_strokes(
    text: str,
    x: float,
    y_baseline: float,
    target_height: float,
    font_size: int = RENDER_FONT_SIZE,
    width: Optional[float] = None,
    align: str = "left",
    extra_tracking: int = 0,
    eps: float = 1.4,
    return_bounds: bool = False,
):
    """
    Render text in Inkfree.ttf, skeletonize, trace single-stroke paths,
    and position with baseline at y_baseline.
    Scale is strictly mapped so font_size pixels -> target_height units.
    """
    font = ImageFont.truetype(FONT_PATH, font_size)
    # Measure text bounding box accurately
    dummy = Image.new("L", (16, 16), 0)
    dd = ImageDraw.Draw(dummy)
    bbox = dd.textbbox((0, 0), text, font=font)
    ascent, descent = font.getmetrics()

    pad = 40
    if extra_tracking > 0:
        char_widths = [dd.textlength(ch, font=font) for ch in text]
        text_w = sum(char_widths) + extra_tracking * max(0, len(text) - 1)
    else:
        text_w = max(1, bbox[2] - bbox[0])

    img_w = int(math.ceil(text_w + pad * 2))
    img_h = int(math.ceil(ascent + descent + pad * 2))
    img = Image.new("L", (img_w, img_h), 0)
    draw = ImageDraw.Draw(img)

    origin_y = pad
    if extra_tracking > 0:
        cx = float(pad)
        for ch in text:
            draw.text((cx, origin_y), ch, fill=255, font=font)
            cx += dd.textlength(ch, font=font) + extra_tracking
    else:
        draw.text((pad - bbox[0], origin_y), text, fill=255, font=font)

    baseline_px = origin_y + ascent
    mask = np.array(img) > 110
    skel = skeletonize(mask)

    scale = target_height / float(font_size)
    # Compute rendered ink horizontal bounds in canvas-scaled units
    ys_all, xs_all = np.where(mask)
    if len(xs_all) == 0:
        return ([], (x, y_baseline, x, y_baseline)) if return_bounds else []
    min_px_x = float(xs_all.min())
    max_px_x = float(xs_all.max())
    ink_w_units = (max_px_x - min_px_x) * scale

    if align == "center":
        origin_x_canvas = x - ink_w_units / 2.0
    elif align == "right":
        origin_x_canvas = x - ink_w_units
    else:
        origin_x_canvas = x

    labeled, num_feat = label(skel, structure=np.ones((3, 3), dtype=int))

    # Extract each component along with its leftmost x so strokes animate left -> right
    comp_items = []
    for cid in range(1, num_feat + 1):
        cy, cx = np.where(labeled == cid)
        if len(cy) == 0:
            continue
        min_x = int(cx.min())
        min_y = int(cy.min())
        max_x = int(cx.max())
        max_y = int(cy.max())
        coords = list(zip(cy.tolist(), cx.tolist()))
        comp_items.append((min_x, min_y, max_x, max_y, coords))

    comp_items.sort(key=lambda item: (item[0] // 8, item[1]))

    strokes: List[Stroke] = []
    for min_x, min_y, max_x, max_y, coords in comp_items:
        count = len(coords)
        box_dim = max(max_x - min_x, max_y - min_y)
        # Preserve isolated dots (periods, i/j dots, exclamation dots, colons)
        if count <= 22 and box_dim <= 20:
            mean_y = sum(p[0] for p in coords) / count
            mean_x = sum(p[1] for p in coords) / count
            sx = origin_x_canvas + (mean_x - min_px_x) * scale
            sy = y_baseline + (mean_y - baseline_px) * scale
            s: Stroke = {"d": f"M{sx:.1f} {sy:.1f}l0.6 0.6", "len": 1.6}
            if width is not None:
                s["width"] = round(width * 1.15, 2)
            strokes.append(s)
            continue

        polylines = _trace_component(coords)
        # Sort polylines inside a character roughly top-left -> bottom-right
        polylines.sort(key=lambda pl: (min(p[1] for p in pl), min(p[0] for p in pl)))

        for pl in polylines:
            if len(pl) < 2:
                continue
            raw_pts = [
                (
                    origin_x_canvas + (px - min_px_x) * scale,
                    y_baseline + (py - baseline_px) * scale,
                )
                for (py, px) in pl
            ]
            # Scale epsilon cleanly into canvas units
            simp = _rdp(raw_pts, eps * scale)
            if len(simp) < 2:
                continue
            closed = _dist(raw_pts[0], raw_pts[-1]) <= 3.5 * scale and len(simp) >= 4
            if closed and _dist(simp[0], simp[-1]) <= 5.0 * scale:
                simp = simp[:-1]
            d_str, length = _catmull_rom_to_svg(simp, closed=closed)
            st: Stroke = {"d": d_str, "len": length}
            if width is not None:
                st["width"] = width
            strokes.append(st)

    bounds = (
        origin_x_canvas,
        y_baseline + (float(ys_all.min()) - baseline_px) * scale,
        origin_x_canvas + ink_w_units,
        y_baseline + (float(ys_all.max()) - baseline_px) * scale,
    )
    if return_bounds:
        return strokes, bounds
    return strokes


# ---------- Organic parametric Apple-Pencil primitives ----------

def _wobble(t: float, amp: float, seed: float) -> float:
    return amp * (
        0.65 * math.sin(t * 6.28318 * 1.3 + seed * 1.7)
        + 0.35 * math.sin(t * 6.28318 * 2.9 + seed * 3.1)
    )


def hand_line(
    p0: Point, p1: Point, seed: float = 0.0, amp: float = 1.6, steps: int = 12, width: Optional[float] = None
) -> Stroke:
    dx, dy = p1[0] - p0[0], p1[1] - p0[1]
    L = math.hypot(dx, dy) or 1.0
    nx, ny = -dy / L, dx / L
    pts: List[Point] = []
    for i in range(steps + 1):
        t = i / steps
        env = math.sin(t * math.pi)
        w = _wobble(t, amp, seed) * (0.35 + 0.65 * env)
        pts.append((p0[0] + dx * t + nx * w, p0[1] + dy * t + ny * w))
    d, length = _catmull_rom_to_svg(pts, closed=False)
    st: Stroke = {"d": d, "len": length}
    if width is not None:
        st["width"] = width
    return st


def hand_curve(
    p0: Point, ctrl: Point, p1: Point, seed: float = 0.0, amp: float = 1.5, steps: int = 18, width: Optional[float] = None
) -> Stroke:
    pts: List[Point] = []
    for i in range(steps + 1):
        t = i / steps
        mt = 1.0 - t
        bx = mt * mt * p0[0] + 2 * mt * t * ctrl[0] + t * t * p1[0]
        by = mt * mt * p0[1] + 2 * mt * t * ctrl[1] + t * t * p1[1]
        tx = 2 * mt * (ctrl[0] - p0[0]) + 2 * t * (p1[0] - ctrl[0])
        ty = 2 * mt * (ctrl[1] - p0[1]) + 2 * t * (p1[1] - ctrl[1])
        tn = math.hypot(tx, ty) or 1.0
        w = _wobble(t, amp, seed) * math.sin(t * math.pi)
        pts.append((bx - (ty / tn) * w, by + (tx / tn) * w))
    d, length = _catmull_rom_to_svg(pts, closed=False)
    st: Stroke = {"d": d, "len": length}
    if width is not None:
        st["width"] = width
    return st


def hand_rect(
    x: float,
    y: float,
    w: float,
    h: float,
    rx: float = 18.0,
    seed: float = 0.0,
    amp: float = 2.0,
    open_gap: bool = True,
    width: Optional[float] = None,
) -> Stroke:
    """Open-corner rounded hand-drawn rectangle like iPad pen sketching."""
    pts: List[Point] = []
    r = min(rx, w * 0.25, h * 0.35)
    # Build perimeter starting slightly past top-left corner, going clockwise
    segs = [
        # top
        ((x + r, y), (x + w - r, y), 10),
        # top-right arc
        ("arc", x + w - r, y + r, r, -math.pi / 2, 0, 5),
        # right
        ((x + w, y + r), (x + w, y + h - r), 8),
        # bottom-right arc
        ("arc", x + w - r, y + h - r, r, 0, math.pi / 2, 5),
        # bottom
        ((x + w - r, y + h), (x + r, y + h), 10),
        # bottom-left arc
        ("arc", x + r, y + h - r, r, math.pi / 2, math.pi, 5),
        # left
        ((x, y + h - r), (x, y + r), 8),
        # top-left arc
        ("arc", x + r, y + r, r, math.pi, 1.5 * math.pi, 5),
    ]
    total_pts: List[Point] = []
    for seg in segs:
        if seg[0] == "arc":
            _, cx, cy, rr, a0, a1, n = seg
            for i in range(n):
                t = i / n
                a = a0 + (a1 - a0) * t
                total_pts.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr))
        else:
            p0, p1, n = seg
            for i in range(n):
                t = i / n
                total_pts.append((p0[0] + (p1[0] - p0[0]) * t, p0[1] + (p1[1] - p0[1]) * t))

    if open_gap:
        # Leave natural tiny hand-lifted gap or slight overshoot at top-left
        total_pts.append((x + r * 0.85, y - 3.0))
        total_pts = total_pts[1:]
    else:
        total_pts.append(total_pts[0])

    cx, cy = x + w / 2.0, y + h / 2.0
    m = len(total_pts)
    for i, (px, py) in enumerate(total_pts):
        t = i / max(1, m - 1)
        dx, dy = px - cx, py - cy
        dn = math.hypot(dx, dy) or 1.0
        off = _wobble(t, amp, seed)
        pts.append((px + (dx / dn) * off, py + (dy / dn) * off))

    d, length = _catmull_rom_to_svg(pts, closed=not open_gap)
    st: Stroke = {"d": d, "len": length}
    if width is not None:
        st["width"] = width
    return st


def hand_oval(
    cx: float,
    cy: float,
    rx: float,
    ry: float,
    turns: float = 1.18,
    start_angle: float = -2.35,
    seed: float = 0.0,
    amp: float = 2.4,
    steps: int = 36,
    width: Optional[float] = None,
) -> Stroke:
    pts: List[Point] = []
    for i in range(steps + 1):
        t = i / steps
        ang = start_angle + t * turns * 2.0 * math.pi
        # Slight hand drift on second lap of spiral circle
        lap_drift = 1.0 + (t - 0.5) * 0.075
        wr = _wobble(t, amp, seed)
        px = cx + (rx * lap_drift + wr) * math.cos(ang)
        py = cy + (ry * lap_drift + wr * 0.8) * math.sin(ang)
        pts.append((px, py))
    d, length = _catmull_rom_to_svg(pts, closed=False)
    st: Stroke = {"d": d, "len": length}
    if width is not None:
        st["width"] = width
    return st


def hand_underline(
    x1: float, x2: float, y: float, seed: float = 0.0, arrow_right: bool = False, width: Optional[float] = None
) -> List[Stroke]:
    s0 = hand_curve((x1, y + 1.5), ((x1 + x2) / 2.0, y + 5.0), (x2, y - 0.5), seed=seed, amp=1.2, steps=12, width=width)
    out = [s0]
    if arrow_right:
        head = hand_curve((x2 - 12, y - 9), (x2 - 4, y - 4), (x2 + 2, y - 0.5), seed=seed + 1.1, amp=0.8, steps=6, width=width)
        wing = hand_curve((x2 + 2, y - 0.5), (x2 - 4, y + 5), (x2 - 11, y + 10), seed=seed + 2.2, amp=0.8, steps=6, width=width)
        pts = [(x2 - 12, y - 8.5), (x2 + 2, y - 0.5), (x2 - 11, y + 9.0)]
        d, ln = _catmull_rom_to_svg(pts, closed=False)
        ah: Stroke = {"d": d, "len": ln}
        if width is not None:
            ah["width"] = width
        out.append(ah)
        del head, wing
    return out


def hand_arrow(
    p0: Point,
    p1: Point,
    ctrl: Optional[Point] = None,
    head_len: float = 19.0,
    seed: float = 0.0,
    width: Optional[float] = None,
) -> List[Stroke]:
    if ctrl is None:
        shaft = hand_line(p0, p1, seed=seed, amp=1.6, steps=14, width=width)
        ang = math.atan2(p1[1] - p0[1], p1[0] - p0[0])
    else:
        shaft = hand_curve(p0, ctrl, p1, seed=seed, amp=1.6, steps=18, width=width)
        ang = math.atan2(p1[1] - ctrl[1], p1[0] - ctrl[0])

    a1 = ang + math.pi - 0.56
    a2 = ang + math.pi + 0.58
    h1 = (p1[0] + math.cos(a1) * head_len, p1[1] + math.sin(a1) * head_len)
    h2 = (p1[0] + math.cos(a2) * head_len, p1[1] + math.sin(a2) * head_len)
    d_head, ln_head = _catmull_rom_to_svg([h1, p1, h2], closed=False)
    head_st: Stroke = {"d": d_head, "len": ln_head}
    if width is not None:
        head_st["width"] = width
    return [shaft, head_st]


def hand_bang(x: float, y_top: float, height: float = 46.0, angle_deg: float = 0.0, seed: float = 0.0, width: Optional[float] = None) -> List[Stroke]:
    rad = math.radians(angle_deg)
    sin_a, cos_a = math.sin(rad), math.cos(rad)
    p0 = (x, y_top)
    p1 = (x + sin_a * height * 0.72, y_top + cos_a * height * 0.72)
    dot = (x + sin_a * height, y_top + cos_a * height)
    st1 = hand_line(p0, p1, seed=seed, amp=1.0, steps=6, width=width)
    st2: Stroke = {"d": f"M{dot[0]:.1f} {dot[1]:.1f}l0.6 0.6", "len": 1.6}
    if width is not None:
        st2["width"] = round(width * 1.2, 2)
    return [st1, st2]


def hand_smiley(cx: float, cy: float, r: float = 20.0, seed: float = 0.0, width: float = 4.2) -> List[Stroke]:
    eye_l: Stroke = {"d": f"M{cx - r * 0.45:.1f} {cy - r * 0.28:.1f}l0.6 0.6", "len": 1.6, "width": width * 1.45}
    eye_r: Stroke = {"d": f"M{cx + r * 0.42:.1f} {cy - r * 0.34:.1f}l0.6 0.6", "len": 1.6, "width": width * 1.45}
    smile = hand_curve(
        (cx - r * 0.72, cy + r * 0.16),
        (cx + r * 0.04, cy + r * 0.92),
        (cx + r * 0.78, cy + r * 0.08),
        seed=seed,
        amp=1.0,
        steps=10,
        width=width,
    )
    return [eye_l, eye_r, smile]


def hand_dash_ticks_rect(
    x: float, y: float, w: float, h: float, seed: float = 0.0, width: float = 3.2
) -> List[Stroke]:
    """Orbiting dashed cyan ticks above and below the Click & hold me button."""
    strokes: List[Stroke] = []
    # Top row of 5 short tilted hand dashes
    for i in range(5):
        t = i / 4.0
        tx = x + 18 + t * (w - 36)
        ty = y - 16 - math.sin(t * math.pi) * 6 + _wobble(t, 2.0, seed + i)
        seg = hand_line((tx - 9, ty + 1.5), (tx + 9, ty - 1.5), seed=seed + i * 0.7, amp=0.5, steps=4, width=width)
        strokes.append(seg)
    # Bottom row of 5 short tilted hand dashes
    for i in range(5):
        t = i / 4.0
        tx = x + 22 + t * (w - 44)
        ty = y + h + 18 + math.sin(t * math.pi) * 6 + _wobble(t, 2.0, seed + 5 + i)
        seg = hand_line((tx - 9, ty - 1.2), (tx + 9, ty + 1.2), seed=seed + 5 + i * 0.7, amp=0.5, steps=4, width=width)
        strokes.append(seg)
    return strokes


def build_nodes() -> List[Dict[str, object]]:
    nodes: List[Dict[str, object]] = []

    def add_node(
        nid: str,
        beat: int,
        scroll_start: float,
        scroll_end: float,
        geo_start: float,
        geo_end: float,
        color: str,
        strokes: List[Stroke],
        loose: Dict[str, float],
        geo: Dict[str, float],
        cx: float,
        cy: float,
        action: Optional[Dict[str, str]] = None,
        hit_box: Optional[Dict[str, float]] = None,
        auto_draw: Optional[Dict[str, float]] = None,
        label_text: Optional[str] = None,
    ) -> None:
        # Tag each stroke with explicit default color only if overridden
        node: Dict[str, object] = {
            "id": nid,
            "beat": beat,
            "scrollStart": round(scroll_start, 3),
            "scrollEnd": round(scroll_end, 3),
            "geoStart": round(geo_start, 3),
            "geoEnd": round(geo_end, 3),
            "color": color,
            "origin": [round(cx, 1), round(cy, 1)],
            "loosePose": loose,
            "geoPose": geo,
            "strokes": strokes,
        }
        if action:
            node["action"] = action
        if hit_box:
            node["hitBox"] = hit_box
        if auto_draw:
            node["autoDraw"] = auto_draw
        if label_text:
            node["label"] = label_text
        nodes.append(node)

    def color_strokes(sts: List[Stroke], color: str) -> List[Stroke]:
        out = []
        for s in sts:
            ns = dict(s)
            ns["color"] = color
            out.append(ns)
        return out

    # =====================================================================
    # BEAT 1 (Canvas Y: 0..760) — Auto-weaves organically on arrival
    # =====================================================================
    # Top-left: "Yoooo."
    s_yoooo = text_to_strokes("Yoooo.", 78, 128, target_height=76, width=4.6)
    add_node(
        "b1-yoooo", 1, 0.0, 0.04, 0.03, 0.22, "var(--v2-cyan)", s_yoooo,
        loose={"x": -8, "y": 4, "rot": -5, "scale": 1.02},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=185, cy=100,
        auto_draw={"start": 0.08, "end": 0.42},
        label_text="Yoooo.",
    )

    # Top-center/right: "I like talking about AI . . ."
    s_talk, b_talk = text_to_strokes("I like talking about AI", 315, 134, target_height=74, width=4.2, return_bounds=True)
    dot_y = 128.0
    dots_x = [b_talk[2] + 22, b_talk[2] + 54, b_talk[2] + 86]
    s_dots: List[Stroke] = [
        {"d": f"M{dx:.1f} {dot_y:.1f}l0.6 0.6", "len": 1.6, "width": 5.4, "gap": 0.04}
        for dx in dots_x
    ]
    add_node(
        "b1-talking", 1, 0.0, 0.08, 0.03, 0.22, "var(--v2-pink)", s_talk + s_dots,
        loose={"x": 10, "y": -6, "rot": -2.5, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=695, cy=104,
        auto_draw={"start": 0.46, "end": 1.05},
        label_text="I like talking about AI...",
    )

    # [ Why ] with underline and mint-cyan hand-drawn rounded box
    s_why_txt, b_why = text_to_strokes("Why", 170, 256, target_height=68, width=4.2, return_bounds=True)
    s_why_ul = hand_underline(b_why[0] - 4, b_why[2] + 4, b_why[3] + 10, seed=1.3, width=3.8)
    s_why_box = [hand_rect(b_why[0] - 24, b_why[1] - 22, (b_why[2] - b_why[0]) + 48, (b_why[3] - b_why[1]) + 52, rx=18, seed=2.4, width=3.8)]
    add_node(
        "b1-why", 1, 0.0, 0.1, 0.04, 0.24, "var(--v2-white)",
        color_strokes(s_why_txt + s_why_ul, "var(--v2-white)") + color_strokes(s_why_box, "var(--v2-mint-cyan)"),
        loose={"x": -22, "y": -8, "rot": -7.0, "scale": 1.02},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=225, cy=236,
        auto_draw={"start": 1.08, "end": 1.42},
        label_text="Why",
    )

    # "The shared human experience"
    s_shared = text_to_strokes("The shared human experience", 610, 366, target_height=62, align="center", width=3.9)
    add_node(
        "b1-shared", 1, 0.0, 0.12, 0.05, 0.26, "var(--v2-white)", s_shared,
        loose={"x": 20, "y": 14, "rot": -4.8, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=610, cy=344,
        auto_draw={"start": 1.44, "end": 1.88},
        label_text="The shared human experience",
    )

    # "around" + larger cyan "AI!"
    s_around, b_around = text_to_strokes("around", 495, 444, target_height=60, align="center", width=3.9, return_bounds=True)
    s_ai_excl = text_to_strokes("AI!", b_around[2] + 38, 454, target_height=82, width=4.8)
    add_node(
        "b1-around", 1, 0.0, 0.12, 0.06, 0.27, "var(--v2-white)",
        color_strokes(s_around, "var(--v2-white)") + color_strokes(s_ai_excl, "var(--v2-cyan)"),
        loose={"x": 10, "y": 16, "rot": -5.5, "scale": 1.02},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=570, cy=425,
        auto_draw={"start": 1.88, "end": 2.16},
        label_text="around AI!",
    )

    # "is of" (white) + "Hope," (yellow) + "Anxiety" (coral)
    s_isof, b_isof = text_to_strokes("is of", 380, 532, target_height=64, width=3.9, return_bounds=True)
    s_hope, b_hope = text_to_strokes("Hope,", b_isof[2] + 32, 534, target_height=76, width=4.4, return_bounds=True)
    s_anx, b_anx = text_to_strokes("Anxiety", b_hope[2] + 30, 534, target_height=78, width=4.4, return_bounds=True)
    # Center the combined phrase around x=600
    full_w = b_anx[2] - b_isof[0]
    shift_x = (600 - (b_isof[0] + full_w / 2.0))
    # Re-generate centered cleanly
    s_isof, b_isof = text_to_strokes("is of", 380 + shift_x, 532, target_height=64, width=3.9, return_bounds=True)
    s_hope, b_hope = text_to_strokes("Hope,", b_isof[2] + 30, 534, target_height=76, width=4.4, return_bounds=True)
    s_anx = text_to_strokes("Anxiety", b_hope[2] + 28, 534, target_height=78, width=4.4)
    add_node(
        "b1-isof", 1, 0.0, 0.14, 0.07, 0.28, "var(--v2-white)",
        color_strokes(s_isof, "var(--v2-white)")
        + color_strokes(s_hope, "var(--v2-yellow)")
        + color_strokes(s_anx, "var(--v2-coral)"),
        loose={"x": 20, "y": 10, "rot": -4.0, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=600, cy=510,
        auto_draw={"start": 2.16, "end": 2.48},
        label_text="is of Hope, Anxiety",
    )

    # "and"
    s_and = text_to_strokes("and", 545, 606, target_height=58, align="center", width=3.9)
    add_node(
        "b1-and", 1, 0.0, 0.14, 0.08, 0.29, "var(--v2-white)", s_and,
        loose={"x": -24, "y": 8, "rot": -4.5, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=545, cy=586,
        auto_draw={"start": 2.48, "end": 2.60},
        label_text="and",
    )

    # !! [ Confusion ] !!
    s_conf, b_conf = text_to_strokes("Confusion", 600, 686, target_height=68, align="center", width=4.4, return_bounds=True)
    bx, by = b_conf[0] - 26, b_conf[1] - 20
    bw, bh = (b_conf[2] - b_conf[0]) + 52, (b_conf[3] - b_conf[1]) + 40
    s_conf_box = [hand_rect(bx, by, bw, bh, rx=16, seed=3.7, width=4.2)]
    s_bang_l = hand_bang(bx - 42, by + 6, height=54, angle_deg=-9, seed=4.1, width=4.1) + hand_bang(bx - 22, by + 8, height=50, angle_deg=-7, seed=4.4, width=4.1)
    s_bang_r = hand_bang(bx + bw + 20, by + 2, height=52, angle_deg=6, seed=4.8, width=4.1) + hand_bang(bx + bw + 40, by + 6, height=50, angle_deg=8, seed=5.1, width=4.1)
    add_node(
        "b1-confusion", 1, 0.0, 0.16, 0.08, 0.30, "var(--v2-white)",
        color_strokes(s_conf, "var(--v2-white)")
        + color_strokes(s_conf_box, "var(--v2-sky)")
        + color_strokes(s_bang_l + s_bang_r, "var(--v2-white)"),
        loose={"x": -22, "y": 14, "rot": -7.0, "scale": 1.03},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=600, cy=664,
        auto_draw={"start": 2.60, "end": 2.95},
        label_text="Confusion!!",
    )

    # =====================================================================
    # BEAT 2 (Canvas Y: 820..1620) — Upper Knowledge Constellation
    # =====================================================================
    # "So I made this so its ( easy to learn )"
    s_so_p1, b_so_p1 = text_to_strokes("So I", 145, 938, target_height=62, width=4.0, return_bounds=True)
    s_so_p2, b_so_p2 = text_to_strokes("made this", b_so_p1[2] + 24, 938, target_height=62, width=4.0, return_bounds=True)
    s_so_p3, b_so_p3 = text_to_strokes("so its", b_so_p2[2] + 24, 938, target_height=62, width=4.0, return_bounds=True)
    s_easy, b_easy = text_to_strokes("easy to learn", b_so_p3[2] + 44, 938, target_height=62, width=4.0, return_bounds=True)
    row_cx = (b_so_p1[0] + b_easy[2]) / 2.0
    row_shift = 600.0 - row_cx
    s_so_p1, b_so_p1 = text_to_strokes("So I", 145 + row_shift, 938, target_height=62, width=4.0, return_bounds=True)
    s_so_p2, b_so_p2 = text_to_strokes("made this", b_so_p1[2] + 24, 938, target_height=62, width=4.0, return_bounds=True)
    s_so_p3, b_so_p3 = text_to_strokes("so its", b_so_p2[2] + 24, 938, target_height=62, width=4.0, return_bounds=True)
    s_easy, b_easy = text_to_strokes("easy to learn", b_so_p3[2] + 44, 938, target_height=62, width=4.0, return_bounds=True)
    s_made_ul = hand_underline(b_so_p2[0] - 4, b_so_p2[2] + 6, b_so_p2[3] + 10, seed=6.1, width=3.8)
    s_easy_oval = [
        hand_oval(
            (b_easy[0] + b_easy[2]) / 2.0,
            (b_easy[1] + b_easy[3]) / 2.0,
            (b_easy[2] - b_easy[0]) / 2.0 + 36,
            (b_easy[3] - b_easy[1]) / 2.0 + 22,
            turns=1.08,
            start_angle=-2.9,
            seed=6.7,
            amp=2.2,
            width=3.6,
        )
    ]
    add_node(
        "b2-soimade", 2, 0.08, 0.24, 0.22, 0.42, "var(--v2-amber)",
        color_strokes(s_so_p1 + s_so_p2 + s_so_p3 + s_easy, "var(--v2-amber)")
        + color_strokes(s_made_ul + s_easy_oval, "var(--v2-purple)"),
        loose={"x": -12, "y": 16, "rot": -4.8, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=600, cy=918,
        label_text="So I made this so its easy to learn",
    )

    # "about (( AI ))"
    s_abt, b_abt = text_to_strokes("about", 460, 1052, target_height=62, width=4.0, return_bounds=True)
    s_b2ai, b_b2ai = text_to_strokes("AI", b_abt[2] + 54, 1052, target_height=74, width=4.8, return_bounds=True)
    ai_cx = (b_b2ai[0] + b_b2ai[2]) / 2.0
    ai_cy = (b_b2ai[1] + b_b2ai[3]) / 2.0
    s_ai_ring = [hand_oval(ai_cx, ai_cy, 58, 54, turns=1.35, start_angle=-1.7, seed=7.4, amp=2.8, steps=42, width=4.2)]
    add_node(
        "b2-about-ai", 2, 0.14, 0.28, 0.24, 0.44, "var(--v2-amber)",
        color_strokes(s_abt, "var(--v2-amber)")
        + color_strokes(s_b2ai, "var(--v2-neon-green)")
        + color_strokes(s_ai_ring, "var(--v2-cyan)"),
        loose={"x": 14, "y": 12, "rot": -5.2, "scale": 1.02},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=560, cy=1032,
        label_text="about AI",
    )

    # Hub centered at (600, 1340): "What I've / got for you / !!! FREE !!!"
    hub_cx, hub_cy = 600.0, 1340.0
    s_w1 = text_to_strokes("What I've", hub_cx, hub_cy - 34, target_height=56, align="center", width=3.9)
    s_w2 = text_to_strokes("got for you", hub_cx, hub_cy + 26, target_height=56, align="center", width=3.9)
    s_free = text_to_strokes("!!! FREE !!!", hub_cx, hub_cy + 98, target_height=56, align="center", width=4.3)
    add_node(
        "b2-hub", 2, 0.20, 0.34, 0.28, 0.48, "var(--v2-white)",
        s_w1 + s_w2 + s_free,
        loose={"x": -8, "y": 16, "rot": -6.0, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=hub_cx, cy=hub_cy + 20,
        label_text="What I've got for you — FREE",
    )

    # Left spoke (180°): mint arrow + "Tell me what / 2 read. here"
    tm_cx, tm_cy = 222.0, 1340.0
    s_tm1, b_tm1 = text_to_strokes("Tell me what", tm_cx, tm_cy - 10, target_height=50, align="center", width=3.7, return_bounds=True)
    s_tm2, b_tm2 = text_to_strokes("2 read. here", tm_cx, tm_cy + 46, target_height=50, align="center", width=3.7, return_bounds=True)
    s_tm_arr = hand_arrow((462, 1340), (382, 1344), ctrl=(424, 1332), head_len=18, seed=8.2, width=3.9)
    add_node(
        "b2-tellme", 2, 0.24, 0.38, 0.30, 0.50, "var(--v2-mint)",
        s_tm_arr + s_tm1 + s_tm2,
        loose={"x": -22, "y": 28, "rot": -13.5, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=tm_cx, cy=tm_cy + 14,
        action={"kind": "console", "value": "", "label": "Ask the console"},
        hit_box={"x": min(b_tm1[0], b_tm2[0]) - 18, "y": b_tm1[1] - 16, "w": max(b_tm1[2], b_tm2[2]) - min(b_tm1[0], b_tm2[0]) + 36, "h": (b_tm2[3] - b_tm1[1]) + 32},
        label_text="Tell me what 2 read. here",
    )

    # Upper-right spoke (-35°): amber arrow + "Start from / basics" + amber smiley :)
    bs_cx, bs_cy = 918.0, 1185.0
    s_bs1, b_bs1 = text_to_strokes("Start from", bs_cx, bs_cy - 10, target_height=50, align="center", width=3.7, return_bounds=True)
    s_bs2, b_bs2 = text_to_strokes("basics", bs_cx - 18, bs_cy + 44, target_height=52, align="center", width=3.7, return_bounds=True)
    s_bs_arr = hand_arrow((728, 1292), (802, 1205), ctrl=(766, 1244), head_len=18, seed=8.8, width=3.9)
    s_smile = hand_smiley(b_bs2[2] + 34, bs_cy + 26, r=20, seed=9.1, width=4.0)
    add_node(
        "b2-basics", 2, 0.27, 0.41, 0.32, 0.52, "var(--v2-white)",
        color_strokes(s_bs_arr + s_smile, "var(--v2-amber)") + color_strokes(s_bs1 + s_bs2, "var(--v2-white)"),
        loose={"x": 20, "y": -14, "rot": -6.0, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=bs_cx, cy=bs_cy + 14,
        action={"kind": "track", "value": "basics", "label": "Basics track"},
        hit_box={"x": min(b_bs1[0], b_bs2[0]) - 18, "y": b_bs1[1] - 16, "w": (b_bs2[2] + 64) - min(b_bs1[0], b_bs2[0]) + 16, "h": (b_bs2[3] - b_bs1[1]) + 32},
        label_text="Start from basics :)",
    )

    # Right spoke (12°): yellow arrow + "You are an / engineer --->"
    en_cx, en_cy = 960.0, 1410.0
    s_en1, b_en1 = text_to_strokes("You are an", en_cx, en_cy - 10, target_height=50, align="center", width=3.7, return_bounds=True)
    s_en2, b_en2 = text_to_strokes("engineer", en_cx, en_cy + 46, target_height=54, align="center", width=3.9, return_bounds=True)
    s_en_arr = hand_arrow((734, 1368), (836, 1396), ctrl=(786, 1378), head_len=18, seed=9.6, width=3.9)
    s_en_ul = hand_underline(b_en2[0] - 4, b_en2[2] + 18, b_en2[3] + 12, seed=9.9, arrow_right=True, width=3.8)
    add_node(
        "b2-engineer", 2, 0.30, 0.44, 0.34, 0.54, "var(--v2-bright-yellow)",
        s_en_arr + s_en1 + s_en2 + s_en_ul,
        loose={"x": 22, "y": 24, "rot": -5.0, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=en_cx, cy=en_cy + 16,
        action={"kind": "track", "value": "technical", "label": "Technical track"},
        hit_box={"x": min(b_en1[0], b_en2[0]) - 18, "y": b_en1[1] - 16, "w": max(b_en1[2], b_en2[2] + 22) - min(b_en1[0], b_en2[0]) + 36, "h": (b_en2[3] - b_en1[1]) + 40},
        label_text="You are an engineer",
    )

    # Vertical yellow connector arrow down from !!! FREE !!! to Beat 3 hub
    s_down = hand_arrow((600, 1480), (600, 1790), ctrl=(608, 1630), head_len=22, seed=10.3, width=4.4)
    add_node(
        "b2-down-arrow", 2, 0.36, 0.48, 0.40, 0.60, "var(--v2-bright-yellow)",
        s_down,
        loose={"x": -6, "y": 0, "rot": 2.5, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=600, cy=1635,
        label_text="arrow down to business",
    )

    # =====================================================================
    # BEAT 3 (Canvas Y: 1680..2440) — Business 5-Spoke Constellation
    # =====================================================================
    b_cx, b_cy = 600.0, 1880.0
    s_bu1, b_bu1 = text_to_strokes("You're in", b_cx, b_cy - 6, target_height=58, align="center", width=4.1, return_bounds=True)
    s_bu2, b_bu2 = text_to_strokes("Business", b_cx, b_cy + 58, target_height=64, align="center", width=4.4, return_bounds=True)
    add_node(
        "b3-business", 3, 0.44, 0.56, 0.46, 0.68, "var(--v2-bright-yellow)",
        s_bu1 + s_bu2,
        loose={"x": -12, "y": 14, "rot": -8.0, "scale": 1.02},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=b_cx, cy=b_cy + 18,
        action={"kind": "track", "value": "business", "label": "Business track"},
        hit_box={"x": min(b_bu1[0], b_bu2[0]) - 22, "y": b_bu1[1] - 18, "w": max(b_bu1[2], b_bu2[2]) - min(b_bu1[0], b_bu2[0]) + 44, "h": (b_bu2[3] - b_bu1[1]) + 34},
        label_text="You're in Business",
    )

    # 1. Supercool case studies (150° spoke, upper-left)
    cs_cx, cs_cy = 220.0, 1785.0
    s_cs1, b_cs1 = text_to_strokes("Supercool", cs_cx, cs_cy - 6, target_height=56, align="center", width=4.0, return_bounds=True)
    s_cs2, b_cs2 = text_to_strokes("case studies", cs_cx, cs_cy + 50, target_height=52, align="center", width=3.8, return_bounds=True)
    s_cs_arr = hand_arrow((484, 1852), (370, 1806), ctrl=(428, 1824), head_len=19, seed=11.1, width=4.0)
    add_node(
        "b3-casestudies", 3, 0.48, 0.60, 0.48, 0.70, "var(--v2-orchid)",
        color_strokes(s_cs_arr, "var(--v2-neon-green)") + color_strokes(s_cs1 + s_cs2, "var(--v2-orchid)"),
        loose={"x": -26, "y": -16, "rot": -16.5, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=cs_cx, cy=cs_cy + 14,
        action={"kind": "track", "value": "case-studies", "label": "Case Studies track"},
        hit_box={"x": min(b_cs1[0], b_cs2[0]) - 18, "y": b_cs1[1] - 16, "w": max(b_cs1[2], b_cs2[2]) - min(b_cs1[0], b_cs2[0]) + 36, "h": (b_cs2[3] - b_cs1[1]) + 32},
        label_text="Supercool case studies",
    )

    # 2. Prod man (185° spoke, left)
    pm_cx, pm_cy = 242.0, 2005.0
    s_pm1, b_pm1 = text_to_strokes("Prod", pm_cx, pm_cy - 6, target_height=54, align="center", width=4.0, return_bounds=True)
    s_pm2, b_pm2 = text_to_strokes("man", pm_cx + 12, pm_cy + 46, target_height=50, align="center", width=3.9, return_bounds=True)
    s_pm_arr = hand_arrow((468, 1938), (336, 1986), ctrl=(402, 1956), head_len=19, seed=11.6, width=4.0)
    add_node(
        "b3-prodman", 3, 0.50, 0.62, 0.50, 0.72, "var(--v2-neon-green)",
        s_pm_arr + s_pm1 + s_pm2,
        loose={"x": -22, "y": 24, "rot": -18.5, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=pm_cx, cy=pm_cy + 14,
        action={"kind": "search", "value": "product", "label": "Product management"},
        hit_box={"x": min(b_pm1[0], b_pm2[0]) - 18, "y": b_pm1[1] - 16, "w": max(b_pm1[2], b_pm2[2]) - min(b_pm1[0], b_pm2[0]) + 36, "h": (b_pm2[3] - b_pm1[1]) + 32},
        label_text="Prod man",
    )

    # 3. Consulting (225° spoke, lower-left)
    co_cx, co_cy = 408.0, 2225.0
    s_co, b_co = text_to_strokes("Consulting", co_cx, co_cy + 12, target_height=58, align="center", width=4.1, return_bounds=True)
    s_co_arr = hand_arrow((532, 1978), (434, 2145), ctrl=(480, 2060), head_len=19, seed=12.1, width=4.0)
    add_node(
        "b3-consulting", 3, 0.52, 0.64, 0.52, 0.74, "var(--v2-neon-green)",
        s_co_arr + s_co,
        loose={"x": -28, "y": 22, "rot": -6.0, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=co_cx, cy=co_cy,
        action={"kind": "search", "value": "consulting", "label": "Consulting"},
        hit_box={"x": b_co[0] - 18, "y": b_co[1] - 18, "w": (b_co[2] - b_co[0]) + 36, "h": (b_co[3] - b_co[1]) + 36},
        label_text="Consulting",
    )

    # 4. HR (315° spoke, lower-right)
    hr_cx, hr_cy = 795.0, 2210.0
    s_hr, b_hr = text_to_strokes("HR", hr_cx, hr_cy + 12, target_height=60, align="center", width=4.3, return_bounds=True)
    s_hr_arr = hand_arrow((680, 1978), (766, 2138), ctrl=(734, 2056), head_len=19, seed=12.6, width=4.0)
    add_node(
        "b3-hr", 3, 0.54, 0.66, 0.54, 0.76, "var(--v2-neon-green)",
        s_hr_arr + s_hr,
        loose={"x": 18, "y": 14, "rot": 8.0, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=hr_cx, cy=hr_cy,
        action={"kind": "search", "value": "workforce hiring hr", "label": "HR & People"},
        hit_box={"x": b_hr[0] - 24, "y": b_hr[1] - 18, "w": (b_hr[2] - b_hr[0]) + 48, "h": (b_hr[3] - b_hr[1]) + 36},
        label_text="HR",
    )

    # 5. Ops (355° spoke, right arched arrow)
    op_cx, op_cy = 965.0, 1905.0
    s_op, b_op = text_to_strokes("Ops", op_cx, op_cy + 16, target_height=60, align="center", width=4.2, return_bounds=True)
    s_op_arr = hand_arrow((732, 1858), (898, 1862), ctrl=(818, 1790), head_len=19, seed=13.2, width=4.0)
    add_node(
        "b3-ops", 3, 0.56, 0.68, 0.56, 0.78, "var(--v2-neon-green)",
        s_op_arr + s_op,
        loose={"x": 20, "y": -20, "rot": -10.0, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=op_cx, cy=op_cy,
        action={"kind": "search", "value": "operations workflow", "label": "Operations"},
        hit_box={"x": b_op[0] - 22, "y": b_op[1] - 18, "w": (b_op[2] - b_op[0]) + 44, "h": (b_op[3] - b_op[1]) + 36},
        label_text="Ops",
    )

    # =====================================================================
    # BEAT 4 (Canvas Y: 2520..3240) — The Honest Turn & Hold Trigger
    # =====================================================================
    # "This is not the theme btw" + underline under "btw"
    s_nt1, b_nt1 = text_to_strokes("This is not the theme", 250, 2612, target_height=62, width=4.1, return_bounds=True)
    s_nt2, b_nt2 = text_to_strokes("btw", b_nt1[2] + 24, 2612, target_height=62, width=4.1, return_bounds=True)
    nt_shift = 600.0 - (b_nt1[0] + b_nt2[2]) / 2.0
    s_nt1, b_nt1 = text_to_strokes("This is not the theme", 250 + nt_shift, 2612, target_height=62, width=4.1, return_bounds=True)
    s_nt2, b_nt2 = text_to_strokes("btw", b_nt1[2] + 24, 2612, target_height=62, width=4.1, return_bounds=True)
    s_btw_ul = hand_underline(b_nt2[0] - 6, b_nt2[2] + 10, b_nt2[3] + 12, seed=14.1, width=4.0)
    add_node(
        "b4-nottheme", 4, 0.66, 0.76, 0.66, 0.84, "var(--v2-sky)",
        s_nt1 + s_nt2 + s_btw_ul,
        loose={"x": -12, "y": 14, "rot": -4.0, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=600, cy=2592,
        label_text="This is not the theme btw",
    )

    # "I wanted our first interaction"
    s_fi = text_to_strokes("I wanted our first interaction", 600, 2714, target_height=64, align="center", width=4.1)
    add_node(
        "b4-firstint", 4, 0.70, 0.80, 0.70, 0.86, "var(--v2-magenta)",
        s_fi,
        loose={"x": 10, "y": 10, "rot": -3.5, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=600, cy=2692,
        label_text="I wanted our first interaction",
    )

    # "To not feel AI"
    s_nf = text_to_strokes("To not feel AI", 600, 2812, target_height=68, align="center", width=4.4)
    add_node(
        "b4-notfeelai", 4, 0.74, 0.83, 0.74, 0.88, "var(--v2-bright-yellow)",
        s_nf,
        loose={"x": -10, "y": 10, "rot": -6.5, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=600, cy=2788,
        label_text="To not feel AI",
    )

    # Down arrow 1 (mint-cyan)
    s_a1 = hand_arrow((600, 2840), (600, 2918), ctrl=(594, 2878), head_len=19, seed=14.7, width=4.2)
    add_node(
        "b4-arrow1", 4, 0.77, 0.85, 0.78, 0.90, "var(--v2-mint-cyan)",
        s_a1,
        loose={"x": 4, "y": 0, "rot": 3.0, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=600, cy=2878,
    )

    # "But now"
    s_bn = text_to_strokes("But now", 600, 2982, target_height=66, align="center", width=4.4)
    add_node(
        "b4-butnow", 4, 0.80, 0.87, 0.80, 0.91, "var(--v2-emerald)",
        s_bn,
        loose={"x": -6, "y": 6, "rot": -3.5, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=600, cy=2958,
        label_text="But now",
    )

    # Down arrow 2 (lavender)
    s_a2 = hand_arrow((600, 3000), (600, 3046), ctrl=(606, 3022), head_len=17, seed=15.2, width=4.0)
    add_node(
        "b4-arrow2", 4, 0.82, 0.88, 0.82, 0.92, "var(--v2-lavender)",
        s_a2,
        loose={"x": 0, "y": 0, "rot": -2.0, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=600, cy=3022,
    )

    # ! [ Click & hold me ] ! + orbiting dashed cyan ticks
    hb_x, hb_y, hb_w, hb_h = 420.0, 3088.0, 360.0, 118.0
    s_ch1 = text_to_strokes("Click & hold", 600, 3140, target_height=56, align="center", width=4.0)
    s_ch2 = text_to_strokes("me", 600, 3190, target_height=54, align="center", width=4.0)
    s_hb_box = [hand_rect(hb_x, hb_y, hb_w, hb_h, rx=22, seed=15.9, width=4.4)]
    s_hb_bang_l = hand_bang(hb_x - 36, hb_y + 18, height=58, angle_deg=-8, seed=16.2, width=4.2)
    s_hb_bang_r = hand_bang(hb_x + hb_w + 32, hb_y + 16, height=58, angle_deg=9, seed=16.5, width=4.2)
    s_hb_ticks = hand_dash_ticks_rect(hb_x, hb_y, hb_w, hb_h, seed=17.0, width=3.4)
    add_node(
        "b4-holdbox", 4, 0.84, 0.95, 0.84, 0.96, "var(--v2-cyan)",
        color_strokes(s_ch1 + s_ch2, "var(--v2-lavender)")
        + color_strokes(s_hb_box + s_hb_bang_l + s_hb_bang_r + s_hb_ticks, "var(--v2-cyan)"),
        loose={"x": 0, "y": 6, "rot": -2.5, "scale": 1.0},
        geo={"x": 0, "y": 0, "rot": 0, "scale": 1.0},
        cx=600, cy=3135,
        action={"kind": "hold", "value": "enter", "label": "Click & hold me"},
        hit_box={"x": hb_x - 16, "y": hb_y - 14, "w": hb_w + 32, "h": hb_h + 28},
        label_text="Click & hold me",
    )

    return nodes


def build_geo_guides() -> List[Dict[str, object]]:
    """Subtle architectural compass rings, spoke ticks & golden crosshairs around both hubs."""
    guides: List[Dict[str, object]] = []

    def add_circle(gid: str, cx: float, cy: float, r: float, gs: float, ge: float, dash: str = "4 10") -> None:
        guides.append({"id": gid, "kind": "circle", "cx": cx, "cy": cy, "r": r, "geoStart": gs, "geoEnd": ge, "dash": dash})

    def add_line(gid: str, x1: float, y1: float, x2: float, y2: float, gs: float, ge: float, dash: str = "3 9") -> None:
        guides.append({"id": gid, "kind": "line", "x1": x1, "y1": y1, "x2": x2, "y2": y2, "geoStart": gs, "geoEnd": ge, "dash": dash})

    # Upper constellation hub (600, 1340)
    add_circle("g-u-r1", 600, 1340, 210, 0.25, 0.48, "4 10")
    add_circle("g-u-r2", 600, 1340, 360, 0.28, 0.52, "2 12")
    add_line("g-u-h", 140, 1340, 1060, 1340, 0.26, 0.46, "2 10")
    add_line("g-u-v", 600, 1020, 600, 2320, 0.26, 0.58, "2 10")
    # Diagonal radial alignment rays for upper spokes
    add_line("g-u-bs", 600, 1340, 918, 1185, 0.30, 0.50, "2 8")
    add_line("g-u-en", 600, 1340, 960, 1410, 0.32, 0.52, "2 8")

    # Lower business constellation hub (600, 1880)
    add_circle("g-b-r1", 600, 1880, 220, 0.46, 0.72, "4 10")
    add_circle("g-b-r2", 600, 1880, 375, 0.49, 0.76, "2 12")
    add_line("g-b-h", 120, 1880, 1080, 1880, 0.46, 0.70, "2 10")
    for name, tx, ty in [
        ("g-b-cs", 225, 1785),
        ("g-b-pm", 242, 2005),
        ("g-b-co", 408, 2225),
        ("g-b-hr", 795, 2210),
        ("g-b-op", 965, 1905),
    ]:
        add_line(name, 600, 1880, tx, ty, 0.48, 0.74, "2 8")

    return guides


def write_ts(nodes: List[Dict[str, object]], guides: List[Dict[str, object]]) -> None:
    OUTPUT_TS.parent.mkdir(parents=True, exist_ok=True)
    header = """/**
 * Generated by site/scripts/generate-v2-sketch.py — do not hand-edit.
 * Single-stroke Apple-Pencil SVG handwriting and 4-beat spatial canvas data
 * for the janmejai.in V2 opening experience.
 */

export interface V2Pose {
  x: number;
  y: number;
  rot: number;
  scale: number;
}

export interface V2Stroke {
  d: string;
  len: number;
  width?: number;
  color?: string;
  gap?: number;
  dash?: string;
}

export interface V2Action {
  kind: 'track' | 'console' | 'search' | 'hold';
  value: string;
  label: string;
}

export interface V2HitBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface V2SketchNode {
  id: string;
  beat: 1 | 2 | 3 | 4;
  scrollStart: number;
  scrollEnd: number;
  geoStart: number;
  geoEnd: number;
  color: string;
  origin: [number, number];
  loosePose: V2Pose;
  geoPose: V2Pose;
  strokes: V2Stroke[];
  action?: V2Action;
  hitBox?: V2HitBox;
  autoDraw?: { start: number; end: number };
  label?: string;
}

export interface V2GeoGuide {
  id: string;
  kind: 'circle' | 'line';
  cx?: number;
  cy?: number;
  r?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
  geoStart: number;
  geoEnd: number;
  dash: string;
}

export const V2_VIEW = { width: 1200, height: 820, maxCamY: 2440 } as const;
export const V2_HOLD_BOX = { x: 420, y: 3088, w: 360, h: 118 } as const;
"""
    payload = (
        header
        + "\nexport const V2_NODES: V2SketchNode[] = "
        + json.dumps(nodes, separators=(",", ":"))
        + ";\n\nexport const V2_GEO_GUIDES: V2GeoGuide[] = "
        + json.dumps(guides, separators=(",", ":"))
        + ";\n"
    )
    OUTPUT_TS.write_text(payload, encoding="utf-8")
    total_strokes = sum(len(n["strokes"]) for n in nodes)  # type: ignore[arg-type]
    print(f"Wrote {OUTPUT_TS} ({len(nodes)} nodes, {total_strokes} strokes, {len(guides)} guides, {len(payload):,} bytes)")


if __name__ == "__main__":
    nodes = build_nodes()
    guides = build_geo_guides()
    write_ts(nodes, guides)
