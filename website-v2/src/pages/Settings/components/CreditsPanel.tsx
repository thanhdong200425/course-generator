import { useTranslation } from "react-i18next"
import { Coins, RotateCw } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useTeacherCreditSummaryQuery } from "@/services/teacher-credits.service"
import { CreditUsageBar } from "./CreditUsageBar"
import { SectionCard } from "./SectionCard"

/** "Tín dụng AI": the monthly token quota set by the admin. */
export function CreditsPanel() {
  const { t } = useTranslation()
  const { data, isLoading, isError, refetch, isRefetching } = useTeacherCreditSummaryQuery()

  return (
    <SectionCard icon={Coins} title={t("settings.credits.title")} description={t("settings.credits.description")}>
      {isLoading ? (
        <Skeleton className="h-32 rounded-3xl" aria-hidden />
      ) : isError || !data ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-destructive-soft px-4 py-3">
          <p className="text-sm font-semibold text-destructive">{t("settings.credits.loadError")}</p>
          <Button variant="outline" size="sm" onClick={() => refetch()} disabled={isRefetching}>
            <RotateCw className={isRefetching ? "animate-spin" : undefined} aria-hidden />
            {t("settings.v2.creditsRetry")}
          </Button>
        </div>
      ) : (
        <CreditUsageBar credit={data} />
      )}
    </SectionCard>
  )
}
