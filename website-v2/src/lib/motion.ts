import type { Transition, Variants } from "motion/react"

// Motion presets for the whole app. See DESIGN.md "Motion".
// MotionPreferenceProvider turns all of them off when "Reduce motion" is on.

/** UI moves: the nav pill, tabs, a card that lifts. Fast, a small overshoot. */
export const SPRING: Transition = { type: "spring", stiffness: 420, damping: 34 }

/** Things that enter the page: softer and slower. */
export const SOFT_SPRING: Transition = { type: "spring", stiffness: 240, damping: 24 }

/** Small things that "pop" on success: a check, a new file chip. */
export const POP: Transition = { type: "spring", stiffness: 500, damping: 16 }

/** Parent of a list that enters one item after another (60 ms apart). */
export const staggerList: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
}

/** Child of staggerList: fade in and rise 12px. */
export const fadeUpItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: SOFT_SPRING },
}
