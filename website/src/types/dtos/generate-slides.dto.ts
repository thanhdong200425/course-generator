/**
 * Matches backend `GenerateSlidesDto`.
 * @see nestjs/src/slide-generation/dto/generate-slides.dto.ts
 */
export type SlideDensity = "concise" | "balanced" | "detailed";
export type SlideLanguage = "en" | "vi";

/** Visual layout the LLM assigns to each slide. Mirrors backend `SlideLayout`. */
export type SlideLayout =
  | "cover"
  | "agenda"
  | "bullets"
  | "two-column"
  | "quote"
  | "big-stat";

export interface GenerateSlidesRequestBody {
  uploadIds: string[];
  numSlides: number;
  density: SlideDensity;
  language: SlideLanguage;
}

/**
 * Matches backend `GeneratedSlide`.
 * @see nestjs/src/slide-generation/types/slide.types.ts
 */
export interface GeneratedSlideResponse {
  layout: SlideLayout;
  title: string;
  bullets: string[];
  notes: string;
}
