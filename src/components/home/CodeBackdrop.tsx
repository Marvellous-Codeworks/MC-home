import { useEffect, useRef, type ReactNode } from "react";
import { SITE_CONTAINER } from "@/lib/design/layout";
import { useDrawOnView } from "@/components/sketch/useDrawOnView";
import { seeded } from "@/components/sketch/variation";
import { CODE_COLUMNS } from "./code-backdrop";

const KEYWORDS = new Set(
  "const let var async await function return for of if continue export new true false null import from test expect".split(
    " ",
  ),
);

/** A tiny tokenizer, enough to tint keywords, strings, numbers and comments. */
function tint(line: string): ReactNode[] {
  const trimmed = line.trimStart();
  if (/^(\/\/|\/\*|\*|\$ )/.test(trimmed) || /^[0-9a-f]{7} /.test(trimmed)) {
    return [
      <span key={0} className="code-cm">
        {line}
      </span>,
    ];
  }
  const out: ReactNode[] = [];
  const re = /('[^']*'|"[^"]*"|`[^`]*`|\b\d[\d._]*\b|\b[A-Za-z_$][\w$]*\b|\/\/.*$)/g;
  let last = 0;
  for (const m of line.matchAll(re)) {
    const [tok] = m;
    const at = m.index ?? 0;
    if (at > last) out.push(line.slice(last, at));
    const cls = /^['"`]/.test(tok)
      ? "code-str"
      : tok.startsWith("//")
        ? "code-cm"
        : /^\d/.test(tok)
          ? "code-num"
          : KEYWORDS.has(tok)
            ? "code-kw"
            : null;
    out.push(
      cls ? (
        <span key={at} className={cls}>
          {tok}
        </span>
      ) : (
        tok
      ),
    );
    last = at + tok.length;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}

/** Seconds per loop and direction for each column, so they never move in step. */
const SPEEDS = [
  { dur: 90_000, reverse: false },
  { dur: 120_000, reverse: true },
  { dur: 75_000, reverse: false },
];
// design-allow-mono: decorative source code behind the principles band
const CODE_TEXT = "code-scroll font-mono text-xs leading-[1.7] whitespace-pre";
const TYPE_EVERY_MIN = 4500;
const TYPE_EVERY_MAX = 7000;
const CHAR_MS = 45;

/**
 * Code scrolling slowly behind the principles band: three columns (one on small
 * screens) of faint, lightly tinted source, each looping on its own speed and
 * direction. Every few seconds one visible line is retyped with a caret. Decorative
 * (aria-hidden, no pointer, no selection), transforms only, faded at the edges.
 * Paused off screen; static with reduced motion or without JavaScript.
 */
export function CodeBackdrop({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useDrawOnView(ref, true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof window === "undefined") return;
    if (!document.documentElement.classList.contains("sketch-js")) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    let timer: ReturnType<typeof setTimeout>;
    let untype: ReturnType<typeof setTimeout> | undefined;
    let n = 0;
    const tick = () => {
      n += 1;
      const live = el.dataset.inview === "true" && document.visibilityState === "visible";
      if (live && !el.querySelector(".code-typing")) {
        const box = el.getBoundingClientRect();
        const lines = [...el.querySelectorAll<HTMLElement>("[data-line]")].filter((l) => {
          const r = l.getBoundingClientRect();
          return (
            r.width > 0 &&
            l.textContent!.trim().length > 6 &&
            r.top > box.top + box.height * 0.3 &&
            r.bottom < box.bottom - box.height * 0.3
          );
        });
        if (lines.length) {
          const line = lines[Math.floor(seeded("code-type", n) * lines.length)];
          const chars = line.textContent!.length;
          line.style.setProperty("--chars", String(chars));
          line.style.setProperty("--type-ms", `${chars * CHAR_MS}ms`);
          line.classList.add("code-typing");
          untype = setTimeout(() => line.classList.remove("code-typing"), chars * CHAR_MS + 1600);
        }
      }
      timer = setTimeout(
        tick,
        TYPE_EVERY_MIN + seeded("code-gap", n) * (TYPE_EVERY_MAX - TYPE_EVERY_MIN),
      );
    };
    timer = setTimeout(tick, 2500);
    return () => {
      clearTimeout(timer);
      clearTimeout(untype);
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`code-backdrop pointer-events-none absolute inset-0 select-none overflow-hidden ${className}`}
    >
      <div className={`${SITE_CONTAINER} grid h-full md:grid-cols-3 gap-10 md:gap-12`}>
        {CODE_COLUMNS.map((column, c) => {
          const lines = column;
          const copy = (dup: boolean) =>
            lines.map((l, i) => (
              <div key={`${dup ? "b" : "a"}${i}`} data-line="" className="code-line">
                {l ? tint(l) : " "}
              </div>
            ));
          return (
            <div key={c} className={`overflow-hidden ${c > 0 ? "max-md:hidden" : ""}`}>
              <div
                className={CODE_TEXT}
                style={{
                  ["--scroll-dur" as string]: `${SPEEDS[c].dur}ms`,
                  ["--scroll-dir" as string]: SPEEDS[c].reverse ? "reverse" : "normal",
                }}
              >
                {copy(false)}
                {copy(true)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
