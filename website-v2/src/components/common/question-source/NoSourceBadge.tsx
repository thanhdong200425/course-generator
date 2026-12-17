import { useTranslation } from "react-i18next"
import { Badge } from "@/components/ui/badge"
import type { QuestionSourceInfo } from "@/types/models/question-source.model"

interface Props {
  sourceInfo?: QuestionSourceInfo | null
}

/**
 * Warning on the card when generation kept the question but no citation was valid.
 * Renders nothing when there is no snapshot (hand-added or old questions) or when a ref exists.
 */
export function NoSourceBadge({ sourceInfo }: Props) {
  const { t } = useTranslation()
  if (sourceInfo == null || (sourceInfo.refs?.length ?? 0) > 0) return null
  return <Badge variant="pending">{t("questionSource.noSource")}</Badge>
}
