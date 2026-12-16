import { useEffect } from "react"
import { animate, motion, useMotionValue, useTransform } from "motion/react"
import { useMotionPreference } from "@/components/theme/motion-preference"

const SIZE = 168
const STROKE = 14
const R = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * R

/**
 * A round progress ring with the % in the middle (motion demo #2).
 * The value eases to each new progress number, so 2-second polling still looks smooth.
 */
export function ProgressRing({ value, failed = false }: { value: number; failed?: boolean }) {
  const { reduced } = useMotionPreference()
  const progress = useMotionValue(0)
  const dashOffset = useTransform(progress, (v) => CIRCUMFERENCE * (1 - v / 100))
  const label = useTransform(progress, (v) => `${Math.round(v)}%`)

  useEffect(() => {
    if (reduced) {
      progress.set(value)
      return
    }
    const controls = animate(progress, value, { duration: 0.8, ease: [0.16, 1, 0.3, 1] })
    return () => controls.stop()
  }, [value, reduced, progress])

  return (
    <div className="relative grid size-[168px] place-items-center" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)}>
      <svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`} className="-rotate-90" aria-hidden>
        <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="none" strokeWidth={STROKE} className="stroke-muted" />
        <motion.circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          style={{ strokeDashoffset: dashOffset }}
          className={failed ? "stroke-destructive" : "stroke-primary"}
        />
      </svg>
      <motion.span className="absolute text-4xl font-extrabold tracking-tight tabular-nums" aria-hidden>
        {label}
      </motion.span>
    </div>
  )
}
