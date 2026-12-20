import { useRef, type ReactNode } from "react";
import { sketchDelay, useDrawOnView } from "./useDrawOnView";

/**
 * A slightly wobbly pencil rectangle drawn around the children.
 * Only the svg stroke goes through the rough filter: the children stay crisp.
 */
export function PencilFrame({
  children,
  inline = false,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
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
      </svg>
      {children}
    </div>
  );
}
