import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { I18nProvider } from "../lib/i18n";
import { LanguageToggle, ThemeCycleButton } from "./Toggles";
import { textContent } from "@/test/text-content";

describe("LanguageToggle", () => {
  test("icon-only menu trigger with an accessible label", () => {
    const html = renderToStaticMarkup(
      <I18nProvider>
        <LanguageToggle />
      </I18nProvider>,
    );
    expect(html).toContain('aria-label="Language"');
    expect(html).toContain('aria-haspopup="menu"');
    const text = textContent(html);
    expect(text).not.toMatch(/\b(EN|IT|en|it)\b/);
  });
});

describe("ThemeCycleButton", () => {
  const render = (theme: "light" | "dark" | "system") =>
    renderToStaticMarkup(
      <I18nProvider>
        <ThemeCycleButton theme={theme} onChange={() => {}} />
      </I18nProvider>,
    );

  test("one button, icon follows the current choice", () => {
    const cases = { light: "lucide-sun", dark: "lucide-moon", system: "lucide-monitor" } as const;
    for (const [theme, icon] of Object.entries(cases)) {
      const html = render(theme as keyof typeof cases);
      expect(html.match(/<button/g)?.length).toBe(1);
      expect(html).toContain(icon);
      for (const other of Object.values(cases))
        if (other !== icon) expect(html).not.toContain(other);
    }
  });

  test("label names the current theme and the next one", () => {
    const html = render("light");
    expect(html).toContain('aria-label="Theme: Light. Switch to Dark"');
  });
});
