import type { ReactNode } from "react";
import { CTA_SKETCH_FRAMED, CTA_SKETCH_PRIMARY, CTA_SKETCH_SM, EDGE_TEXT } from "@/lib/design/cta";
import { PencilFrame } from "./PencilFrame";

interface SketchButtonBase {
  href: string;
  children: ReactNode;
  external?: boolean;
  /** When the frame starts drawing (ms after it comes into view). */
  delay?: number;
  className?: string;
}

/** Ink-filled call to action: no size or accent options. */
interface PrimaryProps extends SketchButtonBase {
  variant: "primary";
  size?: never;
  accent?: never;
}

/** Pencil-framed call to action; `accent` colours only the label, never the frame. */
interface SecondaryProps extends SketchButtonBase {
  variant?: "secondary";
  size?: "md" | "sm";
  /** Label colour of a store the link points to. */
  accent?: "edge";
}

export type SketchButtonProps = PrimaryProps | SecondaryProps;

/**
 * A call to action with a hand-drawn edge.
 * Both variants use the same PencilFrame (same sides, wobble and draw-in); only the
 * colours differ:
 * - primary: ink fill just inside an ink frame;
 * - secondary: transparent, with a pencil frame; `accent="edge"` turns its label Edge
 *   blue. The pencil colour sits on the frame's svg and the accent on the link, two
 *   different elements, so neither class can override the other.
 */
export function SketchButton(props: SketchButtonProps) {
  const { href, children, external = false, delay = 0, className = "" } = props;
  const link = external ? { target: "_blank", rel: "noreferrer" } : {};
  if (props.variant === "primary") {
    return (
      <PencilFrame inline tone="ink" delay={delay} className={className}>
        <a href={href} {...link} className={CTA_SKETCH_PRIMARY}>
          {children}
        </a>
      </PencilFrame>
    );
  }
  const { size = "md", accent } = props;
  return (
    <PencilFrame inline delay={delay} className={className}>
      <a
        href={href}
        {...link}
        data-accent={accent}
        className={`${size === "sm" ? CTA_SKETCH_SM : CTA_SKETCH_FRAMED}${accent === "edge" ? ` ${EDGE_TEXT}` : ""}`}
      >
        {children}
      </a>
    </PencilFrame>
  );
}
