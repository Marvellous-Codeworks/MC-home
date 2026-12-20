import type { ReactNode } from "react";
import type { ExtensionStats } from "@/lib/extension-stats.functions";
import type { GithubStats } from "@/lib/github-stats.functions";
import { StatsLine } from "@/components/extension/StatsLine";
import { useI18n } from "@/lib/i18n";
import { LINK_BRAND } from "@/lib/design/cta";
import { SketchButton } from "@/components/sketch/SketchButton";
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
