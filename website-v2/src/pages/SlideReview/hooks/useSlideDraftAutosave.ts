import { useEffect, useRef, type RefObject } from "react"
import { writeSlideDraft, type SlideDraftSettings } from "@/lib/slide-draft"
import type { GeneratedSlideResponse } from "@/types/dtos/generate-slides.dto"
import type { Slide } from "@/types/models/slide-deck.model"

const DEBOUNCE_MS = 500

interface Options {
  jobId: string
  generated: GeneratedSlideResponse[]
  settings: SlideDraftSettings
  slides: Slide[]
  /**
   * Set to true (at once, not via state) when the deck is saved.
   * Why a ref: a timer may fire before React re-renders, and it must not bring back the cleared draft.
   */
  savedRef: RefObject<boolean>
}

/**
 * Write the teacher's edits to the sessionStorage draft, 500 ms after the last change (like Review).
 * A pending write also runs when the page closes, so a quick "edit, then leave" is not lost.
 */
export function useSlideDraftAutosave({ jobId, generated, settings, slides, savedRef }: Options) {
  const pending = useRef<(() => void) | null>(null)

  useEffect(() => {
    const write = () => {
      pending.current = null
      if (savedRef.current) return
      writeSlideDraft({ jobId, generated, edited: slides, settings, updatedAt: Date.now() })
    }
    pending.current = write
    const timer = window.setTimeout(write, DEBOUNCE_MS)
    return () => window.clearTimeout(timer)
  }, [slides, jobId, generated, settings, savedRef])

  // Flush on unmount (navigation away inside the 500 ms window).
  useEffect(() => () => pending.current?.(), [])
}
