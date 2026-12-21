import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ToolPage } from "@/components/tool/ToolPage";
import { getGithubStats } from "@/lib/github-stats.functions";
import { UploadCloud, KeyRound, Timer, Bot } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { LOGDROP_REPO } from "@/lib/links";
import logdropIcon from "@/assets/logdrop-icon.svg";
import logdropUploadFilled from "@/assets/logdrop-upload-filled.webp";
import logdropUploadResult from "@/assets/logdrop-upload-result.webp";
import logdropAdminLogin from "@/assets/logdrop-admin-login.webp";
import logdropAdminDashboard from "@/assets/logdrop-admin-dashboard.webp";
import logdropPasteView from "@/assets/logdrop-paste-view.webp";
import { socialMeta } from "@/lib/seo";

const SLIDES = [
  { src: logdropUploadFilled, alt: "logdrop — uploading a log, ready to submit" },
  { src: logdropUploadResult, alt: "logdrop — link ready after upload" },
  { src: logdropAdminLogin, alt: "logdrop — admin sign-in" },
  { src: logdropAdminDashboard, alt: "logdrop — admin dashboard" },
  { src: logdropPasteView, alt: "logdrop — single paste view" },
];

const LOGDROP_URL = "https://logdrop.marvellouscode.works";
const LOGDROP_DOCS_URL = "https://kb.marvellouscode.works/docs/logdrop/overview";

const SOCIAL = socialMeta({ path: "/logdrop", image: "logdrop" });

export const Route = createFileRoute("/logdrop")({
  head: () => ({
    meta: [
      { title: "logdrop — Marvellous Codeworks" },
      {
        name: "description",
        content:
          "logdrop is a self-hostable, PrivateBin-style plain-text drop-off — upload with no account, read back only via a maintainer magic-link, auto-expiring.",
      },
      { property: "og:title", content: "logdrop — Marvellous Codeworks" },
      {
        property: "og:description",
        content:
          "A generic, self-hostable plain-text drop-off for safely sharing diagnostic reports and logs.",
      },
      { property: "og:type", content: "website" },
      ...SOCIAL.meta,
    ],
    links: SOCIAL.links,
  }),
  component: LogdropPage,
});

function LogdropPage() {
  const { t } = useI18n();
  const fetchGithub = useServerFn(getGithubStats);

  const github = useQuery({
    queryKey: ["gh-stats", LOGDROP_REPO.owner, LOGDROP_REPO.repo],
    queryFn: () => fetchGithub({ data: LOGDROP_REPO }),
    staleTime: 1000 * 60 * 60,
  });

  const repoUrl =
    github.data?.repoUrl ?? `https://github.com/${LOGDROP_REPO.owner}/${LOGDROP_REPO.repo}`;

  const features = [
    { title: t("logdrop.f1.t"), body: t("logdrop.f1.b"), icon: UploadCloud },
    { title: t("logdrop.f2.t"), body: t("logdrop.f2.b"), icon: KeyRound },
    { title: t("logdrop.f3.t"), body: t("logdrop.f3.b"), icon: Timer },
    { title: t("logdrop.f4.t"), body: t("logdrop.f4.b"), icon: Bot },
  ];

  return (
    <ToolPage
      icon={logdropIcon}
      name={t("logdrop.name")}
      description={t("logdrop.description")}
      primary={{ href: LOGDROP_URL, label: t("logdrop.cta.open") }}
      secondary={[
        { href: repoUrl, label: t("card.cta.source") },
        { href: LOGDROP_DOCS_URL, label: t("logdrop.cta.docs") },
      ]}
      github={github.data}
      githubLoading={github.isLoading}
      slides={SLIDES}
      features={features}
    />
  );
}
