import { useState } from "react";
import { Lightbox } from "@/components/Lightbox";
import { useI18n } from "@/lib/i18n";

interface GallerySlide {
  src: string;
  alt: string;
}

interface ScreenshotGalleryProps {
  slides: GallerySlide[];
}

/** At most this many cells; a further count shows as "+N" on the last one. */
const MAX_CELLS = 6;

/**
 * Large-screen spans on a 12-column grid, by number of cells, so every row is full:
 * the first image is the big one (spanning two rows where the layout allows it).
 */
const LG_SPANS: Record<number, string[]> = {
  1: ["lg:col-span-12"],
  2: ["lg:col-span-6", "lg:col-span-6"],
  3: ["lg:col-span-8 lg:row-span-2 lg:aspect-auto", "lg:col-span-4", "lg:col-span-4"],
  4: ["lg:col-span-12", "lg:col-span-4", "lg:col-span-4", "lg:col-span-4"],
  5: [
    "lg:col-span-6 lg:row-span-2 lg:aspect-auto",
    "lg:col-span-3",
    "lg:col-span-3",
    "lg:col-span-3",
    "lg:col-span-3",
  ],
  6: [
    "lg:col-span-8 lg:row-span-2 lg:aspect-auto",
    "lg:col-span-4",
    "lg:col-span-4",
    "lg:col-span-4",
    "lg:col-span-4",
    "lg:col-span-4",
  ],
};

const CELL =
  "relative w-[85%] shrink-0 snap-start aspect-[16/10] sm:w-auto overflow-hidden border border-border group/img cursor-zoom-in outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-card";

/**
 * Screenshot gallery that adapts to the image count.
 * - Below sm: a horizontal strip that snaps from image to image (padded so focus rings show).
 * - sm to lg: two columns, the first image full width; an odd last one spans both.
 * - lg: a 12-column layout from LG_SPANS, with no empty cells or stray rows.
 * Click any image to open it in the lightbox.
 */
export function ScreenshotGallery({ slides }: ScreenshotGalleryProps) {
  const { t } = useI18n();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const cells = slides.slice(0, MAX_CELLS);
  const extra = slides.length - cells.length;
  const spans = LG_SPANS[cells.length] ?? [];
  const oddTail = (cells.length - 1) % 2 === 1;

  return (
    <>
      {/* Below sm the strip scrolls, which would clip the focus ring: a 4px inner
          padding (cancelled by a negative margin) leaves room for ring and offset. */}
      <div className="-m-1 flex gap-2 overflow-x-auto scroll-px-1 p-1 snap-x snap-mandatory sm:m-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:p-0 lg:grid-cols-12">
        {cells.map((slide, i) => {
          const wide = i === 0 || (oddTail && i === cells.length - 1);
          const showExtra = extra > 0 && i === cells.length - 1;
          return (
            <button
              type="button"
              key={slide.src}
              onClick={() => setLightboxIndex(i)}
              aria-label={t("gallery.open", { title: slide.alt })}
              className={`${CELL} ${wide ? "sm:col-span-2" : ""} ${spans[i] ?? ""}`}
            >
              <img
                src={slide.src}
                alt={slide.alt}
                className={`absolute inset-0 w-full h-full object-cover object-top transition-transform duration-500 ${i === 0 ? "group-hover/img:scale-[1.02]" : "group-hover/img:scale-[1.04]"}`}
              />
              {showExtra && (
                <span className="absolute inset-0 bg-background/70 flex items-center justify-center text-sm font-medium text-foreground tabular-nums">
                  +{extra}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {lightboxIndex !== null && (
        <Lightbox
          slides={slides}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onIndexChange={setLightboxIndex}
        />
      )}
    </>
  );
}
