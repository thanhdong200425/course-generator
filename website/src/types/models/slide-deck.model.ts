import type {
  GeneratedSlideResponse,
  SlideDensity,
  SlideLanguage,
} from "../dtos/generate-slides.dto";

export type Slide = GeneratedSlideResponse;

/** A persisted slide deck (mirrors backend `SlideDeck`). */
export interface SlideDeck {
  id: string;
  userId: string;
  subjectId: string | null;
  chapterId: string | null;
  title: string;
  numSlides: number;
  density: SlideDensity;
  language: SlideLanguage;
  slides: Slide[];
  createdAt: string;
  updatedAt: string;
}

/** List row as returned by `GET /slide-decks` (includes the subject relation). */
export interface SlideDeckListItem extends SlideDeck {
  subject: { id: string; name: string } | null;
}
