import { useId, useRef, type ReactNode } from "react";
import { sketchDelay, useDrawOnView } from "./useDrawOnView";
import { vary } from "./variation";

/** Top, right, bottom, left, each drawn in the direction a hand would go round. */
const SIDES = [
  { x1: "-0.5%", y1: "0", x2: "100.5%", y2: "0" },
  { x1: "100%", y1: "-1%", x2: "100%", y2: "101%" },
  { x1: "100.5%", y1: "100%", x2: "-0.5%", y2: "100%" },
  { x1: "0", y1: "101%", x2: "0", y2: "-1%" },
] as const;

/** Start and duration of each side: one after another, with small seeded gaps. */
function frameTimings(seed: string, delay: number) {
  const out: { side: (typeof SIDES)[number]; ms: number; start: number }[] = [];
  let at = delay + vary(seed, 0, 160);
  for (const [i, side] of SIDES.entries()) {
    const ms = vary(seed, 170, 250, i + 1);
    out.push({ side, ms, start: at });
    at += ms + vary(seed, 10, 50, i + 11);
  }
  return out;
}

/**
 * A pencil rectangle drawn round the children one side at a time, with the sides
 * running slightly past the corners. Each frame gets its own start offset and pace,
 * so frames next to each other do not move in step. Only the strokes go through the
 * rough filter: the children stay crisp.
 */
export function PencilFrame({
  children,
  inline = false,
  tone = "pencil",
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  inline?: boolean;
  /** pencil: grey frame just outside the box; ink: frame on the box edge for filled buttons (ink in light, pencil in dark). */
  tone?: "pencil" | "ink";
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seed = useId();
  useDrawOnView(ref);
  const sides = frameTimings(seed, delay);
  return (
    <div ref={ref} className={`relative ${inline ? "inline-flex" : ""} ${className}`}>
      <svg
        aria-hidden="true"
        className={`pointer-events-none absolute overflow-visible ${
          tone === "ink"
            ? "inset-0 h-full w-full text-foreground dark:text-pencil"
            : "-left-px -top-px h-[calc(100%+2px)] w-[calc(100%+2px)] text-pencil"
        }`}
      >
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          filter="url(#sketch-rough)"
        >
          {sides.map(({ side, ms, start }, i) => (
            <line
              key={i}
              {...side}
              pathLength={1}
              className="sketch-stroke"
              style={sketchDelay(start, {
                ["--sketch-dur" as string]: `${ms}ms`,
                ["--sketch-ease" as string]: "cubic-bezier(0.45, 0.05, 0.55, 1)",
              })}
            />
          ))}
        </g>
      </svg>
      {children}
    </div>
  );
}
