import { useTranslation } from "react-i18next"
import { Skeleton } from "@/components/ui/skeleton"

/** Loading shape of /analytics: the stats card, the 2 chart cards, and 4 session rows. */
export function AnalyticsSkeleton() {
  const { t } = useTranslation()
  return (
    <div className="flex flex-col gap-7" role="status" aria-label={t("common.loading")}>
      <div className="grid gap-px rounded-xl bg-card shadow-card sm:grid-cols-3 dark:ring-1 dark:ring-border">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex flex-col gap-2 px-6 py-5">
            <Skeleton className="h-4 w-32 rounded-full" />
            <Skeleton className="h-8 w-20 rounded-full" />
            <Skeleton className="h-3 w-24 rounded-full" />
          </div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
      <div className="flex flex-col gap-1 rounded-xl bg-card p-2 shadow-card dark:ring-1 dark:ring-border">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex items-center gap-4 px-3 py-3">
            <Skeleton className="size-11 rounded-2xl" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-4 w-2/3 rounded-full" />
              <Skeleton className="h-3 w-1/3 rounded-full" />
            </div>
            <Skeleton className="hidden h-7 w-20 rounded-full md:block" />
            <Skeleton className="hidden h-3 w-24 rounded-full md:block" />
          </div>
        ))}
      </div>
    </div>
  )
}
