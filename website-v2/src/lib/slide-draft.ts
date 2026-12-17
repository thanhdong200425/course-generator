import type { GeneratedSlideResponse, SlideDensity, SlideLanguage } from "@/types/dtos/generate-slides.dto"
import type { Slide } from "@/types/models/slide-deck.model"

/** Settings from Upload Hub that the save call needs. All optional: a draft fetched from the job has none. */
export interface SlideDraftSettings {
  density?: SlideDensity
  language?: SlideLanguage
  subjectId?: string
  chapterId?: string
}

/**
 * The Slide review draft lives in sessionStorage, keyed by job id, until the deck is saved.
 * Same idea as review-draft.ts: the old app kept the slides only in router state, so a refresh lost them.
 */
export interface SlideDraft {
  jobId: string
  /** The slides as the AI returned them (set by Generating). */
  generated: GeneratedSlideResponse[]
  /** The teacher's edits (set by Slide review). Null until the first write. */
  edited: Slide[] | null
  settings: SlideDraftSettings
  updatedAt: number
}

const draftKey = (jobId: string) => `tm-slide-draft:${jobId}`

export function readSlideDraft(jobId: string): SlideDraft | null {
  try {
    const raw = sessionStorage.getItem(draftKey(jobId))
    return raw ? (JSON.parse(raw) as SlideDraft) : null
  } catch {
    return null // broken JSON or storage blocked: treat as no draft
  }
}

export function writeSlideDraft(draft: SlideDraft): void {
  try {
    sessionStorage.setItem(draftKey(draft.jobId), JSON.stringify({ ...draft, updatedAt: Date.now() }))
  } catch {
    // Storage full or blocked: the page still works, only a refresh loses edits.
  }
}

export function clearSlideDraft(jobId: string): void {
  try {
    sessionStorage.removeItem(draftKey(jobId))
  } catch {
    // Storage blocked: nothing to clear.
  }
}

/** Keep only the known settings from router state (it may hold other fields, for example numSlides). */
export function pickSlideSettings(state: unknown): SlideDraftSettings {
  const s = (state ?? {}) as Record<string, unknown>
  const settings: SlideDraftSettings = {}
  if (s.density === "concise" || s.density === "balanced" || s.density === "detailed") settings.density = s.density
  if (s.language === "en" || s.language === "vi") settings.language = s.language
  if (typeof s.subjectId === "string" && s.subjectId) settings.subjectId = s.subjectId
  if (typeof s.chapterId === "string" && s.chapterId) settings.chapterId = s.chapterId
  return settings
}

/*
 * Remember which deck was saved from which generation job, per browser (localStorage).
 * Why: opening the same Slide review link again would load the job result from the server,
 * and a second save would make a copy. The user chose "open the saved item" instead.
 * Limit: another browser or device does not know about the save.
 */
const savedKey = (jobId: string) => `tm-saved-slide-deck:${jobId}`

export function rememberSavedSlideDeck(jobId: string, deckId: string): void {
  try {
    localStorage.setItem(savedKey(jobId), deckId)
  } catch {
    // Storage blocked: only the double-save guard is lost.
  }
}

export function readSavedSlideDeckId(jobId: string): string | null {
  try {
    return localStorage.getItem(savedKey(jobId))
  } catch {
    return null
  }
}
