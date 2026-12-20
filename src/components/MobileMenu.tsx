import { useEffect, useId, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { NAV_ICON_BUTTON, SITE_CONTAINER } from "@/lib/design/layout";

export interface MobileMenuLink {
  href: string;
  label: string;
  external?: boolean;
}

interface MobileMenuProps {
  /** Products, shown above the divider. */
  primary: MobileMenuLink[];
  /** Resources, shown below the divider. */
  secondary: MobileMenuLink[];
}

/** Same address as the page we are on (path and hash), so the link can be marked. */
function isCurrent(href: string) {
  if (typeof window === "undefined") return false;
  const url = new URL(href, window.location.href);
  return url.origin === window.location.origin && url.pathname === window.location.pathname
    ? url.hash === window.location.hash
    : false;
}

/**
 * The nav links below lg: an icon button that opens a full-width panel under the
 * header. Esc, a click outside, following a link or widening to lg closes it; focus
 * moves to the first link on open and back to the button on close.
 */
export function MobileMenu({ primary, secondary }: MobileMenuProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  // Opened with the keyboard (Enter/Space give a click with detail 0) or a pointer.
  const byKeyboard = useRef(false);

  useEffect(() => {
    if (!open) return;
    // Keyboard users land on the first link; after a tap the panel itself takes
    // focus, so no ring shows but Tab still starts inside the menu.
    if (byKeyboard.current) panel.current?.querySelector("a")?.focus();
    else panel.current?.focus();

    const close = (refocus: boolean) => {
      setOpen(false);
      if (refocus) trigger.current?.focus();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!panel.current?.contains(target) && !trigger.current?.contains(target)) close(false);
    };
    const wide = window.matchMedia("(min-width: 64rem)");
    const onWide = () => wide.matches && close(false);

    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    wide.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const item = (link: MobileMenuLink) => {
    const current = open && isCurrent(link.href);
    return (
      <li key={link.href}>
        <a
          href={link.href}
          {...(link.external ? { target: "_blank", rel: "noreferrer" } : {})}
          aria-current={current ? "page" : undefined}
          onClick={() => {
            setOpen(false);
            // An in-page jump keeps this document: put focus back on the menu button
            // rather than leaving it on a link that is about to be hidden.
            if (!link.external && link.href.includes("#")) {
              trigger.current?.focus({ preventScroll: true });
            }
          }}
          className="flex min-h-11 items-center rounded-md px-3 text-base font-medium text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:underline aria-[current=page]:decoration-brand aria-[current=page]:underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          {link.label}
        </a>
      </li>
    );
  };

  return (
    <>
      <button
        ref={trigger}
        type="button"
        aria-label={t("nav.menu")}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={(e) => {
          byKeyboard.current = e.detail === 0;
          setOpen((v) => !v);
        }}
        className={`${NAV_ICON_BUTTON} lg:hidden`}
      >
        {open ? <X aria-hidden /> : <Menu aria-hidden />}
      </button>
      <div
        ref={panel}
        id={panelId}
        hidden={!open}
        tabIndex={-1}
        className="mobile-menu outline-none absolute inset-x-0 top-full border-b border-border bg-paper lg:hidden"
      >
        <div className={`${SITE_CONTAINER} py-3`}>
          <ul className="flex flex-col gap-0.5">{primary.map(item)}</ul>
          <hr className="mx-3 my-2 border-border" />
          <ul className="flex flex-col gap-0.5">{secondary.map(item)}</ul>
        </div>
      </div>
    </>
  );
}
