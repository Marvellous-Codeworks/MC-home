import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { SectionHeading } from "@/components/design/SectionHeading";
import { PageSection } from "@/components/page/PageSections";
import { PencilFrame } from "@/components/sketch/PencilFrame";
import { ToolPage } from "@/components/tool/ToolPage";
import { getGithubStats } from "@/lib/github-stats.functions";
import { KeyRound, RefreshCw, ArrowLeftRight, GitFork } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { OAUTH_PROXY_REPO as PROXY_REPO } from "@/lib/links";
import { SPLIT_SECTION } from "@/lib/design/layout";
import proxyIcon from "@/assets/tms-oauth-proxy-icon.svg";
import { socialMeta } from "@/lib/seo";

const PROXY_DOCS_URL = "https://kb.marvellouscode.works/docs/tms-oauth-proxy/overview";

const SOCIAL = socialMeta({ path: "/tms-oauth-proxy", image: "tms-oauth-proxy" });

export const Route = createFileRoute("/tms-oauth-proxy")({
  head: () => ({
    meta: [
      { title: "OAuth Proxy for Google — Marvellous Codeworks" },
      {
        name: "description",
        content:
          "OAuth Proxy for Google is a Cloudflare Worker that brokers Google OAuth token exchanges, so a browser extension can use PKCE without shipping its client secret.",
      },
      { property: "og:title", content: "OAuth Proxy for Google — Marvellous Codeworks" },
      {
        property: "og:description",
        content:
          "A tiny, self-hostable Cloudflare Worker that keeps a browser extension's OAuth client secret out of its package.",
      },
      { property: "og:type", content: "website" },
      ...SOCIAL.meta,
    ],
    links: SOCIAL.links,
  }),
  component: OAuthProxyPage,
});

/**
 * The proxy has no UI to screenshot, so the page shows the token exchange instead:
 * extension, Worker (the step this project adds, framed in pencil), Google.
 */
function ProxyFlow() {
  const { t } = useI18n();
  const steps = [
    { name: t("hero.proxy.flow.a.t"), body: t("hero.proxy.flow.a.b") },
    { name: t("hero.proxy.flow.b.t"), body: t("hero.proxy.flow.b.b"), worker: true },
    { name: t("hero.proxy.flow.c.t"), body: t("hero.proxy.flow.c.b") },
  ];
  return (
    <ol className="w-full max-w-md lg:justify-self-end">
      {steps.map((step, i) => {
        const card = (
          <div className="p-5">
            <p className="text-sm font-semibold">{step.name}</p>
            {/* design-allow-mono: the step body is protocol text (POST /token, client_secret) */}
            <p className="mt-1.5 font-mono text-sm text-muted-foreground">{step.body}</p>
          </div>
        );
        return (
          <li key={step.name}>
            {i > 0 && (
              <span
                aria-hidden="true"
                className="ml-8 block h-7 border-l border-dashed border-pencil/60"
              />
            )}
            {step.worker ? (
              <PencilFrame delay={500} className="rounded-md bg-card">
                {card}
              </PencilFrame>
            ) : (
              <div className="rounded-lg border border-border bg-card/60">{card}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

function OAuthProxyPage() {
  const { t } = useI18n();
  const fetchGithub = useServerFn(getGithubStats);

  const github = useQuery({
    queryKey: ["gh-stats", PROXY_REPO.owner, PROXY_REPO.repo],
    queryFn: () => fetchGithub({ data: PROXY_REPO }),
    staleTime: 1000 * 60 * 60,
  });

  const repoUrl =
    github.data?.repoUrl ?? `https://github.com/${PROXY_REPO.owner}/${PROXY_REPO.repo}`;

  const features = [
    { title: t("oauthproxy.f1.t"), body: t("oauthproxy.f1.b"), icon: KeyRound },
    { title: t("oauthproxy.f2.t"), body: t("oauthproxy.f2.b"), icon: RefreshCw },
    { title: t("oauthproxy.f3.t"), body: t("oauthproxy.f3.b"), icon: ArrowLeftRight },
    { title: t("oauthproxy.f4.t"), body: t("oauthproxy.f4.b"), icon: GitFork },
  ];

  return (
    <ToolPage
      icon={proxyIcon}
      name={t("oauthproxy.name")}
      description={t("oauthproxy.description")}
      primary={{ href: repoUrl, label: t("card.cta.source") }}
      secondary={[{ href: PROXY_DOCS_URL, label: t("oauthproxy.cta.docs") }]}
      aside={<ProxyFlow />}
      github={github.data}
      githubLoading={github.isLoading}
      features={features}
      after={
        <PageSection>
          <div className={SPLIT_SECTION}>
            <SectionHeading title={t("oauthproxy.security.heading")} />
            <div className="max-w-[70ch] space-y-4 text-base text-muted-foreground leading-relaxed text-pretty">
              <p>{t("oauthproxy.security.p1")}</p>
              <p>{t("oauthproxy.security.p2")}</p>
              <p>{t("oauthproxy.security.p3")}</p>
            </div>
          </div>
        </PageSection>
      }
    />
  );
}
