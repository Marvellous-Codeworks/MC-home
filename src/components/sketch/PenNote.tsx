import { useId, useRef, type ReactNode } from "react";
import { idleMotion, sketchDelay, useDrawOnView } from "./useDrawOnView";
import { vary } from "./variation";

type Arrow = "left" | "right" | "up" | "down" | "up-left";

/** Which way each arrow points, for the small idle nudge toward its target (px). */
const NUDGE: Record<Arrow, [number, number]> = {
  left: [-2.5, 0],
  right: [2.5, 0],
  up: [0, -2.5],
  down: [0, 2.5],
  "up-left": [-2, -2],
};

const ARROWS: Record<Arrow, { box: string; w: number; h: number; d: string }> = {
  left: { box: "0 0 48 24", w: 40, h: 20, d: "M46 15 C 34 6, 18 6, 4 12 M11 6 L4 12 L12 17" },
  right: { box: "0 0 48 24", w: 40, h: 20, d: "M2 15 C 14 6, 30 6, 44 12 M37 6 L44 12 L36 17" },
  down: { box: "0 0 24 40", w: 18, h: 30, d: "M10 2 C 4 14, 16 24, 12 36 M6 30 L12 37 L17 29" },
  up: { box: "0 0 24 40", w: 18, h: 30, d: "M12 38 C 18 26, 6 16, 12 4 M6 10 L12 3 L18 10" },
  "up-left": { box: "0 0 40 28", w: 34, h: 24, d: "M38 24 C 24 24, 10 18, 6 4 M1 10 L6 3 L12 8" },
};

const SHAFT_MS = 320;
const HEAD_MS = 160;

/** The shaft is drawn first, the head last, as with a real pen. */
function PenArrow({ arrow, delay, seed }: { arrow: Arrow; delay: number; seed: string }) {
  const a = ARROWS[arrow];
  const split = a.d.indexOf(" M");
  const parts = [
    { d: a.d.slice(0, split), start: delay, ms: SHAFT_MS },
    { d: a.d.slice(split + 1), start: delay + SHAFT_MS + 60, ms: HEAD_MS },
  ];
  return (
    <svg
      viewBox={a.box}
      width={a.w}
      height={a.h}
      className="sketch-idle shrink-0 overflow-visible"
      style={idleMotion(
        "sketch-nudge",
        vary(seed, 2400, 3200, 3),
        delay + SHAFT_MS + HEAD_MS + 300 + vary(seed, 0, 900, 4),
        {
          ["--nudge-x" as string]: `${NUDGE[arrow][0]}px`,
          ["--nudge-y" as string]: `${NUDGE[arrow][1]}px`,
        },
      )}
    >
      {parts.map((p, i) => (
        <path
          key={i}
          d={p.d}
          pathLength={1}
          className="sketch-stroke"
          style={sketchDelay(p.start, {
            ["--sketch-dur" as string]: `${p.ms}ms`,
            ["--sketch-ease" as string]: "cubic-bezier(0.35, 0, 0.25, 1)",
          })}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

/**
 * A ballpoint note in the margin, with an optional arrow. The words are written
 * first, in uneven bursts, then after a short pause the arrow is drawn, head last.
 * Decorative: hidden from assistive tech.
 */
export function PenNote({
  children,
  arrow,
  rotate = -4,
  delay = 400,
  hideBelow,
  className = "",
}: {
  children: ReactNode;
  arrow?: Arrow;
  /** Hide on small screens, where the note would overlap the content. */
  hideBelow?: "md" | "lg";
  rotate?: number;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const seed = useId();
  useDrawOnView(ref, true);
  const writeStart = delay + vary(seed, 0, 120);
  const writeMs = vary(seed, 720, 950, 1);
  const arrowStart = writeStart + writeMs + vary(seed, 120, 220, 2);
  const before = arrow === "left" || arrow === "up" || arrow === "up-left";
  const vertical = arrow === "up" || arrow === "down";
  const display =
    hideBelow === "lg" ? "hidden lg:flex" : hideBelow === "md" ? "hidden md:flex" : "flex";
  return (
    <span
      aria-hidden="true"
      ref={ref}
      className={`sketch-idle pointer-events-none absolute z-10 ${display} ${vertical ? "flex-col" : ""} items-center gap-1 whitespace-nowrap font-hand text-2xl font-medium leading-none text-pen ${className}`}
      style={idleMotion(
        "sketch-sway",
        vary(seed, 2600, 3400, 5),
        writeStart + writeMs + vary(seed, 200, 1200, 6),
        {
          rotate: `${rotate}deg`,
          ["--idle-tilt" as string]: `${((vary(seed, 0, 1, 7) ? 1 : -1) * vary(seed, 6, 10, 8)) / 10}deg`,
        },
      )}
    >
      {arrow && before && <PenArrow arrow={arrow} delay={arrowStart} seed={seed} />}
      <span
        className="sketch-write pr-1"
        style={sketchDelay(writeStart, { ["--sketch-dur" as string]: `${writeMs}ms` })}
      >
        {children}
      </span>
      {arrow && !before && <PenArrow arrow={arrow} delay={arrowStart} seed={seed} />}
    </span>
  );
}
