import { useTranslation } from "react-i18next"
import { Bar, BarChart, CartesianGrid, Cell, XAxis, YAxis } from "recharts"
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { SessionSubmissionAnalytics } from "@/types/dtos/exam-analytics.dto"
import { useChartInView } from "@/pages/Analytics/hooks/useChartInView"
import { TONE_FILL, scoreTone } from "@/pages/Analytics/score-utils"

/** Bucket 0..9 holds scores [lo, lo + 1). Bucket 10 holds the perfect scores. */
function buildBuckets(submissions: SessionSubmissionAnalytics[]) {
  const scores = submissions.map((s) => s.score).filter((s): s is number => s != null)
  return Array.from({ length: 11 }, (_, lo) => ({
    bucket: String(lo),
    range: lo === 10 ? "10" : `${lo}–${lo + 1}`,
    count: scores.filter((score) => (lo === 10 ? score >= 10 : score >= lo && score < lo + 1)).length,
    fill: TONE_FILL[scoreTone(lo === 10 ? 10 : lo + 0.5)],
  }))
}

/** Score distribution: one bar per point of the 0–10 scale, colored by score tone. */
export function ScoreHistogram({ submissions }: { submissions: SessionSubmissionAnalytics[] }) {
  const { t } = useTranslation()
  const { ref, show, animate } = useChartInView()
  const data = buildBuckets(submissions)
  const hasScores = data.some((b) => b.count > 0)
  const config = { count: { label: t("teacherAnalytics.histogram.title"), color: "var(--chart-1)" } } satisfies ChartConfig

  return (
    <section className="flex flex-col gap-4 rounded-xl bg-card p-6 shadow-card dark:ring-1 dark:ring-border">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-lg font-extrabold tracking-tight">{t("teacherAnalytics.histogram.title")}</h2>
        <p className="text-sm text-muted-foreground">{t("teacherAnalytics.histogram.subtitle")}</p>
      </div>

      {!hasScores ? (
        <p className="grid h-40 place-items-center rounded-2xl bg-muted/60 px-6 text-center text-sm text-muted-foreground">
          {t("teacherAnalytics.histogram.empty")}
        </p>
      ) : (
        <div ref={ref} className="h-48">
          {show && (
            <ChartContainer config={config} className="aspect-auto h-full w-full">
              <BarChart data={data} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="bucket" tickLine={false} axisLine={false} tickMargin={8} interval={0} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={24} />
                <ChartTooltip
                  cursor={{ radius: 8 }}
                  content={
                    <ChartTooltipContent
                      hideIndicator
                      labelFormatter={(_, payload) =>
                        t("teacherAnalytics.v2.detail.scoreBucket", { range: payload?.[0]?.payload?.range ?? "" })
                      }
                      formatter={(value) => t("teacherAnalytics.histogram.studentsCount", { count: Number(value) })}
                    />
                  }
                />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} isAnimationActive={animate}>
                  {data.map((b) => (
                    <Cell key={b.bucket} fill={b.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ChartContainer>
          )}
        </div>
      )}
    </section>
  )
}
