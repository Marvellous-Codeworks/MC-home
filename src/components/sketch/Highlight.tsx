import { useRef, type ReactNode } from "react";
import { sketchDelay, useDrawOnView } from "./useDrawOnView";

/**
 * Yellow highlighter swept behind a phrase, left to right, when it comes into view.
 * The mark is a background cloned on every line box, so long phrases can wrap.
 */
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
    <span ref={ref} className={`sketch-highlight ${className}`} style={sketchDelay(delay)}>
      {children}
    </span>
  );
}
