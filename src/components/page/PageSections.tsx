import type { ReactNode } from "react";
import { ScreenshotGallery } from "@/components/ScreenshotGallery";
import { SectionHeading } from "@/components/design/SectionHeading";
import { PencilFrame } from "@/components/sketch/PencilFrame";
import { SITE_CONTAINER } from "@/lib/design/layout";
import { useI18n } from "@/lib/i18n";

/** Same rhythm as the home sections: padding, and a hairline aligned with the content. */
export function PageSection({
  children,
  divider = true,
}: {
  children: ReactNode;
  divider?: boolean;
}) {
  return (
    <section className={SITE_CONTAINER}>
      <div className={`py-14 md:py-16 ${divider ? "border-t border-border" : ""}`}>{children}</div>
    </section>
  );
}

/** Screenshots: a sheet taped onto a pencil-framed card, as on the home extension cards. */
export function ScreenshotsSection({ slides }: { slides: { src: string; alt: string }[] }) {
  const { t } = useI18n();
  return (
    <PageSection>
      <div className="mb-6">
        <SectionHeading title={t("product.screenshots")} />
      </div>
      <PencilFrame className="rounded-md bg-card">
        <div className="p-3 md:p-6">
          <div className="relative rounded-sm border border-border bg-muted/40 p-2 md:p-3">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 -rotate-2 rounded-[2px] border border-foreground/5 bg-tape backdrop-blur-[1px]"
            />
            <ScreenshotGallery slides={slides} />
          </div>
        </div>
      </PencilFrame>
    </PageSection>
  );
}
