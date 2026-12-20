import { describe, expect, test } from "bun:test";
import { Glob } from "bun";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..", "..");

/**
 * Guarded files: every .tsx component and route under src except the shadcn
 * primitives in `src/components/ui/` and test files, plus the design-system .ts
 * modules listed below.
 */
const GUARDED_TS: string[] = [
  "src/lib/design/cta.ts",
  "src/lib/design/form.ts",
  "src/lib/design/layout.ts",
  "src/lib/home-proof.ts",
  "src/components/sketch/useDrawOnView.ts",
  "src/components/sketch/wobble.ts",
  "src/components/sketch/variation.ts",
];

function guardedFiles(): string[] {
  const tsx = [...new Glob("src/**/*.tsx").scanSync({ cwd: ROOT })]
    .map((f) => f.split("\\").join("/"))
    .filter((f) => !f.startsWith("src/components/ui/") && !/\.test\.tsx$/.test(f));
  return [...tsx.sort(), ...GUARDED_TS];
}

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
    for (const token of ["paper", "pencil", "pen", "highlighter"]) {
      expect(css.match(new RegExp(`--${token}:`, "g"))?.length).toBe(2);
      expect(css).toContain(`--color-${token}: var(--${token})`);
    }
    expect(css).not.toContain("Inter");
    expect(css).not.toContain("JetBrains");
  });

  test("fonts: self-hosted Geist, Geist Mono and Caveat, no font CDN", () => {
    const root = readFileSync(join(ROOT, "src/routes/__root.tsx"), "utf8");
    const fonts = readFileSync(join(ROOT, "src/fonts.css"), "utf8");
    const styles = readFileSync(join(ROOT, "src/styles.css"), "utf8");
    expect(styles).toContain('@import "./fonts.css"');
    for (const family of ["Geist", "Geist Mono", "Caveat"]) {
      expect(fonts).toContain(`font-family: "${family}"`);
    }
    for (const source of [root, fonts, styles]) {
      expect(source).not.toContain("fonts.googleapis.com");
      expect(source).not.toContain("fonts.gstatic.com");
      expect(source).not.toContain("Inter");
      expect(source).not.toContain("JetBrains");
    }
  });

  test("guard covers every component and route", () => {
    const files = guardedFiles();
    expect(files).toContain("src/routes/__root.tsx");
    expect(files).toContain("src/components/NotificationBell.tsx");
    expect(files.some((f) => f.startsWith("src/components/ui/"))).toBe(false);
    expect(files.length).toBeGreaterThan(40);
  });

  test("components and routes use no blueprint classes", () => {
    const problems: string[] = [];
    for (const file of guardedFiles()) {
      const path = join(ROOT, file);
      if (!existsSync(path)) {
        problems.push(`${file}: file not found`);
        continue;
      }
      problems.push(...findViolations(file, readFileSync(path, "utf8")));
    }
    expect(problems).toEqual([]);
  });

  test("oauth proxy keeps mono on code tokens", () => {
    const sources = [readFileSync(join(ROOT, "src/routes/tms-oauth-proxy.tsx"), "utf8")];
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
