import { useCallback, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react"
import { MotionConfig } from "motion/react"
import { MotionPreferenceContext } from "./motion-preference"

const STORAGE_KEY = "tm-reduce-motion"
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)"

type Stored = "on" | "off" | null

function readStored(): Stored {
  const value = localStorage.getItem(STORAGE_KEY)
  return value === "on" || value === "off" ? value : null
}

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(REDUCE_QUERY)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}
const getSystemReduced = () => window.matchMedia(REDUCE_QUERY).matches

/**
 * The "Reduce motion" setting. Teachers turn it on or off in the account menu.
 * - No choice yet: follow the OS setting.
 * - Saved in localStorage ("tm-reduce-motion" = "on" | "off").
 * It drives two things:
 *   1. motion/react, through <MotionConfig reducedMotion>.
 *   2. CSS, through the "reduce-motion" class on <html> (see the motion-reduce variant in index.css).
 */
export function MotionPreferenceProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useState<Stored>(readStored)
  const systemReduced = useSyncExternalStore(subscribe, getSystemReduced)
  const reduced = stored === null ? systemReduced : stored === "on"

  useEffect(() => {
    document.documentElement.classList.toggle("reduce-motion", reduced)
  }, [reduced])

  const setReduced = useCallback((next: boolean) => {
    const value = next ? "on" : "off"
    localStorage.setItem(STORAGE_KEY, value)
    setStored(value)
  }, [])

  const value = useMemo(() => ({ reduced, isExplicit: stored !== null, setReduced }), [reduced, stored, setReduced])

  return (
    <MotionPreferenceContext.Provider value={value}>
      {/* "always" also makes layout animations (the nav pill) jump instead of slide. */}
      <MotionConfig reducedMotion={reduced ? "always" : "never"}>{children}</MotionConfig>
    </MotionPreferenceContext.Provider>
  )
}
