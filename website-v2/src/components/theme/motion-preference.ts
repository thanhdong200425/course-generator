import { createContext, useContext } from "react"

export interface MotionPreferenceValue {
  /** True when animations should be reduced (teacher's choice, else the OS setting). */
  reduced: boolean
  /** True when the teacher picked a value; false when the app follows the OS. */
  isExplicit: boolean
  setReduced: (reduced: boolean) => void
}

export const MotionPreferenceContext = createContext<MotionPreferenceValue | null>(null)

export function useMotionPreference(): MotionPreferenceValue {
  const ctx = useContext(MotionPreferenceContext)
  if (!ctx) throw new Error("useMotionPreference must be used inside <MotionPreferenceProvider>")
  return ctx
}
