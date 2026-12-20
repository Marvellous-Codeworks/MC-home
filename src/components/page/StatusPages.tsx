import { useEffect } from "react";
import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { Highlight } from "@/components/sketch/Highlight";
import { SketchButton } from "@/components/sketch/SketchButton";
import { I18nProvider, useI18n } from "@/lib/i18n";
import { SITE_CONTAINER } from "@/lib/design/layout";
import { reportLovableError } from "@/lib/lovable-error-reporting";

/** Missing route: the normal page chrome around a short message and a way home. */
export function NotFoundPage() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen flex flex-col overflow-x-clip text-foreground">
      <SiteNav />
      <main className={`${SITE_CONTAINER} flex-1 w-full pt-16 md:pt-24 pb-20 md:pb-28`}>
        <p className="text-sm font-medium text-muted-foreground tabular-nums">404</p>
        <h1 className="mt-3 text-4xl md:text-5xl font-semibold tracking-[-0.03em] text-balance leading-[1.05]">
          <Highlight delay={350}>{t("notfound.title")}</Highlight>
        </h1>
        <p className="mt-5 text-lg text-muted-foreground leading-relaxed max-w-[60ch] text-pretty">
          {t("notfound.body")}
        </p>
        <div className="mt-8">
          <SketchButton variant="primary" href="/">
            {t("notfound.home")}
          </SketchButton>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function ErrorBody({ error, reset }: ErrorComponentProps) {
  const { t } = useI18n();
  const router = useRouter();
  useEffect(() => {
    console.error(error);
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <main className={`${SITE_CONTAINER} flex min-h-screen flex-col justify-center py-20`}>
      <h1 className="text-4xl md:text-5xl font-semibold tracking-[-0.03em] text-balance leading-[1.05]">
        <Highlight delay={350}>{t("error.title")}</Highlight>
      </h1>
      <p className="mt-5 text-lg text-muted-foreground leading-relaxed max-w-[60ch] text-pretty">
        {t("error.body")}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <SketchButton
          variant="primary"
          onClick={() => {
            router.invalidate();
            reset();
          }}
        >
          {t("error.retry")}
        </SketchButton>
        <SketchButton href="/">{t("error.home")}</SketchButton>
      </div>
    </main>
  );
}

/**
 * Root error boundary. It stays light on purpose (no nav or footer, which may be what
 * failed) and brings its own I18nProvider, since it can render outside the root one.
 */
export function ErrorPage(props: ErrorComponentProps) {
  return (
    <I18nProvider>
      <div className="text-foreground">
        <ErrorBody {...props} />
      </div>
    </I18nProvider>
  );
}
