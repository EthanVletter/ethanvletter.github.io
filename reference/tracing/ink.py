"""Ink drawing of a reference photo: crisp black outlines on pure white, the deepest shadows on the car as solid black,
and lighter shadow as clean diagonal hatching. Only the car: the spec's background boxes are left white.

Uses the clean lines made by lineart.py (its .ts output), so run that first.

usage: python ink.py <spec name> <photos dir> <lineart .ts> <out.png> [out.ts]
With out.ts it also writes the drawing as shapes for the site (like src/components/hero/redHeadlight.ts): outlines by colour, hatch strokes and
the solid dark areas, in the same coordinates as the traces, so it can be animated and coloured in the browser.
"""
import json
import re
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from numspecs import NUM

name, images, art_ts, out_png = sys.argv[1:5]
out_ts = sys.argv[5] if len(sys.argv) > 5 else None
spec = {f"num{k}": v for k, v in NUM.items()}[name]
ink = spec.get('ink', {})
UP = spec.get('upscale', 1)

src = open(art_ts, encoding='utf-8').read()
W, H = map(int, re.search(r'frame: \{ w: (\d+), h: (\d+) \}', src).groups())
lines = json.loads(re.search(r'lines: (\[.*\]),\n', src).group(1))

OUT_W = 2400  # final width in pixels
S = OUT_W / W  # art units to final pixels
AA = 2  # drawn at twice the size, then reduced, for smooth edges
ow, oh = OUT_W, round(H * S)

# ---------------------------------------------------------------- where the car is
# background boxes are the spec's excluded boxes that touch the photo's edge (others, like a watermark, are on the car)
pw, ph = W // UP, H // UP
car = np.ones((oh, ow), bool)
for x0, y0, x1, y1 in spec.get('exclude', []):
    if x0 <= 0 or y0 <= 0 or x1 >= pw or y1 >= ph:
        car[round(y0 * UP * S):round(y1 * UP * S), round(x0 * UP * S):round(x1 * UP * S)] = False
# hand-marked background areas (spec ink 'bg': polygons in original photo pixels), e.g. a dark sky above the bonnet
if ink.get('bg'):
    bg = Image.new('L', (ow, oh), 0)
    for poly in ink['bg']:
        ImageDraw.Draw(bg).polygon([(x * UP * S, y * UP * S) for x, y in poly], fill=255)
    car &= ~(np.asarray(bg) > 0)

# ---------------------------------------------------------------- tones: solid black and hatching
photo = Image.open(f"{images}/{spec['file']}").convert('L').resize((ow, oh), Image.BICUBIC)
# blur measured in original photo pixels, so low-resolution photos get smoothed as much as large ones
lum = np.asarray(photo.filter(ImageFilter.GaussianBlur(ink.get('blur', 5) * UP * S)), dtype=np.float32)
# tones relative to this photo's own range, so a dark photo isn't all black (and its grain isn't picked up)
vals = lum[car]
lo, hi = np.percentile(vals, 2), np.percentile(vals, 98)
tone = (lum - lo) / max(hi - lo, 1)
# never more than a set share of the car solid black or hatched
black_at = min(ink.get('black', 0.12), np.percentile(tone[car], ink.get('black_cap', 25)))
hatch_at = min(ink.get('hatch', 0.3), np.percentile(tone[car], ink.get('hatch_cap', 45)))


def region(mask, size=9):
    """a tone area with smooth edges and no specks"""
    m = Image.fromarray(mask.astype(np.uint8) * 255)
    m = m.filter(ImageFilter.MinFilter(size)).filter(ImageFilter.MaxFilter(size))  # drop specks
    m = m.filter(ImageFilter.MaxFilter(size)).filter(ImageFilter.MinFilter(size))  # close small gaps
    m = m.filter(ImageFilter.GaussianBlur(ink.get('soften', 2.5) * UP * S))  # round off stepped edges
    return np.asarray(m) > 127


solid = region((tone < black_at) & car, 13)
hatch = region((tone < hatch_at) & car, 11) & ~solid

# ---------------------------------------------------------------- draw
big = Image.new('L', (ow * AA, oh * AA), 255)
d = ImageDraw.Draw(big)

