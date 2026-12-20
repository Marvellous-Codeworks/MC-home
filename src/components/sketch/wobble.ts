import { seeded } from "./variation";

type Point = readonly [number, number];

const r2 = (n: number) => Math.round(n * 100) / 100;

/**
 * A hand-drawn line from `a` to `b` as one smooth cubic Bézier path: the interior
 * points drift sideways by up to `amp` px (fixed per seed), and the ends lean a
 * little. The wobble lives in the geometry rather than in an SVG filter, so the
 * line anti-aliases cleanly at any pixel density (no 1px stair steps on standard
 * displays).
 */
export function wobblyLine(a: Point, b: Point, seed: string, amp = 0.9): string {
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]];
  const len = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [-dy / len, dx / len];
  // About one bend every 110px: 2 on a button, up to 10 on a wide card.
  const segments = Math.min(10, Math.max(2, Math.round(len / 110)));
  const lean = (salt: number) => (seeded(seed, salt) - 0.5) * amp * 1.2;

  const pts: Point[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const off =
      i === 0 ? lean(1) : i === segments ? lean(2) : (seeded(seed, 10 + i) - 0.5) * 2 * amp;
    pts.push([a[0] + dx * t + nx * off, a[1] + dy * t + ny * off]);
  }

  // Catmull-Rom through the points, written as cubic Béziers.
  let d = `M${r2(pts[0][0])} ${r2(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const [p1, p2] = [pts[i], pts[i + 1]];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${r2(c1[0])} ${r2(c1[1])} ${r2(c2[0])} ${r2(c2[1])} ${r2(p2[0])} ${r2(p2[1])}`;
  }
  return d;
}

/**
 * The four sides of a w×h frame (top, right, bottom, left, in drawing order), each
 * running a little past its corners like a quick pencil rectangle.
 */
export function wobblyFrame(w: number, h: number, seed: string): string[] {
  const ox = Math.min(6, Math.max(1.5, w * 0.005));
  const oy = Math.min(6, Math.max(1.5, h * 0.01));
  return [
    wobblyLine([-ox, 0], [w + ox, 0], `${seed}t`),
    wobblyLine([w, -oy], [w, h + oy], `${seed}r`),
    wobblyLine([w + ox, h], [-ox, h], `${seed}b`),
    wobblyLine([0, h + oy], [0, -oy], `${seed}l`),
  ];
}
