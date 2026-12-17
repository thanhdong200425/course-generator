import { useCallback, useState } from "react"

export type LibraryView = "grid" | "list"

const STORAGE_KEY = "tm-library-view"

const readView = (): LibraryView => (localStorage.getItem(STORAGE_KEY) === "list" ? "list" : "grid")

/**
 * Grid or list layout for the Library pages (exams and slide decks).
 * One value for both pages, saved per browser in localStorage ("tm-library-view").
 * The user chose "grid + list toggle" on 2026-12-17.
 */
export function useLibraryView(): [LibraryView, (view: LibraryView) => void] {
  const [view, setViewState] = useState<LibraryView>(readView)
  const setView = useCallback((next: LibraryView) => {
    localStorage.setItem(STORAGE_KEY, next)
    setViewState(next)
  }, [])
  return [view, setView]
}
