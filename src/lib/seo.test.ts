import { describe, expect, test } from "bun:test";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { SITE_URL, absoluteUrl, defaultSocialMeta, socialMeta } from "./seo";

type Meta = { name?: string; property?: string; content?: string; title?: string };
type Link = { rel?: string; href?: string };
type Head = { meta?: Meta[]; links?: Link[] };
type HeadFn = (ctx: { params: Record<string, string> }) => Head;

const ROUTES_DIR = join(import.meta.dir, "../routes");
const PUBLIC_DIR = join(import.meta.dir, "../../public");

// Every page route file (API routes live in routes/api/ and render no HTML).
const routeFiles = readdirSync(ROUTES_DIR).filter(
  (f) => f.endsWith(".tsx") && f !== "__root.tsx" && !f.endsWith(".test.tsx"),
);

// Per-user pages: a card for shared links, but noindex and no canonical URL.
const PRIVATE_ROUTES = new Set(["tms_.report_.status.$issueNumber.tsx"]);

const content = (meta: Meta[], key: string) =>
  meta.find((m) => m.property === key || m.name === key)?.content;

describe("seo helper", () => {
  test("builds absolute URLs on the production origin", () => {
    expect(absoluteUrl("/")).toBe(`${SITE_URL}/`);
    expect(absoluteUrl("/tms")).toBe(`${SITE_URL}/tms`);
    expect(SITE_URL).toBe("https://www.marvellouscode.works");
  });

  test("page tags carry a large card, the image and the canonical URL", () => {
    const { meta, links } = socialMeta({ path: "/tgd", image: "tgd" });
    expect(content(meta, "og:url")).toBe(`${SITE_URL}/tgd`);
    expect(content(meta, "og:image")).toBe(`${SITE_URL}/og/tgd.png`);
    expect(content(meta, "twitter:card")).toBe("summary_large_image");
    expect(content(meta, "og:image:width")).toBe("1200");
    expect(content(meta, "og:image:height")).toBe("630");
    expect(links).toEqual([{ rel: "canonical", href: `${SITE_URL}/tgd` }]);
  });

  test("root fallback has an image but no page URL", () => {
    expect(content(defaultSocialMeta, "og:image")).toBe(`${SITE_URL}/og/home.png`);
    expect(content(defaultSocialMeta, "og:url")).toBeUndefined();
  });
});

describe("every route head", () => {
  test("found the route files", () => {
    expect(routeFiles.length).toBeGreaterThanOrEqual(9);
  });

  for (const file of routeFiles) {
    test(file, async () => {
      const mod = (await import(join(ROUTES_DIR, file))) as {
        Route: { options: { head?: HeadFn } };
      };
      const head = mod.Route.options.head;
      expect(head).toBeFunction();
      const { meta = [], links = [] } = head!({ params: { issueNumber: "1" } });

      const image = content(meta, "og:image");
      expect(image).toStartWith(`${SITE_URL}/og/`);
      // The image is a real file in public/.
      expect(existsSync(join(PUBLIC_DIR, image!.slice(SITE_URL.length)))).toBe(true);
      expect(content(meta, "og:image:alt")).toBeTruthy();
      expect(content(meta, "twitter:card")).toBe("summary_large_image");
      expect(content(meta, "twitter:image")).toBe(image);
      expect(content(meta, "og:site_name")).toBe("Marvellous Codeworks");

      const url = content(meta, "og:url");
      const canonical = links.filter((l) => l.rel === "canonical");
      if (PRIVATE_ROUTES.has(file)) {
        // Private pages stay out of search: no canonical, no og:url.
        expect(content(meta, "robots")).toBe("noindex, nofollow");
        expect(url).toBeUndefined();
        expect(canonical).toEqual([]);
        return;
      }
      expect(url).toStartWith(`${SITE_URL}/`);
      expect(canonical).toEqual([{ rel: "canonical", href: url }]);
    });
  }
});
