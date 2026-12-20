import { createServerFn } from "@tanstack/react-start";

export interface ExtensionStats {
  users: number | null;
  usersLabel: string | null;
  rating: number | null;
  ratingCount: number | null;
}

export function parseUsers(label: string): number | null {
  const m = label.match(/^([0-9][0-9,.]*)([KM]?)$/);
  if (!m) return null;
  const suffix = m[2];
  // With a K/M suffix the dot is a decimal separator ("1.2M"); otherwise
  // dots and commas are thousands separators ("100,000").
  const base = suffix ? Number(m[1].replace(/,/g, ".")) : Number(m[1].replace(/[.,]/g, ""));
  if (!Number.isFinite(base)) return null;
  const mult = suffix === "M" ? 1_000_000 : suffix === "K" ? 1_000 : 1;
  return Math.round(base * mult);
}

export function parseStats(html: string): ExtensionStats {
  // Total users. Legacy markup: ">100,000 users<".
  // Current markup splits value and label into sibling spans:
  // "<span ...>90K</span><span ...>users</span>"
  const usersMatch = html.match(/>\s*([0-9][0-9,.]*\s*[KkMm]?)\+?\s*(?:<[^>]*>\s*)*users?\s*</);
  const usersLabel = usersMatch ? usersMatch[1].replace(/\s+/g, "").toUpperCase() : null;
  const users = usersLabel ? parseUsers(usersLabel) : null;

  // First "X.Y out of 5 stars" is the extension's own rating
  const ratingMatch = html.match(/([0-9](?:\.[0-9])?)\s*out of\s*5\s*stars/i);
  const rating = ratingMatch ? Number(ratingMatch[1]) : null;

  // Ratings count, e.g. ">502 ratings<"
  const countMatch = html.match(/>([0-9][0-9,.]*)\s*ratings?</);
  const ratingCount = countMatch ? Number(countMatch[1].replace(/[.,]/g, "")) : null;

  return { users, usersLabel, rating, ratingCount };
}

export const getExtensionStats = createServerFn({ method: "GET" })
  .inputValidator((data: { url: string }) => {
    if (!/^https:\/\/chromewebstore\.google\.com\/detail\//.test(data.url)) {
      throw new Error("Invalid Chrome Web Store URL");
    }
    return data;
  })
  .handler(async ({ data }): Promise<ExtensionStats> => {
    try {
      const res = await fetch(data.url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
          "Accept-Language": "en-US,en;q=0.9",
        },
      });
      if (!res.ok) {
        console.error(`CWS fetch ${res.status} for ${data.url}`);
        return { users: null, usersLabel: null, rating: null, ratingCount: null };
      }
      const html = await res.text();
      return parseStats(html);
    } catch (err) {
      console.error("CWS fetch failed:", err);
      return { users: null, usersLabel: null, rating: null, ratingCount: null };
    }
  });
