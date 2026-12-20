import { useI18n } from "@/lib/i18n";
import { SketchButton } from "@/components/sketch/SketchButton";
import logdropIcon from "@/assets/logdrop-icon.svg";
import oauthProxyIcon from "@/assets/tms-oauth-proxy-icon.svg";
import { PencilFrame } from "@/components/sketch/PencilFrame";

const LOGDROP_DOCS_URL = "https://kb.marvellouscode.works/docs/logdrop/overview";
const OAUTH_PROXY_DOCS_URL = "https://kb.marvellouscode.works/docs/tms-oauth-proxy/overview";

/** The self-hostable tools side by side: name, one-line pitch, short body, two links. */
export function ToolCards() {
  const { t } = useI18n();
  const tools = [
    {
      href: "/logdrop",
      docs: LOGDROP_DOCS_URL,
      icon: logdropIcon,
      name: t("logdrop.name"),
      headline: t("hero.logdrop.title.a") + t("hero.logdrop.title.b") + t("hero.logdrop.title.c"),
      body: t("hero.logdrop.subtitle"),
    },
    {
      href: "/tms-oauth-proxy",
      docs: OAUTH_PROXY_DOCS_URL,
      icon: oauthProxyIcon,
      name: t("oauthproxy.name"),
      headline: t("hero.proxy.title.a") + t("hero.proxy.title.b") + t("hero.proxy.title.c"),
      body: t("hero.proxy.subtitle"),
    },
  ];

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {tools.map((tool, i) => (
        <PencilFrame key={tool.href} delay={i * 120}>
          <article className="flex h-full flex-col p-6">
            <div className="flex items-center gap-3">
              <img src={tool.icon} alt="" className="h-8 w-8 shrink-0 rounded-[6px]" />
              <span className="text-sm font-medium">{tool.name}</span>
            </div>
            <h3 className="mt-4 text-xl md:text-2xl font-semibold tracking-[-0.02em] text-balance">
              {tool.headline}
            </h3>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed text-pretty">
              {tool.body}
            </p>
            <div className="mt-auto pt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
              <SketchButton href={tool.href} size="sm" delay={200 + i * 150}>
                {t("product.learnMore")} <span aria-hidden="true">→</span>
              </SketchButton>
              <a
                href={tool.docs}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
              >
                {t("oauthproxy.cta.docs")}
              </a>
            </div>
          </article>
        </PencilFrame>
      ))}
    </div>
  );
}
