import { useId, useRef, type ReactNode } from "react";
import { idleMotion, sketchDelay, useDrawOnView } from "./useDrawOnView";
import { vary } from "./variation";

/**
 * A red marker loop drawn around inline content in one quick gesture: it starts at
 * the top left, speeds up round the far side and runs past its own start.
 */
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
  const seed = useId();
  useDrawOnView(ref, true);
  return (
    <span
      ref={ref}
      className={`relative inline-block ${className}`}
      style={sketchDelay(delay + vary(seed, 0, 80), {
        ["--sketch-dur" as string]: `${vary(seed, 480, 600, 1)}ms`,
        ["--sketch-ease" as string]: "cubic-bezier(0.55, 0, 0.35, 1)",
      })}
    >
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 100 50"
        preserveAspectRatio="none"
        style={idleMotion("sketch-breathe", vary(seed, 3200, 4000, 2), delay + 900)}
        className="sketch-idle pointer-events-none absolute -left-4 -top-3 h-[calc(100%+1.5rem)] w-[calc(100%+2rem)] overflow-visible text-brand"
      >
        <path
          d="M14 13 C 38 3, 90 5, 94 23 C 97 41, 28 49, 9 34 C 2 26, 8 12, 30 8"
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
