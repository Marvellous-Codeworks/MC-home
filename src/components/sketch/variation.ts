/**
 * Deterministic "randomness" for sketch timings. The same seed always gives the same
 * number, on the server and in the browser, so markup never differs between them.
 * Seed with useId() or an index, never Math.random().
 */
export function seeded(seed: string | number, salt = 0): number {
  let h = 2166136261 ^ salt;
  const text = String(seed);
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  h ^= h >>> 13;
  h = Math.imul(h, 1540483477);
  h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}

/** A whole number between `min` and `max` (inclusive), fixed for a given seed and salt. */
export function vary(seed: string | number, min: number, max: number, salt = 0): number {
  return Math.round(min + seeded(seed, salt) * (max - min));
}

/**
 * A slightly irregular rounded box in a 0–100 square (use with
 * preserveAspectRatio="none"): corners and sides each lean a little, fixed per seed.
 * Sides bow by up to `bow` units; corners shift by up to `lean` units.
 */
export function wobblyRect(seed: string | number, salt = 0, lean = 1.2, bow = 2.2): string {
  const j = (i: number, amp: number) => (seeded(seed, salt * 100 + i) * 2 - 1) * amp;
  const r = (n: number) => Math.round(n * 10) / 10;
  const tl = [1 + j(1, lean), 2 + j(2, lean * 1.6)];
  const tr = [99 + j(3, lean), 2 + j(4, lean * 1.6)];
  const br = [99 + j(5, lean), 98 + j(6, lean * 1.6)];
  const bl = [1 + j(7, lean), 98 + j(8, lean * 1.6)];
  const rx = 3;
  const ry = 9;
  const p = (x: number, y: number) => `${r(x)} ${r(y)}`;
  return [
    `M${p(tl[0] + rx, tl[1])}`,
    `Q${p(50, (tl[1] + tr[1]) / 2 + j(9, bow))} ${p(tr[0] - rx, tr[1])}`,
    `Q${p(tr[0], tr[1])} ${p(tr[0], tr[1] + ry)}`,
    `Q${p((tr[0] + br[0]) / 2 + j(10, bow * 0.4), 50)} ${p(br[0], br[1] - ry)}`,
    `Q${p(br[0], br[1])} ${p(br[0] - rx, br[1])}`,
    `Q${p(50, (br[1] + bl[1]) / 2 + j(11, bow))} ${p(bl[0] + rx, bl[1])}`,
    `Q${p(bl[0], bl[1])} ${p(bl[0], bl[1] - ry)}`,
    `Q${p((bl[0] + tl[0]) / 2 + j(12, bow * 0.4), 50)} ${p(tl[0], tl[1] + ry)}`,
    `Q${p(tl[0], tl[1])} ${p(tl[0] + rx, tl[1])}Z`,
  ].join(" ");
}
