import { useSyncExternalStore } from "react"

// Tailwind `xl`: the editor panel sits next to the list from this width.
const QUERY = "(min-width: 1280px)"

function subscribe(onChange: () => void) {
  const mql = window.matchMedia(QUERY)
  mql.addEventListener("change", onChange)
  return () => mql.removeEventListener("change", onChange)
}

/** True on wide screens. Smaller screens open the slide editor in a Sheet. */
export function useIsDesktop() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches)
}
