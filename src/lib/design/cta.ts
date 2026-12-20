const BASE =
  "h-11 px-5 rounded-md text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors";

export const CTA_PRIMARY = `${BASE} bg-primary text-primary-foreground hover:bg-primary/90`;
export const CTA_SECONDARY = `${BASE} border border-border bg-background hover:bg-muted`;
/** Secondary action drawn in pencil (PencilFrame supplies the outline): no border, paper shows through. */
export const CTA_SKETCH = `${BASE} bg-transparent hover:bg-muted`;
export const LINK_BRAND = "text-sm font-medium text-brand hover:underline underline-offset-4";
export const CTA_EDGE = `${BASE} border border-[#0b7acc]/30 bg-[#0b7acc]/10 text-[#0b7acc] dark:text-[#4ab4f5] hover:bg-[#0b7acc]/20`;
