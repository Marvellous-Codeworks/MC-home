import { useRef, type ReactNode } from "react";
import { sketchDelay, useDrawOnView } from "./useDrawOnView";

type Arrow = "left" | "right" | "up" | "down" | "up-left";

const ARROWS: Record<Arrow, { box: string; w: number; h: number; d: string }> = {
  left: { box: "0 0 48 24", w: 40, h: 20, d: "M46 15 C 34 6, 18 6, 4 12 M11 6 L4 12 L12 17" },
  right: { box: "0 0 48 24", w: 40, h: 20, d: "M2 15 C 14 6, 30 6, 44 12 M37 6 L44 12 L36 17" },
  down: { box: "0 0 24 40", w: 18, h: 30, d: "M10 2 C 4 14, 16 24, 12 36 M6 30 L12 37 L17 29" },
  up: { box: "0 0 24 40", w: 18, h: 30, d: "M12 38 C 18 26, 6 16, 12 4 M6 10 L12 3 L18 10" },
  "up-left": { box: "0 0 40 28", w: 34, h: 24, d: "M38 24 C 24 24, 10 18, 6 4 M1 10 L6 3 L12 8" },
};

function PenArrow({ arrow }: { arrow: Arrow }) {
  const a = ARROWS[arrow];
  return (
    <svg viewBox={a.box} width={a.w} height={a.h} className="shrink-0 overflow-visible">
      <path
        d={a.d}
        pathLength={1}
        className="sketch-stroke"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * A ballpoint note in the margin, with an optional arrow. The arrow draws first,
 * then the words are written left to right. Decorative: hidden from assistive tech.
 */
export function PenNote({
  children,
  arrow,
  tone = "pen",
  rotate = -4,
  delay = 400,
  hideBelow,
  className = "",
}: {
  children: ReactNode;
  arrow?: Arrow;
  /** Hide on small screens, where the note would overlap the content. */
  hideBelow?: "md" | "lg";
  tone?: "pen" | "brand";
  rotate?: number;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  useDrawOnView(ref);
  const before = arrow === "left" || arrow === "up" || arrow === "up-left";
  const vertical = arrow === "up" || arrow === "down";
  const display =
    hideBelow === "lg" ? "hidden lg:flex" : hideBelow === "md" ? "hidden md:flex" : "flex";
  return (
    <span
      aria-hidden="true"
      ref={ref}
      className={`pointer-events-none absolute z-10 ${display} ${vertical ? "flex-col" : ""} items-center gap-1 whitespace-nowrap font-hand text-2xl font-medium leading-none ${tone === "brand" ? "text-brand" : "text-pen"} ${className}`}
      style={sketchDelay(delay, { rotate: `${rotate}deg` })}
    >
      {arrow && before && <PenArrow arrow={arrow} />}
      <span className="sketch-write pr-1" style={sketchDelay(delay + (arrow && before ? 350 : 0))}>
        {children}
      </span>
      {arrow && !before && (
        <span style={sketchDelay(delay + 450)}>
          <PenArrow arrow={arrow} />
        </span>
      )}
    </span>
  );
}
