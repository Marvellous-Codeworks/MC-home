import type { ReactNode } from "react";

/** A strip of masking tape across the top edge of a sheet (its parent must be positioned). */
export function Tape() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -top-2.5 left-1/2 z-10 h-5 w-20 -translate-x-1/2 -rotate-2 rounded-[2px] border border-foreground/5 bg-tape backdrop-blur-[1px]"
    />
  );
}

/**
 * A sheet taped down by its top edge, as on the screenshot mats and the report form.
 * `className` sets the sheet's background and padding.
 */
export function PinnedSheet({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative rounded-sm border border-border ${className}`}>
      <Tape />
      {children}
    </div>
  );
}
