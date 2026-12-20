import type { ReactNode } from "react";
import { SITE_CONTAINER } from "@/lib/design/layout";

/**
 * One rhythm for every section, home and product pages: padding, and a hairline
 * aligned with the content. `divider={false}` after a full-width band, whose own
 * edge already separates the sections. With `id`, anchor jumps clear the sticky nav.
 */
export function PageSection({
  id,
  children,
  divider = true,
}: {
  id?: string;
  children: ReactNode;
  divider?: boolean;
}) {
  return (
    <section id={id} className={`${id ? "scroll-mt-24 " : ""}${SITE_CONTAINER}`}>
      <div className={`py-14 md:py-16 ${divider ? "border-t border-border" : ""}`}>{children}</div>
    </section>
  );
}
