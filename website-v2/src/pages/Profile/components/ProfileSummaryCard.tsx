import { useTranslation } from "react-i18next"
import { Calendar } from "@/components/icons"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { formatShortDate } from "@/helpers/date"
import { useTeacherDashboardQuery } from "@/services/teacher-dashboard.service"
import type { User } from "@/types"

/** The backend sends stats with English labels. Find one by its label. */
function statValue(stats: { label: string; value: string }[] | undefined, label: string): string {
  return stats?.find((s) => s.label === label)?.value ?? "0"
}

/** Top card: avatar initial, name, email, role, member since, and 2 numbers (exams, questions). */
export function ProfileSummaryCard({ user }: { user: User }) {
  const { t } = useTranslation()
  const isTeacher = user.role !== "STUDENT"
  const { data: dashboard, isLoading } = useTeacherDashboardQuery({ enabled: isTeacher })
  const initial = (user.name || "?").trim().charAt(0).toUpperCase()

  const stats = [
    { label: t("profile.summary.exams"), value: statValue(dashboard?.stats, "Total exams") },
    { label: t("profile.summary.questions"), value: statValue(dashboard?.stats, "Questions generated") },
  ]

  return (
    <section className="flex flex-col gap-6 rounded-xl bg-card p-5 shadow-card sm:flex-row sm:items-center sm:p-7 dark:ring-1 dark:ring-border">
      <div className="flex min-w-0 flex-1 items-center gap-5">
        <Avatar className="size-20 after:hidden">
          {user.avatar && <AvatarImage src={user.avatar} alt="" />}
          <AvatarFallback className="bg-accent text-3xl font-extrabold text-accent-foreground">{initial}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col gap-1.5">
          <p className="truncate text-2xl font-extrabold tracking-tight">{user.name}</p>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <Badge className="bg-accent text-accent-foreground">{isTeacher ? t("roles.instructor") : t("roles.student")}</Badge>
            {user.createdAt && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
                <Calendar className="size-3.5" aria-hidden />
                {t("profile.v2.memberSince", { date: formatShortDate(user.createdAt) })}
              </span>
            )}
          </div>
        </div>
      </div>

      {isTeacher && (
        <dl className="grid shrink-0 grid-cols-2 divide-x divide-border rounded-3xl bg-muted/60 py-4 sm:w-60">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse items-center gap-0.5 px-3 text-center">
              <dt className="text-sm font-semibold text-muted-foreground">{stat.label}</dt>
              <dd className="text-2xl font-extrabold tracking-tight tabular-nums">{isLoading ? "—" : stat.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
