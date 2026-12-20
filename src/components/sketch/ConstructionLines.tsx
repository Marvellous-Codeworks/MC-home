import { useId, useRef } from "react";
import { sketchDelay, useDrawOnView } from "./useDrawOnView";

const SHAPES = [
  { el: "circle", props: { cx: 100, cy: 70, r: 46 } },
  { el: "line", props: { x1: 100, y1: 5, x2: 100, y2: 195 } },
  { el: "line", props: { x1: 10, y1: 118, x2: 190, y2: 118 } },
  { el: "ellipse", props: { cx: 100, cy: 150, rx: 60, ry: 40 } },
] as const;

/** Zig-zag the eraser scrubs along, bottom-right to top (guide coordinates). */
export const ERASER_PATH =
  "M192 196 L12 178 L190 150 L10 126 L192 104 L12 82 L190 58 L14 34 L188 10 L100 -4";

/**
 * Dashed pencil guides (head circle, axes, body ellipse) behind the mascot, laid down
 * slowly and lightly before the robot itself. The dashes fade in while they are
 * revealed through a mask whose solid copies draw one after another.
 * With `erase`, a second mask rubs them out again along ERASER_PATH (see RobotReveal);
 * with reduced motion or without JavaScript they are then never shown at all.
 */
export function ConstructionLines({
  delay = 0,
  erase,
  className = "",
}: {
  delay?: number;
  /** When to rub the guides out, and how long it takes (ms after coming into view). */
  erase?: { at: number; ms: number };
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  useDrawOnView(ref);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const maskId = `sketch-guides-${uid}`;
  const eraseId = `sketch-erase-${uid}`;
  return (
    <svg
      ref={ref}
      aria-hidden="true"
      viewBox="0 0 200 200"
      className={`sketch-fade-in ${erase ? "sketch-erased" : ""} pointer-events-none absolute overflow-visible text-pencil ${className}`}
      style={sketchDelay(delay, { ["--sketch-dur" as string]: "900ms" })}
    >
      <defs>
        <mask id={maskId} maskUnits="userSpaceOnUse" x="-20" y="-20" width="240" height="240">
          <g fill="none" stroke="white" strokeWidth="4">
            {SHAPES.map(({ el: El, props }, i) => (
              <El
                key={i}
                {...props}
                pathLength={1}
                className="sketch-stroke"
                style={sketchDelay(delay + i * 150, {
                  ["--sketch-dur" as string]: "1000ms",
                  ["--sketch-ease" as string]: "cubic-bezier(0.4, 0, 0.6, 1)",
                })}
              />
            ))}
          </g>
        </mask>
        {erase && (
          <mask id={eraseId} maskUnits="userSpaceOnUse" x="-20" y="-20" width="240" height="240">
            <rect x="-20" y="-20" width="240" height="240" fill="white" />
            <path
              d={ERASER_PATH}
              pathLength={1}
              className="sketch-stroke"
              fill="none"
              stroke="black"
              strokeWidth="50"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={sketchDelay(erase.at, {
                ["--sketch-dur" as string]: `${erase.ms}ms`,
                ["--sketch-ease" as string]: "linear",
              })}
            />
          </mask>
        )}
      </defs>
      <g mask={erase ? `url(#${eraseId})` : undefined}>
        <g
          mask={`url(#${maskId})`}
          fill="none"
          stroke="currentColor"
          strokeWidth="0.8"
          strokeDasharray="3 3"
          opacity="0.45"
        >
          {SHAPES.map(({ el: El, props }, i) => (
            <El key={i} {...props} />
          ))}
        </g>
      </g>
    </svg>
  );
}
