import type { ReactNode } from "react"
import { CircleAlert } from "@/components/icons"
import { Label } from "@/components/ui/label"

interface FormFieldProps {
  id: string
  label: string
  error?: string
  /** Shown on the right of the label, for example a "Forgot password?" link. */
  labelAside?: ReactNode
  children: ReactNode
}

/** Label + control + error. The control should set aria-invalid and aria-describedby={`${id}-error`}. */
export function FormField({ id, label, error, labelAside, children }: FormFieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <Label htmlFor={id}>{label}</Label>
        {labelAside}
      </div>
      {children}
      {error && (
        <p id={`${id}-error`} className="flex items-center gap-1.5 text-sm font-semibold text-destructive">
          <CircleAlert className="size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  )
}
