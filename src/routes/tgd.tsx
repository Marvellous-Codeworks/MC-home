import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ExtensionPage } from "@/components/extension/ExtensionPage";
import { getExtensionStats } from "@/lib/extension-stats.functions";
import { getGithubStats } from "@/lib/github-stats.functions";
import { getBlogPostsByTag } from "@/lib/blog-posts-by-tag.functions";
import { useI18n } from "@/lib/i18n";

import tgdChromeLight from "@/assets/tgd-chrome-light.png";
import tgdChromeDark from "@/assets/tgd-chrome-dark.png";
import tgdOptionsLight from "@/assets/tgd-options-light.png";
import tgdOptionsDark from "@/assets/tgd-options-dark.png";
import tgdPopupLight from "@/assets/tgd-popup-light.png";
import tgdPopupDark from "@/assets/tgd-popup-dark.png";

const TGD_STORE_URL =
  "https://chromewebstore.google.com/detail/the-great-er-tab-discarder/plpkmjcnhhnpkblimgenmdhghfgghdpp";
const TGD_EDGE_URL =
  "https://microsoftedge.microsoft.com/addons/detail/the-greater-tab-discarder/lieejiddoadedggjdkgeellgeeibbnai";
const TGD_REPO = { owner: "rkodey", repo: "the-great-er-discarder-er" } as const;
const BLOG_TAG = "the great-er tab discarder";

const SLIDES = [
  { src: tgdChromeLight, alt: "The Great-er Tab Discarder — Chrome (light)" },
  { src: tgdChromeDark, alt: "The Great-er Tab Discarder — Chrome (dark)" },
  { src: tgdPopupLight, alt: "The Great-er Tab Discarder — Popup (light)" },
  { src: tgdPopupDark, alt: "The Great-er Tab Discarder — Popup (dark)" },
  { src: tgdOptionsLight, alt: "The Great-er Tab Discarder — Options (light)" },
  { src: tgdOptionsDark, alt: "The Great-er Tab Discarder — Options (dark)" },
];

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
    ],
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

  const repoUrl = github.data?.repoUrl ?? `https://github.com/${TGD_REPO.owner}/${TGD_REPO.repo}`;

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
        { title: t("tgd.f1.t"), body: t("tgd.f1.b") },
        { title: t("tgd.f2.t"), body: t("tgd.f2.b") },
        { title: t("tgd.f3.t"), body: t("tgd.f3.b") },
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
