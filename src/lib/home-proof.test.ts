import { describe, expect, test } from "bun:test";
import { aggregateProof, formatCompact, formatThousands, formatUsersTotal } from "./home-proof";

const ext = (users: number | null, ratingCount: number | null) => ({
  users,
  usersLabel: null,
  rating: null,
  ratingCount,
});
const gh = (stars: number | null) => ({ stars });

describe("aggregateProof", () => {
  test("sums users, stars and ratings across products", () => {
    expect(aggregateProof([ext(90_000, 555), ext(10_000, 52)], [gh(1400), gh(153)])).toEqual({
      users: 100_000,
      stars: 1553,
      ratings: 607,
    });
  });

  test("sums only the available values", () => {
    expect(aggregateProof([ext(90_000, null), undefined], [gh(null), gh(153)])).toEqual({
      users: 90_000,
      stars: 153,
      ratings: null,
    });
  });

  test("all values missing gives null", () => {
    expect(aggregateProof([undefined, ext(null, null)], [undefined, gh(null)])).toEqual({
      users: null,
      stars: null,
      ratings: null,
    });
  });
});

describe("proof formatters", () => {
  test("users, stars and ratings formats", () => {
    expect(formatUsersTotal(100_000)).toBe("100K+");
    expect(formatUsersTotal(1_200_000)).toBe("1.2M+");
    expect(formatUsersTotal(null)).toBe("—");
    expect(formatCompact(1553)).toBe("1.6k");
    expect(formatCompact(153)).toBe("153");
    expect(formatCompact(null)).toBe("—");
    expect(formatThousands(1607)).toBe("1,607");
    expect(formatThousands(null)).toBe("—");
  });
});
