import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { I18nProvider } from "../lib/i18n";
import { BrandInitials, BrandType } from "./BrandType";
import { MobileMenu } from "./MobileMenu";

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

describe("MobileMenu", () => {
  const html = renderToStaticMarkup(
    <I18nProvider>
      <MobileMenu
        primary={[{ href: "/#extensions", label: "Extensions" }]}
        secondary={[{ href: "https://github.com/x", label: "GitHub", external: true }]}
      />
    </I18nProvider>,
  );

  test("trigger is a labelled, collapsed disclosure that controls the panel", () => {
    const button = html.match(/<button[^>]*>/)?.[0] ?? "";
    expect(button).toContain('aria-label="Menu"');
    expect(button).toContain('aria-expanded="false"');
    const controls = button.match(/aria-controls="([^"]+)"/)?.[1];
    expect(controls).toBeTruthy();
    expect(html).toMatch(new RegExp(`<div[^>]*id="${controls}"[^>]*hidden`));
  });

  test("only below lg; external links open in a new tab", () => {
    expect(html.match(/<button[^>]*>/)?.[0]).toContain("lg:hidden");
    expect(html).toMatch(/href="https:\/\/github.com\/x" target="_blank" rel="noreferrer"/);
  });
});
