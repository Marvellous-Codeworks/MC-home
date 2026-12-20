import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { BrandInitials, BrandType } from "./BrandType";

describe("header brand", () => {
  test("home link carries the full name as its accessible name", () => {
    const src = readFileSync(join(import.meta.dir, "SiteNav.tsx"), "utf8");
    expect(src).toMatch(/<a href="\/" aria-label="Marvellous Codeworks"/);
  });

  test("server renders the full name, hidden from assistive tech", () => {
    const html = renderToStaticMarkup(<BrandType />);
    expect(html.startsWith('<span aria-hidden="true"')).toBe(true);
    const visible = html.slice(html.indexOf("</span>") + 7).replace(/<[^>]*>/g, "");
    expect(visible).toBe("Marvellous Codeworks");
    expect(html).not.toContain("brand-caret");
  });

  test("small screens get the initials with a caret, hidden from assistive tech", () => {
    const html = renderToStaticMarkup(<BrandInitials />);
    expect(html.startsWith('<span aria-hidden="true"')).toBe(true);
    expect(html.replace(/<[^>]*>/g, "")).toBe("MC");
    expect(html).toContain("brand-caret");
  });
});
