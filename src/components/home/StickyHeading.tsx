import { useEffect, useRef, type ReactNode } from "react";

/** Height of the sticky site nav (h-18), where stuck headings come to rest. */
const NAV_PX = 72;

/**
 * A section heading that stays under the nav while its own section scrolls past,
 * then is pushed out with the section (sticky inside the section's box, not global).
 * Once stuck it gets a full-width paper band with a hairline below, drawn with a
 * box-shadow so it never widens the page. `data-stuck` is set by a sentinel observer.
 */
export function StickyHeading({ children }: { children: ReactNode }) {
  const sentinel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const s = sentinel.current;
    const b = bar.current;
    if (!s || !b || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const stuck = !entry.isIntersecting && entry.boundingClientRect.top < NAV_PX;
        b.dataset.stuck = stuck ? "true" : "false";
      },
      { rootMargin: `-${NAV_PX}px 0px 0px 0px`, threshold: 0 },
    );
    observer.observe(s);
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <div ref={sentinel} aria-hidden="true" className="h-px -mb-px" />
      <div
        ref={bar}
        data-stuck="false"
        className="sticky top-18 z-30 -mt-3 mb-5 py-3 [clip-path:inset(0_-100vmax_-1px)] motion-safe:transition-shadow motion-safe:duration-200 data-[stuck=true]:bg-paper data-[stuck=true]:shadow-[0_0_0_100vmax_var(--color-paper),0_1px_0_100vmax_var(--color-border)] max-md:[&_h2]:text-xl"
      >
        {children}
      </div>
    </>
  );
}
