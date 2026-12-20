import { useRef } from "react";
import { ConstructionLines } from "./ConstructionLines";
import { ROBOT_SKETCH } from "./robot-sketch-paths";
import { idleMotion, sketchDelay, useDrawOnView } from "./useDrawOnView";

/** When each part of the robot starts drawing (ms after the hero enters view). */
const GROUP_START = { head: 550, body: 850, arms: 1100, legs: 1350 } as const;
/** Gap between strokes in the same group, capped so a busy group does not drag on. */
const STROKE_STAGGER = 12;
const MAX_GROUP_SPREAD = 260;
const STROKE_MS = 560;
/** The real image wipes in once the legs are mostly drawn. */
const REVEAL_DELAY = 1900;
/** Then an eraser rubs out the guides: enters, scrubs (in sync with the mask), leaves. */
const ERASER_START = 2500;
const ERASER_ENTER = 200;
const ERASER_SCRUB = 1400;
const ERASER_TOTAL = 1850;

/** A few crumbs dropped along the way: where (% of the box) and when (ms). */
const CRUMBS = [
  { x: 78, y: 80, at: ERASER_START + 500 },
  { x: 18, y: 58, at: ERASER_START + 900 },
  { x: 70, y: 30, at: ERASER_START + 1250 },
];

/** A pink and white pencil eraser in the same ink as the rest of the sketch. */
function Eraser() {
  return (
    <svg viewBox="0 0 64 32" width="56" height="28" className="overflow-visible">
      <g strokeWidth="1.6" strokeLinejoin="round" className="stroke-foreground">
        <path d="M6 7 Q5 4 9 4 L30 4 L30 28 L9 28 Q5 28 6 24 Z" className="fill-eraser-sleeve" />
        <path d="M30 4 L56 4 Q60 4 60 8 L60 24 Q60 28 56 28 L30 28 Z" className="fill-eraser" />
        <path d="M14 9 L14 23 M20 9 L20 23" fill="none" strokeWidth="1" opacity="0.5" />
      </g>
    </svg>
  );
}

/**
 * The mascot as it is being sketched: guides, then pencil line art traced from the
 * image itself (see scripts/trace-robot.py), then the real image wipes in over it
 * while the pencil fades out, and an eraser rubs the guides away behind the robot.
 * With reduced motion (or no JavaScript) the image shows at once and neither the
 * sketch, the guides nor the eraser is ever visible. Keeps the box size of the plain image (no layout shift).
 */
export function RobotReveal({ src, className = "" }: { src: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useDrawOnView(ref, true);
  return (
    <div ref={ref} className={`relative ${className}`}>
      <ConstructionLines
        className="inset-0 h-full w-full"
        erase={{ at: ERASER_START + ERASER_ENTER, ms: ERASER_SCRUB }}
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 840 840"
        className="sketch-fade pointer-events-none absolute inset-0 h-full w-full text-pencil"
        style={sketchDelay(REVEAL_DELAY + 150)}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {ROBOT_SKETCH.map(({ group, d }) => (
          <g key={group}>
            {d.map((path, i) => (
              <path
                key={i}
                d={path}
                pathLength={1}
                className="sketch-stroke"
                style={sketchDelay(
                  GROUP_START[group] + Math.min(i * STROKE_STAGGER, MAX_GROUP_SPREAD),
                  { ["--sketch-dur" as string]: `${STROKE_MS}ms` },
                )}
              />
            ))}
          </g>
        ))}
      </svg>
      {/* Clip box a little larger than the robot, so the eraser never widens the page. */}
      <div aria-hidden="true" className="pointer-events-none absolute -inset-12 overflow-hidden">
        <div
          className="sketch-eraser absolute inset-12"
          style={sketchDelay(ERASER_START, { ["--sketch-dur" as string]: `${ERASER_TOTAL}ms` })}
        >
          <div className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2">
            <div className="sketch-eraser-wobble">
              <Eraser />
            </div>
          </div>
        </div>
      </div>
      {CRUMBS.map((c, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="sketch-crumb pointer-events-none absolute size-1 rounded-full bg-pencil/60"
          style={sketchDelay(c.at, { left: `${c.x}%`, top: `${c.y}%` })}
        />
      ))}
      <img
        src={src}
        alt=""
        width={840}
        height={840}
        className="sketch-reveal sketch-idle relative h-full w-full"
        style={idleMotion("sketch-float", 5600, REVEAL_DELAY + 900, sketchDelay(REVEAL_DELAY))}
      />
    </div>
  );
}
