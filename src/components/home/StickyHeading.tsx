import { useEffect, useRef, type ReactNode } from "react";

/** Height of the sticky site nav (h-18), where stuck headings come to rest. */
const NAV_PX = 72;

/**
 * A section heading that stays under the nav while its own section scrolls past,
 * then is pushed out with the section (sticky inside the section's box, not global).
 * Once stuck it gets an opaque full-width paper band with a hairline below
 * (.sticky-band in styles.css), and the section content scrolls under it.
 * `data-stuck` is worked out on scroll: an IntersectionObserver alone misses the
 * change when a jump (anchor link, scroll restore) skips the sentinel past the edge.
 */
export function StickyHeading({ children }: { children: ReactNode }) {
  const sentinel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const s = sentinel.current;
    const b = bar.current;
    if (!s || !b) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const stuck =
        s.getBoundingClientRect().top < NAV_PX && b.getBoundingClientRect().top <= NAV_PX + 1;
      b.dataset.stuck = stuck ? "true" : "false";
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return (
    <>
      <div ref={sentinel} aria-hidden="true" className="h-px -mb-px" />
      <div
        ref={bar}
        data-stuck="false"
        className="sticky-band sticky top-18 z-30 -mt-3 mb-5 py-3 max-md:[&_h2]:text-xl"
      >
        {children}
      </div>
    </>
  );
}
