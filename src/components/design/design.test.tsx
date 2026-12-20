import { describe, expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { Eyebrow } from "./Eyebrow";
import { SectionHeading } from "./SectionHeading";
import { StatBlock } from "../ProductCard";
import { CTA_EDGE, CTA_PRIMARY, CTA_SECONDARY, LINK_BRAND } from "../../lib/design/cta";

describe("design building blocks", () => {
  test("Eyebrow renders dot by default", () => {
    const withDot = renderToStaticMarkup(<Eyebrow>Hi</Eyebrow>);
    expect(withDot).toContain("bg-brand");
    expect(withDot).toContain('aria-hidden="true"');
    expect(renderToStaticMarkup(<Eyebrow dot={false}>Hi</Eyebrow>)).not.toContain("bg-brand");
  });

  test("SectionHeading renders h2 with title and optional action", () => {
    const base = renderToStaticMarkup(<SectionHeading title="Tools" />);
    expect(base).toContain("<h2");
    expect(base).toContain("Tools");
    const withAction = renderToStaticMarkup(
      <SectionHeading title="Tools" action={<a href="/x">All</a>} />,
    );
    expect(withAction).toContain('href="/x"');
    expect(renderToStaticMarkup(<SectionHeading title="T" as="h3" />)).toContain("<h3");
  });

  test("CTA classes follow spec", () => {
    expect(CTA_PRIMARY).toContain("bg-primary");
    expect(CTA_PRIMARY).toContain("rounded-md");
    for (const c of [CTA_PRIMARY, CTA_SECONDARY, LINK_BRAND, CTA_EDGE]) {
      for (const bad of ["uppercase", "font-mono", "rounded-full", "tracking-widest"]) {
        expect(c).not.toContain(bad);
      }
    }
  });

  test("StatBlock shows value and label", () => {
    const html = renderToStaticMarkup(
      <StatBlock label="users" value="90K+" sub="Chrome Web Store" />,
    );
    expect(html).toContain("90K+");
    expect(html).toContain("users");
    expect(html).toContain("tabular-nums");
    expect(html).not.toContain("font-mono");
  });
});
