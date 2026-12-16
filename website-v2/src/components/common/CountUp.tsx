import { useEffect, useRef } from "react"
import { animate } from "motion/react"
import { useTranslation } from "react-i18next"
import { useMotionPreference } from "@/components/theme/motion-preference"

/** A number that counts up from 0 on mount. Shows the final value at once when "Reduce motion" is on. */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const { reduced } = useMotionPreference()
  const { i18n } = useTranslation()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const format = (n: number) => new Intl.NumberFormat(i18n.language).format(n)
    if (reduced) {
      el.textContent = format(value)
      return
    }
    const controls = animate(0, value, {
      duration: 0.9,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => (el.textContent = format(Math.round(v))),
    })
    return () => controls.stop()
  }, [value, reduced, i18n.language])

  return <span ref={ref} className={className} />
}
