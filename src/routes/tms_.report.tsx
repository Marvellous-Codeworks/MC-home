import { createFileRoute, useSearch } from "@tanstack/react-router";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { ReportForm } from "@/components/ReportForm";
import { BackLink } from "@/components/design/BackLink";
import { useI18n } from "@/lib/i18n";
import { TMS_REPO } from "@/lib/links";
import { ALERT_ERROR } from "@/lib/design/form";
import { PencilFrame } from "@/components/sketch/PencilFrame";
import { PinnedSheet } from "@/components/sketch/PinnedSheet";
import { SITE_CONTAINER } from "@/lib/design/layout";
import { socialMeta } from "@/lib/seo";

const SOCIAL = socialMeta({ path: "/tms/report", image: "tms" });

export const Route = createFileRoute("/tms_/report")({
  validateSearch: (search: Record<string, unknown>) => ({
    error: typeof search.error === "string" ? search.error : undefined,
  }),
  head: () => ({ meta: SOCIAL.meta, links: SOCIAL.links }),
  component: TmsReportPage,
});

function TmsReportPage() {
  const { t } = useI18n();
  const { error } = useSearch({ from: "/tms_/report" });

  return (
    <div className="min-h-screen overflow-x-clip text-foreground">
      <SiteNav />
      <main className={`${SITE_CONTAINER} pt-8 md:pt-10 pb-16 md:pb-20`}>
        <BackLink href="/tms">{t("product.back.tms")}</BackLink>

        <div className="mt-8 max-w-3xl">
          <h1 className="text-4xl md:text-5xl font-semibold tracking-[-0.03em] text-balance leading-[1.05]">
            {t("report.form.heading")}
          </h1>
          <p className="mt-5 text-lg text-muted-foreground leading-relaxed max-w-[60ch] text-pretty">
            {t("report.form.intro")}
          </p>
        </div>

        <div className="mt-10 space-y-6">
          {error === "expired" && (
            <p role="alert" className={`${ALERT_ERROR} max-w-3xl`}>
              {t("report.confirm.error.body")}
            </p>
          )}
          {error === "github" && (
            <p role="alert" className={`${ALERT_ERROR} max-w-3xl`}>
              {t("report.confirm.error.github")}
            </p>
          )}
          {/* The form is a sheet taped onto a pencil-framed card, like the screenshot mats */}
          <PencilFrame className="rounded-md bg-card">
            <div className="p-3 md:p-5">
              <PinnedSheet className="bg-background p-5 md:p-7">
                <ReportForm repo={TMS_REPO} productKey="tms" />
              </PinnedSheet>
            </div>
          </PencilFrame>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
