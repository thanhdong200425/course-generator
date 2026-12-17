import { useId } from "react"
import { useTranslation } from "react-i18next"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import type { TeacherDashboardActivityPoint } from "@/types/dtos/teacher-dashboard.dto"
import { useChartInView } from "../hooks/useChartInView"

/** Soft area chart of exams per day. It mounts (and grows) when it scrolls into view. */
export function ActivityAreaChart({ points }: { points: TeacherDashboardActivityPoint[] }) {
  const { t } = useTranslation()
  const { ref, show, animate } = useChartInView()
  const gradientId = `activity-fill-${useId().replace(/:/g, "")}`
  const config = { value: { label: t("dashboard.activity.title"), color: "var(--chart-1)" } } satisfies ChartConfig

  if (points.every((p) => p.value === 0)) {
    return (
      <div className="grid h-56 place-items-center rounded-2xl bg-muted/60 px-6 text-center text-sm text-muted-foreground">
        {t("dashboard.activity.empty")}
      </div>
    )
  }

  return (
    <div ref={ref} className="h-56">
      {show && (
        <ChartContainer config={config} className="aspect-auto h-full w-full">
          <AreaChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-value)" stopOpacity={0.28} />
                <stop offset="95%" stopColor="var(--color-value)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} minTickGap={28} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} />
            <ChartTooltip
              cursor={{ strokeDasharray: "4 4" }}
              content={<ChartTooltipContent formatter={(value) => t("dashboard.activity.examsCount", { count: Number(value) })} />}
            />
            <Area
              dataKey="value"
              type="monotone"
              stroke="var(--color-value)"
              strokeWidth={2.5}
              fill={`url(#${gradientId})`}
              activeDot={{ r: 5 }}
              isAnimationActive={animate}
            />
          </AreaChart>
        </ChartContainer>
      )}
    </div>
  )
}
