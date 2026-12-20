/** Page-wide content box shared by the nav, the footer and the home sections, so their edges line up. */
export const SITE_CONTAINER = "max-w-7xl mx-auto px-6";

/** Small square icon button in the nav (bell, language, theme): hairline border, same size. */
export const NAV_ICON_BUTTON =
  "inline-flex h-9 w-9 items-center [&_svg]:size-[18px] justify-center rounded-md border border-border bg-card text-muted-foreground hover:text-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand";

/** Small label tag in the brand colour (page category, open status). */
export const TAG =
  "inline-flex items-center gap-1.5 rounded-md bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand";

/** The same tag in neutral tones, for a state that needs no attention (closed). */
export const TAG_NEUTRAL =
  "inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground";

/**
 * Editorial split for a text section from lg up: heading (and its meta) in a left
 * third, the text in the right two thirds, so the page width is used while lines
 * stay readable.
 */
export const SPLIT_SECTION = "grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-12";
