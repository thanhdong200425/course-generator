import { useId, type ReactNode } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { Minus, Plus } from "@/components/icons"
import { RadioGroup as RadioGroupPrimitive } from "radix-ui"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { POP } from "@/lib/motion"
import { cn } from "@/lib/utils"

/** A titled block of the settings form. */
export function SettingBlock({ label, labelId, aside, children }: { label: string; labelId?: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <div className="flex min-h-6 items-center justify-between gap-3">
        <h3 id={labelId} className="text-sm font-extrabold">
          {label}
        </h3>
        {aside}
      </div>
      {children}
    </section>
  )
}

interface CountSliderProps {
  label: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
}

/** A count with a big number and a slider. The thumb and track are larger than the default for touch. */
export function CountSlider({ label, value, min, max, step, onChange }: CountSliderProps) {
  const id = useId()
  return (
    <SettingBlock
      label={label}
      labelId={id}
      aside={
        <motion.span key={value} initial={{ scale: 0.8 }} animate={{ scale: 1 }} transition={POP} className="text-2xl font-extrabold text-primary tabular-nums">
          {value}
        </motion.span>
      }
    >
      <Slider
        aria-labelledby={id}
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={([v]) => onChange(v)}
        className="h-11 **:data-[slot=slider-thumb]:size-6 **:data-[slot=slider-thumb]:border-2 **:data-[slot=slider-thumb]:border-primary **:data-[slot=slider-track]:h-2.5"
      />
      <div className="-mt-2 flex justify-between text-xs font-semibold text-muted-foreground tabular-nums" aria-hidden>
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </SettingBlock>
  )
}

interface NumberStepperProps {
  label: string
  value: number
  max: number
  onChange: (value: number) => void
}

/** − value + with 44px buttons. Used by the difficulty split. */
export function NumberStepper({ label, value, max, onChange }: NumberStepperProps) {
  const { t } = useTranslation()
  return (
    <div className="flex items-center gap-1" role="group" aria-label={label}>
      <Button
        type="button"
        variant="outline"
        size="icon"
        disabled={value <= 0}
        onClick={() => onChange(value - 1)}
        aria-label={t("uploadHub.v2.stepper.decrease", { label })}
      >
        <Minus aria-hidden />
      </Button>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={max}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(Math.min(Math.max(0, parseInt(e.target.value, 10) || 0), max))}
        className="h-11 w-14 rounded-full bg-transparent text-center text-lg font-extrabold tabular-nums outline-none [appearance:textfield] focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <Button
        type="button"
        variant="outline"
        size="icon"
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
        aria-label={t("uploadHub.v2.stepper.increase", { label })}
      >
        <Plus aria-hidden />
      </Button>
    </div>
  )
}

interface ChoiceCardsProps<V extends string> {
  label: string
  value: V
  options: { value: V; title: string; hint?: string }[]
  onChange: (value: V) => void
  columns?: 2 | 3
}

/** Radio cards (Radix RadioGroup): one choice, the whole card is the target. */
export function ChoiceCards<V extends string>({ label, value, options, onChange, columns = 3 }: ChoiceCardsProps<V>) {
  const id = useId()
  return (
    <SettingBlock label={label} labelId={id}>
      <RadioGroupPrimitive.Root
        aria-labelledby={id}
        value={value}
        onValueChange={(v) => onChange(v as V)}
        className={cn("grid gap-3", columns === 3 ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2")}
      >
        {options.map((o) => (
          <RadioGroupPrimitive.Item
            key={o.value}
            value={o.value}
            className={cn(
              "group flex min-h-11 cursor-pointer flex-col items-start gap-0.5 rounded-2xl bg-card px-4 py-3 text-left ring-2 ring-border outline-none",
              "transition-[box-shadow,background-color,scale] duration-200 ease-spring hover:bg-muted active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
              "focus-visible:ring-ring data-[state=checked]:bg-accent data-[state=checked]:ring-primary",
            )}
          >
            <span className="flex w-full items-center justify-between gap-2">
              <span className="font-bold group-data-[state=checked]:text-accent-foreground">{o.title}</span>
              <span
                aria-hidden
                className="grid size-5 shrink-0 place-items-center rounded-full border-2 border-input group-data-[state=checked]:border-primary"
              >
                <RadioGroupPrimitive.Indicator className="size-2.5 rounded-full bg-primary" />
              </span>
            </span>
            {o.hint && <span className="text-xs text-muted-foreground">{o.hint}</span>}
          </RadioGroupPrimitive.Item>
        ))}
      </RadioGroupPrimitive.Root>
    </SettingBlock>
  )
}
