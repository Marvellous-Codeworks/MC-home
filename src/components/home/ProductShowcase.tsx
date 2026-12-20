import type { ReactNode } from "react";
import type { ExtensionStats } from "@/lib/extension-stats.functions";
import type { GithubStats } from "@/lib/github-stats.functions";
import { useI18n } from "@/lib/i18n";
import { LINK_BRAND } from "@/lib/design/cta";
import { SketchButton } from "@/components/sketch/SketchButton";
import { formatCompact, formatThousands, formatUsersTotal } from "@/lib/home-proof";
import { Highlight } from "@/components/sketch/Highlight";
import { PencilFrame } from "@/components/sketch/PencilFrame";

export interface ProductFeature {
  title: string;
  body: string;
}

export interface ProductShowcaseProps {
  name: string;
  description: string;
  features: ProductFeature[];
  preview: ReactNode;
  storeUrl: string;
  edgeUrl?: string;
  sourceUrl: string;
  pageUrl?: string;
  stats?: ExtensionStats;
  statsLoading?: boolean;
  github?: GithubStats;
  githubLoading?: boolean;
  /** Gallery on the left from lg up; on mobile the text always comes first. */
  reverse?: boolean;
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
function StatsLine({
  stats,
  statsLoading,
  github,
  githubLoading,
}: Pick<ProductShowcaseProps, "stats" | "statsLoading" | "github" | "githubLoading">) {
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

/** One full-width product row: copy, features and CTAs beside the screenshot gallery, stats in a footer strip. */
export function ProductShowcase({
  name,
  description,
  features,
  preview,
  storeUrl,
  edgeUrl,
  sourceUrl,
  pageUrl,
  stats,
  statsLoading,
  github,
  githubLoading,
  reverse = false,
}: ProductShowcaseProps) {
  const { t } = useI18n();
  const repoHref = github?.repoUrl ?? sourceUrl;

  return (
    <PencilFrame className="rounded-md bg-card">
      <article>
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-10 items-start p-6 md:p-8">
          <div>
            <h3 className="text-2xl font-semibold tracking-[-0.02em]">
              {pageUrl ? (
                <a href={pageUrl} className="hover:underline underline-offset-4">
                  {name}
                </a>
              ) : (
                name
              )}
            </h3>
            <p className="mt-3 text-muted-foreground leading-relaxed max-w-prose">{description}</p>

            <ul className="mt-6">
              {features.map((f, i) => (
                <li key={f.title} className="border-t border-border py-3 text-sm leading-relaxed">
                  <strong className="font-medium text-foreground">
                    {i === 0 ? <Highlight delay={300}>{f.title}</Highlight> : f.title}
                  </strong>{" "}
                  <span className="text-muted-foreground">{f.body}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-4">
              <SketchButton href={storeUrl} variant="primary" external delay={250}>
                {t("card.cta.store")}
              </SketchButton>
              <SketchButton href={repoHref} external delay={400}>
                {t("card.cta.source")}
              </SketchButton>
              {edgeUrl && (
                <a href={edgeUrl} target="_blank" rel="noreferrer" className={`${LINK_BRAND} ml-2`}>
                  {t("card.cta.edge")} <span aria-hidden="true">→</span>
                </a>
              )}
            </div>
          </div>

          <div data-gallery className={`w-full ${reverse ? "lg:order-first" : ""}`}>
            {/* The screenshot as a sheet pinned inside the card */}
            <div className="relative rounded-sm border border-border bg-muted/40 p-3">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -top-2.5 left-1/2 h-5 w-20 -translate-x-1/2 -rotate-2 rounded-[2px] border border-foreground/5 bg-tape backdrop-blur-[1px]"
              />
              {preview}
            </div>
          </div>
        </div>
        {/* Stats footer: a tinted strip across the whole card */}
        <footer className="rounded-b-md border-t border-border bg-muted/40 px-6 md:px-8 py-3">
          <StatsLine
            stats={stats}
            statsLoading={statsLoading}
            github={github}
            githubLoading={githubLoading}
          />
        </footer>
      </article>
    </PencilFrame>
  );
}
