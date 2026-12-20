import { useEffect, type CSSProperties, type RefObject } from "react";

interface Drawable {
  dataset: Record<string, string | undefined>;
}

interface ObserverLike {
  observe(el: never): void;
  disconnect(): void;
}

/** What the hook reads from an intersection entry; ratio and rect are absent in older fakes. */
interface EntryLike {
  isIntersecting: boolean;
  intersectionRatio?: number;
  intersectionRect?: { height: number };
}

/** The bits of `window` the hook needs, so the logic can be tested without a DOM. */
export interface DrawEnv {
  matchMedia?: (query: string) => { matches: boolean };
  innerHeight?: number;
  IntersectionObserver?: new (
    cb: (entries: EntryLike[]) => void,
    options?: { threshold?: number | number[] },
  ) => ObserverLike;
}

/** Share of the element, or of the viewport height, that must be in view. */
const SHOW_AT = 0.4;
/**
 * Callback steps from 0 to SHOW_AT: an element taller than the viewport never
 * reaches SHOW_AT of itself, so it is also checked on the way up.
 */
const STEPS = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, SHOW_AT];

/** In view enough: SHOW_AT of the element, or a block covering SHOW_AT of the viewport. */
function seenEnough(e: EntryLike, viewport: number | undefined): boolean {
  if (!e.isIntersecting) return false;
  if (e.intersectionRatio === undefined) return true;
  if (e.intersectionRatio >= SHOW_AT - 0.001) return true;
  return !!viewport && !!e.intersectionRect && e.intersectionRect.height >= viewport * SHOW_AT;
}

/**
 * Marks `el` as drawn (`data-drawn="true"`) the first time 40% of it is in view,
 * or, for an element taller than that allows, once it covers 40% of the viewport.
 * With reduced motion, or without IntersectionObserver, it is drawn at once.
 * With `track`, it keeps watching and sets `data-inview` to "true" or "false",
 * so idle motion can pause off screen. Returns a cleanup function.
 */
export function startDrawing(el: Drawable, env: DrawEnv, track = false): () => void {
  const reduced = env.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  if (reduced || !env.IntersectionObserver) {
    el.dataset.drawn = "true";
    return () => {};
  }
  const observer = new env.IntersectionObserver(
    (entries) => {
      const visible = entries.some((e) => seenEnough(e, env.innerHeight));
      if (track) el.dataset.inview = visible ? "true" : "false";
      if (visible) {
        el.dataset.drawn = "true";
        if (!track) observer.disconnect();
      }
    },
    { threshold: STEPS },
  );
  observer.observe(el as never);
  return () => observer.disconnect();
}

/**
 * Draws the sketch element once it scrolls into view. With `track`, also keeps
 * `data-inview` up to date for idle motion. Does nothing on the server.
 */
export function useDrawOnView(ref: RefObject<HTMLElement | SVGElement | null>, track = false) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;
    return startDrawing(el as unknown as Drawable, window as unknown as DrawEnv, track);
  }, [ref, track]);
}

/** Inline style carrying the animation delay used by the sketch CSS. */
export function sketchDelay(ms: number, extra?: CSSProperties): CSSProperties {
  return { ...extra, ["--sketch-delay" as string]: `${ms}ms` } as CSSProperties;
}

/**
 * Inline style for a looping idle motion (class `sketch-idle`): which keyframes,
 * how long one loop takes, and when it starts (after the element has been drawn).
 */
export function idleMotion(
  name: "sketch-sway" | "sketch-nudge" | "sketch-breathe",
  durMs: number,
  delayMs: number,
  extra?: CSSProperties,
): CSSProperties {
  return {
    ...extra,
    ["--idle-name" as string]: name,
    ["--idle-dur" as string]: `${durMs}ms`,
    ["--idle-delay" as string]: `${delayMs}ms`,
  } as CSSProperties;
}
