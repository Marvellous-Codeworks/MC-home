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

/**
 * The mascot as it is being sketched: guides, then pencil line art traced from the
 * image itself (see scripts/trace-robot.py), then the real image wipes in over it
 * while the pencil fades out. With reduced motion the image shows at once and the
 * sketch is never visible. Keeps the box size of the plain image (no layout shift).
 */
export function RobotReveal({ src, className = "" }: { src: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useDrawOnView(ref, true);
  return (
    <div ref={ref} className={`relative ${className}`}>
      <ConstructionLines className="inset-0 h-full w-full" />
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
