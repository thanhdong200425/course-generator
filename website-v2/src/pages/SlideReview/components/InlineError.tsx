import { CircleAlert } from "@/components/icons"

/** An error for a whole dialog form (for example "Could not save the deck"). Same look as Review. */
export function InlineError({ message }: { message?: string | null }) {
  if (!message) return null
  return (
    <div role="alert" className="flex items-start gap-2.5 rounded-2xl bg-destructive-soft px-4 py-3 text-sm font-semibold text-destructive">
      <CircleAlert className="mt-px size-4 shrink-0" aria-hidden />
      {message}
    </div>
  )
}
