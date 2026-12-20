import { useEffect, type CSSProperties, type RefObject } from "react";

interface Drawable {
  dataset: Record<string, string | undefined>;
}

interface ObserverLike {
  observe(el: never): void;
  disconnect(): void;
}

/** The bits of `window` the hook needs, so the logic can be tested without a DOM. */
export interface DrawEnv {
  matchMedia?: (query: string) => { matches: boolean };
  IntersectionObserver?: new (
    cb: (entries: { isIntersecting: boolean }[]) => void,
    options?: { threshold?: number },
  ) => ObserverLike;
}

/**
 * Marks `el` as drawn (`data-drawn="true"`) the first time it is 40% in view.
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
      const visible = entries.some((e) => e.isIntersecting);
      if (track) el.dataset.inview = visible ? "true" : "false";
      if (visible) {
        el.dataset.drawn = "true";
        if (!track) observer.disconnect();
      }
    },
    { threshold: 0.4 },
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
  name: "sketch-sway" | "sketch-nudge" | "sketch-breathe" | "sketch-float",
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
