"""
Trace the mascot's dark outline into the line art used by the hero's sketch-to-image reveal.

  python scripts/trace-robot.py <image> <out.ts> [CONST_NAME] [epsilon]

  e.g. python scripts/trace-robot.py path/to/suspendy-guy-doctor.png \
         src/components/sketch/robot-sketch-doctor.ts ROBOT_SKETCH_DOCTOR 1.6

Trace from the high-resolution original, not the small webp shipped in src/assets.

Images are scaled to 840x840 first, so every pose shares one viewBox and one set of
thresholds. Raise epsilon to trade detail for a smaller file (aim for about 10 KB).

Needs numpy, opencv-python-headless and scikit-image (use a throwaway venv).
Run `bunx prettier --write` on the output afterwards.
Steps: dark pixels -> drop filled areas (keep their borders) -> skeleton -> walk the
skeleton into polylines -> Douglas-Peucker simplify -> group head/body/arms/legs -> TS module.
"""
import json, sys
import numpy as np, cv2
from skimage.morphology import skeletonize

src, out_ts = sys.argv[1], sys.argv[2]
name = sys.argv[3] if len(sys.argv) > 3 else "ROBOT_SKETCH"
eps = float(sys.argv[4]) if len(sys.argv) > 4 else 1.6
SIZE = 840
img = cv2.imread(src, cv2.IMREAD_UNCHANGED)
if img.shape[:2] != (SIZE, SIZE):
    img = cv2.resize(img, (SIZE, SIZE), interpolation=cv2.INTER_CUBIC)
h, w = img.shape[:2]
bgr, a = img[:, :, :3].astype(np.float32), img[:, :, 3]
lum = 0.114 * bgr[:, :, 0] + 0.587 * bgr[:, :, 1] + 0.299 * bgr[:, :, 2]
dark = ((lum < 70) & (a > 128)).astype(np.uint8)

# Drop filled dark areas (visor, gloves): keep only line-thick pixels and blob borders.
dist = cv2.distanceTransform(dark, cv2.DIST_L2, 3)
thick = (dist > 7).astype(np.uint8)
blob = cv2.dilate(thick, np.ones((13, 13), np.uint8))
lines = dark & (1 - blob)
# blob borders become outlines
edge = cv2.morphologyEx(blob & dark, cv2.MORPH_GRADIENT, np.ones((3, 3), np.uint8))
lines = ((lines | edge) > 0).astype(np.uint8)
lines = cv2.morphologyEx(lines, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))

sk = skeletonize(lines > 0)
pts = set(zip(*np.nonzero(sk)))
N8 = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
def nb(p):
    return [(p[0] + dy, p[1] + dx) for dy, dx in N8 if (p[0] + dy, p[1] + dx) in pts]
deg = {p: len(nb(p)) for p in pts}
visited_edges = set()
paths = []
def walk(start, nxt):
    path = [start, nxt]
    visited_edges.add(frozenset((start, nxt)))
    prev, cur = start, nxt
    while deg[cur] == 2:
        cand = [q for q in nb(cur) if q != prev and frozenset((cur, q)) not in visited_edges]
        if not cand:
            break
        prev, cur = cur, cand[0]
        visited_edges.add(frozenset((prev, cur)))
        path.append(cur)
    return path
nodes = [p for p in pts if deg[p] != 2]
for p in nodes:
    for q in nb(p):
        if frozenset((p, q)) not in visited_edges:
            paths.append(walk(p, q))
for p in pts:  # pure loops
    for q in nb(p):
        if frozenset((p, q)) not in visited_edges:
            paths.append(walk(p, q))

result = []
for path in paths:
    arr = np.array([[x, y] for y, x in path], dtype=np.float32).reshape(-1, 1, 2)
    length = cv2.arcLength(arr, False)
    if length < 25:
        continue
    simp = cv2.approxPolyDP(arr, eps, False).reshape(-1, 2)
    if len(simp) < 2:
        continue
    result.append({"len": float(length), "pts": simp.tolist()})
result.sort(key=lambda r: -r["len"])
data = {"w": w, "h": h, "paths": result}

groups = {"head": [], "body": [], "arms": [], "legs": []}
for r in data["paths"]:
    xs = [p[0] for p in r["pts"]]; ys = [p[1] for p in r["pts"]]
    cx, cy = sum(xs) / len(xs), sum(ys) / len(ys)
    # Fractions of the 840 box (head 300/840, arms outside 330..560 above 430, ...).
    if cy < 0.357 * h and 0.274 * w < cx < 0.714 * w:
        g = "head"
    elif (cx < 0.393 * w or cx > 0.667 * w) and cy < 0.512 * h:
        g = "arms"
    elif cy < 0.595 * h:
        g = "body"
    else:
        g = "legs"
    d = "M" + " L".join(f"{x} {y}" for x, y in r["pts"])
    groups[g].append((min(ys), d))
out = [f"// Generated from {src} by scripts/trace-robot.py. Do not edit by hand.",
       "/** Outline of the mascot, 840x840, grouped in drawing order (top to bottom within each group). */",
       f"export const {name}: {{ group: \"head\" | \"body\" | \"arms\" | \"legs\"; d: string[] }}[] = ["]
for g in ["head", "body", "arms", "legs"]:
    ds = [d for _, d in sorted(groups[g])]
    out.append(f'  {{ group: "{g}", d: [')
    out += [f'    "{d}",' for d in ds]
    out.append("  ] },")
out.append("];")
open(out_ts, "w").write("\n".join(out) + "\n")
print({g: len(v) for g, v in groups.items()})
