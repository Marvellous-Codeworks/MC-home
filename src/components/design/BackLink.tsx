import type { ReactNode } from "react";

/** Quiet "← parent page" link at the top of an inner page; the label carries the arrow. */
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className="inline-block text-sm text-muted-foreground hover:text-foreground transition-colors"
    >
      {children}
    </a>
  );
}
