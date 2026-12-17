import { useId } from "react"
import { useTranslation } from "react-i18next"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"
import { Check, Monitor, Moon, Sun } from "@/components/icons"
import { useTheme, type Theme } from "@/components/theme/theme-context"

const OPTIONS: { value: Theme; icon: typeof Sun }[] = [
  { value: "light", icon: Sun },
  { value: "dark", icon: Moon },
  { value: "system", icon: Monitor },
]

const isTheme = (value: string): value is Theme => OPTIONS.some((o) => o.value === value)

/** Light / dark / system as 3 radio cards. Applies at once (same store as the top bar theme menu). */
export function ThemePicker() {
  const { t } = useTranslation()
  const { theme, setTheme } = useTheme()
  const labelId = useId()

  return (
    <div className="flex flex-col gap-3">
      <p id={labelId} className="text-sm font-bold">
        {t("settings.v2.appearance.colorMode")}
      </p>
      <RadioGroupPrimitive.Root
        aria-labelledby={labelId}
        value={theme}
        onValueChange={(value) => isTheme(value) && setTheme(value)}
        className="grid grid-cols-3 gap-3"
      >
        {OPTIONS.map(({ value, icon: Icon }) => (
          <RadioGroupPrimitive.Item
            key={value}
            value={value}
            className="group relative flex min-h-24 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-border bg-card px-2 py-4 text-sm font-bold text-muted-foreground outline-none transition-[scale,border-color,background-color,color] duration-200 ease-spring hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 data-[state=checked]:border-primary data-[state=checked]:bg-accent data-[state=checked]:text-accent-foreground"
          >
            <Icon className="size-6" aria-hidden />
            <span className="text-center">{t(`shell.theme.${value}`)}</span>
            <RadioGroupPrimitive.Indicator className="absolute top-2 right-2 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
              <Check className="size-3.5" aria-hidden />
            </RadioGroupPrimitive.Indicator>
          </RadioGroupPrimitive.Item>
        ))}
      </RadioGroupPrimitive.Root>
    </div>
  )
}
