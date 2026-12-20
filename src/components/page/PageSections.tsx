import type { ReactNode } from "react";
import { ScreenshotGallery } from "@/components/ScreenshotGallery";
import { SectionHeading } from "@/components/design/SectionHeading";
import { PencilFrame } from "@/components/sketch/PencilFrame";
import { PinnedSheet } from "@/components/sketch/PinnedSheet";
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
          <PinnedSheet className="bg-muted/40 p-2 md:p-3">
            <ScreenshotGallery slides={slides} />
          </PinnedSheet>
        </div>
      </PencilFrame>
    </PageSection>
  );
}
