import { useState } from "react"
import { useTranslation } from "react-i18next"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { TeacherDashboardResponse } from "@/types/dtos/teacher-dashboard.dto"
import { ActivityAreaChart } from "./ActivityAreaChart"

type Range = keyof TeacherDashboardResponse["activity"]
const RANGES: Range[] = ["7d", "30d", "90d"]

/** "Exam activity" card: a 7 / 30 / 90 day pill switch and the area chart. */
export function ActivityCard({ activity }: { activity: TeacherDashboardResponse["activity"] }) {
  const { t } = useTranslation()
  const [range, setRange] = useState<Range>("7d")
  const total = (activity[range] ?? []).reduce((sum, p) => sum + p.value, 0)

  return (
    <section className="flex h-full flex-col rounded-xl bg-card p-6 shadow-card dark:ring-1 dark:ring-border">
      <Tabs value={range} onValueChange={(v) => setRange(v as Range)} className="gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h2 className="text-lg font-extrabold tracking-tight">{t("dashboard.activity.title")}</h2>
            <p className="text-sm text-muted-foreground">
              {t("dashboard.activity.subtitle")} · {t("dashboard.activity.examsCount", { count: total })}
            </p>
          </div>
          <TabsList aria-label={t("teacherAnalytics.v2.rangeLabel")}>
            {RANGES.map((r) => (
              <TabsTrigger key={r} value={r} className="px-3.5">
                {t(`teacherAnalytics.v2.range.${r}`)}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        {RANGES.map((r) => (
          <TabsContent key={r} value={r}>
            <ActivityAreaChart points={activity[r] ?? []} />
          </TabsContent>
        ))}
      </Tabs>
    </section>
  )
}
