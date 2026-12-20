import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { sketchDelay, useDrawOnView } from "./useDrawOnView";
import { vary } from "./variation";
import { wobblyFrame } from "./wobble";

/**
 * Before the frame is measured (server render, no JavaScript): straight sides in a
 * 100×100 box stretched over the element. Top, right, bottom, left, each drawn in
 * the direction a hand would go round, a little past the corners.
 */
const STRAIGHT = ["M-0.5 0 H100.5", "M100 -1 V101", "M100.5 100 H-0.5", "M0 101 V-1"];

/** Start and duration of each side: one after another, with small seeded gaps. */
function frameTimings(seed: string, delay: number) {
  const out: { ms: number; start: number }[] = [];
  let at = delay + vary(seed, 0, 160);
  for (let i = 0; i < 4; i++) {
    const ms = vary(seed, 170, 250, i + 1);
    out.push({ ms, start: at });
    at += ms + vary(seed, 10, 50, i + 11);
  }
  return out;
}

/**
 * A pencil rectangle drawn round the children one side at a time, with the sides
 * running slightly past the corners. Each frame gets its own start offset and pace,
 * so frames next to each other do not move in step. The wobble is in the path
 * geometry, measured to the element's size, so lines stay smooth on standard
 * (1x) displays too; the children are never touched.
 */
export function PencilFrame({
  children,
  inline = false,
  tone = "pencil",
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  inline?: boolean;
  /** pencil: grey frame just outside the box; ink: frame on the box edge for filled buttons (ink in light, pencil in dark). */
  tone?: "pencil" | "ink";
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const seed = useId();
  const svg = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  useDrawOnView(ref);
  const sides = frameTimings(seed, delay);

  useEffect(() => {
    const el = svg.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => {
      const w = Math.round(entry.contentRect.width);
      const h = Math.round(entry.contentRect.height);
      setSize((old) => (old && old.w === w && old.h === h ? old : { w, h }));
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const paths = size && size.w > 0 && size.h > 0 ? wobblyFrame(size.w, size.h, seed) : STRAIGHT;
  return (
    <div ref={ref} className={`relative ${inline ? "inline-flex" : ""} ${className}`}>
      <svg
        ref={svg}
        aria-hidden="true"
        viewBox={size ? `0 0 ${size.w} ${size.h}` : "0 0 100 100"}
        preserveAspectRatio="none"
        className={`pointer-events-none absolute overflow-visible ${
          tone === "ink"
            ? "inset-0 h-full w-full text-foreground dark:text-pencil"
            : "-left-px -top-px h-[calc(100%+2px)] w-[calc(100%+2px)] text-pencil"
        }`}
      >
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          shapeRendering="geometricPrecision"
        >
          {sides.map(({ ms, start }, i) => (
            <path
              key={i}
              d={paths[i]}
              vectorEffect="non-scaling-stroke"
              pathLength={1}
              className="sketch-stroke"
              style={sketchDelay(start, {
                ["--sketch-dur" as string]: `${ms}ms`,
                ["--sketch-ease" as string]: "cubic-bezier(0.45, 0.05, 0.55, 1)",
              })}
            />
          ))}
        </g>
      </svg>
      {children}
    </div>
  );
}
