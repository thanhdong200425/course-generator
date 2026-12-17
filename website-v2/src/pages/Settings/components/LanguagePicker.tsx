import { useId } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"
import { Languages } from "@/components/icons"
import { SUPPORTED_LANGUAGES } from "@/i18n"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"

/** Tiếng Việt / English as a pill segment. Same as the top bar LanguageMenu: i18next saves the choice. */
export function LanguagePicker() {
  const { t, i18n } = useTranslation()
  const current = (i18n.resolvedLanguage ?? i18n.language ?? "en").split("-")[0]
  const labelId = useId()
  const pillId = useId()

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p id={labelId} className="flex items-center gap-2 text-sm font-bold">
        <Languages className="size-4 text-muted-foreground" aria-hidden />
        {t("language.label")}
      </p>
      <RadioGroupPrimitive.Root
        aria-labelledby={labelId}
        orientation="horizontal"
        value={current}
        onValueChange={(code) => i18n.changeLanguage(code)}
        className="inline-flex h-11 items-center gap-1 rounded-full bg-muted p-1"
      >
        {SUPPORTED_LANGUAGES.map((code) => {
          const active = current === code
          return (
            <RadioGroupPrimitive.Item
              key={code}
              value={code}
              className={cn(
                "relative isolate inline-flex h-9 cursor-pointer items-center rounded-full px-4 text-sm font-bold whitespace-nowrap outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                active ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active && (
                <motion.span
                  layoutId={pillId}
                  transition={SPRING}
                  className="absolute inset-0 -z-10 rounded-full bg-primary shadow-[0_3px_0_var(--primary-edge)]"
                />
              )}
              {t(`language.${code}`)}
            </RadioGroupPrimitive.Item>
          )
        })}
      </RadioGroupPrimitive.Root>
    </div>
  )
}
