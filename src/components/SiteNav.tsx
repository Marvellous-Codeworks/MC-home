import { BrandInitials, BrandType } from "@/components/BrandType";
import { MobileMenu } from "@/components/MobileMenu";
import { NotificationBell } from "@/components/NotificationBell";
import { LanguageToggle, ThemeToggle } from "@/components/Toggles";
import { useI18n } from "@/lib/i18n";
import logo from "@/assets/marvellous-logo-opt.webp";
import { SITE_CONTAINER } from "@/lib/design/layout";

const DOCS_URL = "https://kb.marvellouscode.works/";
const BLOG_URL = "https://kb.marvellouscode.works/blog";
const GITHUB_URL = "https://github.com/Marvellous-Codeworks";

interface SiteNavProps {
  /** href for the Extensions link. Use "#extensions" on homepage, "/#extensions" elsewhere. */
  extensionsHref?: string;
  /** href for the Tools link. Use "#tools" on homepage, "/#tools" elsewhere. */
  toolsHref?: string;
}

export function SiteNav({ extensionsHref = "/#extensions", toolsHref = "/#tools" }: SiteNavProps) {
  const { t } = useI18n();

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-paper/80 backdrop-blur-md">
      <div className={`${SITE_CONTAINER} h-18 flex items-center justify-between gap-4`}>
        <a href="/" aria-label="Marvellous Codeworks" className="flex items-center gap-3 min-w-0">
          <img src={logo} alt="" className="h-6 w-auto" />
          <span className="text-[15px] font-semibold tracking-[-0.01em]">
            <span className="sm:hidden">
              <BrandInitials />
            </span>
            <span className="max-sm:hidden">
              <BrandType />
            </span>
          </span>
        </a>
        <div className="flex items-center gap-5 sm:gap-8">
          <a
            href={extensionsHref}
            className="hidden lg:inline text-sm font-medium text-muted-foreground hover:text-foreground hover:underline underline-offset-4 decoration-brand transition-colors"
          >
            {t("nav.extensions")}
          </a>
          <a
            href={toolsHref}
            className="hidden lg:inline text-sm font-medium text-muted-foreground hover:text-foreground hover:underline underline-offset-4 decoration-brand transition-colors"
          >
            {t("nav.tools")}
          </a>
          {/* Products on the left of the rule, resources on the right */}
          <span aria-hidden="true" className="hidden lg:block h-5 w-px bg-border" />
          <a
            href={DOCS_URL}
            className="hidden lg:inline text-sm font-medium text-muted-foreground hover:text-foreground hover:underline underline-offset-4 decoration-brand transition-colors"
          >
            {t("nav.docs")}
          </a>
          <a
            href={BLOG_URL}
            className="hidden lg:inline text-sm font-medium text-muted-foreground hover:text-foreground hover:underline underline-offset-4 decoration-brand transition-colors"
          >
            {t("nav.blog")}
          </a>
          <a
            href={GITHUB_URL}
            target="_blank"
            rel="noreferrer"
            className="hidden lg:inline text-sm font-medium text-muted-foreground hover:text-foreground hover:underline underline-offset-4 decoration-brand transition-colors"
          >
            {t("nav.github")}
          </a>
          <div className="flex items-center gap-1.5">
            <NotificationBell />
            <LanguageToggle />
            <ThemeToggle />
            <MobileMenu
              primary={[
                { href: extensionsHref, label: t("nav.extensions") },
                { href: toolsHref, label: t("nav.tools") },
              ]}
              secondary={[
                { href: DOCS_URL, label: t("nav.docs") },
                { href: BLOG_URL, label: t("nav.blog") },
                { href: GITHUB_URL, label: t("nav.github"), external: true },
              ]}
            />
          </div>
        </div>
      </div>
    </nav>
  );
}
