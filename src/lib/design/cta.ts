const BASE =
  "h-11 px-5 rounded-md text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors";

/** Secondary action drawn in pencil (PencilFrame supplies the outline): no border, paper shows through. */
const CTA_SKETCH = `${BASE} bg-transparent hover:bg-muted`;
/** Keyboard focus for the sketched CTAs, whose visible edge is drawn in svg. */
const SKETCH_FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring";
/**
 * Primary inside an ink PencilFrame (SketchButton): solid ink fill inset with a
 * transparent border, so it sits just inside the drawn stroke. In dark the fill is
 * light, so it sits 3px in and a strip of paper shows between fill and pencil line.
 */
export const CTA_SKETCH_PRIMARY = `h-11 px-5 rounded-[2px] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors border dark:border-[3px] border-transparent bg-clip-padding bg-foreground text-background hover:bg-foreground/85 ${SKETCH_FOCUS}`;
/** CTA_SKETCH plus the focus ring, for use inside SketchButton. */
export const CTA_SKETCH_FRAMED = `${CTA_SKETCH} ${SKETCH_FOCUS}`;
/** Smaller sketched secondary, for cards. */
export const CTA_SKETCH_SM = `h-9 px-4 rounded-md text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors bg-transparent hover:bg-muted ${SKETCH_FOCUS}`;
export const LINK_BRAND = "text-sm font-medium text-brand hover:underline underline-offset-4";
/** Edge store blue, for the text of a sketched secondary that links to the Edge add-on. */
export const EDGE_TEXT = "text-[#0b7acc] dark:text-[#4ab4f5]";
