import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { I18nProvider, dicts } from "../lib/i18n";
import { ReleaseNotes } from "./ReleaseNotes";

const render = () =>
  renderToStaticMarkup(
    <I18nProvider locale="en">
      <ReleaseNotes
        version="v1.2.0"
        body={"## Fixed\n\n- Use `client_secret` from env\n- See [docs](https://example.com)"}
        publishedAt="2026-12-01T00:00:00Z"
        url="https://github.com/o/r/releases/tag/v1.2.0"
      />
    </I18nProvider>,
  );

/** Text as React writes it into markup (apostrophes escaped). */
const asHtml = (text: string) => renderToStaticMarkup(<>{text}</>);

describe("ReleaseNotes", () => {
  test("renders the heading, the GitHub link and the markdown body", () => {
    const html = render();
    expect(html).toContain(asHtml(dicts.en["product.changelog"].replace("{version}", "v1.2.0")));
    expect(html).toContain(asHtml(dicts.en["product.changelog.github"]));
    expect(html).toContain('href="https://github.com/o/r/releases/tag/v1.2.0"');
    expect(html).toContain("<h3");
    expect(html).toContain("Fixed");
  });

  test("mono only on inline code", () => {
    const html = render();
    const mono = html.match(/<[a-z0-9]+\b[^>]*\bfont-mono\b[^>]*>/g) ?? [];
    expect(mono.length).toBe(1);
    expect(mono[0]?.startsWith("<code")).toBe(true);
  });
});
