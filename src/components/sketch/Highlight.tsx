import { useRef, type ReactNode } from "react";
import { sketchDelay, useDrawOnView } from "./useDrawOnView";

/** Yellow highlighter swept behind a short phrase, left to right, when it comes into view. */
export function Highlight({
  children,
  delay = 250,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useDrawOnView(ref);
  return (
    <span
      ref={ref}
      className={`relative inline-block whitespace-nowrap ${className}`}
      style={sketchDelay(delay)}
    >
      <span
        aria-hidden="true"
        className="sketch-sweep absolute -inset-x-[0.12em] bottom-[0.04em] h-[0.48em] -rotate-1 rounded-[2px] bg-highlighter"
      />
      <span className="relative">{children}</span>
    </span>
  );
}
