"""Clean line art of a whole photo: the car's edges as long, continuous lines (no texture or specks), plus the
hand-traced main lines from the spec. Writes a preview (drawing next to the photo) and a TypeScript data module.

How the edges are found:
  1. the photo is enlarged (spec 'upscale') and blurred a little, so texture and noise drop out
  2. edge strength is taken from all three colour channels, so a red panel against an orange one still shows
  3. edges are thinned to one pixel (non-maximum suppression)
  4. hysteresis: strong edges are kept, and weaker edges only where they continue a strong one, so lines stay whole
  5. edges are followed into lines, short ones dropped, and the rest simplified (smoothed when drawn)
The spec's 'exclude' boxes (backgrounds, a watermark) are left out.

usage: python lineart.py <spec name> <photos dir> <preview.png> <out.ts>
"""
import json
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

from numspecs import NUM

SPECS = {f"num{k}": v for k, v in NUM.items()}
name, images, preview_png, out_ts = sys.argv[1:5]
spec = SPECS[name]
art = spec.get('art', {})
UP = spec.get('upscale', 1)

rgb = Image.open(f"{images}/{spec['file']}").convert('RGB')
rgb = rgb.resize((rgb.size[0] * UP, rgb.size[1] * UP), Image.BICUBIC)
W, H = rgb.size
blurred = np.asarray(rgb.filter(ImageFilter.GaussianBlur(art.get('blur', 2.8))), dtype=np.float32)

# edge strength and direction, from whichever colour channel changes most
mag = np.zeros((H, W), np.float32)
ang = np.zeros((H, W), np.float32)
for c in range(3):
    a = blurred[:, :, c]
    gx = np.zeros_like(a)
    gy = np.zeros_like(a)
    gx[1:-1, 1:-1] = (a[:-2, 2:] + 2 * a[1:-1, 2:] + a[2:, 2:]) - (a[:-2, :-2] + 2 * a[1:-1, :-2] + a[2:, :-2])
    gy[1:-1, 1:-1] = (a[2:, :-2] + 2 * a[2:, 1:-1] + a[2:, 2:]) - (a[:-2, :-2] + 2 * a[:-2, 1:-1] + a[:-2, 2:])
    m = np.hypot(gx, gy)
    take = m > mag
    mag[take] = m[take]
    ang[take] = np.arctan2(gy, gx)[take]

# thin to one pixel
q = (np.round(ang / (np.pi / 4)) % 4).astype(int)
thin = np.zeros((H, W), bool)
for k, (dy, dx) in {0: (0, 1), 1: (1, 1), 2: (1, 0), 3: (1, -1)}.items():
    fwd = np.roll(np.roll(mag, -dy, 0), -dx, 1)
    bwd = np.roll(np.roll(mag, dy, 0), dx, 1)
    thin |= (q == k) & (mag >= fwd) & (mag >= bwd)

# where to look: everything but the excluded boxes and a thin border
area = np.zeros((H, W), bool)
area[4:H - 4, 4:W - 4] = True
for x0, y0, x1, y1 in spec.get('exclude', []):
    area[y0 * UP:y1 * UP, x0 * UP:x1 * UP] = False
cand = thin & area

# hysteresis
# thresholds relative to this photo, but never below a floor tied to its strongest edges, so a dark photo doesn't
# pick up compression blocks and grain
top = np.percentile(mag[cand], 99.5)
high = max(np.percentile(mag[cand], art.get('high', 92)), top * art.get('high_floor', 0.24))
low = max(np.percentile(mag[cand], art.get('low', 76)), top * art.get('low_floor', 0.11))
weak = cand & (mag >= low)
keep = np.zeros_like(weak)
nbrs = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
stack = list(zip(*np.nonzero(cand & (mag >= high))))
for y, x in stack:
    keep[y, x] = True
while stack:
    y, x = stack.pop()
    for dy, dx in nbrs:
        ny, nx = y + dy, x + dx
        if 0 <= ny < H and 0 <= nx < W and weak[ny, nx] and not keep[ny, nx]:
            keep[ny, nx] = True
            stack.append((ny, nx))

# follow the edges into lines, preferring to carry straight on at junctions
seen = np.zeros_like(keep)


def walk(y, x, py, px):
    path = []
    while True:
        best, score = None, -9
        for dy, dx in nbrs:
            ny, nx = y + dy, x + dx
            if 0 <= ny < H and 0 <= nx < W and keep[ny, nx] and not seen[ny, nx]:
                s = (dy * (y - py) + dx * (x - px)) / (np.hypot(dy, dx) * (np.hypot(y - py, x - px) or 1))
                if s > score:
                    best, score = (ny, nx), s
        if not best:
            return path
        py, px, (y, x) = y, x, best
        seen[y, x] = True
        path.append((x, y))


found = []
for y0, x0 in zip(*np.nonzero(keep)):
    if seen[y0, x0]:
        continue
    seen[y0, x0] = True
    a = walk(y0, x0, y0, x0)
    b = walk(y0, x0, *(reversed(a[0]) if a else (y0, x0)))
    path = list(reversed(b)) + [(x0, y0)] + a
    if len(path) >= art.get('minlen', 34) * UP:
        found.append(path)
found.sort(key=len, reverse=True)
found = found[: art.get('maxlines', 220)]


def rdp(pts, eps):
    if len(pts) < 3:
        return pts
    (xa, ya), (xb, yb) = pts[0], pts[-1]
    dx, dy = xb - xa, yb - ya
    norm = (dx * dx + dy * dy) ** 0.5 or 1
    dmax, idx = 0, 0
    for i in range(1, len(pts) - 1):
        d = abs(dy * pts[i][0] - dx * pts[i][1] + xb * ya - yb * xa) / norm
        if d > dmax:
            dmax, idx = d, i
    if dmax > eps:
        return rdp(pts[: idx + 1], eps)[:-1] + rdp(pts[idx:], eps)
    return [pts[0], pts[-1]]


lines = [[(int(x), int(y)) for x, y in rdp(p, 1.2 * UP)] for p in found]
main = [[(x * UP, y * UP) for x, y in line] for part in spec['main'].values() for line in part]

# ---------------------------------------------------------------- preview: the drawing next to the photo
k = 1
sheet = Image.new('RGB', (W * 2 + 20, H), (24, 26, 40))
d = ImageDraw.Draw(sheet)
for line in lines + main:
    d.line(line, fill=(220, 225, 245), width=2)
sheet.paste(rgb, (W + 20, 0))
sheet.save(preview_png)

# ---------------------------------------------------------------- the TypeScript data module
with open(out_ts, 'w', encoding='utf-8') as f:
    f.write(f"// Generated by reference/tracing/lineart.py from the reference photo: {spec['title']} ({spec['file']}).\n")
    f.write('// A line drawing of the whole photo, in photo pixels (enlarged ' + str(UP) + 'x): edges found in the photo plus the\n')
    f.write('// hand-traced main lines.\n\n')
    f.write('import type { Line } from "./carSea";\n\n')
    f.write(f'export const ART: {{ frame: {{ w: number; h: number }}; lines: Line[] }} = {{\n')
    f.write(f'  frame: {{ w: {W}, h: {H} }},\n')
    f.write(f'  lines: {json.dumps(main + lines, separators=(",", ":"))},\n')
    f.write('};\n')
print(name, len(lines), 'lines', W, H)
