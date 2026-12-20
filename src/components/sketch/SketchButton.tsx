import type { ReactNode } from "react";
import { CTA_SKETCH_FRAMED, CTA_SKETCH_PRIMARY, CTA_SKETCH_SM, EDGE_TEXT } from "@/lib/design/cta";
import { PencilFrame } from "./PencilFrame";

/** A disabled button stops reacting to hover; the fade is on the frame wrapper. */
const SKETCH_DISABLED = "disabled:pointer-events-none";
/** Wrapper of a disabled button: frame and fill fade together. */
const FRAME_DISABLED = "opacity-50 cursor-not-allowed";

/** A link: goes somewhere. */
interface LinkTarget {
  href: string;
  external?: boolean;
  type?: never;
  onClick?: never;
  disabled?: never;
}

/** No href: a real <button> (form submit or click action), which can be disabled. */
interface ButtonTarget {
  href?: never;
  external?: never;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
}

type SketchButtonBase = (LinkTarget | ButtonTarget) & {
  children: ReactNode;
  /** When the frame starts drawing (ms after it comes into view). */
  delay?: number;
  className?: string;
};

/** Ink-filled call to action: no size or accent options. */
type PrimaryProps = SketchButtonBase & {
  variant: "primary";
  size?: never;
  accent?: never;
};

/** Pencil-framed call to action; `accent` colours only the label, never the frame. */
type SecondaryProps = SketchButtonBase & {
  variant?: "secondary";
  size?: "md" | "sm";
  /** Label colour of a store the link points to. */
  accent?: "edge";
};

export type SketchButtonProps = PrimaryProps | SecondaryProps;

/**
 * A call to action with a hand-drawn edge.
 * Both variants use the same PencilFrame (same sides, wobble and draw-in); only the
 * colours differ:
 * - primary: ink fill just inside an ink frame;
 * - secondary: transparent, with a pencil frame; `accent="edge"` turns its label Edge
 *   blue. The pencil colour sits on the frame's svg and the accent on the link, two
 *   different elements, so neither class can override the other.
 * With `href` it renders a link; without, a real button (`type`, `onClick`, `disabled`).
 */
export function SketchButton(props: SketchButtonProps) {
  const { children, delay = 0, className = "" } = props;
  const disabled = props.href === undefined && !!props.disabled;
  const primary = props.variant === "primary";
  const size = primary ? "md" : (props.size ?? "md");
  const accent = primary ? undefined : props.accent;
  const classes = primary
    ? CTA_SKETCH_PRIMARY
    : `${size === "sm" ? CTA_SKETCH_SM : CTA_SKETCH_FRAMED}${accent === "edge" ? ` ${EDGE_TEXT}` : ""}`;

  const control =
    props.href !== undefined ? (
      <a
        href={props.href}
        {...(props.external ? { target: "_blank", rel: "noreferrer" } : {})}
        data-accent={accent}
        className={classes}
      >
        {children}
      </a>
    ) : (
      <button
        type={props.type ?? "button"}
        onClick={props.onClick}
        disabled={props.disabled}
        data-accent={accent}
        className={`${classes} ${SKETCH_DISABLED}`}
      >
        {children}
      </button>
    );

  return (
    <PencilFrame
      inline
      tone={primary ? "ink" : "pencil"}
      delay={delay}
      className={`${className}${disabled ? ` ${FRAME_DISABLED}` : ""}`}
    >
      {control}
    </PencilFrame>
  );
}
