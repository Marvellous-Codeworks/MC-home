import type { ReactNode } from "react";
import type { ExtensionStats } from "@/lib/extension-stats.functions";
import type { GithubStats } from "@/lib/github-stats.functions";
import { useI18n } from "@/lib/i18n";
import { CTA_EDGE, CTA_PRIMARY, CTA_SECONDARY } from "@/lib/design/cta";

export interface ProductFeature {
  title: string;
  body: string;
}

export interface ProductCardProps {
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
  delay?: number;
}

function formatCount(n: number | null | undefined): string {
  if (n == null) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1)}k`;
  return `${n}`;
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
  if (label) return `${label}+`;
  if (!n) return "—";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M+`;
  if (n >= 1_000) return `${Math.round(n / 1_000)}K+`;
  return `${n}`;
}

export function StatBlock({
  label,
  value,
  sub,
  loading,
  tooltip,
}: {
  label: string;
  value: string;
  sub?: string;
  loading?: boolean;
  tooltip?: string;
}) {
  return (
    <div className="flex flex-col gap-1 border-t border-border pt-3">
      <div className="relative group/tooltip">
        <span className="text-xs text-muted-foreground cursor-help">{label}</span>
        {tooltip ? (
          <div className="absolute bottom-full left-0 mb-1 hidden group-hover/tooltip:block bg-popover text-popover-foreground text-xs px-2 py-1.5 rounded-md border border-border shadow-sm whitespace-nowrap z-10">
            {tooltip}
          </div>
        ) : null}
      </div>
      <span className="text-xl font-semibold tracking-[-0.01em] tabular-nums text-foreground">
        {loading ? (
          <span className="inline-block h-6 w-16 bg-muted animate-pulse rounded-sm" />
        ) : (
          value
        )}
      </span>
      {sub && !loading ? <span className="text-xs text-muted-foreground">{sub}</span> : null}
    </div>
  );
}

export function ProductCard({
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
  delay = 0,
}: ProductCardProps) {
  const { t } = useI18n();
  const timeAgo = useTimeAgo();
  const ratingValue = stats?.rating != null ? stats.rating.toFixed(1) : "—";
  const ratingSub =
    stats?.ratingCount != null
      ? t("card.rating.sub", { n: stats.ratingCount.toLocaleString("en-US") })
      : undefined;
  const usersValue = formatUsers(stats?.usersLabel ?? null, stats?.users ?? null);
  const repoHref = github?.repoUrl ?? sourceUrl;

  const githubUnavailable =
    !!github?.error ||
    (!githubLoading &&
      github &&
      github.stars == null &&
      github.forks == null &&
      github.openIssues == null &&
      github.latestRelease == null &&
      github.pushedAt == null);

  return (
    <article
      className="rounded-lg border border-border bg-card p-6 md:p-8 animate-reveal group lg:grid lg:grid-rows-subgrid lg:row-span-6"
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Row 1: image */}
      <div className="w-full aspect-video bg-muted/40 mb-6 lg:mb-0 lg:pb-0 border border-border rounded-md overflow-hidden">
        {preview}
      </div>

      {/* Row 2: name + description */}
      <div className="lg:pt-6 lg:pb-6">
        <h2 className="text-xl font-semibold tracking-[-0.01em] mb-3">
          {pageUrl ? (
            <a href={pageUrl} className="hover:text-foreground hover:underline underline-offset-4 transition-colors">
              {name}
            </a>
          ) : (
            name
          )}
        </h2>
        <p className="text-muted-foreground leading-relaxed">{description}</p>
      </div>

      {/* Row 3: features */}
      <ul className="space-y-3 mt-6 mb-8 lg:mt-0">
        {features.map((f) => (
          <li key={f.title} className="flex items-start gap-4">
            <div className="mt-2 size-1 rounded-full bg-muted-foreground/40 shrink-0" aria-hidden />
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground font-medium">{f.title}</strong> {f.body}
            </p>
          </li>
        ))}
      </ul>

      {/* Row 4: Chrome Web Store metrics */}
      <div>
        <div className="mb-4">
          <span className="text-xs font-medium text-muted-foreground">
            {t("card.cws")}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-6 mb-6">
          <StatBlock
            label={t("card.users")}
            value={usersValue}
            sub={t("card.users.sub")}
            loading={statsLoading && !stats}
          />
          <StatBlock
            label={t("card.rating")}
            value={ratingValue === "—" ? "—" : `${ratingValue}★`}
            sub={ratingSub}
            loading={statsLoading && !stats}
          />
        </div>
      </div>

      {/* Row 5: GitHub metrics */}
      <div>
        <div className="mb-4">
          <span className="text-xs font-medium text-muted-foreground">
            {t("card.gh")}
            {!githubLoading && github?.pushedAt
              ? ` — ${t("card.push")}: ${timeAgo(github.pushedAt)}`
              : null}
          </span>
        </div>
        {githubUnavailable ? (
          <div className="pt-3 mb-8 border-t border-border flex items-center gap-3">
            <span className="inline-block h-2 w-2 rounded-full bg-muted-foreground/30" />
            <span className="text-xs text-muted-foreground">{t("card.unavailable")}</span>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-8">
            <StatBlock
              label={t("card.stars")}
              value={formatCount(github?.stars)}
              sub={t("card.stars.sub")}
              loading={githubLoading && !github}
              tooltip={t("card.stars.tip")}
            />
            <StatBlock
              label={t("card.forks")}
              value={formatCount(github?.forks)}
              sub={t("card.forks.sub")}
              loading={githubLoading && !github}
              tooltip={t("card.forks.tip")}
            />
            <StatBlock
              label={t("card.issues")}
              value={formatCount(github?.openIssues)}
              sub={t("card.issues.sub")}
              loading={githubLoading && !github}
              tooltip={t("card.issues.tip")}
            />
            <StatBlock
              label={t("card.release")}
              value={github?.latestRelease ?? "—"}
              sub={timeAgo(github?.latestReleaseAt) ?? t("card.release.sub")}
              loading={githubLoading && !github}
              tooltip={t("card.release.tip")}
            />
          </div>
        )}
      </div>

      {/* Row 6: CTAs */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-col sm:flex-row gap-4">
          <a
            href={storeUrl}
            target="_blank"
            rel="noreferrer"
            className={`sm:flex-1 ${CTA_PRIMARY}`}
          >
            {t("card.cta.store")}
          </a>
          <a
            href={repoHref}
            target="_blank"
            rel="noreferrer"
            className={`sm:flex-1 ${CTA_SECONDARY}`}
          >
            {t("card.cta.source")}
          </a>
        </div>
        {edgeUrl && (
          <a
            href={edgeUrl}
            target="_blank"
            rel="noreferrer"
            className={CTA_EDGE}
          >
            {t("card.cta.edge")}
          </a>
        )}
      </div>
    </article>
  );
}
