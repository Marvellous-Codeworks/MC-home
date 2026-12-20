import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { SectionHeading } from "@/components/design/SectionHeading";
import { PencilFrame } from "@/components/sketch/PencilFrame";
import { LINK_BRAND } from "@/lib/design/cta";
import { SPLIT_SECTION } from "@/lib/design/layout";
import { useI18n } from "@/lib/i18n";
import { formatDate } from "@/lib/format-date";

// Release notes come from GitHub (GitHub-flavored Markdown). react-markdown
// doesn't render raw HTML by default, so the body is safe to display as-is.
const MARKDOWN_COMPONENTS: Components = {
  h1: ({ children }) => (
    <h3 className="text-base font-semibold tracking-[-0.01em] text-foreground mt-8 mb-3">
      {children}
    </h3>
  ),
  h2: ({ children }) => (
    <h3 className="text-base font-semibold tracking-[-0.01em] text-foreground mt-8 mb-3">
      {children}
    </h3>
  ),
  h3: ({ children }) => (
    <h4 className="text-sm font-semibold text-foreground mt-6 mb-2">{children}</h4>
  ),
  p: ({ children }) => (
    <p className="text-sm text-muted-foreground leading-relaxed my-3">{children}</p>
  ),
  ul: ({ children }) => <ul className="list-disc pl-5 space-y-2 my-3">{children}</ul>,
  ol: ({ children }) => <ol className="list-decimal pl-5 space-y-2 my-3">{children}</ol>,
  li: ({ children }) => (
    <li className="text-sm text-muted-foreground leading-relaxed">{children}</li>
  ),
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="text-brand hover:underline underline-offset-4 break-words"
    >
      {children}
    </a>
  ),
  code: ({ children }) => (
    // design-allow-mono: inline code from the release notes
    <code className="font-mono text-[0.85em] bg-muted px-1 py-0.5 rounded-sm text-foreground">
      {children}
    </code>
  ),
};

export function ReleaseNotes({
  version,
  body,
  publishedAt,
  url,
}: {
  version: string;
  body: string;
  publishedAt: string | null;
  url: string | null;
}) {
  const { t, locale } = useI18n();

  return (
    /* Heading and release meta on the left third from lg up, the notes beside them */
    <div className={`${SPLIT_SECTION} lg:items-start`}>
      <div>
        <SectionHeading title={t("product.changelog", { version })} />
        {(publishedAt || url) && (
          <div className="mt-2 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-muted-foreground">
            {publishedAt && (
              <span>
                {t("product.changelog.released", { date: formatDate(publishedAt, locale) })}
              </span>
            )}
            {url && (
              <a href={url} target="_blank" rel="noreferrer" className={LINK_BRAND}>
                {t("product.changelog.github")} →
              </a>
            )}
          </div>
        )}
      </div>
      <PencilFrame className="mt-2 lg:mt-0 rounded-md bg-card">
        <div className="p-6 md:p-8 max-w-[75ch] [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
            {body}
          </ReactMarkdown>
        </div>
      </PencilFrame>
    </div>
  );
}
