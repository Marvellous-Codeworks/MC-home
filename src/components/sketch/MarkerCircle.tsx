import { useRef, type ReactNode } from "react";
import { sketchDelay, useDrawOnView } from "./useDrawOnView";

/** A red marker loop drawn around inline content. */
export function MarkerCircle({
  children,
  delay = 500,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useDrawOnView(ref);
  return (
    <span ref={ref} className={`relative inline-block ${className}`} style={sketchDelay(delay)}>
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 50"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -left-4 -top-3 h-[calc(100%+1.5rem)] w-[calc(100%+2rem)] overflow-visible text-brand"
      >
        <path
          d="M8 26 C 6 8, 90 4, 94 22 C 97 40, 20 48, 9 30"
          pathLength={1}
          className="sketch-stroke"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </span>
  );
}
