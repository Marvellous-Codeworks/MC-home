import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { bootScript, SKETCH_FAILSAFE_MS } from "../../lib/boot-script";
import { startDrawing } from "./useDrawOnView";
import { Highlight } from "./Highlight";
import { PenNote } from "./PenNote";
import { PencilFrame } from "./PencilFrame";
import { PinnedSheet } from "./PinnedSheet";
import { RobotReveal } from "./RobotSketch";
import { SketchButton } from "./SketchButton";
import { seeded, vary } from "./variation";
import { wobblyFrame, wobblyLine } from "./wobble";

type Fake = { dataset: Record<string, string> };

describe("startDrawing", () => {
  test("reduced motion: drawn at once, no observer", () => {
    const el: Fake = { dataset: {} };
    let observed = false;
    startDrawing(el, {
      matchMedia: () => ({ matches: true }),
      IntersectionObserver: class {
        observe() {
          observed = true;
        }
        disconnect() {}
      },
    });
    expect(el.dataset.drawn).toBe("true");
    expect(observed).toBe(false);
  });

  test("track: keeps observing and reports when the element leaves the view", () => {
    const el: Fake = { dataset: {} };
    let fire: (entries: { isIntersecting: boolean }[]) => void = () => {};
    let disconnected = false;
    startDrawing(
      el,
      {
        matchMedia: () => ({ matches: false }),
        IntersectionObserver: class {
          constructor(cb: typeof fire) {
            fire = cb;
          }
          observe() {}
          disconnect() {
            disconnected = true;
          }
        },
      },
      true,
    );
    fire([{ isIntersecting: true }]);
    expect(el.dataset.drawn).toBe("true");
    expect(el.dataset.inview).toBe("true");
    fire([{ isIntersecting: false }]);
    expect(el.dataset.inview).toBe("false");
    expect(el.dataset.drawn).toBe("true");
    expect(disconnected).toBe(false);
  });

  test("tall element: drawn once it fills 40% of the viewport, even below 40% of itself", () => {
    type Entry = {
      isIntersecting: boolean;
      intersectionRatio: number;
      intersectionRect: { height: number };
    };
    const el: Fake = { dataset: {} };
    let fire: (entries: Entry[]) => void = () => {};
    let thresholds: number[] = [];
    let disconnected = false;
    startDrawing(el, {
      matchMedia: () => ({ matches: false }),
      innerHeight: 800,
      IntersectionObserver: class {
        constructor(cb: typeof fire, options?: { threshold?: number | number[] }) {
          fire = cb;
          thresholds = [options?.threshold ?? []].flat();
        }
        observe() {}
        disconnect() {
          disconnected = true;
        }
      },
    });
    // Lower steps are needed, or a tall element would never get a callback.
    expect(Math.min(...thresholds)).toBeLessThan(0.1);
    // A 3000px form: a sliver in view is not enough.
    fire([{ isIntersecting: true, intersectionRatio: 0.05, intersectionRect: { height: 150 } }]);
    expect(el.dataset.drawn).toBeUndefined();
    // It now covers 400px of an 800px viewport, though only 13% of itself is visible.
    fire([{ isIntersecting: true, intersectionRatio: 0.13, intersectionRect: { height: 400 } }]);
    expect(el.dataset.drawn).toBe("true");
    expect(disconnected).toBe(true);
  });

  test("short element: still needs 40% of itself in view", () => {
    const el: Fake = { dataset: {} };
    let fire: (
      entries: {
        isIntersecting: boolean;
        intersectionRatio: number;
        intersectionRect: { height: number };
      }[],
    ) => void = () => {};
    startDrawing(el, {
      matchMedia: () => ({ matches: false }),
      innerHeight: 800,
      IntersectionObserver: class {
        constructor(cb: typeof fire) {
          fire = cb;
        }
        observe() {}
        disconnect() {}
      },
    });
    fire([{ isIntersecting: true, intersectionRatio: 0.2, intersectionRect: { height: 20 } }]);
    expect(el.dataset.drawn).toBeUndefined();
    fire([{ isIntersecting: true, intersectionRatio: 0.4, intersectionRect: { height: 40 } }]);
    expect(el.dataset.drawn).toBe("true");
  });

  test("motion allowed: drawn only once the element is in view", () => {
    const el: Fake = { dataset: {} };
    let fire: (entries: { isIntersecting: boolean }[]) => void = () => {};
    let disconnected = false;
    startDrawing(el, {
      matchMedia: () => ({ matches: false }),
      IntersectionObserver: class {
        constructor(cb: typeof fire) {
          fire = cb;
        }
        observe() {}
        disconnect() {
          disconnected = true;
        }
      },
    });
    expect(el.dataset.drawn).toBeUndefined();
    fire([{ isIntersecting: false }]);
    expect(el.dataset.drawn).toBeUndefined();
    fire([{ isIntersecting: true }]);
    expect(el.dataset.drawn).toBe("true");
    expect(disconnected).toBe(true);
  });
});

