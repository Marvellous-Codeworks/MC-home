import { useId, useRef, type ReactNode } from "react";
import { sketchDelay, useDrawOnView } from "./useDrawOnView";
import { vary } from "./variation";

/**
 * Yellow highlighter swept behind a phrase in two passes, left to right, when it
 * comes into view. The mark is a background cloned on every line box, so long
 * phrases can wrap. Each instance gets its own small timing offset.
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
  const seed = useId();
  useDrawOnView(ref);
  return (
    <span
      ref={ref}
      className={`sketch-highlight ${className}`}
      style={sketchDelay(delay + vary(seed, 0, 140), {
        ["--sketch-dur" as string]: `${vary(seed, 820, 980, 1)}ms`,
      })}
    >
      {children}
    </span>
  );
}
