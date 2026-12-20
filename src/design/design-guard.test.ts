import { describe, expect, test } from "bun:test";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..", "..");

/** Files already restyled. Later tasks append their paths here. */
export const RESTYLED_FILES: string[] = [
  "src/styles.css",
  "src/routes/__root.tsx",
  "src/lib/design/cta.ts",
  "src/components/BrandType.tsx",
  "src/components/MobileMenu.tsx",
  "src/components/home/CodeBackdrop.tsx",
  "src/components/sketch/MarkerText.tsx",
  "src/components/design/Eyebrow.tsx",
  "src/components/design/SectionHeading.tsx",
  "src/components/SiteNav.tsx",
  "src/components/Toggles.tsx",
  "src/components/SiteFooter.tsx",
  "src/routes/index.tsx",
  "src/components/home/HomeHero.tsx",
  "src/components/home/ProductShowcase.tsx",
  "src/components/ScreenshotCarousel.tsx",
  "src/components/home/ToolCards.tsx",
  "src/components/home/BlogGrid.tsx",
  "src/lib/home-proof.ts",
  "src/components/sketch/useDrawOnView.ts",
  "src/components/sketch/wobble.ts",
  "src/components/sketch/Highlight.tsx",
  "src/components/sketch/PencilFrame.tsx",
  "src/components/sketch/PenNote.tsx",
  "src/components/sketch/MarkerCircle.tsx",
  "src/components/sketch/ConstructionLines.tsx",
  "src/components/sketch/PenCheck.tsx",
  "src/components/sketch/RobotSketch.tsx",
  "src/components/sketch/variation.ts",
  "src/components/sketch/SketchButton.tsx",
  "src/components/home/StickyHeading.tsx",
  "src/routes/tms.tsx",
  "src/routes/tgd.tsx",
  "src/components/extension/StatsLine.tsx",
  "src/components/extension/ExtensionPage.tsx",
  "src/routes/logdrop.tsx",
  "src/routes/tms-oauth-proxy.tsx",
  "src/components/ScreenshotGallery.tsx",
  "src/components/ReleaseNotes.tsx",
  "src/components/tool/ToolPage.tsx",
  "src/components/page/PageSections.tsx",
  "src/components/LegalPage.tsx",
  "src/components/ReportForm.tsx",
  "src/routes/tms_.report.tsx",
  "src/routes/tms_.report_.status.$issueNumber.tsx",
  "src/lib/design/form.ts",
  "src/lib/design/layout.ts",
  "src/components/NotificationBell.tsx",
  "src/components/Lightbox.tsx",
];

const CTA_FILE = "src/lib/design/cta.ts";

const PALETTE =
  "slate|gray|zinc|neutral|stone|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose";

