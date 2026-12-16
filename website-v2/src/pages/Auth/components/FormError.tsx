import { CircleAlert } from "@/components/icons"

/** An error for the whole form (for example "Invalid email or password"). */
export function FormError({ message }: { message?: string | null }) {
  if (!message) return null
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-2xl bg-destructive-soft px-4 py-3 text-sm font-semibold text-destructive">
      <CircleAlert className="mt-px size-4 shrink-0" aria-hidden />
      {message}
    </div>
  )
}
