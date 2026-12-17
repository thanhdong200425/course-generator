import { useTranslation } from "react-i18next"
import { Badge } from "@/components/ui/badge"
import { isQuestionEdited } from "@/services/question-source.service"
import type { QuestionSourceInfo } from "@/types/models/question-source.model"
import { QuestionSourceRefItem } from "./QuestionSourceRefItem"

interface Props {
  sourceInfo: QuestionSourceInfo
  current: { question: string; options: string[] }
}

/** The list of source chunks, the "edited" badge, or the empty-source message. */
export function QuestionSourcePanel({ sourceInfo, current }: Props) {
  const { t } = useTranslation()
  const refs = sourceInfo.refs ?? []
  const edited = sourceInfo.original ? isQuestionEdited(current, sourceInfo.original) : false

  return (
    <div className="flex flex-col gap-3">
      {edited && (
        <Badge variant="pending" className="self-start">
          {t("questionSource.edited")}
        </Badge>
      )}
      {refs.length === 0 ? (
        <p className="text-sm leading-relaxed text-muted-foreground">{t("questionSource.noSource")}</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {refs.map((source, index) => (
            <li key={source.chunkId || `${source.pdfUploadId}-${source.chunkIndex}-${index}`}>
              <QuestionSourceRefItem source={source} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
