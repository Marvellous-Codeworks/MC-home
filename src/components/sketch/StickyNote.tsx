import { useRef, type ReactNode } from "react";
import { sketchDelay, useDrawOnView } from "./useDrawOnView";

/** A yellow sticky note that drops onto the page and settles at a slight angle. */
export function StickyNote({
  children,
  rotate = 4,
  delay = 700,
  className = "",
}: {
  children: ReactNode;
  rotate?: number;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useDrawOnView(ref);
  return (
    <span
      aria-hidden="true"
      ref={ref}
      className={`sketch-drop pointer-events-none absolute z-10 block rounded-[2px] bg-sticky px-3 py-2 font-hand text-xl font-medium leading-tight text-sticky-ink shadow-md shadow-foreground/10 ${className}`}
      style={sketchDelay(delay, { ["--sketch-rot" as string]: `${rotate}deg` })}
    >
      {children}
    </span>
  );
}
