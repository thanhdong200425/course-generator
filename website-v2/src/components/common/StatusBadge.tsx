import { useTranslation } from "react-i18next"
import { Badge } from "@/components/ui/badge"
import type { ExamStatus } from "@/types/models/exam.model"

/** Exam status as a pill. The badge variants have the same names as ExamStatus. */
export function StatusBadge({ status }: { status: ExamStatus }) {
  const { t } = useTranslation()
  return <Badge variant={status}>{t(`status.${status}`)}</Badge>
}
