import { useId, useRef, type ReactNode } from "react";
import { sketchDelay, useDrawOnView } from "./useDrawOnView";
import { vary } from "./variation";

/**
 * Text on an inverted marker, line by line (ink band and paper text on light, washed
 * white band and ink text on dark): every wrapped line gets its own band (the background is cloned per line box) with a solid paper layer under
 * it, so whatever is behind the text (the scrolling code) never shows through the
 * glyphs. Two passes, like the hero Highlight: a full band, then a quicker stroke
 * along the bottom. Seeded height offset and timing per instance; final state with
 * reduced motion or without JavaScript.
 */
export function MarkerText({
  children,
  delay = 0,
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
      className={`sketch-marker-text ${className}`}
      style={sketchDelay(delay + vary(seed, 0, 90), {
        ["--sketch-dur" as string]: `${vary(seed, 760, 900, 1)}ms`,
        ["--mark-y" as string]: `${vary(seed, 40, 62, 2)}%`,
      })}
    >
      {children}
    </span>
  );
}
