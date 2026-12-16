import { motion } from "motion/react"
import { useMotionPreference } from "@/components/theme/motion-preference"

const COLORS = ["var(--primary)", "var(--progress)", "var(--success)", "var(--chart-4)", "var(--accent-foreground)"]
const DOT_COUNT = 18

// Fixed angles and distances, so the render stays pure (no Math.random).
const DOTS = Array.from({ length: DOT_COUNT }, (_, i) => {
  const angle = (Math.PI * 2 * i) / DOT_COUNT
  const distance = 56 + (i % 3) * 14
  return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance, color: COLORS[i % COLORS.length] }
})

/**
 * A small burst of dots, for a finished main action (for example "Tạo đề thi").
 * Put it inside a `relative` parent. Increase `fire` to play it again.
 * It renders nothing when "Reduce motion" is on (app setting or OS).
 */
export function Celebrate({ fire }: { fire: number }) {
  const { reduced } = useMotionPreference()
  if (reduced || fire === 0) return null

  return (
    <span key={fire} aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
      {DOTS.map((dot, i) => (
        <motion.span
          key={i}
          className="absolute size-2 rounded-full"
          style={{ background: dot.color }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
          animate={{ x: dot.x, y: dot.y, opacity: 0, scale: 0.4 }}
          transition={{ duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }}
        />
      ))}
    </span>
  )
}