# hatching: diagonal lines, kept only inside the mid-tone area
hl = Image.new('L', big.size, 255)
hd = ImageDraw.Draw(hl)
gap = ink.get('hatch_gap', 14) * AA
for c in range(-big.size[1], big.size[0], gap):
    hd.line([(c, big.size[1]), (c + big.size[1], 0)], fill=0, width=max(1, AA))
hmask = Image.fromarray(hatch.astype(np.uint8) * 255).resize(big.size, Image.NEAREST)
big.paste(hl, (0, 0), hmask)

# solid black
smask = Image.fromarray(solid.astype(np.uint8) * 255).resize(big.size, Image.BILINEAR)
big.paste(0, (0, 0), smask)


def curve(pts, steps=8):
    """points along a smooth curve through pts (Catmull-Rom)"""
    if len(pts) < 3:
        return pts
    out = []
    n = len(pts)
    for i in range(n - 1):
        p0, p1, p2, p3 = pts[max(0, i - 1)], pts[i], pts[i + 1], pts[min(n - 1, i + 2)]
        for k in range(steps):
            t = k / steps
            t2, t3 = t * t, t * t * t
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2
                                    + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in (0, 1)))
    out.append(tuple(pts[-1]))
    return out


# outlines (only on the car)
lw = round(ink.get('line', 2.2) * AA)
lines_img = Image.new('L', big.size, 255)
ld = ImageDraw.Draw(lines_img)
for line in lines:
    pts = [(x * S * AA, y * S * AA) for x, y in curve(line)]
    ld.line(pts, fill=0, width=lw, joint='curve')
    for x, y in (pts[0], pts[-1]):
        ld.ellipse([x - lw / 2, y - lw / 2, x + lw / 2, y + lw / 2], fill=0)
carmask = Image.fromarray(car.astype(np.uint8) * 255).resize(big.size, Image.NEAREST)
ink_where = np.minimum(255 - np.asarray(lines_img), np.asarray(carmask)).astype(np.uint8)
big.paste(0, (0, 0), Image.fromarray(ink_where))

big.resize((ow, oh), Image.LANCZOS).save(out_png, optimize=True)
print(name, f'{ow}x{oh}', 'black below', round(float(black_at), 2), 'hatch below', round(float(hatch_at), 2), 'solid', round(float(solid[car].mean()), 2), 'hatched', round(float(hatch[car].mean()), 2))


