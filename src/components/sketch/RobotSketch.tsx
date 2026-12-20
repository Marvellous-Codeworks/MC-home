import { useEffect, useRef, type RefObject } from "react";
import { ConstructionLines } from "./ConstructionLines";
import { ROBOT_SKETCH } from "./robot-sketch-paths";

export type PoseSketch = typeof ROBOT_SKETCH;
import { sketchDelay, useDrawOnView } from "./useDrawOnView";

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

/** Side poses sketch and wipe in a little after the front one (ms per ring slot). */
const POSE_STAGGER = 150;

/** As soon as the eraser leaves, the ring starts turning. */
const CAROUSEL_START = ERASER_START + ERASER_TOTAL + 150;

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

/** Ring motion: each step turns the ring by 120°, then it rests on the new front pose. */
const TURN_MS = 1000;
const DWELL_MS = 1800;

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Where a pose sits on the ring at angle `deg` (0 = front, ±120 = sides, 180 = back):
 * a horizontal ellipse seen slightly from above, smaller and dimmer toward the back.
 */
function ringPlacement(deg: number, width = 440, rest = false) {
  const rad = (deg * Math.PI) / 180;
  const front = (1 + Math.cos(rad)) / 2;
  const scale = lerp(0.34, 1, front);
  // At rest, snap to half pixels so the images do not shimmer between frames.
  const snap = (n: number) => (rest ? Math.round(n * 2) / 2 : Math.round(n * 100) / 100);
  const x = snap(0.4 * width * Math.sin(rad));
  const y = snap(0.12 * width * (1 - front));
  return {
    transform: `translate3d(${x}px, ${y}px, 0) scale(${scale.toFixed(3)})`,
    opacity: lerp(0.3, 1, front).toFixed(3),
    zIndex: String(Math.round(front * 10)),
  };
}

/**
 * Turns the pose ring once the intro is over: only with JavaScript (html.sketch-js),
 * without reduced motion, and paused while off screen or in a hidden tab.
 * One angle drives every pose, written straight to their styles each frame.
 */
function usePoseRing(
  box: RefObject<HTMLDivElement | null>,
  items: RefObject<(HTMLDivElement | null)[]>,
  count: number,
) {
  const kick = useRef<() => void>(() => {});

  useEffect(() => {
    const el = box.current;
    if (!el || count < 2 || typeof window === "undefined") return;
    if (!document.documentElement.classList.contains("sketch-js")) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const step = 360 / count;
    let started = false;
    let visible = true;
    let phase: "dwell" | "turn" = "turn";
    let t = 0;
    let angle = 0;
    let from = 0;
    let raf = 0;
    let last = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const running = () => started && visible && document.visibilityState === "visible";

    const apply = (rest = false) => {
      const width = el.offsetWidth || 440;
      items.current.forEach((item, i) => {
        if (!item) return;
        const p = ringPlacement(angle + i * step, width, rest);
        item.style.transform = p.transform;
        item.style.opacity = p.opacity;
        item.style.zIndex = p.zIndex;
      });
    };

    const frame = (now: number) => {
      if (!running()) {
        raf = 0;
        return;
      }
      t += Math.min(now - last, 100);
      last = now;
      if (phase === "dwell") {
        if (t >= DWELL_MS) [phase, t, from] = ["turn", 0, angle];
      } else {
        // Right to left: the pose on the right comes to the front.
        const done = t >= TURN_MS;
        angle = done ? from - step : from - step * ease(t / TURN_MS);
        apply(done);
        if (done) [phase, t] = ["dwell", 0];
      }
      raf = requestAnimationFrame(frame);
    };

    kick.current = () => {
      if (raf || !running()) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && !timer && !started) {
          const imgs = [...el.querySelectorAll("img")];
          const ready = Promise.all(imgs.map((img) => img.decode().catch(() => {})));
          timer = setTimeout(
            () =>
              void ready.then(() => {
                started = true;
                kick.current();
              }),
            CAROUSEL_START,
          );
        }
        kick.current();
      },
      { threshold: 0.4 },
    );
    observer.observe(el);
    const onVisibility = () => kick.current();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      kick.current = () => {};
    };
  }, [box, items, count]);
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
 * it while the pencil fades out, and an eraser rubs the guides away. All the poses
 * stand on their ring from the start (front large, sides smaller and dimmer) and are
 * sketched together, the sides a beat after the front, so nothing appears later; once
 * the eraser leaves, the ring turns right to left, resting on each pose in turn.
 * With reduced motion (or no JavaScript) the images show at once, at rest on the
 * ring, and neither the sketch, the guides nor the eraser is ever visible. Keeps the
 * box size of the plain image (no layout shift).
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
  /** Further poses on the ring, each with its line art and a scale that evens out its framing. */
  poses?: { src: string; scale: number; sketch?: PoseSketch }[];
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useDrawOnView(ref, true);
  const all = [{ src, scale: 1, sketch: sketch ?? ROBOT_SKETCH }, ...poses];
  const items = useRef<(HTMLDivElement | null)[]>([]);
  usePoseRing(ref, items, all.length);
  return (
    <div ref={ref} className={`relative ${className}`}>
      <ConstructionLines
        className="inset-0 h-full w-full"
        erase={{ at: ERASER_START + ERASER_ENTER, ms: ERASER_SCRUB }}
      />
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
      <div className="relative h-full w-full">
        {all.map((pose, i) => {
          const offset = i * POSE_STAGGER;
          return (
            <div
              key={pose.src}
              ref={(node) => {
                items.current[i] = node;
              }}
              className={`sketch-pose ${i === 0 ? "relative" : "absolute inset-0"} h-full w-full`}
              style={ringPlacement((i * 360) / all.length, 440, true)}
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
