import { useRef } from "react"
import { useInView } from "motion/react"
import { useMotionPreference } from "@/components/theme/motion-preference"

/**
 * Charts grow when they scroll into view, once (DESIGN.md Motion #8).
 * `show` is false until the box is 40% visible, so the chart mounts (and animates) then.
 * With "Reduce motion", `show` is true at once and `animate` is false.
 */
export function useChartInView<T extends Element = HTMLDivElement>() {
  const ref = useRef<T>(null)
  const { reduced } = useMotionPreference()
  const inView = useInView(ref, { once: true, amount: 0.4 })
  return { ref, show: reduced || inView, animate: !reduced }
}
