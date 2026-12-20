import { useEffect, useState } from "react";
import { seeded } from "@/components/sketch/variation";

const FIRST = "arvellous";
const SECOND = "odeworks";
const TYPE_MS = 58;
const JITTER_MS = 14;
const DELETE_MS = 30;
const HOLD_FULL_MS = 5000;
const HOLD_SHORT_MS = 2500;

/** How much of each word is shown after its initial, and which word the caret follows. */
interface Shown {
  a: number;
  b: number;
  caret: "a" | "b";
}

const FULL: Shown = { a: FIRST.length, b: SECOND.length, caret: "b" };

/** The steps of one loop: delete "odeworks" then "arvellous", hold "MC", type both back. */
function* loop(): Generator<{ shown: Shown; wait: number }> {
  let n = 0;
  for (;;) {
    yield { shown: FULL, wait: HOLD_FULL_MS };
    for (let b = SECOND.length - 1; b >= 0; b--)
      yield { shown: { a: FIRST.length, b, caret: "b" }, wait: DELETE_MS };
    for (let a = FIRST.length - 1; a >= 0; a--)
      yield { shown: { a, b: 0, caret: a === 0 ? "b" : "a" }, wait: DELETE_MS };
    yield { shown: { a: 0, b: 0, caret: "b" }, wait: HOLD_SHORT_MS };
    for (let a = 1; a <= FIRST.length; a++)
      yield {
        shown: { a, b: 0, caret: "a" },
        wait: TYPE_MS + (seeded("brand", n++) - 0.5) * 2 * JITTER_MS,
      };
    for (let b = 1; b < SECOND.length; b++)
      yield {
        shown: { a: FIRST.length, b, caret: "b" },
        wait: TYPE_MS + (seeded("brand", n++) - 0.5) * 2 * JITTER_MS,
      };
  }
}

const Caret = () => (
  <span className="brand-caret -mr-[2px] inline-block h-[1.05em] w-[2px] translate-y-[0.15em] bg-pen" />
);

/**
 * "Marvellous Codeworks" as a terminal prompt: it shrinks to "MC" by backspacing
 * the letters after each initial, holds, then types them back in place, forever,
 * with a blinking caret. The full name is rendered on the server and first, so
 * markup matches; an invisible copy keeps its width so the nav never moves. Runs only
 * from sm up, pauses while the tab is hidden; with reduced motion the full name just stays, no caret.
 * Decorative: the link around it carries the accessible name.
 */
export function BrandType() {
  const [shown, setShown] = useState<Shown>(FULL);
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    if (!window.matchMedia) return;
    // Only where the full name shows (sm and up) and motion is welcome; both can
    // change while the page is open, and a hidden tab pauses where it was.
    const wide = window.matchMedia("(min-width: 40rem)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let steps = loop();
    let timer: ReturnType<typeof setTimeout> | undefined;

    const stop = () => {
      clearTimeout(timer);
      timer = undefined;
    };
    const next = () => {
      const { value } = steps.next();
      setAnimated(true);
      setShown(value.shown);
      timer = setTimeout(next, value.wait);
    };
    const update = () => {
      const allowed = wide.matches && !reduced.matches;
      if (!allowed) {
        stop();
        steps = loop();
        setAnimated(false);
        setShown(FULL);
      } else if (document.visibilityState !== "visible") stop();
      else if (!timer) timer = setTimeout(next, 0);
    };

    update();
    wide.addEventListener("change", update);
    reduced.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      stop();
      wide.removeEventListener("change", update);
      reduced.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  return (
    <span aria-hidden="true" className="inline-grid whitespace-pre">
      {/* Width keeper: the full name, invisible, in the same grid cell. */}
      <span className="invisible col-start-1 row-start-1">Marvellous Codeworks</span>
      <span className="col-start-1 row-start-1">
        M{FIRST.slice(0, shown.a)}
        {animated && shown.caret === "a" && <Caret />}
        {shown.a > 0 ? " " : ""}C{SECOND.slice(0, shown.b)}
        {animated && shown.caret === "b" && <Caret />}
      </span>
    </span>
  );
}

/** Small screens: just the initials and a blinking caret, so the bar never truncates. */
export function BrandInitials() {
  return (
    <span aria-hidden="true" className="whitespace-pre">
      MC
      <Caret />
    </span>
  );
}
