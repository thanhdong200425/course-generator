import { useMemo } from "react"
import type { SessionAnalyticsDetail } from "@/types/dtos/exam-analytics.dto"
import { PASS_SCORE, averageScore } from "@/pages/Analytics/score-utils"

/** Numbers for one session: averages, pass rate, and the students sorted by score (best first, "in progress" last). */
export function useSessionSummary(session: SessionAnalyticsDetail) {
  return useMemo(() => {
    const submitted = session.submissions.filter((s) => s.submittedAt != null)
    const count = submitted.length
    const avg = averageScore(submitted.map((s) => s.score))
    const avgTimeSecs = count ? Math.round(submitted.reduce((sum, s) => sum + s.timeSecs, 0) / count) : 0
    const passRate = count ? Math.round((submitted.filter((s) => (s.score ?? 0) >= PASS_SCORE).length / count) * 100) : 0
    const completionPct = session.startedCount > 0 ? Math.round((session.submittedCount / session.startedCount) * 100) : 0
    const sorted = [...session.submissions].sort((a, b) => (b.score ?? -1) - (a.score ?? -1))
    return { submittedCount: count, avg, avgTimeSecs, passRate, completionPct, sorted }
  }, [session])
}
