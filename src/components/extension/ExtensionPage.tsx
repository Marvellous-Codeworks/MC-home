import type { ReactNode } from "react";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { ScreenshotGallery } from "@/components/ScreenshotGallery";
import { SectionHeading } from "@/components/design/SectionHeading";
import { Eyebrow } from "@/components/design/Eyebrow";
import { Highlight } from "@/components/sketch/Highlight";
import { PencilFrame } from "@/components/sketch/PencilFrame";
import { PenCheck } from "@/components/sketch/PenCheck";
import { PenNote } from "@/components/sketch/PenNote";
import { SketchButton } from "@/components/sketch/SketchButton";
import { StatsLine, type StatsLineProps } from "@/components/extension/StatsLine";
import { LINK_BRAND } from "@/lib/design/cta";
import { SITE_CONTAINER } from "@/lib/design/layout";
import type { BlogPost } from "@/lib/blog-posts-by-tag.functions";
import { useI18n } from "@/lib/i18n";

const BLOG_URL = "https://kb.marvellouscode.works/blog";

export interface ExtensionLink {
  href: string;
  label: string;
}

export interface ExtensionPageProps extends StatsLineProps {
  /** Short category line above the title, written in pen. */
  eyebrow: string;
  name: string;
  description: string;
  storeUrl: string;
  edgeUrl?: string;
  repoUrl: string;
  slides: { src: string; alt: string }[];
  features: { title: string; body: string }[];
  /** Short product name used in the blog heading. */
  blogName: string;
  blogPosts?: BlogPost[];
  /** Report / privacy / terms pages, shown under the hero and again at the end. */
  legal?: ExtensionLink[];
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return "";
  }
}

/** Same rhythm as the home sections: padding, and a hairline aligned with the content. */
export function PageSection({
  children,
  divider = true,
}: {
  children: ReactNode;
  divider?: boolean;
}) {
  return (
    <section className={SITE_CONTAINER}>
      <div className={`py-14 md:py-16 ${divider ? "border-t border-border" : ""}`}>{children}</div>
    </section>
  );
}

/** Screenshots: a sheet taped onto a pencil-framed card, as on the home extension cards. */
export function ScreenshotsSection({ slides }: { slides: { src: string; alt: string }[] }) {
  const { t } = useI18n();
  return (
    <PageSection>
      <div className="mb-6">
        <SectionHeading title={t("product.screenshots")} />
      </div>
      <PencilFrame className="rounded-md bg-card">
        <div className="p-3 md:p-6">
          <div className="relative rounded-sm border border-border bg-muted/40 p-2 md:p-3">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 -rotate-2 rounded-[2px] border border-foreground/5 bg-tape backdrop-blur-[1px]"
            />
            <ScreenshotGallery slides={slides} />
          </div>
        </div>
      </PencilFrame>
    </PageSection>
  );
}

function LegalLinks({ links, delay = 0 }: { links: ExtensionLink[]; delay?: number }) {
  return (
    <div className="flex flex-wrap gap-3">
      {links.map((l, i) => (
        <SketchButton key={l.href} href={l.href} size="sm" delay={delay + i * 120}>
          {l.label}
        </SketchButton>
      ))}
    </div>
  );
}

/**
 * Detail page of one browser extension: pitch and store links, live stats, screenshots
 * pinned on a sheet, key features with pen ticks, and related blog posts.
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
  stats,
  statsLoading,
  github,
  githubLoading,
}: ExtensionPageProps) {
  const { t } = useI18n();

  return (
    <div className="min-h-screen overflow-x-clip text-foreground">
      <SiteNav />

      <main>
        <header className="pt-8 md:pt-10 pb-14 md:pb-16">
          <div className={SITE_CONTAINER}>
            <a
              href="/#extensions"
              className="inline-block text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {t("product.back.extensions")}
            </a>

            <div className="mt-10 max-w-3xl">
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
              </div>
            </div>

            {legal && legal.length > 0 && (
              <div className="mt-8">
                <LegalLinks links={legal} delay={700} />
              </div>
            )}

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

        <ScreenshotsSection slides={slides} />

        {/* Key features, each ticked in pen */}
        <PageSection>
          <div className="mb-8">
            <SectionHeading title={t("product.features")} />
          </div>
          <ul className="grid md:grid-cols-3 gap-8 md:gap-6">
            {features.map((f, i) => (
              <li key={f.title} className="border-t border-border pt-5">
                <PenCheck delay={i * 150} />
                <h3 className="mt-3 text-base font-semibold tracking-[-0.01em]">{f.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.body}</p>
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
                    <span className="text-xs text-muted-foreground">{formatDate(post.date)}</span>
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
