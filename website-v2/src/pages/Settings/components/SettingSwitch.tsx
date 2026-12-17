import type { ComponentProps } from "react"
import { Switch } from "@/components/ui/switch"
import { cn } from "@/lib/utils"

/** The Switch used on the Settings page. (ui/switch.tsx now styles radix `data-state` itself.) */
export function SettingSwitch({ className, ...props }: ComponentProps<typeof Switch>) {
  return (
    <Switch
      className={cn(className)}
      {...props}
    />
  )
}
