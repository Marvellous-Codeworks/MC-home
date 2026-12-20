import type { ReactNode } from "react";
import { CTA_SKETCH_FRAMED, CTA_SKETCH_PRIMARY, CTA_SKETCH_SM, EDGE_TEXT } from "@/lib/design/cta";
import { PencilFrame } from "./PencilFrame";

/**
 * A call to action with a hand-drawn edge.
 * Both variants use the same PencilFrame (same sides, wobble and draw-in); only the
 * colours differ:
 * - primary: ink fill just inside an ink frame;
 * - secondary: transparent, with a pencil frame; `accent="edge"` turns its label Edge blue.
 */
export function SketchButton({
  href,
  children,
  variant = "secondary",
  size = "md",
  accent,
  external = false,
  delay = 0,
  className = "",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
  size?: "md" | "sm";
  /** Secondary only: label colour of a store the link points to. */
  accent?: "edge";
  external?: boolean;
  /** When the frame starts drawing (ms after it comes into view). */
  delay?: number;
  className?: string;
}) {
  const link = external ? { target: "_blank", rel: "noreferrer" } : {};
  if (variant === "primary") {
    return (
      <PencilFrame inline tone="ink" delay={delay} className={className}>
        <a href={href} {...link} className={CTA_SKETCH_PRIMARY}>
          {children}
        </a>
      </PencilFrame>
    );
  }
  return (
    <PencilFrame inline delay={delay} className={className}>
      <a
        href={href}
        {...link}
        className={`${size === "sm" ? CTA_SKETCH_SM : CTA_SKETCH_FRAMED}${accent === "edge" ? ` ${EDGE_TEXT}` : ""}`}
      >
        {children}
      </a>
    </PencilFrame>
  );
}
