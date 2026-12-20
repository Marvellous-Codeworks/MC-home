import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { startDrawing } from "./useDrawOnView";
import { Highlight } from "./Highlight";
import { PenNote } from "./PenNote";
import { PencilFrame } from "./PencilFrame";
import { RobotReveal } from "./RobotSketch";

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

  test("PencilFrame keeps children outside the filtered svg", () => {
    const html = renderToStaticMarkup(
      <PencilFrame>
        <p>crisp text</p>
      </PencilFrame>,
    );
    const svg = html.slice(html.indexOf("<svg"), html.indexOf("</svg>") + 6);
    expect(svg).toContain("sketch-rough");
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
});
