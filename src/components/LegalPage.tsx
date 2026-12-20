import { useEffect, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/format-date";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { BackLink } from "@/components/design/BackLink";
import { Highlight } from "@/components/sketch/Highlight";
import { SITE_CONTAINER, TAG } from "@/lib/design/layout";
import { type LegalContent } from "@/lib/tms-legal-content";

/** Anchor id for a section heading: plain ascii words joined by dashes. */
function sectionId(heading: string, index: number): string {
  const slug = heading
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || `section-${index + 1}`;
}

/**
 * Id of the section being read: the first one whose top has passed the band just
 * under the sticky nav. Falls back to the first section above that band.
 */
function useActiveSection(ids: string[]): string | undefined {
  const [active, setActive] = useState<string | undefined>(ids[0]);
  const key = ids.join("|");

  useEffect(() => {
    const els = key
      .split("|")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (els.length === 0 || typeof IntersectionObserver === "undefined") return;

    const pick = () => {
      // The reading line: the upper third of the viewport, never above the nav.
      const line = Math.max(110, window.innerHeight * 0.3);
      let current = els[0].id;
      for (const el of els) {
        if (el.getBoundingClientRect().top - line <= 0) current = el.id;
        else break;
      }
      // At the very bottom the last short sections never reach the line.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = els[els.length - 1].id;
      }
      setActive(current);
    };

    const observer = new IntersectionObserver(pick, {
      rootMargin: "-100px 0px -70% 0px",
      threshold: [0, 1],
    });
    els.forEach((el) => observer.observe(el));
    // The observer misses the page bottom, where the last short sections never reach
    // the line: a light scroll check (once per frame) covers it.
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(pick);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    pick();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [key]);

  return active;
}

/**
 * Privacy policy or terms: a long reading page. The text keeps a column of about
 * 70 characters; from lg up a sticky table of contents sits beside it at the right
 * edge of the page. The only sketch mark is the highlighter on the title.
 */
export function LegalPage({ content }: { content: LegalContent }) {
  const { t, locale } = useI18n();
  const doc = content[locale] ?? content.en;

  const effectiveDate = formatDate(doc.effectiveDate, locale, "long");
  const ids = doc.sections.map((s, i) => sectionId(s.heading, i));
  const active = useActiveSection(ids);
  const effectiveLabel = `${locale === "it" ? "Efficace dal" : "Effective"} ${effectiveDate}`;

  return (
    <div className="min-h-screen overflow-x-clip text-foreground">
      <SiteNav />

      <main className={SITE_CONTAINER}>
        <header className="pt-8 md:pt-10 pb-10 md:pb-12">
          <BackLink href="/tms">{t("product.back.tms")}</BackLink>

          <div className="mt-10 max-w-3xl">
            <span className={TAG}>The Marvellous Suspender · Legal</span>
            <h1 className="mt-4 text-4xl md:text-5xl font-semibold tracking-[-0.03em] text-balance leading-[1.05]">
              <Highlight delay={350}>{doc.title}</Highlight>
            </h1>
            <p className="mt-5 text-sm text-muted-foreground">{effectiveLabel}</p>
          </div>
        </header>

        <div className="border-t border-border py-12 md:py-14 lg:grid lg:grid-cols-[minmax(0,1fr)_16.5rem] lg:gap-16">
          <div className="max-w-[70ch] space-y-10">
            {doc.sections.map((section, i) => (
              <section key={ids[i]} className="space-y-3">
                <h2
                  id={ids[i]}
                  className="scroll-mt-24 flex items-baseline gap-3 text-lg font-semibold tracking-[-0.01em]"
                >
                  <span className="text-sm font-medium text-muted-foreground tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span>{section.heading}</span>
                </h2>
                <div className="space-y-3 text-[15px] leading-7 text-muted-foreground text-pretty">
                  {section.body.map((line, j) =>
                    line.startsWith("•") ? (
                      <p key={j} className="pl-4 border-l border-border">
                        {line.slice(1).trim()}
                      </p>
                    ) : (
                      <p key={j}>{line}</p>
                    ),
                  )}
                </div>
              </section>
            ))}
          </div>

          {/* Table of contents, from lg up: follows the reader down the page */}
          <aside className="hidden lg:block">
            <nav aria-labelledby="legal-toc-heading" className="sticky top-24">
              <p id="legal-toc-heading" className="text-sm font-semibold tracking-[-0.01em]">
                {t("legal.toc.heading")}
              </p>
              <ol className="mt-4 space-y-1 border-l border-border">
                {doc.sections.map((section, i) => {
                  const current = active === ids[i];
                  return (
                    <li key={ids[i]}>
                      <a
                        href={`#${ids[i]}`}
                        aria-current={current ? "location" : undefined}
                        className={`relative -ml-px flex gap-3 border-l py-1 pl-4 text-sm leading-snug transition-colors ${
                          current
                            ? "border-brand text-foreground"
                            : "border-transparent text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        <span className="tabular-nums text-muted-foreground">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span>{section.heading}</span>
                      </a>
                    </li>
                  );
                })}
              </ol>
              <p className="mt-6 pl-4 text-xs text-muted-foreground">{effectiveLabel}</p>
            </nav>
          </aside>
        </div>

        <div className="border-t border-border py-8 mb-6">
          <p className="text-sm text-muted-foreground">
            {locale === "it"
              ? `Ultimo aggiornamento: ${effectiveDate} · Giovanni Solone ("Marvellous Codeworks")`
              : `Last updated: ${effectiveDate} · Giovanni Solone ("Marvellous Codeworks")`}
          </p>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
