import { useRef } from "react";
import { sketchDelay, useDrawOnView } from "./useDrawOnView";
import { seeded } from "./variation";

/** The shading is drawn in a 400x240 box stretched over the text block. */
const W = 400;
const H = 240;
const CX = W / 2;
const CY = H / 2;
/** Rows of the zig-zag fill, and how many separate strokes they are split into. */
const ROW_STEP = 9;
const PASSES = 4;
const PASS_MS = 220;
const SLANT = 14;

/** Half the blob's width at height `y`: an irregular, seeded oval. */
function halfWidth(seed: string, y: number): number {
  const t = (y - CY) / (CY + 6);
  if (Math.abs(t) >= 1) return 0;
  const wobble = 0.9 + 0.1 * Math.sin(y / 23 + seeded(seed, 1) * 6) + 0.04 * seeded(seed, 2);
  return (CX + 4) * Math.sqrt(1 - t ** 8) * wobble;
}

/** Outline of the blob, for the solid underlayer. */
function blobPath(seed: string): string {
  const left: string[] = [];
  const right: string[] = [];
  for (let y = -4; y <= H + 4; y += 6) {
    const w = halfWidth(seed, y);
    right.push(`${(CX + w).toFixed(1)} ${y}`);
    left.unshift(`${(CX - w).toFixed(1)} ${y}`);
  }
  return `M${right.join(" L")} L${left.join(" L")} Z`;
}

/** The zig-zag fill, split into a few strokes drawn one after the other. */
function hatchPaths(seed: string): string[] {
  const rows: number[] = [];
  for (let y = 4; y <= H - 4; y += ROW_STEP) rows.push(y + seeded(seed, y) * 3);
  const per = Math.ceil(rows.length / PASSES);
  const out: string[] = [];
  for (let p = 0; p < PASSES; p++) {
    const pts = rows.slice(p * per, (p + 1) * per).flatMap((y, i) => {
      const w = halfWidth(seed, y) * (0.94 + 0.06 * seeded(seed, 100 + y));
      // Back and forth, lower on the left than on the right: a slant of about -20°.
      const a = `${(CX - w).toFixed(1)} ${(y + SLANT).toFixed(1)}`;
      const b = `${(CX + w).toFixed(1)} ${(y - SLANT).toFixed(1)}`;
      return i % 2 === 0 ? [a, b] : [b, a];
    });
    if (pts.length) out.push(`M${pts.join(" L")}`);
  }
  return out;
}

/** A few loose strokes running past the edge, so the boundary reads hand-shaded. */
function strays(seed: string): string[] {
  return [0, 1, 2].map((i) => {
    const y = 30 + seeded(seed, 200 + i) * (H - 60);
    const side = i % 2 === 0 ? 1 : -1;
    const w = halfWidth(seed, y);
    const x0 = CX + side * (w - 18);
    const x1 = CX + side * (w + 4 + seeded(seed, 210 + i) * 8);
    return `M${x0.toFixed(1)} ${(y + 8).toFixed(1)} L${x1.toFixed(1)} ${(y - 8).toFixed(1)}`;
  });
}

/**
 * An area coloured in by hand with a paper-toned pencil (light on light, graphite on
 * dark), sitting behind a block of text so what is under it (the scrolling code)
 * drops away. A soft solid underlayer guarantees contrast; dense zig-zag strokes on
 * top, plus a few strays past the edge, give it the hand-shaded look. Seeded, so
 * each instance differs and server and client agree. Scribbles in when it comes into
 * view; final state with reduced motion or without JavaScript. Decorative.
 */
export function PencilShade({
  seed,
  delay = 0,
  className = "",
}: {
  seed: string;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useDrawOnView(ref);
  const hatch = hatchPaths(seed);
  const fade = sketchDelay(delay + 120, { ["--sketch-dur" as string]: `${PASS_MS * PASSES}ms` });
  return (
    <span
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 text-scribble"
    >
      {/* Solid under the text box itself, so the glyphs never sit on code. */}
      <span className="sketch-fade-in absolute inset-0 rounded-[3px] bg-scribble/90" style={fade} />
      <svg
        viewBox={`0 0 ${W} ${H}`}
        preserveAspectRatio="none"
        className={`absolute overflow-visible ${className}`}
      >
        <path
          d={blobPath(seed)}
          fill="currentColor"
          fillOpacity={0.88}
          className="sketch-fade-in"
          style={fade}
        />
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth={8}
          strokeLinecap="round"
          strokeLinejoin="round"
          filter="url(#sketch-rough)"
        >
          {[...hatch, ...strays(seed)].map((d, i) => (
            <path
              key={i}
              d={d}
              pathLength={1}
              vectorEffect="non-scaling-stroke"
              className="sketch-stroke"
              style={sketchDelay(
                delay +
                  (i < hatch.length ? i * PASS_MS : PASSES * PASS_MS + (i - hatch.length) * 60),
                {
                  ["--sketch-dur" as string]: `${i < hatch.length ? PASS_MS + 60 : 180}ms`,
                  ["--sketch-ease" as string]: "linear",
                },
              )}
            />
          ))}
        </g>
      </svg>
    </span>
  );
}
