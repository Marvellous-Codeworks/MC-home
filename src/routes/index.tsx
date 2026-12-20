import type { ReactNode } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ScreenshotCarousel } from "@/components/ScreenshotCarousel";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { SectionHeading } from "@/components/design/SectionHeading";
import { StickyHeading } from "@/components/home/StickyHeading";
import { HomeHero } from "@/components/home/HomeHero";
import { ProductShowcase } from "@/components/home/ProductShowcase";
import { ToolCards } from "@/components/home/ToolCards";
import { BlogGrid } from "@/components/home/BlogGrid";
import { CodeBackdrop } from "@/components/home/CodeBackdrop";
import { LINK_BRAND } from "@/lib/design/cta";
import { SITE_CONTAINER } from "@/lib/design/layout";
import { aggregateProof } from "@/lib/home-proof";
import { getExtensionStats } from "@/lib/extension-stats.functions";
import { getGithubStats } from "@/lib/github-stats.functions";
import { useSmoothAnchorScroll } from "@/hooks/use-smooth-anchor-scroll";
import { useI18n } from "@/lib/i18n";

import tgdChromeLight from "@/assets/tgd-chrome-light.png";
import tgdChromeDark from "@/assets/tgd-chrome-dark.png";
import tgdOptionsLight from "@/assets/tgd-options-light.png";
import tgdOptionsDark from "@/assets/tgd-options-dark.png";
import tgdPopupLight from "@/assets/tgd-popup-light.png";
import tgdPopupDark from "@/assets/tgd-popup-dark.png";

import tmsGoogle from "@/assets/tms-google.webp";
import tmsQuickActions from "@/assets/tms-quick-actions.webp";
import tmsSettings from "@/assets/tms-settings.webp";
import tmsSuspend from "@/assets/tms-suspend.webp";
import tmsSession from "@/assets/tms-session.webp";
import tmsAbout from "@/assets/tms-about.webp";
import tmsKeyboard from "@/assets/tms-keyboard.webp";
import { PenNote } from "@/components/sketch/PenNote";
import { PenCheck } from "@/components/sketch/PenCheck";
import { MarkerText } from "@/components/sketch/MarkerText";

const TMS_STORE_URL =
  "https://chromewebstore.google.com/detail/the-marvellous-suspender/noogafoofpebimajpfpamcfhoaifemoa";
const TGD_STORE_URL =
  "https://chromewebstore.google.com/detail/the-great-er-tab-discarder/plpkmjcnhhnpkblimgenmdhghfgghdpp";
const TGD_EDGE_URL =
  "https://microsoftedge.microsoft.com/addons/detail/the-greater-tab-discarder/lieejiddoadedggjdkgeellgeeibbnai";

const TMS_REPO = { owner: "gioxx", repo: "MarvellousSuspender" } as const;
const TGD_REPO = { owner: "rkodey", repo: "the-great-er-discarder-er" } as const;

const BLOG_URL = "https://kb.marvellouscode.works/blog";
const BLOG_RSS_URL = "https://kb.marvellouscode.works/blog/rss.xml";

