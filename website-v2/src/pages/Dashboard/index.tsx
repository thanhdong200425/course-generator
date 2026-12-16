import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { RotateCw } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { useTeacherDashboardQuery } from "@/services/teacher-dashboard.service"
import { greetingName, useCurrentUser } from "@/hooks/use-current-user"
import { fadeUpItem, staggerList } from "@/lib/motion"
import { ContinueCards } from "./components/ContinueCards"
import { CreateBox } from "./components/CreateBox"
import { DashboardSkeleton } from "./components/DashboardSkeleton"
import { InlineStats } from "./components/InlineStats"

/**
 * Home for teachers (layout "C" inside the "A" shell):
 * a greeting, the create box (the one hero), the 3 last exams, and 3 numbers.
 */
export default function Dashboard() {
  const { t, i18n } = useTranslation()
  const { data, isLoading, isError, refetch, isRefetching } = useTeacherDashboardQuery()
  const { data: user } = useCurrentUser()

  const name = greetingName(user?.name ?? data?.teacherName, i18n.language) ?? t("dashboard.defaultName")
  const today = useMemo(
    () => new Intl.DateTimeFormat(i18n.language, { weekday: "long", day: "numeric", month: "long" }).format(new Date()),
    [i18n.language],
  )

  return (
    <motion.div variants={staggerList} initial="hidden" animate="visible" className="mx-auto flex max-w-[880px] flex-col gap-9 pt-6">
      <motion.header variants={fadeUpItem} className="text-center">
        <p className="text-sm font-bold text-primary first-letter:uppercase">{today}</p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-balance md:text-4xl">{t("dashboard.create.title", { name })}</h1>
      </motion.header>

      <motion.div variants={fadeUpItem}>
        <CreateBox />
      </motion.div>

      <motion.div variants={fadeUpItem} className="flex flex-col gap-6">
        {isLoading ? (
          <DashboardSkeleton />
        ) : isError || !data ? (
          <div className="flex flex-col items-center gap-4 rounded-xl bg-card px-6 py-10 text-center shadow-card dark:ring-1 dark:ring-border">
            <p className="text-muted-foreground">{t("dashboard.loadError")}</p>
            <Button variant="outline" onClick={() => refetch()} disabled={isRefetching}>
              <RotateCw className={isRefetching ? "animate-spin" : undefined} aria-hidden />
              {t("dashboard.retry")}
            </Button>
          </div>
        ) : (
          <>
            <ContinueCards exams={data.recentExams.slice(0, 3)} />
            <InlineStats data={data} />
          </>
        )}
      </motion.div>
    </motion.div>
  )
}
