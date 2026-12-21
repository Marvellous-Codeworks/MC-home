import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ExtensionPage } from "@/components/extension/ExtensionPage";
import { getExtensionStats } from "@/lib/extension-stats.functions";
import { getGithubStats } from "@/lib/github-stats.functions";
import { getBlogPostsByTag } from "@/lib/blog-posts-by-tag.functions";
import { Cpu, Zap, Shield } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import {
  TGD_BLOG_TAG as BLOG_TAG,
  TGD_EDGE_URL,
  TGD_REPO,
  TGD_STORE_URL,
  githubRepoUrl,
} from "@/lib/links";
import { TGD_SLIDES as SLIDES } from "@/lib/slides";
import { socialMeta } from "@/lib/seo";

const SOCIAL = socialMeta({ path: "/tgd", image: "tgd" });

export const Route = createFileRoute("/tgd")({
  head: () => ({
    meta: [
      { title: "The Great-er Tab Discarder — Marvellous Codeworks" },
      {
        name: "description",
        content:
          "The Great-er Tab Discarder leverages the native Chromium discarding engine to freeze inactive tabs, releasing nearly 100% of their RAM while keeping them visible in your tab bar.",
      },
      { property: "og:title", content: "The Great-er Tab Discarder — Marvellous Codeworks" },
      {
        property: "og:description",
        content:
          "Native Chromium tab discarding. Zero performance overhead, force purge hotkey, smart context whitelist — all open source.",
      },
      { property: "og:type", content: "website" },
      ...SOCIAL.meta,
    ],
    links: SOCIAL.links,
  }),
  component: TgdPage,
});

function TgdPage() {
  const { t } = useI18n();
  const fetchStats = useServerFn(getExtensionStats);
  const fetchGithub = useServerFn(getGithubStats);
  const fetchBlog = useServerFn(getBlogPostsByTag);

  const stats = useQuery({
    queryKey: ["ext-stats", TGD_STORE_URL],
    queryFn: () => fetchStats({ data: { url: TGD_STORE_URL } }),
    staleTime: 1000 * 60 * 60,
  });
  const github = useQuery({
    queryKey: ["gh-stats", TGD_REPO.owner, TGD_REPO.repo],
    queryFn: () => fetchGithub({ data: TGD_REPO }),
    staleTime: 1000 * 60 * 60,
  });
  const blogPosts = useQuery({
    queryKey: ["blog-by-tag", BLOG_TAG],
    queryFn: () => fetchBlog({ data: { tag: BLOG_TAG } }),
    staleTime: 1000 * 60 * 30,
  });

  const repoUrl = github.data?.repoUrl ?? githubRepoUrl(TGD_REPO);

  return (
    <ExtensionPage
      eyebrow="Tab Discarding · Chrome Extension"
      name={t("tgd.name")}
      description={t("tgd.description")}
      storeUrl={TGD_STORE_URL}
      edgeUrl={TGD_EDGE_URL}
      repoUrl={repoUrl}
      slides={SLIDES}
      features={[
        { title: t("tgd.f1.t"), body: t("tgd.f1.b"), icon: Cpu },
        { title: t("tgd.f2.t"), body: t("tgd.f2.b"), icon: Zap },
        { title: t("tgd.f3.t"), body: t("tgd.f3.b"), icon: Shield },
      ]}
      blogName="TGD"
      blogPosts={blogPosts.data}
      stats={stats.data}
      statsLoading={stats.isLoading}
      github={github.data}
      githubLoading={github.isLoading}
    />
  );
}
