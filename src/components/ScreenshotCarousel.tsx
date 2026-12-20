import { useState, useEffect, useCallback, useRef } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { useI18n } from "@/lib/i18n";

export interface ScreenshotSlide {
  src: string;
  alt: string;
}

interface ScreenshotCarouselProps {
  slides: ScreenshotSlide[];
  /** When given, each slide is a button that calls it with the slide index (e.g. to zoom). */
  onOpen?: (index: number) => void;
  /**
   * Slide to jump to and focus, each time a new object is passed (e.g. where the
   * lightbox was closed, even if that is the same index as last time).
   */
  selected?: { index: number };
}

/**
 * Screenshots at one fixed 16/10 frame, shown whole (contain), with the controls
 * below the image so they never cover it.
 */
export function ScreenshotCarousel({ slides, onOpen, selected }: ScreenshotCarouselProps) {
  const { t } = useI18n();
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    const update = () => setCurrent(emblaApi.selectedScrollSnap());
    emblaApi.on("select", update);
    update();
    return () => {
      emblaApi.off("select", update);
    };
  }, [emblaApi]);

  const slideRefs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    if (!emblaApi || !selected) return;
    emblaApi.scrollTo(selected.index, true);
    slideRefs.current[selected.index]?.focus({ preventScroll: true });
  }, [emblaApi, selected]);

  const scrollTo = useCallback((i: number) => emblaApi?.scrollTo(i), [emblaApi]);
  const arrow =
    "h-6 w-6 flex items-center justify-center rounded-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors";

  return (
    <div className="w-full">
      <div ref={emblaRef} className="overflow-hidden rounded-[2px]">
        <div className="flex">
          {slides.map((slide, i) => {
            const img = (
              <img
                src={slide.src}
                alt={slide.alt}
                loading={i === 0 ? undefined : "lazy"}
                decoding={i === 0 ? undefined : "async"}
                className="h-full w-full object-contain"
              />
            );
            return (
              <div key={i} className="min-w-0 shrink-0 grow-0 basis-full aspect-[16/10]">
                {onOpen ? (
                  // Only the slide in view takes focus, so Tab never scrolls the strip under Embla.
                  <button
                    ref={(el) => {
                      slideRefs.current[i] = el;
                    }}
                    type="button"
                    onClick={() => onOpen(i)}
                    tabIndex={i === current ? 0 : -1}
                    aria-label={t("gallery.open", { title: slide.alt })}
                    className="block h-full w-full cursor-zoom-in rounded-[2px] outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset"
                  >
                    {img}
                  </button>
                ) : (
                  img
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-2 flex items-center justify-center gap-1">
        <button
          type="button"
          onClick={() => emblaApi?.scrollPrev()}
          aria-label={t("lightbox.prev")}
          className={arrow}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path
              d="M8 2L4 6L8 10"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
            />
          </svg>
        </button>
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => scrollTo(i)}
            aria-label={t("carousel.goto", { n: i + 1 })}
            aria-current={i === current}
            className="h-6 w-4 flex items-center justify-center"
          >
            <span
              aria-hidden="true"
              className={
                "h-1 rounded-full transition-all " +
                (i === current ? "w-3 bg-brand" : "w-1 bg-foreground/25 hover:bg-foreground/50")
              }
            />
          </button>
        ))}
        <button
          type="button"
          onClick={() => emblaApi?.scrollNext()}
          aria-label={t("lightbox.next")}
          className={arrow}
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path
              d="M4 2L8 6L4 10"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="square"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
