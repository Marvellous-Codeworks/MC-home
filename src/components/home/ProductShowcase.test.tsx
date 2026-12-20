import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { I18nProvider } from "../../lib/i18n";
import { ProductShowcase, type ProductShowcaseProps } from "./ProductShowcase";

const props = {
  name: "Ext",
  description: "Desc",
  features: [{ title: "F.", body: "Body" }],
  slides: [{ src: "/shot.png", alt: "Shot" }],
  storeUrl: "https://store",
  sourceUrl: "https://src",
};

const render = (p: Partial<ProductShowcaseProps> = {}) =>
  renderToStaticMarkup(
    <I18nProvider>
      <ProductShowcase {...props} {...p} />
    </I18nProvider>,
  );

describe("ProductShowcase", () => {
  test("reverse puts the gallery first from lg up", () => {
    const html = render({ reverse: true });
    const gallery = html.match(/<div\b[^>]*\bdata-gallery="true"[^>]*>/)?.[0] ?? "";
    expect(gallery.match(/\bclass="([^"]*)"/)?.[1].split(/\s+/)).toContain("lg:order-first");
  });

  test("default keeps the gallery after the text", () => {
    const html = render();
    expect(html).not.toContain("lg:order-first");
    expect(html.indexOf("<h3")).toBeLessThan(html.indexOf("data-gallery"));
  });

  test("stats sit in a footer strip under the whole card, not in the text column", () => {
    const html = render({ statsLoading: true, githubLoading: true });
    const footer = html.indexOf("<footer");
    const gallery = html.indexOf("data-gallery");
    // The footer closes the card's article, after both columns.
    expect(footer).toBeGreaterThan(gallery);
    expect(html.indexOf("</footer></article>")).toBeGreaterThan(footer);
    expect(html.slice(footer)).toContain("animate-pulse");
    expect(html.slice(0, footer)).not.toContain("animate-pulse");
    // Separators are drawn by CSS, never as inline text a line could start with.
    expect(html).not.toContain(">·<");
  });

  test("screenshots sit on a taped mat, each slide a button that opens the lightbox", () => {
    const html = render();
    const gallery = html.slice(html.indexOf("data-gallery"));
    expect(gallery).toContain("bg-tape");
    expect(gallery).toContain('aria-label="Open Shot"');
    expect(gallery).toContain("cursor-zoom-in");
  });
});