const FORBIDDEN: { name: string; re: RegExp }[] = [
  { name: "uppercase", re: /(?<![\w-])uppercase(?![\w-])/ },
  { name: "tracking-widest", re: /tracking-widest(?![\w-])/ },
  { name: "tracking-wider", re: /tracking-wider(?![\w-])/ },
  { name: "font-extrabold", re: /font-extrabold(?![\w-])/ },
  { name: "font-black", re: /font-black(?![\w-])/ },
  { name: "font-bold", re: /font-bold(?![\w-])/ },
  { name: "text-primary", re: /text-primary(?![\w-])/ },
  { name: "border-primary", re: /border-primary(?![\w-])/ },
  { name: "oklch literal", re: /oklch\(/ },
  { name: "palette class", re: new RegExp(`(?<![\\w-])[\\w-]*-(${PALETTE})-\\d{2,3}(?![\\w-])`) },
];

const HEX = /#[0-9a-fA-F]{3,8}(?![\w-])/g;
const ALLOWED_HEX = new Set(["#0b7acc", "#4ab4f5"]);

/** Returns `file:line: problem` strings for forbidden patterns in a restyled .ts/.tsx file. */
export function findViolations(file: string, source: string): string[] {
  const isCta = file === CTA_FILE;
  const out: string[] = [];
  const lines = source.split("\n");
  lines.forEach((line, i) => {
    const at = `${file}:${i + 1}`;
    for (const { name, re } of FORBIDDEN) {
      if (re.test(line)) out.push(`${at}: ${name}`);
    }
    if (!isCta && /bg-primary(?![\w-])/.test(line)) out.push(`${at}: bg-primary`);
    if (/(?<![\w-])font-mono(?![\w-])/.test(line)) {
      const allowed =
        line.includes("design-allow-mono") || (lines[i - 1] ?? "").includes("design-allow-mono");
      if (!allowed) out.push(`${at}: font-mono without design-allow-mono`);
    }
    if (/rounded-full/.test(line) && (isCta || /<a[\s>]|<button|<Link/.test(line))) {
      out.push(`${at}: rounded-full on button/link`);
    }
    for (const m of line.match(HEX) ?? []) {
      if (!ALLOWED_HEX.has(m.toLowerCase())) out.push(`${at}: colour literal ${m}`);
    }
  });
  return out;
}

describe("design guard", () => {
  test("tokens: brand colours and radius defined", () => {
    const css = readFileSync(join(ROOT, "src/styles.css"), "utf8");
    expect(css.match(/--brand:/g)?.length).toBe(2);
    expect(css).toContain("--brand-soft:");
    expect(css).toContain("--brand-warm:");
    expect(css).toContain("--color-brand: var(--brand)");
    expect(css).toContain("--radius: 0.625rem");
    expect(css).toContain('--font-sans: "Geist"');
    expect(css).toContain('--font-mono: "Geist Mono"');
    expect(css).toContain('--font-hand: "Caveat"');
    for (const token of ["paper", "pencil", "pen", "highlighter", "sticky", "sticky-ink"]) {
      expect(css.match(new RegExp(`--${token}:`, "g"))?.length).toBe(2);
      expect(css).toContain(`--color-${token}: var(--${token})`);
    }
    expect(css).not.toContain("Inter");
    expect(css).not.toContain("JetBrains");
  });

  test("fonts: Geist loaded, old fonts gone", () => {
    const root = readFileSync(join(ROOT, "src/routes/__root.tsx"), "utf8");
    expect(root).toContain("family=Geist:wght@400;500;600");
    expect(root).toContain("family=Geist+Mono:wght@500");
    expect(root).toContain("family=Caveat:wght@500;700");
    expect(root).not.toContain("family=Inter");
    expect(root).not.toContain("JetBrains");
  });

  test("restyled tsx files use no blueprint classes", () => {
    const problems: string[] = [];
    for (const file of RESTYLED_FILES) {
      if (!/\.tsx?$/.test(file)) continue;
      const path = join(ROOT, file);
      if (!existsSync(path)) {
        problems.push(`${file}: file not found`);
        continue;
      }
      problems.push(...findViolations(file, readFileSync(path, "utf8")));
    }
    if (existsSync(join(ROOT, CTA_FILE))) {
      problems.push(...findViolations(CTA_FILE, readFileSync(join(ROOT, CTA_FILE), "utf8")));
    }
    expect(problems).toEqual([]);
  });

  test("oauth proxy keeps mono on code tokens", () => {
    const sources = ["src/routes/tms-oauth-proxy.tsx", "src/components/HeroCarousel.tsx"]
      .map((f) => join(ROOT, f))
      .filter((path) => existsSync(path))
      .map((path) => readFileSync(path, "utf8"));
    const marked = sources.some((source) => {
      const lines = source.split("\n");
      return lines.some(
        (line, i) =>
          /(?<![\w-])font-mono(?![\w-])/.test(line) &&
          (line.includes("design-allow-mono") ||
            (lines[i - 1] ?? "").includes("design-allow-mono")),
      );
    });
    expect(marked).toBe(true);
  });
});