# ---------------------------------------------------------------- shapes for the site
if out_ts:
    def rdp(pts, eps):
        if len(pts) < 3:
            return pts
        (xa, ya), (xb, yb) = pts[0], pts[-1]
        dx, dy = xb - xa, yb - ya
        norm = (dx * dx + dy * dy) ** 0.5 or 1
        dmax, idx = 0, 0
        for i in range(1, len(pts) - 1):
            dd = abs(dy * pts[i][0] - dx * pts[i][1] + xb * ya - yb * xa) / norm
            if dd > dmax:
                dmax, idx = dd, i
        if dmax > eps:
            return rdp(pts[: idx + 1], eps)[:-1] + rdp(pts[idx:], eps)
        return [pts[0], pts[-1]]

    on_car = lambda x, y: car[min(oh - 1, max(0, int(y * S))), min(ow - 1, max(0, int(x * S)))]
    # outlines by colour: the hand-traced parts keep their colour (lights pink, glass violet, the glint orange), the
    # edges found in the photo are off-white with a few in blue and violet
    n_main = sum(len(v) for v in spec['main'].values())
    groups = {'ink': [], 'pink': [], 'violet': [], 'blue': [], 'orange': []}
    k = 0
    for part, part_lines in spec['main'].items():
        for _ in part_lines:
            groups[{'light': 'pink', 'glass': 'violet', 'amber': 'orange'}.get(part, 'ink')].append(lines[k])
            k += 1
    for i, line in enumerate(lines[n_main:]):
        mid = line[len(line) // 2]
        if not on_car(*mid):
            continue
        groups['blue' if i % 9 == 4 else 'violet' if i % 13 == 7 else 'ink'].append(line)

    # hatch strokes: the diagonal lines' runs inside the mid-tone area
    hatch_lines = []
    step = ink.get('hatch_gap', 14) * 1.6
    for c in np.arange(-oh, ow, step):
        run = []
        for t in range(0, oh):
            x, y = c + t, oh - 1 - t
            inside = 0 <= x < ow and hatch[y, int(x)]
            if inside:
                run.append((x, y))
            if (not inside or t == oh - 1) and run:
                if len(run) > 14:
                    (x0, y0), (x1, y1) = run[0], run[-1]
                    hatch_lines.append([[round(x0 / S), round(y0 / S)], [round(x1 / S), round(y1 / S)]])
                run = []

    # solid dark areas, as outlines (Moore tracing on a reduced mask)
    D = 4
    sm = np.asarray(Image.fromarray(solid.astype(np.uint8) * 255).resize((ow // D, oh // D), Image.BILINEAR)) > 127
    seen = np.zeros_like(sm)
    solids = []
    ring8 = [(-1, 0), (-1, 1), (0, 1), (1, 1), (1, 0), (1, -1), (0, -1), (-1, -1)]
    pad = np.pad(sm, 1)
    for y0, x0 in zip(*np.nonzero(sm)):
        if seen[y0, x0]:
            continue
        # mark this blob as seen
        stack, size = [(y0, x0)], 0
        seen[y0, x0] = True
        while stack:
            y, x = stack.pop()
            size += 1
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                ny, nx = y + dy, x + dx
                if 0 <= ny < sm.shape[0] and 0 <= nx < sm.shape[1] and sm[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True
                    stack.append((ny, nx))
        if size < 30:
            continue
        start = (y0 + 1, x0 + 1)
        pts, cur, back = [start], start, 6
        for _ in range(40000):
            for i in range(8):
                d8 = (back + 1 + i) % 8
                ny, nx = cur[0] + ring8[d8][0], cur[1] + ring8[d8][1]
                if pad[ny, nx]:
                    back, cur = (d8 + 4) % 8, (ny, nx)
                    break
            if cur == start:
                break
            pts.append(cur)
        outline = rdp([((x - 1) * D / S, (y - 1) * D / S) for y, x in pts], 2.0 * UP)
        if len(outline) >= 4:
            solids.append([[round(x), round(y)] for x, y in outline] + [[round(outline[0][0]), round(outline[0][1])]])

    # where the drawing grows from: the middle of the headlight (the spec's focus outline), else the middle
    if spec.get('focus'):
        fp = spec['main'][spec['focus'][0]][spec['focus'][1]]
        center = [round(sum(p[0] for p in fp) / len(fp) * UP), round(sum(p[1] for p in fp) / len(fp) * UP)]
    else:
        center = [W // 2, H // 2]

    with open(out_ts, 'w', encoding='utf-8') as f:
        f.write(f"// Generated by reference/tracing/ink.py from the reference photo: {spec['title']} ({spec['file']}).\n")
        f.write('// The ink drawing as shapes, in photo pixels (enlarged ' + str(UP) + 'x): outlines by colour, hatch strokes,\n')
        f.write('// solid dark areas, and the middle of the headlight. FIT places the photo in the hero.\n\n')
        f.write('import type { CarDrawing, Fit } from "./drawing";\n\n')
        f.write('// where the photo sits in the 1200 x 700 hero: set by hand\n')
        f.write('export const FIT: Fit = { x: 0, y: 0, scale: 0.8, mirror: true };\n\n')
        f.write('export const DRAWING: CarDrawing = {\n')
        f.write(f'  frame: {{ w: {W}, h: {H} }},\n')
        f.write(f'  center: {json.dumps(center)},\n')
        if spec.get('focus'):
            # the headlight's outline, so the site can tell which lines belong to the headlight
            f.write(f'  light: {json.dumps([[x * UP, y * UP] for x, y in fp], separators=(",", ":"))},\n')
        f.write('  lines: {\n')
        for g, ls in groups.items():
            f.write(f'    {g}: {json.dumps(ls, separators=(",", ":"))},\n')
        f.write('  },\n')
        f.write(f'  hatch: {json.dumps(hatch_lines, separators=(",", ":"))},\n')
        f.write(f'  solids: {json.dumps(solids, separators=(",", ":"))},\n')
        f.write('};\n')
    print('  shapes:', {g: len(v) for g, v in groups.items()}, len(hatch_lines), 'hatch', len(solids), 'solids')
