import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { I18nProvider } from "../../lib/i18n";
import { ProductShowcase, type ProductShowcaseProps } from "./ProductShowcase";

const props = {
  name: "Ext",
  description: "Desc",
  features: [{ title: "F.", body: "Body" }],
  preview: <span>shots</span>,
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
    const article = html.indexOf("</article>");
    const footer = html.indexOf("<footer");
    expect(footer).toBeGreaterThan(article);
    expect(html.slice(footer)).toContain("animate-pulse");
    expect(html.slice(0, article)).not.toContain("animate-pulse");
    // Separators are drawn by CSS, never as inline text a line could start with.
    expect(html).not.toContain(">·<");
  });
});
