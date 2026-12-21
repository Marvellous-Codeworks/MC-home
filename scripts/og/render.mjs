#!/usr/bin/env node
// Renders the social cards in cards.mjs to 1200x630 PNGs with headless Chrome.
//
//   node scripts/og/render.mjs [--kb ../marvellous-codeworks-kb] [--only home,tms]
//
// Fonts (@fontsource, as on the site) and images are inlined as data URLs, so the
// page needs no server and no network. The KB card is written into the KB repository
// when --kb points at it (default: ../marvellous-codeworks-kb, if present).
// Chrome: CHROME_PATH, or the usual install locations on macOS and Linux.
// Output is palette-quantised with sharp when available; each file must stay < 300 KB.

import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, extname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { cards, SITE_DOMAIN } from "./cards.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const MAX_BYTES = 300 * 1024;

const args = process.argv.slice(2);
const arg = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const kbRoot = resolve(root, arg("--kb") ?? "../marvellous-codeworks-kb");
const only = arg("--only")?.split(",");

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
  ];
  const found = candidates.find((p) => p && existsSync(p));
  if (!found) throw new Error("Chrome not found: set CHROME_PATH");
  return found;
}

const MIME = {
  ".svg": "image/svg+xml",
  ".webp": "image/webp",
  ".png": "image/png",
  ".woff2": "font/woff2",
};
const dataUrl = (file) =>
  `data:${MIME[extname(file)]};base64,${readFileSync(resolve(root, file)).toString("base64")}`;

const FONTS = [
  ["Geist", "geist", 400],
  ["Geist", "geist", 500],
  ["Geist", "geist", 600],
  ["Geist", "geist", 700],
  ["Geist Mono", "geist-mono", 500],
  ["Caveat", "caveat", 600],
];
const fontCss = FONTS.map(
  ([family, pkg, weight]) =>
    `@font-face{font-family:"${family}";font-weight:${weight};font-style:normal;` +
    `src:url(${dataUrl(`node_modules/@fontsource/${pkg}/files/${pkg}-latin-${weight}-normal.woff2`)}) format("woff2");}`,
).join("\n");

const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// [[words]] -> highlighter band
const marked = (s) => escapeHtml(s).replace(/\[\[(.+?)\]\]/g, '<span class="hl">$1</span>');

// A quick ballpoint arrow from the note down towards the artwork.
const ARROW =
  '<svg viewBox="0 0 70 56" aria-hidden="true"><g fill="none" stroke="oklch(0.52 0.19 262)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">' +
  '<path d="M4 4 C 22 8, 44 18, 60 46"/><path d="M47 40 L 61 48 L 63 32"/></g></svg>';

function media(m) {
  const src = dataUrl(m.file);
  return m.kind === "icon"
    ? `<div class="tile"><img src="${src}" alt="" /></div>`
    : `<img class="mascot" src="${src}" alt="" />`;
}

function renderHtml(card, template) {
  const fill = {
    FONTS: fontCss,
    LOGO: dataUrl("src/assets/marvellous-logo.png"),
    COPY_WIDTH: card.copyWidth,
    TITLE_SIZE: card.titleSize,
    TAGLINE_SIZE: card.taglineSize,
    TAGLINE_WIDTH: card.taglineWidth ?? card.copyWidth,
    EYEBROW: card.eyebrow ? `<p class="eyebrow">${escapeHtml(card.eyebrow)}</p>` : "",
    TITLE: marked(card.title),
    TAGLINE: marked(card.tagline),
    DOMAIN: escapeHtml(card.domain ?? SITE_DOMAIN),
    MEDIA: media(card.media),
    MEDIA_SIZE: card.media.size,
    MEDIA_RIGHT: card.media.right,
    MEDIA_BOTTOM: card.media.bottom,
    NOTE: card.note ? `<p class="note">${escapeHtml(card.note.text)}${ARROW}</p>` : "",
    NOTE_RIGHT: card.note?.right ?? 0,
    NOTE_TOP: card.note?.top ?? 0,
    ARROW_LEFT: card.note?.arrowLeft ?? 0,
  };
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => {
    if (!(key in fill)) throw new Error(`Unknown slot {{${key}}}`);
    return String(fill[key]);
  });
}

async function optimise(file) {
  let sharp;
  try {
    sharp = (await import("sharp")).default;
  } catch {
    console.warn("  sharp not available: PNG left unoptimised");
    return;
  }
  const raw = readFileSync(file);
  const meta = await sharp(raw).metadata();
  if (meta.width !== 1200 || meta.height !== 630)
    throw new Error(`${file}: expected 1200x630, got ${meta.width}x${meta.height}`);
  const out = await sharp(raw)
    .png({ palette: true, colours: 256, quality: 95, dither: 0.6, effort: 10, compressionLevel: 9 })
    .toBuffer();
  writeFileSync(file, out);
}

const chrome = findChrome();
const template = readFileSync(join(here, "template.html"), "utf8");
const work = mkdtempSync(join(tmpdir(), "og-"));
let failed = false;

try {
  for (const card of cards) {
    if (only && !only.includes(card.name)) continue;
    let out;
    if (card.kbOut) {
      if (!existsSync(join(kbRoot, "docusaurus.config.js"))) {
        console.log(`- ${card.name}: skipped (KB repository not found at ${kbRoot})`);
        continue;
      }
      out = join(kbRoot, card.kbOut);
    } else {
      out = join(root, card.out);
    }
    mkdirSync(dirname(out), { recursive: true });

    const page = join(work, `${card.name}.html`);
    writeFileSync(page, renderHtml(card, template));
    execFileSync(
      chrome,
      [
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        "--window-size=1200,630",
        "--virtual-time-budget=3000",
        `--user-data-dir=${join(work, "profile")}`,
        `--screenshot=${out}`,
        pathToFileURL(page).href,
      ],
      { stdio: "ignore" },
    );
    await optimise(out);
    const size = statSync(out).size;
    const ok = size < MAX_BYTES;
    if (!ok) failed = true;
    console.log(`${ok ? "+" : "!"} ${card.name}: ${out} (${Math.round(size / 1024)} KB)`);
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}

if (failed) {
  console.error(`At least one card is over ${MAX_BYTES / 1024} KB.`);
  process.exit(1);
}
