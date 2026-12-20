import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { NAV_ICON_BUTTON } from "@/lib/design/layout";
import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface LightboxSlide {
  src: string;
  alt: string;
}

interface LightboxProps {
  slides: LightboxSlide[];
  index: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
}

/** Everything Tab can land on inside the dialog. */
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** The nav icon button, a touch larger over the dark overlay. */
const CONTROL = cn(NAV_ICON_BUTTON, "h-11 w-11 [&_svg]:size-5 shadow-sm");

export function Lightbox({ slides, index, onClose, onIndexChange }: LightboxProps) {
  const { t } = useI18n();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // On open: focus Close; on close: give focus back to whatever opened the lightbox.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    return () => opener?.focus?.({ preventScroll: true });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") onIndexChange((index - 1 + slides.length) % slides.length);
      if (e.key === "ArrowRight") onIndexChange((index + 1) % slides.length);
      if (e.key === "Tab") {
        // Keep Tab inside the dialog (aria-modal).
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE);
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        const inside = dialogRef.current?.contains(active) ?? false;
        if (e.shiftKey && (active === first || !inside)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (active === last || !inside)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [index, slides.length, onClose, onIndexChange]);

  const slide = slides[index];

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={slide.alt}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 pb-16 sm:p-16"
      onClick={onClose}
    >
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label={t("lightbox.close")}
        className={cn(CONTROL, "absolute top-4 right-4 sm:top-6 sm:right-6")}
      >
        <X aria-hidden />
      </button>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onIndexChange((index - 1 + slides.length) % slides.length);
            }}
            aria-label={t("lightbox.prev")}
            className={cn(CONTROL, "absolute left-2 sm:left-6 top-1/2 -translate-y-1/2")}
          >
            <ChevronLeft aria-hidden />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onIndexChange((index + 1) % slides.length);
            }}
            aria-label={t("lightbox.next")}
            className={cn(CONTROL, "absolute right-2 sm:right-6 top-1/2 -translate-y-1/2")}
          >
            <ChevronRight aria-hidden />
          </button>
        </>
      )}

      <img
        src={slide.src}
        alt={slide.alt}
        onClick={(e) => e.stopPropagation()}
        className="max-w-full max-h-full object-contain rounded-md shadow-2xl"
      />

      {slides.length > 1 && (
        <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-3 rounded-md border border-border bg-card px-3 py-1.5 shadow-sm">
          <span aria-hidden="true" className="flex items-center gap-1">
            {slides.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1 rounded-full transition-all",
                  i === index ? "w-3 bg-brand" : "w-1 bg-foreground/25",
                )}
              />
            ))}
          </span>
          <span className="text-xs font-medium tabular-nums text-muted-foreground">
            {index + 1} / {slides.length}
          </span>
        </div>
      )}
    </div>
  );
}
