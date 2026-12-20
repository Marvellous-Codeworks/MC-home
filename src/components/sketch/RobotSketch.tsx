import { useRef } from "react";
import { ConstructionLines } from "./ConstructionLines";
import { ROBOT_SKETCH } from "./robot-sketch-paths";
import { sketchDelay, useDrawOnView } from "./useDrawOnView";

export type PoseSketch = typeof ROBOT_SKETCH;

/** When each part of the robot starts drawing (ms after the hero enters view). */
const GROUP_START = { head: 550, body: 850, arms: 1100, legs: 1350 } as const;
/** Gap between strokes in the same group, capped so a busy group does not drag on. */
const STROKE_STAGGER = 12;
const MAX_GROUP_SPREAD = 260;
const STROKE_MS = 560;
/** The real image wipes in once the legs are mostly drawn. */
const REVEAL_DELAY = 1900;
/** Then the guides simply fade away, while the last pose finishes wiping in. */
const GUIDES_OUT_START = 2600;
const GUIDES_OUT_MS = 500;

/** Side poses sketch and wipe in a little after the front one (ms per pose). */
const POSE_STAGGER = 150;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Where a pose stands at angle `deg` round the mascot (0 = front, ±120 = sides):
 * a horizontal ellipse seen slightly from above, smaller and dimmer toward the back.
 * Positions snap to half pixels so the still images stay crisp.
 */
function posePlacement(deg: number, width = 440) {
  const rad = (deg * Math.PI) / 180;
  const front = (1 + Math.cos(rad)) / 2;
  const scale = lerp(0.34, 1, front);
  const snap = (n: number) => Math.round(n * 2) / 2;
  const x = snap(0.4 * width * Math.sin(rad));
  const y = snap(0.12 * width * (1 - front));
  return {
    transform: `translate3d(${x}px, ${y}px, 0) scale(${scale.toFixed(4)})`,
    opacity: lerp(0.3, 1, front).toFixed(3),
    zIndex: String(Math.round(front * 10)),
  };
}

/** Pencil line art of one pose, drawn part by part from `offset` ms, then faded out. */
function PoseLines({ sketch, offset }: { sketch: PoseSketch; offset: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 840 840"
      className="sketch-fade pointer-events-none absolute inset-0 h-full w-full text-pencil"
      style={sketchDelay(REVEAL_DELAY + 150 + offset)}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.9"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {sketch.map(({ group, d }) => (
        <g key={group}>
          {d.map((path, i) => (
            <path
              key={i}
              d={path}
              pathLength={1}
              className="sketch-stroke"
              style={sketchDelay(
                offset + GROUP_START[group] + Math.min(i * STROKE_STAGGER, MAX_GROUP_SPREAD),
                { ["--sketch-dur" as string]: `${STROKE_MS}ms` },
              )}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}

/**
 * The mascot as it is being sketched: guides, then pencil line art traced from the
 * images themselves (see scripts/trace-robot.py), then the real images wipe in over
 * it while the pencil fades out, and the guides fade away. All the poses stand in
 * their final places from the start (front large and centred, the sides smaller and
 * dimmer beside it) and are sketched together, the sides a beat after the front, so
 * nothing appears later or moves afterwards. With reduced motion (or no JavaScript)
 * the images show at once in the same arrangement, and neither the sketch nor the
 * guides are ever visible. Keeps the box size of the plain image (no layout shift).
 */
export function RobotReveal({
  src,
  sketch,
  poses = [],
  className = "",
}: {
  src: string;
  /** Line art of the main pose (defaults to the cheering mascot). */
  sketch?: PoseSketch;
  /** Further poses beside the front one, each with its line art and a scale that evens out its framing. */
  poses?: { src: string; scale: number; sketch?: PoseSketch }[];
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useDrawOnView(ref, true);
  const all = [{ src, scale: 1, sketch: sketch ?? ROBOT_SKETCH }, ...poses];
  return (
    <div ref={ref} className={`relative ${className}`}>
      <ConstructionLines
        className="inset-0 h-full w-full"
        fadeOut={{ at: GUIDES_OUT_START, ms: GUIDES_OUT_MS }}
      />
      <div className="relative h-full w-full">
        {all.map((pose, i) => {
          const offset = i * POSE_STAGGER;
          return (
            <div
              key={pose.src}
              className={`sketch-pose ${i === 0 ? "relative" : "absolute inset-0"} h-full w-full`}
              style={posePlacement((i * 360) / all.length)}
            >
              <div
                className="relative h-full w-full"
                style={
                  pose.scale === 1
                    ? undefined
                    : { transform: `translateY(${(1 - pose.scale) * 30}%) scale(${pose.scale})` }
                }
              >
                {pose.sketch && <PoseLines sketch={pose.sketch} offset={offset} />}
                <img
                  src={pose.src}
                  alt=""
                  aria-hidden="true"
                  width={840}
                  height={840}
                  decoding="async"
                  // Side poses wait until laid out, so a hidden mascot (below lg) fetches
                  // only the front image.
                  loading={i === 0 ? undefined : "lazy"}
                  className="sketch-reveal relative h-full w-full"
                  style={sketchDelay(REVEAL_DELAY + offset)}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
