import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { I18nProvider } from "../lib/i18n";
import { LanguageToggle } from "./Toggles";

describe("LanguageToggle", () => {
  test("icon-only menu trigger with an accessible label", () => {
    const html = renderToStaticMarkup(
      <I18nProvider>
        <LanguageToggle />
      </I18nProvider>,
    );
    expect(html).toContain('aria-label="Language"');
    expect(html).toContain('aria-haspopup="menu"');
    const text = html.replace(/<[^>]*>/g, "");
    expect(text).not.toMatch(/\b(EN|IT|en|it)\b/);
  });
});
