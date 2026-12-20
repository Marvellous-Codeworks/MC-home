import { useId, useRef } from "react";
import { sketchDelay, useDrawOnView } from "./useDrawOnView";

const SHAPES = [
  { el: "circle", props: { cx: 100, cy: 70, r: 46 } },
  { el: "line", props: { x1: 100, y1: 5, x2: 100, y2: 195 } },
  { el: "line", props: { x1: 10, y1: 118, x2: 190, y2: 118 } },
  { el: "ellipse", props: { cx: 100, cy: 150, rx: 60, ry: 40 } },
] as const;

/**
 * Dashed pencil guides (head circle, axes, body ellipse) behind the mascot, laid down
 * slowly and lightly before the robot itself. The dashes fade in while they are
 * revealed through a mask whose solid copies draw one after another.
 * With `fadeOut`, they fade away again once their job is done (see RobotReveal); with
 * reduced motion or without JavaScript they are then never shown at all.
 */
export function ConstructionLines({
  delay = 0,
  fadeOut,
  className = "",
}: {
  delay?: number;
  /** When the guides fade away, and how long it takes (ms after coming into view). */
  fadeOut?: { at: number; ms: number };
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  useDrawOnView(ref);
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const maskId = `sketch-guides-${uid}`;
  return (
    <svg
      ref={ref}
      aria-hidden="true"
      viewBox="0 0 200 200"
      className={`sketch-fade-in ${fadeOut ? "sketch-intro-only" : ""} pointer-events-none absolute overflow-visible text-pencil ${className}`}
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
      </defs>
      <g
        className={fadeOut ? "sketch-fade-out" : undefined}
        style={
          fadeOut
            ? sketchDelay(fadeOut.at, { ["--sketch-dur" as string]: `${fadeOut.ms}ms` })
            : undefined
        }
      >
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