describe("sketch primitives markup", () => {
  test("Highlight keeps the text and paints the mark as a wrapping background", () => {
    const html = renderToStaticMarkup(<Highlight>browser memory.</Highlight>);
    expect(html).toContain(">browser memory.</span>");
    expect(html).toContain("sketch-highlight");
    expect(html).not.toContain("whitespace-nowrap");
  });

  test("PenNote is decorative", () => {
    const html = renderToStaticMarkup(<PenNote arrow="left">start here</PenNote>);
    expect(html.startsWith('<span aria-hidden="true"')).toBe(true);
    expect(html).toContain("font-hand");
  });

  test("PencilFrame keeps children outside the drawn svg, with no raster filter", () => {
    const html = renderToStaticMarkup(
      <PencilFrame>
        <p>crisp text</p>
      </PencilFrame>,
    );
    const svg = html.slice(html.indexOf("<svg"), html.indexOf("</svg>") + 6);
    expect(svg).not.toContain("filter");
    expect(svg).toContain('vector-effect="non-scaling-stroke"');
    expect(svg.match(/<path /g)).toHaveLength(4);
    expect(svg).not.toContain("crisp text");
    expect(html).toContain("<p>crisp text</p>");
  });

  test("RobotReveal: line art is decorative, the image still renders", () => {
    const html = renderToStaticMarkup(<RobotReveal src="/robot.webp" />);
    expect(html).toMatch(/<svg aria-hidden="true"[^>]*viewBox="0 0 840 840"/);
    expect(html).toMatch(
      /<img[^>]*src="\/robot.webp"[^>]*alt=""|<img[^>]*alt=""[^>]*src="\/robot.webp"/,
    );
    expect(html.match(/<path/g)?.length ?? 0).toBeGreaterThan(50);
  });

  test("vary: deterministic per seed, within range, different across seeds", () => {
    expect(vary("a", 100, 200)).toBe(vary("a", 100, 200));
    const values = ["«r1»", "«r2»", "«r3»", "«r4»", 0, 1, 2].map((s) => vary(s, 100, 200));
    for (const v of values) {
      expect(v).toBeGreaterThanOrEqual(100);
      expect(v).toBeLessThanOrEqual(200);
    }
    expect(new Set(values).size).toBeGreaterThan(3);
    expect(seeded("a", 1)).not.toBe(seeded("a", 2));
  });

  test("PencilFrame draws four sides, one after another", () => {
    const html = renderToStaticMarkup(<PencilFrame>x</PencilFrame>);
    const delays = [...html.matchAll(/<path[^>]*--sketch-delay:(\d+)ms/g)].map((m) => Number(m[1]));
    expect(delays).toHaveLength(4);
    expect([...delays].sort((a, b) => a - b)).toEqual(delays);
    expect(new Set(delays).size).toBe(4);
  });

  test("PenNote writes the words before drawing the arrow, head last", () => {
    const html = renderToStaticMarkup(
      <PenNote arrow="left" delay={0}>
        note
      </PenNote>,
    );
    const write = Number(html.match(/sketch-write[^>]*--sketch-delay:(\d+)ms/)?.[1]);
    const [shaft, head] = [...html.matchAll(/<path[^>]*--sketch-delay:(\d+)ms/g)].map((m) =>
      Number(m[1]),
    );
    expect(shaft).toBeGreaterThan(write + 700);
    expect(head).toBeGreaterThan(shaft);
  });

  test("without JavaScript nothing starts hidden: undrawn states need html.sketch-js", () => {
    const root = join(import.meta.dir, "..", "..", "..");
    const css = readFileSync(join(root, "src/styles.css"), "utf8");
    const motion = css.slice(
      css.indexOf("@media (prefers-reduced-motion: no-preference) {\n  /* Pencil"),
    );
    const block = motion.slice(0, motion.indexOf("\n}\n"));
    const selectors = [...block.matchAll(/^ {2}([^\s/*@}][^{;]*)\{/gm)].flatMap((m) =>
      m[1].split(",").map((x) => x.trim()),
    );
    expect(selectors.length).toBeGreaterThan(10);
    for (const sel of selectors) expect(sel.startsWith(".sketch-js ")).toBe(true);
    const shell = readFileSync(join(root, "src/routes/__root.tsx"), "utf8");
    expect(shell).toContain("__html: bootScript");
    expect(bootScript).toContain("classList.add('sketch-js')");
  });

  test("failsafe: sketch-js is dropped after a delay unless the bundle marked sketch-ready", () => {
    const run = (ready: boolean) => {
      const classes = new Set<string>();
      const classList = {
        add: (c: string) => classes.add(c),
        remove: (c: string) => classes.delete(c),
        contains: (c: string) => classes.has(c),
      };
      const timers: { fn: () => void; ms: number }[] = [];
      const doc = { documentElement: { classList, style: {} as Record<string, string> } };
      new Function("document", "window", "localStorage", "setTimeout", bootScript)(
        doc,
        { matchMedia: () => ({ matches: false }) },
        { getItem: () => null },
        (fn: () => void, ms: number) => timers.push({ fn, ms }),
      );
      expect(classes.has("sketch-js")).toBe(true);
      expect(timers.map((t) => t.ms)).toEqual([SKETCH_FAILSAFE_MS]);
      if (ready) classes.add("sketch-ready");
      timers[0].fn();
      return classes.has("sketch-js");
    };
    expect(run(true)).toBe(true);
    expect(run(false)).toBe(false);
    const shell = readFileSync(join(import.meta.dir, "..", "..", "routes", "__root.tsx"), "utf8");
    expect(shell).toContain('classList.add("sketch-ready")');
  });

  test("SketchButton: primary and secondary share the same drawn frame", () => {
    const primary = renderToStaticMarkup(
      <SketchButton href="/tms" variant="primary">
        Go
      </SketchButton>,
    );
    const secondary = renderToStaticMarkup(<SketchButton href="/tgd">Go</SketchButton>);
    for (const html of [primary, secondary]) {
      expect(html).not.toContain("sketch-rough");
      expect(html.match(/<path /g)).toHaveLength(4);
      expect(html).toMatch(/<a href="[^"]*" class="[^"]*focus-visible:outline[^"]*">Go<\/a>/);
    }
    expect(primary).toContain("text-foreground");
    expect(primary).toContain("bg-foreground");
    expect(secondary).toContain("text-pencil");
  });

  test("SketchButton: edge accent colours only the label, frame stays pencil", () => {
    const html = renderToStaticMarkup(
      <SketchButton href="https://edge" accent="edge" external>
        Edge
      </SketchButton>,
    );
    const anchor = html.match(/<a [^>]*>Edge<\/a>/)?.[0] ?? "";
    const anchorClasses = anchor.match(/class="([^"]*)"/)?.[1].split(/\s+/) ?? [];
    expect(anchor).toContain('data-accent="edge"');
    expect(anchorClasses).toContain("text-[#0b7acc]");
    expect(anchorClasses).toContain("dark:text-[#4ab4f5]");
    // The only text colours on the link are the Edge ones: nothing there to compete.
    const colours = anchorClasses.filter((c) =>
      /^(dark:)?text-(?!sm$|xs$|base$|lg$|xl$|\d)/.test(c),
    );
    expect(colours.sort()).toEqual(["dark:text-[#4ab4f5]", "text-[#0b7acc]"]);
    // The pencil colour is on the frame's svg, a different element.
    const svg = html.match(/<svg [^>]*>/)?.[0] ?? "";
    expect(svg).toContain("text-pencil");
    expect(svg).not.toContain("#0b7acc");
    const plain = renderToStaticMarkup(<SketchButton href="/x">X</SketchButton>);
    expect(plain).not.toContain("#0b7acc");
    expect(plain).not.toContain("data-accent");
  });

  test("SketchButton: without href it is a real button, with type and disabled state", () => {
    const html = renderToStaticMarkup(
      <SketchButton variant="primary" type="submit" disabled>
        Send
      </SketchButton>,
    );
    expect(html).not.toContain("<a ");
    const button = html.match(/<button [^>]*>Send<\/button>/)?.[0] ?? "";
    expect(button).toContain('type="submit"');
    expect(button).toMatch(/ disabled=""/);
    // The whole drawn button fades, frame included: the opacity is on the wrapper.
    expect(html).toMatch(/^<div class="[^"]*opacity-50[^"]*"/);
    expect(html.match(/opacity-50/g)).toHaveLength(1);
    expect(button).toContain("bg-foreground");
    expect(html.match(/<path /g)).toHaveLength(4);
    const plain = renderToStaticMarkup(<SketchButton>Post</SketchButton>);
    expect(plain).toMatch(/<button type="button"[^>]*>Post<\/button>/);
    expect(plain).not.toMatch(/ disabled=""/);
    expect(plain).not.toContain("opacity-50");
  });

  test("RobotReveal: guides fade away, intro-only", () => {
    const html = renderToStaticMarkup(<RobotReveal src="/robot.webp" />);
    expect(html).toContain("sketch-intro-only");
    expect(html).toContain("sketch-fade-out");
    expect(html).not.toMatch(/eraser|<mask id="sketch-erase-/);
    const css = readFileSync(join(import.meta.dir, "..", "..", "styles.css"), "utf8");
    // Outside the motion block the guides start hidden (final state).
    const base = css.slice(0, css.indexOf("@media (prefers-reduced-motion: no-preference)"));
    expect(base).toMatch(/\.sketch-intro-only \{\s*opacity: 0;/);
    expect(css).not.toMatch(/eraser|sketch-crumb/);
  });

  test("RobotReveal crew: in place from the start, sketched sharp, images out of focus", () => {
    const lines = [{ group: "head" as const, d: ["M0 0 L10 10"] }];
    const html = renderToStaticMarkup(
      <RobotReveal
        src="/a.webp"
        companions={[
          {
            src: "/b.webp",
            sketch: lines,
            size: 0.66,
            x: 405,
            ground: 400,
            foot: 0.97,
            flip: true,
            blur: 2,
            z: 4,
          },
          {
            src: "/c.webp",
            sketch: lines,
            size: 0.42,
            x: 505,
            ground: 300,
            foot: 0.96,
            opacity: 0.9,
            blur: 5,
            z: 1,
          },
        ]}
      />,
    );
    const poses = [
      ...html.matchAll(
        /<div class="sketch-pose[^"]*"(?: style="([^"]*)")?>(.*?)<img src="([^"]*)" alt="" aria-hidden="true"[^>]*style="([^"]*)"/g,
      ),
    ];
    expect(poses.map((m) => m[3])).toEqual(["/a.webp", "/b.webp", "/c.webp"]);
    // Front pose: in the flow, sharp, full opacity.
    expect(poses[0][1]).toBeUndefined();
    expect(poses[0][4]).not.toContain("blur(");
    // Companions placed in % of the box (scale with it), visible from the start.
    expect(poses[1][1]).toContain("left:"); // 405 - 145 = 260 of 440
    expect(poses[1][1]).toContain("59.0909%");
    expect(poses[2][1]).toContain("opacity:0.9");
    // Mirrored companion: sketch and image flip together, so the trace still fits.
    expect(poses[1][2]).toMatch(
      /^<div class="relative h-full w-full" style="transform:scaleX\(-1\)">/,
    );
    // Pencil lines sharp, image blurred, more the further back; companions lazy-load.
    for (const p of poses) expect(p[2]).toContain("sketch-fade");
    expect(poses[1][2]).not.toContain("blur(");
    expect(poses[1][4]).toContain("filter:blur(2px)");
    expect(poses[2][4]).toContain("filter:blur(5px)");
    expect(poses[1][0]).toContain('loading="lazy"');
    // Images wipe in one after the other.
    const delays = poses.map((p) => Number(p[4].match(/--sketch-delay:(\d+)ms/)?.[1]));
    expect(delays[1]).toBeGreaterThan(delays[0]);
    expect(delays[2]).toBeGreaterThan(delays[1]);
  });

  test("RobotReveal crew: companions with `from` stay hidden, and unfetched, below it", () => {
    const html = renderToStaticMarkup(
      <RobotReveal
        src="/a.webp"
        companionsFrom={1024}
        companions={[
          { src: "/b.webp", size: 0.5, x: 0, ground: 400, foot: 1, z: 1 },
          { src: "/c.webp", size: 0.4, x: 0, ground: 400, foot: 1, z: 1, from: 1280 },
        ]}
      />,
    );
    expect(html).toContain('<div class="sketch-pose absolute "');
    expect(html).toContain('class="sketch-pose absolute hidden xl:block"');
    expect(html).toContain('media="(max-width: 1023.98px)"');
    expect(html).toContain('media="(max-width: 1279.98px)"');
  });

  test("RobotReveal: no motion after the intro (no ring loop)", () => {
    const src = readFileSync(join(import.meta.dir, "RobotSketch.tsx"), "utf8");
    expect(src).not.toMatch(/requestAnimationFrame|usePoseRing|setInterval/);
    const css = readFileSync(join(import.meta.dir, "..", "..", "styles.css"), "utf8");
    expect(css).not.toMatch(/\.sketch-pose \{[^}]*will-change/);
  });
});

describe("wobbly geometry", () => {
  test("same seed, same path; ends near the corners; drift stays within a pixel or so", () => {
    const sides = wobblyFrame(600, 300, "card");
    expect(sides).toEqual(wobblyFrame(600, 300, "card"));
    expect(sides).not.toEqual(wobblyFrame(600, 300, "other"));
    expect(sides).toHaveLength(4);
    const top = wobblyLine([0, 0], [600, 0], "edge");
    expect(top.startsWith("M")).toBe(true);
    const ys = [...top.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => Number(m[2]));
    for (const y of ys) expect(Math.abs(y)).toBeLessThan(2);
  });

  test("PinnedSheet: one decorative tape strip above the sheet", () => {
    const html = renderToStaticMarkup(<PinnedSheet className="bg-muted/40 p-3">x</PinnedSheet>);
    expect(html.match(/bg-tape/g)?.length).toBe(1);
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("z-10");
    expect(html).toMatch(
      /^<div class="relative rounded-sm border border-border bg-muted\/40 p-3">/,
    );
  });
});
