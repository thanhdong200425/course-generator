import { useTranslation } from "react-i18next"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { DIFFICULTIES, DIFFICULTY_TONE, difficultyLabelKey, type Difficulty } from "../review-utils"

interface Props {
  value: Difficulty
  onChange: (value: Difficulty) => void
}

const isDifficulty = (v: string): v is Difficulty => (DIFFICULTIES as readonly string[]).includes(v)

/** Easy / Medium / Hard as a colored pill (green / amber / red soft colors). */
export function DifficultySelect({ value, onChange }: Props) {
  const { t } = useTranslation()
  const current: Difficulty = isDifficulty(value) ? value : "Easy"

  return (
    <Select value={current} onValueChange={(v) => isDifficulty(v) && onChange(v)}>
      <SelectTrigger
        aria-label={t("questionEditor.difficulty")}
        className={cn(
          "h-11 rounded-full border-0 pr-3 pl-4 text-xs font-bold shadow-none hover:brightness-95 dark:hover:brightness-125 [&>svg]:text-current",
          DIFFICULTY_TONE[current],
          // The shadcn trigger has its own dark background. Keep the difficulty color in dark mode too.
          TRIGGER_DARK[current],
        )}
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent position="popper" align="start">
        {DIFFICULTIES.map((d) => (
          <SelectItem key={d} value={d} className="min-h-11 rounded-xl pl-3">
            <span className={cn("size-2 rounded-full", DIFFICULTY_DOT[d])} aria-hidden />
            {t(difficultyLabelKey(d))}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

const TRIGGER_DARK: Record<Difficulty, string> = {
  Easy: "dark:bg-success-soft dark:hover:bg-success-soft",
  Medium: "dark:bg-warning-soft dark:hover:bg-warning-soft",
  Hard: "dark:bg-destructive-soft dark:hover:bg-destructive-soft",
}

const DIFFICULTY_DOT: Record<Difficulty, string> = {
  Easy: "bg-success",
  Medium: "bg-warning",
  Hard: "bg-destructive",
}
