import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { I18nProvider, dicts } from "../../lib/i18n";
import type { GithubStats } from "../../lib/github-stats.functions";
import { StatsLine, type StatsLineProps } from "./StatsLine";

const github = {
  stars: 12,
  forks: 3,
  openIssues: 1,
  latestRelease: "v1.2.0",
  latestReleaseAt: null,
  pushedAt: null,
} as unknown as GithubStats;

const en = dicts.en;

const render = (p: StatsLineProps) =>
  renderToStaticMarkup(
    <I18nProvider locale="en">
      <StatsLine {...p} />
    </I18nProvider>,
  );

describe("StatsLine", () => {
  test("shows the store items by default", () => {
    const html = render({ github });
    expect(html).toContain(` ${en["card.users"]}`);
    expect(html).toContain("v1.2.0");
  });

  test("store={false} shows only the GitHub items", () => {
    const html = render({ store: false, github });
    expect(html).not.toContain(` ${en["card.users"]}`);
    expect(html).not.toContain("★");
    expect(html).toContain("v1.2.0");
    expect(html).toContain(` ${en["card.stars"]}`);
  });
});
