import { useI18n } from "@/lib/i18n";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { Highlight } from "@/components/sketch/Highlight";
import { SITE_CONTAINER, TAG } from "@/lib/design/layout";
import { type LegalContent } from "@/lib/tms-legal-content";

/**
 * Privacy policy or terms: a long reading page. Calm type in a single column of about
 * 70 characters; the only sketch mark is the highlighter on the title.
 */
export function LegalPage({ content }: { content: LegalContent }) {
  const { locale } = useI18n();
  const doc = content[locale] ?? content.en;

  const effectiveDate = new Date(doc.effectiveDate).toLocaleDateString(
    locale === "it" ? "it-IT" : "en-GB",
    { year: "numeric", month: "long", day: "numeric" },
  );

  return (
    <div className="min-h-screen overflow-x-clip text-foreground">
      <SiteNav />

      <main className={SITE_CONTAINER}>
        <header className="pt-8 md:pt-10 pb-10 md:pb-12">
          <a
            href="/tms"
            className="inline-block text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← The Marvellous Suspender
          </a>

          <div className="mt-10 max-w-3xl">
            <span className={TAG}>The Marvellous Suspender · Legal</span>
            <h1 className="mt-4 text-4xl md:text-5xl font-semibold tracking-[-0.03em] text-balance leading-[1.05]">
              <Highlight delay={350}>{doc.title}</Highlight>
            </h1>
            <p className="mt-5 text-sm text-muted-foreground">
              {locale === "it" ? "Efficace dal" : "Effective"} {effectiveDate}
            </p>
          </div>
        </header>

        <div className="border-t border-border py-12 md:py-14">
          <div className="max-w-[70ch] space-y-10">
            {doc.sections.map((section, i) => (
              <section key={i} className="space-y-3">
                <h2 className="flex items-baseline gap-3 text-lg font-semibold tracking-[-0.01em]">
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
