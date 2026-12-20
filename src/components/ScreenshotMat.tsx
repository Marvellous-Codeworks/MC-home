import { useState } from "react";
import { Lightbox } from "@/components/Lightbox";
import { ScreenshotCarousel, type ScreenshotSlide } from "@/components/ScreenshotCarousel";
import { PinnedSheet } from "@/components/sketch/PinnedSheet";
import { useI18n } from "@/lib/i18n";

/**
 * Screenshots as a sheet taped onto the page: the carousel with its dots below,
 * and a click on a slide opens it full size in the lightbox. Used by the home
 * product cards and by the product page heroes.
 */
export function ScreenshotMat({ slides }: { slides: ScreenshotSlide[] }) {
  const { t } = useI18n();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  // The slide last seen in the lightbox, so the carousel shows it once the lightbox closes.
  const [selected, setSelected] = useState<{ index: number } | undefined>(undefined);

  return (
    <>
      <PinnedSheet className="bg-muted/40 p-3">
        <div role="group" aria-label={t("product.screenshots")}>
          <ScreenshotCarousel slides={slides} onOpen={setLightboxIndex} selected={selected} />
        </div>
      </PinnedSheet>

      {lightboxIndex !== null && (
        <Lightbox
          slides={slides}
          index={lightboxIndex}
          onClose={() => {
            setSelected({ index: lightboxIndex });
            setLightboxIndex(null);
          }}
          onIndexChange={setLightboxIndex}
        />
      )}
    </>
  );
}
