import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { ReleaseNotes } from "@/components/ReleaseNotes";
import { BackLink } from "@/components/design/BackLink";
import { SectionHeading } from "@/components/design/SectionHeading";
import { Highlight } from "@/components/sketch/Highlight";
import { PenNote } from "@/components/sketch/PenNote";
import { SketchButton } from "@/components/sketch/SketchButton";
import { PageSection } from "@/components/page/PageSections";
import { ScreenshotMat } from "@/components/ScreenshotMat";
import type { ScreenshotSlide } from "@/components/ScreenshotCarousel";
import { StatsLine } from "@/components/extension/StatsLine";
import type { GithubStats } from "@/lib/github-stats.functions";
import { SITE_CONTAINER } from "@/lib/design/layout";
import { useI18n } from "@/lib/i18n";

export interface ToolLink {
  href: string;
  label: string;
}

export interface ToolPageProps {
  icon: string;
  name: string;
  description: string;
  /** Main action, drawn in ink, with the "start here" note under it. */
  primary: ToolLink;
  /** Further actions, drawn in pencil. */
  secondary: ToolLink[];
  /** Beside the pitch from lg up, under it on smaller screens. */
  aside?: ReactNode;
  /** Screenshots pinned beside the pitch, in place of `aside`, at half the width. */
  slides?: ScreenshotSlide[];
  github?: GithubStats;
  githubLoading?: boolean;
  /** Key features, each with its Lucide icon. */
  features: { title: string; body: string; icon: LucideIcon }[];
  /** Sections between the stats and the features. */
  children?: ReactNode;
  /** Sections after the features, before the release notes. */
  after?: ReactNode;
}

/**
 * Detail page of one self-hostable tool, built like the extension pages: pitch and
 * links, GitHub stats in a tinted strip, page-specific sections, key features with
 * their icons, and the notes of the latest release.
 */
export function ToolPage({
  icon,
  name,
  description,
  primary,
  secondary,
  aside,
  slides,
  github,
  githubLoading,
  features,
  children,
  after,
}: ToolPageProps) {
  const { t } = useI18n();
  const side = slides?.length ? <ScreenshotMat slides={slides} /> : aside;
  const columns = slides?.length
    ? "lg:grid-cols-2 lg:gap-12"
    : "lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]";

  return (
    <div className="min-h-screen overflow-x-clip text-foreground">
      <SiteNav />

      <main>
        <header className="pt-8 md:pt-10 pb-10 md:pb-12">
          <div className={SITE_CONTAINER}>
            <BackLink href="/#tools">{t("product.back.tools")}</BackLink>

            <div className={`mt-8 grid gap-10 ${side ? `${columns} lg:items-center` : ""}`}>
              <div className="max-w-3xl">
                <img src={icon} alt="" className="h-12 w-12 rounded-[7px]" />
                <h1 className="mt-6 text-4xl md:text-5xl font-semibold tracking-[-0.03em] text-balance leading-[1.05]">
                  <Highlight delay={350}>{name}</Highlight>
                </h1>
                <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-[60ch] text-pretty">
                  {description}
                </p>

                <div className="relative mt-8 flex flex-wrap items-center gap-3 md:pb-9">
                  {/* The note hangs from the main button itself, whatever its label length */}
                  <span className="relative inline-flex">
                    <SketchButton href={primary.href} variant="primary" external delay={450}>
                      {primary.label}
                    </SketchButton>
                    <PenNote
                      arrow="up-left"
                      hideBelow="md"
                      delay={900}
                      rotate={-3}
                      className="left-1/2 top-full mt-1"
                    >
                      {t("sketch.start")}
                    </PenNote>
                  </span>
                  {secondary.map((link, i) => (
                    <SketchButton key={link.href} href={link.href} external delay={600 + i * 150}>
                      {link.label}
                    </SketchButton>
                  ))}
                </div>
              </div>

              {side}
            </div>

            {/* GitHub stats in a tinted strip, as in the footer of the home extension cards */}
            <div className="mt-10 rounded-md border border-border bg-muted/40 px-6 md:px-8 py-3">
              <StatsLine store={false} github={github} githubLoading={githubLoading} />
            </div>
          </div>
        </header>

        {children}

        {/* Key features, each led by its icon in ink */}
        <PageSection>
          <div className="mb-8">
            <SectionHeading title={t("product.features")} />
          </div>
          <ul className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-6">
            {features.map(({ title, body, icon: Icon }) => (
              <li key={title} className="border-t border-border pt-5">
                <Icon aria-hidden="true" strokeWidth={1.75} className="size-5 text-foreground" />
                <h3 className="mt-3 text-base font-semibold tracking-[-0.01em]">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{body}</p>
              </li>
            ))}
          </ul>
        </PageSection>

        {after}

        {/* Latest release notes, from the same GitHub release shown in the stats */}
        {github?.latestRelease && github.latestReleaseBody && (
          <PageSection>
            <ReleaseNotes
              version={github.latestRelease}
              body={github.latestReleaseBody}
              publishedAt={github.latestReleaseAt}
              url={github.latestReleaseUrl}
            />
          </PageSection>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
