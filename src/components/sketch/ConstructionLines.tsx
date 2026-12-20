import { useId, useRef } from "react";
import { sketchDelay, useDrawOnView } from "./useDrawOnView";

const SHAPES = [
  { el: "circle", props: { cx: 100, cy: 70, r: 46 } },
  { el: "line", props: { x1: 100, y1: 5, x2: 100, y2: 195 } },
  { el: "line", props: { x1: 10, y1: 118, x2: 190, y2: 118 } },
  { el: "ellipse", props: { cx: 100, cy: 150, rx: 60, ry: 40 } },
] as const;

/**
 * Dashed pencil guides (head circle, axes, body ellipse) behind the mascot.
 * The dashes are revealed through a mask whose solid copies draw one after another.
 */
export function ConstructionLines({
  delay = 100,
  className = "",
}: {
  delay?: number;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  useDrawOnView(ref);
  const maskId = `sketch-guides-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  return (
    <svg
      ref={ref}
      aria-hidden="true"
      viewBox="0 0 200 200"
      className={`pointer-events-none absolute overflow-visible text-pencil ${className}`}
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
                style={sketchDelay(delay + i * 120)}
              />
            ))}
          </g>
        </mask>
      </defs>
      <g
        mask={`url(#${maskId})`}
        fill="none"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeDasharray="3 3"
        opacity="0.55"
      >
        {SHAPES.map(({ el: El, props }, i) => (
          <El key={i} {...props} />
        ))}
      </g>
    </svg>
  );
}
