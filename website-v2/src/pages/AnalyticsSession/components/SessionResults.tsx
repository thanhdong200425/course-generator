import { useMemo, useState } from "react"
import { motion } from "motion/react"
import { fadeUpItem, staggerList } from "@/lib/motion"
import type { SessionAnalyticsDetail, SessionSubmissionAnalytics } from "@/types/dtos/exam-analytics.dto"
import { useSessionSummary } from "../hooks/useSessionSummary"
import { buildQuestionNumbers } from "../session-utils"
import { HardestQuestions } from "./HardestQuestions"
import { ScoreHistogram } from "./ScoreHistogram"
import { SessionHero } from "./SessionHero"
import { SessionStats } from "./SessionStats"
import { StudentBreakdownSheet } from "./StudentBreakdownSheet"
import { StudentList } from "./StudentList"

/** Everything below the back link, once the session has loaded. */
export function SessionResults({ session }: { session: SessionAnalyticsDetail }) {
  const summary = useSessionSummary(session)
  const [selected, setSelected] = useState<SessionSubmissionAnalytics | null>(null)
  const questionNumbers = useMemo(() => buildQuestionNumbers(session.questionAccuracy), [session.questionAccuracy])

  return (
    <motion.div variants={staggerList} initial="hidden" animate="visible" className="flex flex-col gap-7">
      <motion.div variants={fadeUpItem}>
        <SessionHero session={session} completionPct={summary.completionPct} />
      </motion.div>

      <motion.div variants={fadeUpItem}>
        <SessionStats
          submittedCount={session.submittedCount}
          startedCount={session.startedCount}
          avg={summary.avg}
          avgTimeSecs={summary.avgTimeSecs}
          passRate={summary.passRate}
          completionPct={summary.completionPct}
        />
      </motion.div>

      <motion.div variants={fadeUpItem} className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <StudentList submissions={summary.sorted} onSelect={setSelected} />
        <div className="flex flex-col gap-5">
          <ScoreHistogram submissions={session.submissions} />
          <HardestQuestions questionAccuracy={session.questionAccuracy} hasResults={summary.submittedCount > 0} />
        </div>
      </motion.div>

      <StudentBreakdownSheet submission={selected} questionNumbers={questionNumbers} onClose={() => setSelected(null)} />
    </motion.div>
  )
}
