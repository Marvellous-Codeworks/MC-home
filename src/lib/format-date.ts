import type { Locale } from "./i18n";

const LOCALE_TAGS: Record<Locale, string> = { en: "en-GB", it: "it-IT" };

/**
 * A date in the site's language (not the browser's), e.g. "20 Dec 2026" / "20 dic 2026".
 * `month: "long"` spells the month out. Unparseable input gives an empty string.
 */
export function formatDate(
  date: string | Date,
  locale: Locale,
  month: "short" | "long" = "short",
): string {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString(LOCALE_TAGS[locale] ?? LOCALE_TAGS.en, {
    year: "numeric",
    month,
    day: "numeric",
  });
}
