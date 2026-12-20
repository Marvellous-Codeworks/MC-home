import { useRef } from "react";
import { sketchDelay, useDrawOnView } from "./useDrawOnView";

/** Short stroke down, then a fast flick up: the two halves of a ballpoint tick. */
const DOWN = { d: "M3 13 C 6 15, 8 18, 10 20", ms: 170, ease: "cubic-bezier(0.4, 0, 0.6, 1)" };
const FLICK = { d: "M10 20 C 14 13, 19 8, 25 3", ms: 240, ease: "cubic-bezier(0.5, 0, 0.2, 1)" };

/** A ballpoint tick that draws itself in. */
export function PenCheck({ delay = 0, className = "" }: { delay?: number; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useDrawOnView(ref);
  return (
    <svg
      ref={ref}
      aria-hidden="true"
      viewBox="0 0 28 24"
      width="28"
      height="24"
      className={`overflow-visible text-pen ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {[DOWN, FLICK].map((part, i) => (
        <path
          key={i}
          d={part.d}
          pathLength={1}
          className="sketch-stroke"
          style={sketchDelay(delay + (i === 0 ? 0 : DOWN.ms + 20), {
            ["--sketch-dur" as string]: `${part.ms}ms`,
            ["--sketch-ease" as string]: part.ease,
          })}
        />
      ))}
    </svg>
  );
}
