import type { ExtensionStats } from "@/lib/extension-stats.functions";
import type { GithubStats } from "@/lib/github-stats.functions";

export interface Proof {
  users: number | null;
  stars: number | null;
  ratings: number | null;
}

/** Adds up the values that are present; null when none of them is. */
function sum(values: (number | null | undefined)[]): number | null {
  const present = values.filter((v): v is number => typeof v === "number");
  return present.length ? present.reduce((a, b) => a + b, 0) : null;
}

/** The home proof row: totals across every extension and repository. */
export function aggregateProof(
  extensions: (Pick<ExtensionStats, "users" | "ratingCount"> | undefined)[],
  repos: (Pick<GithubStats, "stars"> | undefined)[],
): Proof {
  return {
    users: sum(extensions.map((e) => e?.users)),
    stars: sum(repos.map((r) => r?.stars)),
    ratings: sum(extensions.map((e) => e?.ratingCount)),
  };
}

export function formatUsersTotal(n: number | null): string {
  if (!n) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M+`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K+`;
  return `${n}`;
}

export function formatCompact(n: number | null | undefined): string {
  if (n == null) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1)}k`;
  return `${n}`;
}

export function formatThousands(n: number | null | undefined): string {
  return n == null ? "—" : n.toLocaleString("en-US");
}
