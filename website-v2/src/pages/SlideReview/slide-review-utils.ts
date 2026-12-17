import { normalizeLayout } from "@/constants/slideLayouts"
import type { GeneratedSlideResponse, SlideLanguage } from "@/types/dtos/generate-slides.dto"
import type { Slide } from "@/types/models/slide-deck.model"

/** A slide in the editor. `_id` is only for React keys and selection; it is never saved. */
export type EditableSlide = Slide & { _id: string }

/** True when the value looks like a slide list from the AI (title + bullets on each item). */
export function isSlideList(value: unknown): value is GeneratedSlideResponse[] {
  return (
    Array.isArray(value) &&
    value.every((s) => typeof s === "object" && s !== null && typeof (s as Slide).title === "string" && Array.isArray((s as Slide).bullets))
  )
}

/** Clean one slide: a known layout, string bullets, notes as a string. */
export function normalizeSlide(slide: Slide): Slide {
  return {
    layout: normalizeLayout(slide.layout),
    title: slide.title ?? "",
    bullets: (slide.bullets ?? []).filter((b): b is string => typeof b === "string"),
    notes: typeof slide.notes === "string" ? slide.notes : "",
  }
}

export const withIds = (slides: Slide[], prefix: string): EditableSlide[] =>
  slides.map((s, i) => ({ ...normalizeSlide(s), _id: `${prefix}-${i}` }))

export const stripIds = (slides: EditableSlide[]): Slide[] =>
  slides.map(({ layout, title, bullets, notes }) => ({ layout, title, bullets, notes }))

// Letters that exist in Vietnamese but not in English (with and without tone marks).
const VIETNAMESE_CHARS = /[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/i

/**
 * Guess the deck language from the text, for a draft that has no settings (fetched from the job).
 * Why: the job result does not store the settings, and the old default ("en") is wrong for Vietnamese decks.
 * Pass the generated slides, not the edited ones: a Vietnamese title edit on an English deck must not make it "vi".
 */
export function guessLanguage(slides: Pick<Slide, "title" | "bullets">[]): SlideLanguage {
  const text = slides.map((s) => `${s.title} ${s.bullets.join(" ")}`).join(" ")
  return VIETNAMESE_CHARS.test(text) ? "vi" : "en"
}
