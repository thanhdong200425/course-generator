import type { SlideLayout } from "@/types/dtos/generate-slides.dto";

/** Fallback layout used when a slide has no (or an unknown) layout. */
export const DEFAULT_SLIDE_LAYOUT: SlideLayout = "bullets";

/** Layout options, in display order — drives the editor's layout selector. */
export const SLIDE_LAYOUTS: { value: SlideLayout; label: string }[] = [
  { value: "cover", label: "Cover" },
  { value: "agenda", label: "Agenda" },
  { value: "bullets", label: "Bullets" },
  { value: "two-column", label: "Two-column" },
  { value: "quote", label: "Quote" },
  { value: "big-stat", label: "Big stat" },
];

/** Human-readable label for a layout value (used for the list row label). */
export const SLIDE_LAYOUT_LABEL: Record<SlideLayout, string> = {
  cover: "Cover",
  agenda: "Agenda",
  bullets: "Bullets",
  "two-column": "Two-column",
  quote: "Quote",
  "big-stat": "Big stat",
};

/** Normalise an unknown/missing layout to a valid one (back-compat for old decks). */
export const normalizeLayout = (layout: unknown): SlideLayout =>
  typeof layout === "string" && layout in SLIDE_LAYOUT_LABEL
    ? (layout as SlideLayout)
    : DEFAULT_SLIDE_LAYOUT;
