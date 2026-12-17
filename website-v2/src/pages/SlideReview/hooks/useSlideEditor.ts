import { useCallback, useMemo, useRef, useState } from "react"
import type { Slide } from "@/types/models/slide-deck.model"
import { stripIds, withIds, type EditableSlide } from "../slide-review-utils"

/**
 * The slide list of Slide review: select, edit, duplicate, remove.
 * Mount the caller with `key={jobId}`: the first slides are read only once.
 */
export function useSlideEditor(initialSlides: Slide[]) {
  const [slides, setSlides] = useState<EditableSlide[]>(() => withIds(initialSlides, "slide"))
  const [selectedId, setSelectedId] = useState<string | null>(() => slides[0]?._id ?? null)
  // Makes ids for copies that never clash with the first ones.
  const nextCopy = useRef(0)

  const patch = useCallback((id: string, change: Partial<Slide>) => {
    setSlides((prev) => prev.map((s) => (s._id === id ? { ...s, ...change } : s)))
  }, [])

  const duplicate = useCallback(
    (id: string) => {
      const index = slides.findIndex((s) => s._id === id)
      if (index === -1) return
      const copy: EditableSlide = { ...slides[index], bullets: [...slides[index].bullets], _id: `copy-${nextCopy.current++}` }
      setSlides([...slides.slice(0, index + 1), copy, ...slides.slice(index + 1)])
      setSelectedId(copy._id)
    },
    [slides],
  )

  const remove = useCallback(
    (id: string) => {
      const index = slides.findIndex((s) => s._id === id)
      if (index === -1) return
      const next = slides.filter((s) => s._id !== id)
      setSlides(next)
      // The removed slide was selected: select the next one, or the one before it.
      if (id === selectedId) setSelectedId((next[index] ?? next[index - 1])?._id ?? null)
    },
    [slides, selectedId],
  )

  const selectedIndex = slides.findIndex((s) => s._id === selectedId)
  const plainSlides = useMemo(() => stripIds(slides), [slides])

  return {
    slides,
    plainSlides,
    selectedId,
    selectedIndex,
    selected: selectedIndex === -1 ? null : slides[selectedIndex],
    select: setSelectedId,
    patch,
    duplicate,
    remove,
  }
}
