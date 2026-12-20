import type { ReactNode } from "react";
import type { ExtensionStats } from "@/lib/extension-stats.functions";
import type { GithubStats } from "@/lib/github-stats.functions";
import { useI18n } from "@/lib/i18n";
import { formatCompact, formatThousands, formatUsersTotal } from "@/lib/home-proof";

export interface StatsLineProps {
  /** Show the store items (users, rating). Off for the tools, which are not in a store. */
  store?: boolean;
  stats?: ExtensionStats;
  statsLoading?: boolean;
  github?: GithubStats;
  githubLoading?: boolean;
}

function useTimeAgo() {
  const { t } = useI18n();
  return (iso: string | null | undefined): string | undefined => {
    if (!iso) return undefined;
    const then = new Date(iso).getTime();
    if (Number.isNaN(then)) return undefined;
    const days = Math.max(0, Math.floor((Date.now() - then) / 86_400_000));
    if (days === 0) return t("time.today");
    if (days === 1) return t("time.day");
    if (days < 30) return t("time.days", { n: days });
    const months = Math.floor(days / 30);
    if (months < 12) return t("time.months", { n: months });
    const years = (days / 365).toFixed(1);
    return t("time.years", { n: years });
  };
}

function formatUsers(label: string | null, n: number | null): string {
  return label ? `${label}+` : formatUsersTotal(n);
}

interface MetaItem {
  key: string;
  node: ReactNode;
  tip?: string;
}

const Skeleton = () => (
  <span className="inline-block h-4 w-40 bg-foreground/10 animate-pulse rounded-sm align-middle" />
);

/** All stats in one muted row: values in ink, labels muted, items separated by a dot. */
export function StatsLine({
  store = true,
  stats,
  statsLoading,
  github,
  githubLoading,
}: StatsLineProps) {
  const { t } = useI18n();
  const timeAgo = useTimeAgo();
  const v = (s: string) => <span className="font-medium text-foreground tabular-nums">{s}</span>;

  const githubUnavailable =
    !!github?.error ||
    (!githubLoading &&
      github &&
      github.stars == null &&
      github.forks == null &&
      github.openIssues == null &&
      github.latestRelease == null &&
      github.pushedAt == null);

  const items: MetaItem[] = [];
  if (store) {
    if (statsLoading && !stats) {
      items.push({ key: "cws-loading", node: <Skeleton /> });
    } else {
      items.push({
        key: "users",
        node: (
          <>
            {v(formatUsers(stats?.usersLabel ?? null, stats?.users ?? null))} {t("card.users")}
          </>
        ),
        tip: t("card.users.sub"),
      });
      items.push({
        key: "rating",
        node: (
          <>
            {v(stats?.rating != null ? `${stats.rating.toFixed(1)}★` : "—")}
            {stats?.ratingCount != null
              ? ` ${t("card.rating.sub", { n: formatThousands(stats.ratingCount) })}`
              : null}
          </>
        ),
        tip: t("card.rating"),
      });
    }
  }

  if (githubLoading && !github) {
    items.push({ key: "gh-loading", node: <Skeleton /> });
  } else if (githubUnavailable) {
    items.push({ key: "gh-unavailable", node: t("card.unavailable") });
  } else if (github) {
    if (github.stars != null)
      items.push({
        key: "stars",
        node: (
          <>
            {v(formatCompact(github.stars))} {t("card.stars")}
          </>
        ),
        tip: t("card.stars.tip"),
      });
    if (github.forks != null)
      items.push({
        key: "forks",
        node: (
          <>
            {v(formatCompact(github.forks))} {t("card.forks")}
          </>
        ),
        tip: t("card.forks.tip"),
      });
    if (github.openIssues != null)
      items.push({
        key: "issues",
        node: (
          <>
            {v(formatCompact(github.openIssues))} {t("card.issues")}
          </>
        ),
        tip: t("card.issues.tip"),
      });
    const releaseAge = timeAgo(github.latestReleaseAt);
    if (github.latestRelease)
      items.push({
        key: "release",
        node: (
          <>
            {v(github.latestRelease)}
            {releaseAge ? ` (${releaseAge})` : null}
          </>
        ),
        tip: t("card.release.tip"),
      });
    const pushed = timeAgo(github.pushedAt);
    if (pushed)
      items.push({
        key: "push",
        node: `${t("card.push")}: ${pushed}`,
        tip: t("card.push.tip"),
      });
  }

  // Each item carries its own dot in its left padding; the list is pulled left by the
  // same amount inside a clipping box, so the dot of whatever item starts a line is
  // cut off and no line ever begins or ends with a stray separator.
  return (
    <div className="overflow-hidden">
      <ul className="-ml-6 flex min-h-6 flex-wrap items-center gap-y-1 text-sm text-muted-foreground leading-6">
        {items.map((item) => (
          <li
            key={item.key}
            title={item.tip}
            className="relative whitespace-nowrap pl-6 before:absolute before:left-2.5 before:text-muted-foreground/50 before:content-['·']"
          >
            {item.node}
          </li>
        ))}
      </ul>
    </div>
  );
}
