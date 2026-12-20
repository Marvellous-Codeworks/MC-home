/** Shared look of text fields: hairline input border, medium radius, brand focus ring. */
const FIELD =
  "w-full rounded-md border border-input bg-background px-3 text-sm text-foreground transition-colors placeholder:text-muted-foreground outline-none focus-visible:border-transparent focus-visible:ring-2 focus-visible:ring-brand aria-[invalid=true]:border-destructive disabled:opacity-50";

export const INPUT = `h-10 ${FIELD}`;
export const TEXTAREA = `py-2 leading-relaxed ${FIELD}`;

/** Error message box, readable in both themes. */
export const ALERT_ERROR =
  "rounded-md border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive";

/** Calm card for a result or a notice (success, read-only). */
export const NOTICE_CARD = "rounded-lg border border-border bg-card p-6 md:p-8";
