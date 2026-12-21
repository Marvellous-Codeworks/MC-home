// Social cards (1200x630) rendered by scripts/og/render.mjs.
// Wording is reused from the site (route og:description, i18n hero strings, page
// eyebrows) and from the KB config tagline: do not invent new claims here.
// In `title` and `tagline`, [[...]] marks the words that get the highlighter band.

const mascot = (file, size, right = 0, bottom = 0) => ({
  kind: "mascot",
  file: `src/assets/${file}`,
  size,
  right,
  bottom,
});
const icon = (file, size) => ({
  kind: "icon",
  file: `src/assets/${file}`,
  size,
  right: 34,
  bottom: 120,
});

export const SITE_DOMAIN = "marvellouscode.works";

/** @type {Array<Record<string, any>>} */
export const cards = [
  {
    name: "home",
    out: "public/og/home.png",
    title: "Reclaim your [[browser memory.]]",
    titleSize: 84,
    // home og:description, trimmed
    tagline: "Memory-efficient Chromium extensions, plus self-hostable utilities.",
    taglineSize: 30,
    taglineWidth: 620,
    copyWidth: 720,
    media: mascot("suspendy-guy-success.webp", 360, -10, 40),
    note: { text: "open source!", right: 250, top: 60, arrowLeft: 150 },
  },
  {
    name: "tms",
    out: "public/og/tms.png",
    eyebrow: "Tab Suspension · Chrome Extension",
    title: "The [[Marvellous Suspender]]",
    titleSize: 84,
    // og:description, first sentence
    tagline: "Granular tab hibernation for Chromium.",
    taglineSize: 34,
    copyWidth: 700,
    media: mascot("suspendy-guy-sleeping.webp", 400, -16, 40),
  },
  {
    name: "tgd",
    out: "public/og/tgd.png",
    eyebrow: "Tab Discarding · Chrome Extension",
    title: "The Great-er [[Tab Discarder]]",
    titleSize: 84,
    // og:description, first sentence
    tagline: "Native Chromium tab discarding.",
    taglineSize: 34,
    copyWidth: 700,
    media: mascot("suspendy-guy-vacation.webp", 360, 0, 10),
  },
  {
    name: "logdrop",
    out: "public/og/logdrop.png",
    eyebrow: "Open source · Self-hostable",
    title: "logdrop",
    titleSize: 104,
    // i18n hero.logdrop.title
    tagline: "Share logs without [[going public]].",
    taglineSize: 42,
    copyWidth: 680,
    media: icon("logdrop-icon.svg", 250),
  },
  {
    name: "tms-oauth-proxy",
    out: "public/og/tms-oauth-proxy.png",
    eyebrow: "Open source · Self-hostable",
    title: "OAuth Proxy for Google",
    titleSize: 84,
    // i18n hero.proxy.title
    tagline: "Keep [[secrets]] out of extensions.",
    taglineSize: 42,
    copyWidth: 680,
    media: icon("tms-oauth-proxy-icon.svg", 250),
  },
  {
    name: "kb",
    // Written into the KB repository (see render.mjs --kb).
    kbOut: "static/img/og-kb.png",
    domain: "kb.marvellouscode.works",
    title: "[[Knowledge base]]",
    titleSize: 92,
    // KB docusaurus.config.js tagline
    tagline: "Documentation, FAQs, and changelogs for Marvellous Codeworks projects.",
    taglineSize: 32,
    copyWidth: 720,
    media: mascot("suspendy-guy-doctor.webp", 380, 0, 10),
  },
];
