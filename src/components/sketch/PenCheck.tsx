import { useRef } from "react";
import { sketchDelay, useDrawOnView } from "./useDrawOnView";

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
      style={sketchDelay(delay)}
    >
      <path
        d="M3 13 C 6 15, 8 18, 10 20 C 14 13, 19 8, 25 3"
        pathLength={1}
        className="sketch-stroke"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
