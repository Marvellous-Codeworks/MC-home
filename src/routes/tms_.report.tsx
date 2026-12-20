import { createFileRoute, useSearch } from "@tanstack/react-router";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { ReportForm } from "@/components/ReportForm";
import { useI18n } from "@/lib/i18n";
import { TMS_REPO } from "@/lib/tms-repo";
import { ALERT_ERROR } from "@/lib/design/form";
import { PencilFrame } from "@/components/sketch/PencilFrame";
import { SITE_CONTAINER } from "@/lib/design/layout";

export const Route = createFileRoute("/tms_/report")({
  validateSearch: (search: Record<string, unknown>) => ({
    error: typeof search.error === "string" ? search.error : undefined,
  }),
  component: TmsReportPage,
});

function TmsReportPage() {
  const { t } = useI18n();
  const { error } = useSearch({ from: "/tms_/report" });

  return (
    <div className="min-h-screen overflow-x-clip text-foreground">
      <SiteNav />
      <main className={`${SITE_CONTAINER} pt-12 md:pt-16 pb-16 md:pb-20`}>
        <div className="max-w-2xl">
          <h1 className="text-4xl md:text-5xl font-semibold tracking-[-0.03em] text-balance leading-[1.05]">
            {t("report.form.heading")}
          </h1>
          <p className="mt-5 text-lg text-muted-foreground leading-relaxed max-w-[60ch] text-pretty">
            {t("report.form.intro")}
          </p>
        </div>

        <div className="mt-10 max-w-2xl space-y-6">
          {error === "expired" && (
            <p role="alert" className={ALERT_ERROR}>
              {t("report.confirm.error.body")}
            </p>
          )}
          {error === "github" && (
            <p role="alert" className={ALERT_ERROR}>
              {t("report.confirm.error.github")}
            </p>
          )}
          {/* The form is a sheet taped onto a pencil-framed card, like the screenshot mats */}
          <PencilFrame className="rounded-md bg-card">
            <div className="p-3 md:p-5">
              <div className="relative rounded-sm border border-border bg-background p-5 md:p-7">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 -rotate-2 rounded-[2px] border border-foreground/5 bg-tape backdrop-blur-[1px]"
                />
                <ReportForm repo={TMS_REPO} productKey="tms" />
              </div>
            </div>
          </PencilFrame>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