export const Route = createFileRoute("/")({
  head: () => ({
    links: [
      {
        rel: "alternate",
        type: "application/rss+xml",
        title: "Marvellous Codeworks Blog",
        href: BLOG_RSS_URL,
      },
    ],
    meta: [
      { title: "Marvellous Codeworks — Precision Tools for the Web" },
      {
        name: "description",
        content:
          "Marvellous Codeworks ships The Great-er Tab Discarder and The Marvellous Suspender — open-source Chromium extensions that reclaim browser memory — plus self-hostable tools like logdrop and OAuth Proxy for Google.",
      },
      { property: "og:title", content: "Marvellous Codeworks — Precision Tools for the Web" },
      {
        property: "og:description",
        content:
          "Open-source software for the professional web: memory-efficient Chromium extensions, plus self-hostable utilities like logdrop and OAuth Proxy for Google.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: Index,
});

/**
 * One rhythm for every home section: same padding, hairline aligned with the content.
 * `divider={false}` after a full-width band, whose own edge already separates the sections.
 */
function HomeSection({
  id,
  divider = true,
  children,
}: {
  id?: string;
  divider?: boolean;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`scroll-mt-24 ${SITE_CONTAINER}`}>
      <div className={`py-14 md:py-16 ${divider ? "border-t border-border" : ""}`}>{children}</div>
    </section>
  );
}

function Index() {
  const { t } = useI18n();
  useSmoothAnchorScroll();
  const fetchStats = useServerFn(getExtensionStats);
  const fetchGithub = useServerFn(getGithubStats);
  const tgdStats = useQuery({
    queryKey: ["ext-stats", TGD_STORE_URL],
    queryFn: () => fetchStats({ data: { url: TGD_STORE_URL } }),
    staleTime: 1000 * 60 * 60,
  });
  const tmsStats = useQuery({
    queryKey: ["ext-stats", TMS_STORE_URL],
    queryFn: () => fetchStats({ data: { url: TMS_STORE_URL } }),
    staleTime: 1000 * 60 * 60,
  });
  const tgdGithub = useQuery({
    queryKey: ["gh-stats", TGD_REPO.owner, TGD_REPO.repo],
    queryFn: () => fetchGithub({ data: TGD_REPO }),
    staleTime: 1000 * 60 * 60,
  });
  const tmsGithub = useQuery({
    queryKey: ["gh-stats", TMS_REPO.owner, TMS_REPO.repo],
    queryFn: () => fetchGithub({ data: TMS_REPO }),
    staleTime: 1000 * 60 * 60,
  });

  const tgdFeatures = [
    { title: t("tgd.f1.t"), body: t("tgd.f1.b") },
    { title: t("tgd.f2.t"), body: t("tgd.f2.b") },
    { title: t("tgd.f3.t"), body: t("tgd.f3.b") },
  ];
  const tmsFeatures = [
    { title: t("tms.f1.t"), body: t("tms.f1.b") },
    { title: t("tms.f2.t"), body: t("tms.f2.b") },
    { title: t("tms.f3.t"), body: t("tms.f3.b") },
  ];
  const proof = aggregateProof([tmsStats.data, tgdStats.data], [tmsGithub.data, tgdGithub.data]);

  return (
    <div className="min-h-screen overflow-x-clip text-foreground">
      <SiteNav extensionsHref="#extensions" toolsHref="#tools" />

      <HomeHero
        proof={proof}
        extensionsLoading={tmsStats.isLoading || tgdStats.isLoading}
        starsLoading={tmsGithub.isLoading || tgdGithub.isLoading}
      />

      <main>
        {/* Extensions: one row per product, text and gallery alternating */}
        <HomeSection id="extensions" divider={false}>
          <StickyHeading>
            <SectionHeading
              title={
                <span className="relative">
                  {t("nav.extensions")}
                  <PenNote
                    arrow="left"
                    hideBelow="md"
                    rotate={-3}
                    className="left-full top-1/2 ml-3 -translate-y-1/2"
                  >
                    {t("sketch.extensions")}
                  </PenNote>
                </span>
              }
            />
          </StickyHeading>
          <div className="space-y-8 md:space-y-10">
            <ProductShowcase
              name={t("tms.name")}
              description={t("tms.description")}
              features={tmsFeatures}
              preview={
                <ScreenshotCarousel
                  slides={[
                    { src: tmsGoogle, alt: "The Marvellous Suspender — Google (light)" },
                    { src: tmsQuickActions, alt: "The Marvellous Suspender — Quick actions" },
                    { src: tmsSuspend, alt: "The Marvellous Suspender — Suspended tab" },
                    { src: tmsSettings, alt: "The Marvellous Suspender — Settings" },
                    { src: tmsSession, alt: "The Marvellous Suspender — Session management" },
                    { src: tmsAbout, alt: "The Marvellous Suspender — About" },
                    { src: tmsKeyboard, alt: "The Marvellous Suspender — Keyboard shortcuts" },
                  ]}
                />
              }
              storeUrl={TMS_STORE_URL}
              sourceUrl={`https://github.com/${TMS_REPO.owner}/${TMS_REPO.repo}`}
              pageUrl="/tms"
              stats={tmsStats.data}
              statsLoading={tmsStats.isLoading}
              github={tmsGithub.data}
              githubLoading={tmsGithub.isLoading}
            />
            <ProductShowcase
              reverse
              name={t("tgd.name")}
              description={t("tgd.description")}
              features={tgdFeatures}
              preview={
                <ScreenshotCarousel
                  slides={[
                    { src: tgdChromeLight, alt: "The Great-er Tab Discarder — Chrome (light)" },
                    { src: tgdChromeDark, alt: "The Great-er Tab Discarder — Chrome (dark)" },
                    { src: tgdPopupLight, alt: "The Great-er Tab Discarder — Popup (light)" },
                    { src: tgdPopupDark, alt: "The Great-er Tab Discarder — Popup (dark)" },
                    { src: tgdOptionsLight, alt: "The Great-er Tab Discarder — Options (light)" },
                    { src: tgdOptionsDark, alt: "The Great-er Tab Discarder — Options (dark)" },
                  ]}
                />
              }
              storeUrl={TGD_STORE_URL}
              edgeUrl={TGD_EDGE_URL}
              sourceUrl={`https://github.com/${TGD_REPO.owner}/${TGD_REPO.repo}`}
              pageUrl="/tgd"
              stats={tgdStats.data}
              statsLoading={tgdStats.isLoading}
              github={tgdGithub.data}
              githubLoading={tgdGithub.isLoading}
            />
          </div>
        </HomeSection>

        {/* Principles: texts gone over with a highlighter, over a band of scrolling code */}
        <section className="relative isolate overflow-hidden bg-muted/40 py-16 md:py-20">
          <CodeBackdrop className="-z-10" />
          <div className={`${SITE_CONTAINER} grid md:grid-cols-3 gap-12`}>
            {[
              { n: "01", t: t("trust.01.t"), b: t("trust.01.b") },
              { n: "02", t: t("trust.02.t"), b: t("trust.02.b") },
              { n: "03", t: t("trust.03.t"), b: t("trust.03.b") },
            ].map((p, i) => (
              <div key={p.n} className="max-w-[26ch]">
                <span className="flex items-center gap-2 text-sm text-muted-foreground dark:text-foreground tabular-nums">
                  <MarkerText delay={i * 300}>{p.n}</MarkerText>
                  <PenCheck delay={800 + i * 300} className="-mt-1" />
                </span>
                <h3 className="mt-2 text-base font-semibold text-foreground">
                  <MarkerText delay={i * 300 + 120}>{p.t}</MarkerText>
                </h3>
                <p className="mt-2 text-sm text-muted-foreground dark:text-foreground leading-relaxed">
                  <MarkerText delay={i * 300 + 260}>{p.b}</MarkerText>
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Self-hostable tools */}
        <HomeSection id="tools" divider={false}>
          <StickyHeading>
            <SectionHeading
              title={
                <span className="relative">
                  {t("nav.tools")}
                  <PenNote
                    arrow="left"
                    hideBelow="md"
                    rotate={-3}
                    className="left-full top-1/2 ml-3 -translate-y-1/2"
                  >
                    {t("sketch.tools")}
                  </PenNote>
                </span>
              }
            />
          </StickyHeading>
          <ToolCards />
        </HomeSection>

        {/* Blog */}
        <HomeSection>
          <StickyHeading>
            <SectionHeading
              title={t("blog.section")}
              action={
                <a href={BLOG_URL} className={LINK_BRAND}>
                  {t("blog.cta.all")}
                </a>
              }
            />
          </StickyHeading>
          <BlogGrid />
        </HomeSection>
      </main>

      <SiteFooter />
    </div>
  );
}
