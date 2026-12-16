import { useTranslation } from "react-i18next"
import { calcStrength } from "@/utils/auth.utils"
import { cn } from "@/lib/utils"

// Score 1–4 from calcStrength(). Token colors, not the hex colors that calcStrength returns.
const LEVELS = [
  { key: "weak", bar: "bg-destructive", text: "text-destructive" },
  { key: "fair", bar: "bg-warning", text: "text-warning" },
  { key: "good", bar: "bg-primary", text: "text-primary" },
  { key: "strong", bar: "bg-success", text: "text-success" },
] as const

export function PasswordStrength({ password }: { password: string }) {
  const { t } = useTranslation()
  const { score } = calcStrength(password)
  if (score === 0) return null
  const level = LEVELS[score - 1]

  return (
    <div className="flex items-center gap-3" aria-live="polite">
      <div className="flex flex-1 gap-1.5">
        {LEVELS.map((l, i) => (
          <span key={l.key} className={cn("h-1.5 flex-1 rounded-full bg-muted transition-colors", i < score && level.bar)} />
        ))}
      </div>
      <span className={cn("text-xs font-bold", level.text)}>{t(`auth.signup.strength.${level.key}`)}</span>
    </div>
  )
}
