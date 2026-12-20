import { describe, expect, test } from "bun:test";
import { parseStats, parseUsers } from "./extension-stats.functions";

describe("parseUsers", () => {
  test("plain thousands", () => {
    expect(parseUsers("100,000")).toBe(100_000);
    expect(parseUsers("1.234")).toBe(1_234);
  });
  test("K and M suffixes", () => {
    expect(parseUsers("90K")).toBe(90_000);
    expect(parseUsers("1.2M")).toBe(1_200_000);
    expect(parseUsers("1,5K")).toBe(1_500);
  });
  test("rejects garbage", () => {
    expect(parseUsers("")).toBeNull();
    expect(parseUsers("lots")).toBeNull();
  });
});

describe("parseStats", () => {
  test("legacy markup", () => {
    const s = parseStats("<div><span>100,000 users</span></div>");
    expect(s.usersLabel).toBe("100,000");
    expect(s.users).toBe(100_000);
  });

  test("legacy markup with plus sign", () => {
    const s = parseStats("<div>100,000+ users</div>");
    expect(s.users).toBe(100_000);
  });

  test("split-span markup", () => {
    const s = parseStats(
      '<div><span class="MH16jb">90K</span><span class="OPaHCf">users</span></div>',
    );
    expect(s.usersLabel).toBe("90K");
    expect(s.users).toBe(90_000);
  });

  test("millions with lowercase suffix", () => {
    const s = parseStats('<span class="MH16jb">1.2m</span><span class="OPaHCf">users</span>');
    expect(s.usersLabel).toBe("1.2M");
    expect(s.users).toBe(1_200_000);
  });

  test("rating and ratings count", () => {
    const s = parseStats(
      "<span>4.7 out of 5 stars</span><span>3.1 out of 5 stars</span><a>502 ratings</a><p>1,204 ratings</p>",
    );
    expect(s.rating).toBe(4.7);
    expect(s.ratingCount).toBe(502);
  });

  test("ratings count with thousands separator", () => {
    expect(parseStats("<a>1,204 ratings</a>").ratingCount).toBe(1_204);
  });

  test("no match", () => {
    expect(parseStats("<html><body>Nothing here</body></html>")).toEqual({
      users: null,
      usersLabel: null,
      rating: null,
      ratingCount: null,
    });
  });
});
