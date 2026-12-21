import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ExtensionPage } from "@/components/extension/ExtensionPage";
import { getExtensionStats } from "@/lib/extension-stats.functions";
import { getGithubStats } from "@/lib/github-stats.functions";
import { getBlogPostsByTag } from "@/lib/blog-posts-by-tag.functions";
import { SlidersHorizontal, RotateCcw, Zap } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { TMS_BLOG_TAG as BLOG_TAG, TMS_REPO, TMS_STORE_URL, githubRepoUrl } from "@/lib/links";
import { TMS_SLIDES as SLIDES } from "@/lib/slides";
import { socialMeta } from "@/lib/seo";

const SOCIAL = socialMeta({ path: "/tms", image: "tms" });

export const Route = createFileRoute("/tms")({
  head: () => ({
    meta: [
      { title: "The Marvellous Suspender — Marvellous Codeworks" },
      {
        name: "description",
        content:
          "The Marvellous Suspender is an open-source Chromium extension that replaces inactive tabs with a lightweight hibernation page, giving you granular control over when they wake.",
      },
      { property: "og:title", content: "The Marvellous Suspender — Marvellous Codeworks" },
      {
        property: "og:description",
        content:
          "Granular tab hibernation for Chromium. Screenshot previews, session recovery, battery power mode — all open source.",
      },
      { property: "og:type", content: "website" },
      ...SOCIAL.meta,
    ],
    links: SOCIAL.links,
  }),
  component: TmsPage,
});

function TmsPage() {
  const { t } = useI18n();
  const fetchStats = useServerFn(getExtensionStats);
  const fetchGithub = useServerFn(getGithubStats);
  const fetchBlog = useServerFn(getBlogPostsByTag);

  const stats = useQuery({
    queryKey: ["ext-stats", TMS_STORE_URL],
    queryFn: () => fetchStats({ data: { url: TMS_STORE_URL } }),
    staleTime: 1000 * 60 * 60,
  });
  const github = useQuery({
    queryKey: ["gh-stats", TMS_REPO.owner, TMS_REPO.repo],
    queryFn: () => fetchGithub({ data: TMS_REPO }),
    staleTime: 1000 * 60 * 60,
  });
  const blogPosts = useQuery({
    queryKey: ["blog-by-tag", BLOG_TAG],
    queryFn: () => fetchBlog({ data: { tag: BLOG_TAG } }),
    staleTime: 1000 * 60 * 30,
  });

  const repoUrl = github.data?.repoUrl ?? githubRepoUrl(TMS_REPO);

  return (
    <ExtensionPage
      eyebrow="Tab Suspension · Chrome Extension"
      name={t("tms.name")}
      description={t("tms.description")}
      storeUrl={TMS_STORE_URL}
      repoUrl={repoUrl}
      slides={SLIDES}
      features={[
        { title: t("tms.f1.t"), body: t("tms.f1.b"), icon: SlidersHorizontal },
        { title: t("tms.f2.t"), body: t("tms.f2.b"), icon: RotateCcw },
        { title: t("tms.f3.t"), body: t("tms.f3.b"), icon: Zap },
      ]}
      blogName="TMS"
      blogPosts={blogPosts.data}
      report={{ href: "/tms/report", label: t("tms.legal.report") }}
      legal={[
        { href: "/tms/report", label: t("tms.legal.report") },
        { href: "/tms/privacy", label: t("tms.legal.privacy") },
        { href: "/tms/terms", label: t("tms.legal.terms") },
      ]}
      stats={stats.data}
      statsLoading={stats.isLoading}
      github={github.data}
      githubLoading={github.isLoading}
    />
  );
}
