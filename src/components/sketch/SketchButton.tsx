import { useId, type ReactNode } from "react";
import { CTA_SKETCH_FRAMED, CTA_SKETCH_PRIMARY, CTA_SKETCH_SM } from "@/lib/design/cta";
import { PencilFrame } from "./PencilFrame";
import { wobblyRect } from "./variation";

/**
 * A call to action with a hand-drawn edge.
 * - primary: solid ink, but the fill is an irregular svg shape (seeded, so server and
 *   client agree) with a second ink outline slightly off it, so the edge reads drawn;
 *   the label stays crisp html.
 * - secondary: transparent, with a pencil frame drawn round it (PencilFrame).
 */
export function SketchButton({
  href,
  children,
  variant = "secondary",
  size = "md",
  external = false,
  delay = 0,
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  size?: "md" | "sm";
  external?: boolean;
  /** When the secondary frame starts drawing (ms after it comes into view). */
  delay?: number;
  className?: string;
}) {
  const seed = useId();
  const link = external ? { target: "_blank", rel: "noreferrer" } : {};
  if (variant === "primary") {
    return (
      <a href={href} {...link} className={`group ${CTA_SKETCH_PRIMARY} ${className}`}>
        <svg
          aria-hidden="true"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full overflow-visible"
        >
          <path
            d={wobblyRect(seed, 1)}
            className="fill-foreground transition-opacity group-hover:opacity-85"
          />
          <path
            d={wobblyRect(seed, 2, 2, 3)}
            transform="translate(0.8 -2.5)"
            className="fill-none stroke-foreground"
            strokeWidth="1.2"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        {children}
      </a>
    );
  }
  return (
    <PencilFrame inline delay={delay} className={className}>
      <a href={href} {...link} className={size === "sm" ? CTA_SKETCH_SM : CTA_SKETCH_FRAMED}>
        {children}
      </a>
    </PencilFrame>
  );
}
