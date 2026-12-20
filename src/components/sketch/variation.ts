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
