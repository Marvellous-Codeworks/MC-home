import { useRef, type ReactNode } from "react";
import { sketchDelay, useDrawOnView } from "./useDrawOnView";

/**
 * A slightly wobbly pencil rectangle (or just its top line) drawn around the children.
 * Only the svg stroke goes through the rough filter: the children stay crisp.
 */
export function PencilFrame({
  children,
  variant = "box",
  inline = false,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  variant?: "box" | "top";
  inline?: boolean;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useDrawOnView(ref);
  return (
    <div
      ref={ref}
      className={`relative ${inline ? "inline-flex" : ""} ${className}`}
      style={sketchDelay(delay)}
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute -left-[3px] -top-[3px] h-[calc(100%+6px)] w-[calc(100%+6px)] overflow-visible text-pencil"
      >
        {variant === "box" ? (
          <rect
            x="2"
            y="2"
            rx="4"
            pathLength={1}
            className="sketch-stroke"
            style={{ width: "calc(100% - 4px)", height: "calc(100% - 4px)" }}
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            filter="url(#sketch-rough)"
          />
        ) : (
          <line
            x1="3"
            y1="3"
            x2="100%"
            y2="3"
            pathLength={1}
            className="sketch-stroke"
            stroke="currentColor"
            strokeWidth="1.6"
            filter="url(#sketch-rough)"
          />
        )}
      </svg>
      {children}
    </div>
  );
}
