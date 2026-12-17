import { useTranslation } from "react-i18next"
import type { LibraryView } from "@/components/library/use-library-view"
import { Skeleton } from "@/components/ui/skeleton"

/** Loading shape of the list: 6 cards (grid) or 6 rows (list). */
export function ExamsSkeleton({ view }: { view: LibraryView }) {
  const { t } = useTranslation()
  const items = Array.from({ length: 6 }, (_, i) => i)

  if (view === "list") {
    return (
      <div role="status" aria-label={t("common.loading")} className="flex flex-col gap-1 rounded-xl bg-card p-2 shadow-card dark:ring-1 dark:ring-border">
        {items.map((i) => (
          <div key={i} className="flex items-center gap-4 px-3 py-3">
            <Skeleton className="size-11 rounded-2xl" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-2/3 rounded-full" />
              <Skeleton className="h-3 w-1/3 rounded-full" />
            </div>
            <Skeleton className="hidden h-2 w-32 rounded-full sm:block" />
            <Skeleton className="h-3 w-20 rounded-full" />
          </div>
        ))}
      </div>
    )
  }

  return (
    <div role="status" aria-label={t("common.loading")} className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((i) => (
        <div key={i} className="flex flex-col gap-3 rounded-xl bg-card p-5 shadow-card dark:ring-1 dark:ring-border">
          <Skeleton className="size-11 rounded-2xl" />
          <Skeleton className="h-4 w-3/4 rounded-full" />
          <div className="flex gap-1.5">
            <Skeleton className="h-7 w-20 rounded-full" />
            <Skeleton className="h-7 w-24 rounded-full" />
          </div>
          <Skeleton className="mt-1 h-2 w-full rounded-full" />
        </div>
      ))}
    </div>
  )
}
