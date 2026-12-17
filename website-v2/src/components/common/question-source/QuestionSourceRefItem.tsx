import { useTranslation } from "react-i18next"
import { formatPageRange, getQuoteHighlightRange } from "@/services/question-source.service"
import type { QuestionSourceRef } from "@/types/models/question-source.model"
import { HighlightedText } from "./HighlightedText"

interface Props {
  source: QuestionSourceRef
}

/** One cited chunk: file name, physical page range, and the chunk text with the quote marked. */
export function QuestionSourceRefItem({ source }: Props) {
  const { t } = useTranslation()
  const pages = formatPageRange(source)
  const pageLabel =
    pages == null
      ? null
      : pages.start === pages.end
        ? t("questionSource.page", { page: pages.start })
        : t("questionSource.pageRange", { start: pages.start, end: pages.end })
  const range = source.quote ? getQuoteHighlightRange(source.content, source.quote) : null

  return (
    <article className="flex flex-col gap-2">
      <header className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <p className="min-w-0 text-sm font-bold break-all">{source.fileName}</p>
        {pageLabel && (
          <span className="inline-flex h-6 items-center rounded-full bg-muted px-2.5 text-xs font-bold text-muted-foreground">
            {pageLabel}
          </span>
        )}
      </header>
      <div
        tabIndex={0}
        aria-label={t("questionSource.passage")}
        className="max-h-48 overflow-y-auto rounded-2xl bg-muted p-3 text-sm leading-relaxed wrap-break-word whitespace-pre-wrap outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <HighlightedText text={source.content} range={range} />
      </div>
    </article>
  )
}
