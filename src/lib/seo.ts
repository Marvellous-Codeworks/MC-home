/**
 * Social link previews (Open Graph and Twitter cards) and canonical URLs.
 *
 * Every public route spreads `socialMeta(...)` into its head. The root route carries
 * `defaultSocialMeta` as the fallback (404 and error pages); TanStack keeps the deepest
 * route's tag for each name/property, so a route's own tags win. Links are not deduplicated,
 * which is why the canonical link is only ever set by leaf routes.
 *
 * The images are 1200x630 PNGs in public/og/, built by scripts/og/render.mjs.
 */

/** Production origin: absolute URLs in social tags must not depend on the request host. */
export const SITE_URL = "https://www.marvellouscode.works";
export const SITE_NAME = "Marvellous Codeworks";

const OG_IMAGES = {
  home: "Marvellous Codeworks: Reclaim your browser memory.",
  tms: "The Marvellous Suspender: granular tab hibernation for Chromium.",
  tgd: "The Great-er Tab Discarder: native Chromium tab discarding.",
  logdrop: "logdrop: share logs without going public.",
  "tms-oauth-proxy": "OAuth Proxy for Google: keep secrets out of extensions.",
} as const;

export type OgImage = keyof typeof OG_IMAGES;

type Meta = { name?: string; property?: string; content: string };

/** Absolute URL on the production origin for a site path ("/tms"). */
export function absoluteUrl(path: string): string {
  return path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
}

/** Card tags only (image, site name, Twitter card), for pages that must not have a canonical URL. */
export function imageMeta(image: OgImage): Meta[] {
  const url = `${SITE_URL}/og/${image}.png`;
  const alt = OG_IMAGES[image];
  return [
    { property: "og:site_name", content: SITE_NAME },
    { property: "og:image", content: url },
    { property: "og:image:type", content: "image/png" },
    { property: "og:image:width", content: "1200" },
    { property: "og:image:height", content: "630" },
    { property: "og:image:alt", content: alt },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:image", content: url },
    { name: "twitter:image:alt", content: alt },
  ];
}

/** Site-wide fallback for the root route: card image, no URL (it can't know the page). */
export const defaultSocialMeta: Meta[] = imageMeta("home");

/** Social tags and canonical link for one page. */
export function socialMeta({ path, image }: { path: string; image: OgImage }) {
  const url = absoluteUrl(path);
  return {
    meta: [...imageMeta(image), { property: "og:url", content: url }],
    links: [{ rel: "canonical", href: url }],
  };
}
