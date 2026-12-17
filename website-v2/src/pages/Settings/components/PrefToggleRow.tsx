import { useId, type ReactNode } from "react"
import { SettingSwitch } from "./SettingSwitch"

interface Props {
  label: string
  description: ReactNode
  checked: boolean
  onChange: (checked: boolean) => void
}

/** A label, a short description, and a switch on the right. The label text is the switch's name. */
export function PrefToggleRow({ label, description, checked, onChange }: Props) {
  const id = useId()

  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div className="min-w-0 flex-1">
        <label htmlFor={id} className="cursor-pointer text-sm font-bold">
          {label}
        </label>
        <div id={`${id}-desc`} className="mt-0.5 text-sm text-muted-foreground">
          {description}
        </div>
      </div>
      <SettingSwitch id={id} checked={checked} onCheckedChange={onChange} aria-describedby={`${id}-desc`} />
    </div>
  )
}
