/**
 * Matches backend `GenerateSlidesDto`.
 * @see nestjs/src/slide-generation/dto/generate-slides.dto.ts
 */
export type SlideDensity = "concise" | "balanced" | "detailed";
export type SlideLanguage = "en" | "vi";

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
  title: string;
  bullets: string[];
  notes: string;
}
