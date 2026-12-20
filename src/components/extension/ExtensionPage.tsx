import type { LucideIcon } from "lucide-react";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { BackLink } from "@/components/design/BackLink";
import { SectionHeading } from "@/components/design/SectionHeading";
import { PageSection } from "@/components/page/PageSections";
import { ScreenshotMat } from "@/components/ScreenshotMat";
import { Eyebrow } from "@/components/design/Eyebrow";
import { Highlight } from "@/components/sketch/Highlight";
import { PenNote } from "@/components/sketch/PenNote";
import { SketchButton } from "@/components/sketch/SketchButton";
import { StatsLine, type StatsLineProps } from "@/components/extension/StatsLine";
import { LINK_BRAND } from "@/lib/design/cta";
import { SITE_CONTAINER } from "@/lib/design/layout";
import type { BlogPost } from "@/lib/blog-posts-by-tag.functions";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/format-date";
import { BLOG_URL } from "@/lib/links";

export interface ExtensionLink {
  href: string;
  label: string;
}

export interface ExtensionPageProps extends Omit<StatsLineProps, "store"> {
  /** Short category line above the title, written in pen. */
  eyebrow: string;
  name: string;
  description: string;
  storeUrl: string;
  edgeUrl?: string;
  repoUrl: string;
  slides: { src: string; alt: string }[];
  /** Key features, each with its Lucide icon. */
  features: { title: string; body: string; icon: LucideIcon }[];
  /** Short product name used in the blog heading. */
  blogName: string;
  blogPosts?: BlogPost[];
  /** Report / privacy / terms pages, linked at the end of the page. */
  legal?: ExtensionLink[];
  /** Issue report page, also offered as a secondary button in the hero. */
  report?: ExtensionLink;
}

/** Report / privacy / terms as quiet text links, so they do not compete with the store CTA. */
function LegalLinks({ links }: { links: ExtensionLink[] }) {
  return (
    <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm">
      {links.map((l) => (
        <li key={l.href}>
          <a
            href={l.href}
            className="text-muted-foreground hover:text-foreground hover:underline underline-offset-4 transition-colors"
          >
            {l.label}
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * Detail page of one browser extension: pitch and store links beside the screenshots
 * pinned on a sheet, live stats, key features with their icons, and related blog posts.
 */
export function ExtensionPage({
  eyebrow,
  name,
  description,
  storeUrl,
  edgeUrl,
  repoUrl,
  slides,
  features,
  blogName,
  blogPosts = [],
  legal,
  report,
  stats,
  statsLoading,
  github,
  githubLoading,
}: ExtensionPageProps) {
  const { t, locale } = useI18n();

  return (
    <div className="min-h-screen overflow-x-clip text-foreground">
      <SiteNav />

      <main>
        <header className="pt-8 md:pt-10 pb-10 md:pb-12">
          <div className={SITE_CONTAINER}>
            <BackLink href="/#extensions">{t("product.back.extensions")}</BackLink>

            {/* Pitch on the left, the screenshots pinned beside it from lg up */}
            <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-12">
              <div>
                <Eyebrow>{eyebrow}</Eyebrow>
                <h1 className="mt-4 text-4xl md:text-5xl font-semibold tracking-[-0.03em] text-balance leading-[1.05]">
                  <Highlight delay={350}>{name}</Highlight>
                </h1>
                <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-[60ch] text-pretty">
                  {description}
                </p>

                <div className="relative mt-8 flex flex-wrap items-center gap-3 md:pb-9">
                  {/* The note hangs from the store button itself, whatever its label length */}
                  <span className="relative inline-flex">
                    <SketchButton href={storeUrl} variant="primary" external delay={450}>
                      {t("card.cta.store")}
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
                  {edgeUrl && (
                    <SketchButton href={edgeUrl} accent="edge" external delay={600}>
                      {t("card.cta.edge")}
                    </SketchButton>
                  )}
                  <SketchButton href={repoUrl} external delay={edgeUrl ? 750 : 600}>
                    {t("card.cta.source")}
                  </SketchButton>
                  {report && (
                    <SketchButton href={report.href} delay={edgeUrl ? 900 : 750}>
                      {report.label}
                    </SketchButton>
                  )}
                </div>
              </div>

              <ScreenshotMat slides={slides} />
            </div>

            {/* Live stats in a tinted strip, as in the footer of the home extension cards */}
            <div className="mt-10 rounded-md border border-border bg-muted/40 px-6 md:px-8 py-3">
              <StatsLine
                stats={stats}
                statsLoading={statsLoading}
                github={github}
                githubLoading={githubLoading}
              />
            </div>
          </div>
        </header>

        {/* Key features, each led by its icon in ink */}
        <PageSection>
          <div className="mb-8">
            <SectionHeading title={t("product.features")} />
          </div>
          <ul className="grid md:grid-cols-3 gap-8 md:gap-6">
            {features.map(({ title, body, icon: Icon }) => (
              <li key={title} className="border-t border-border pt-5">
                <Icon aria-hidden="true" strokeWidth={1.75} className="size-5 text-foreground" />
                <h3 className="mt-3 text-base font-semibold tracking-[-0.01em]">{title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{body}</p>
              </li>
            ))}
          </ul>
        </PageSection>

        {blogPosts.length > 0 && (
          <PageSection>
            <div className="mb-8">
              <SectionHeading
                title={t("blog.section.about", { name: blogName })}
                action={
                  <a
                    href={BLOG_URL}
                    target="_blank"
                    rel="noreferrer"
                    className={`${LINK_BRAND} shrink-0 whitespace-nowrap`}
                  >
                    {t("blog.cta.all")}
                  </a>
                }
              />
            </div>
            <div className="grid md:grid-cols-3 gap-8 md:gap-6">
              {blogPosts.map((post) => (
                <a
                  key={post.id}
                  href={post.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex flex-col gap-3 border-t border-border pt-5"
                >
                  {post.date && (
                    <span className="text-xs text-muted-foreground">
                      {formatDate(post.date, locale)}
                    </span>
                  )}
                  <h3 className="text-base font-semibold tracking-[-0.01em] leading-snug text-foreground line-clamp-3 group-hover:underline underline-offset-4">
                    {post.title}
                  </h3>
                  {post.excerpt && (
                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-4">
                      {post.excerpt}
                    </p>
                  )}
                  <span className="mt-auto pt-2 text-sm font-medium text-brand">
                    {t("blog.cta.read")}
                  </span>
                </a>
              ))}
            </div>
          </PageSection>
        )}

        {legal && legal.length > 0 && (
          <PageSection>
            <LegalLinks links={legal} />
          </PageSection>
        )}
      </main>

      <SiteFooter />
    </div>
  );
}
