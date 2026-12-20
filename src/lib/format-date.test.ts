import { describe, expect, test } from "bun:test";
import { formatDate } from "./format-date";

describe("formatDate", () => {
  const iso = "2026-12-20T12:00:00Z";
  test("follows the site locale, not the browser's", () => {
    expect(formatDate(iso, "en")).toBe("20 Dec 2026");
    expect(formatDate(iso, "it")).toBe("20 dic 2026");
  });
  test("long month", () => {
    expect(formatDate(iso, "en", "long")).toBe("20 December 2026");
    expect(formatDate(iso, "it", "long")).toBe("20 dicembre 2026");
  });
  test("accepts Date objects", () => {
    expect(formatDate(new Date(iso), "en")).toBe("20 Dec 2026");
  });
  test("unparseable input gives an empty string", () => {
    expect(formatDate("not a date", "en")).toBe("");
  });
});
