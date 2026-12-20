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
 * Returns a cleanup function.
 */
export function startDrawing(el: Drawable, env: DrawEnv): () => void {
  const reduced = env.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
  if (reduced || !env.IntersectionObserver) {
    el.dataset.drawn = "true";
    return () => {};
  }
  const observer = new env.IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        el.dataset.drawn = "true";
        observer.disconnect();
      }
    },
    { threshold: 0.4 },
  );
  observer.observe(el as never);
  return () => observer.disconnect();
}

/** Draws the sketch element once it scrolls into view. Does nothing on the server. */
export function useDrawOnView(ref: RefObject<HTMLElement | SVGElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;
    return startDrawing(el as unknown as Drawable, window as unknown as DrawEnv);
  }, [ref]);
}

/** Inline style carrying the animation delay used by the sketch CSS. */
export function sketchDelay(ms: number, extra?: CSSProperties): CSSProperties {
  return { ...extra, ["--sketch-delay" as string]: `${ms}ms` } as CSSProperties;
}
