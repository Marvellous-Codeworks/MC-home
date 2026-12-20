import { useRef, type CSSProperties } from "react";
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

/** Companions sketch and wipe in one after another, a little after the front pose. */
const POSE_STAGGER = 110;

/** Layout unit: positions are given in units of a 440 box and scale with the real box. */
const UNIT = 440;

/**
 * A companion standing round the front pose, in units of a 440 box (see UNIT):
 * `size` is its share of the front pose's box, `x` the centre of its box, `ground`
 * where its feet (the bottom of its figure, `foot` share down its image) rest.
 * Smaller and slightly faded further back (`opacity`), stacked by `z`
 * (the front pose sits at 5); `flip` mirrors it to face the other way. `blur` (px)
 * keeps it out of focus behind the sharp front pose, more the further back it is;
 * only the image is blurred, its pencil sketch is drawn sharp.
 */
export interface Companion {
  src: string;
  sketch?: PoseSketch;
  size: number;
  x: number;
  ground: number;
  foot: number;
  flip?: boolean;
  opacity?: number;
  blur?: number;
  /** Viewport width from which this companion shows (where the hero has room for it). */
  from?: CompanionFrom;
  z: number;
}

/** Breakpoints a companion can start at, with their (static) Tailwind classes. */
const FROM_CLASS = { 1100: "hidden min-[1100px]:block", 1280: "hidden xl:block" } as const;
export type CompanionFrom = keyof typeof FROM_CLASS;

/** 1x1 transparent GIF: the image source below `companionsFrom`. */
const BLANK_GIF = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

const pct = (px: number) => `${((Math.round(px) / UNIT) * 100).toFixed(4)}%`;

function companionStyle(c: Companion): CSSProperties {
  const w = c.size * UNIT;
  return {
    left: pct(c.x - w / 2),
    top: pct(c.ground - c.foot * w),
    width: pct(w),
    height: pct(w),
    opacity: c.opacity,
    zIndex: c.z,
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
 * The mascot and its crew as they are being sketched: guides, then pencil line art
 * traced from the images themselves (see scripts/trace-robot.py), then the real
 * images wipe in over it while the pencil fades out, and the guides fade away.
 * Everyone stands in their final place from the start and is sketched in one go,
 * each companion a beat after the last, so nothing appears later or moves afterwards.
 * With reduced motion (or no JavaScript) the images show at once in the same
 * arrangement, and neither the sketch nor the guides are ever visible. Keeps the
 * box size of the front image (no layout shift); companions may reach past it.
 */
export function RobotReveal({
  src,
  sketch,
  companions = [],
  companionsFrom,
  className = "",
}: {
  src: string;
  /** Line art of the front pose (defaults to the cheering mascot). */
  sketch?: PoseSketch;
  companions?: Companion[];
  /** Viewport width (px) from which the companions show; below it their images are not fetched. */
  companionsFrom?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useDrawOnView(ref, true);
  const front = sketch ?? ROBOT_SKETCH;
  return (
    <div ref={ref} className={`pointer-events-none relative ${className}`}>
      <ConstructionLines
        className="inset-0 h-full w-full"
        fadeOut={{ at: GUIDES_OUT_START, ms: GUIDES_OUT_MS }}
      />
      <div className="sketch-pose relative z-[5] h-full w-full">
        <PoseLines sketch={front} offset={0} />
        <img
          src={src}
          alt=""
          aria-hidden="true"
          width={840}
          height={840}
          decoding="async"
          className="sketch-reveal relative h-full w-full"
          style={sketchDelay(REVEAL_DELAY)}
        />
      </div>
      {companions.map((c, i) => {
        const offset = (i + 1) * POSE_STAGGER;
        const hiddenBelow = Math.max(companionsFrom ?? 0, c.from ?? 0);
        return (
          <div
            key={c.src}
            className={`sketch-pose absolute ${c.from ? FROM_CLASS[c.from] : ""}`}
            style={companionStyle(c)}
          >
            <div
              className="relative h-full w-full"
              style={c.flip ? { transform: "scaleX(-1)" } : undefined}
            >
              {c.sketch && <PoseLines sketch={c.sketch} offset={offset} />}
              <picture>
                {/* Where it is hidden, an empty source, so nothing downloads. */}
                {hiddenBelow > 0 && (
                  <source media={`(max-width: ${hiddenBelow - 0.02}px)`} srcSet={BLANK_GIF} />
                )}
                <img
                  src={c.src}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  loading="lazy"
                  className="sketch-reveal relative h-full w-full"
                  style={sketchDelay(
                    REVEAL_DELAY + offset,
                    c.blur ? { filter: `blur(${c.blur}px) saturate(0.85)` } : undefined,
                  )}
                />
              </picture>
            </div>
          </div>
        );
      })}
    </div>
  );
}
