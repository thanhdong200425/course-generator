import { useTranslation } from "react-i18next"
import { BookOpen } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { useIsMobile } from "@/hooks/use-mobile"
import type { QuestionSourceInfo } from "@/types/models/question-source.model"
import { QuestionSourcePanel } from "./QuestionSourcePanel"

interface Props {
  /** Absent or null: hand-added questions and old data. The button renders nothing. */
  sourceInfo?: QuestionSourceInfo | null
  /** Live stem and options, including unsaved edits, so "edited" updates as the teacher types. */
  current: { question: string; options: string[] }
}

/**
 * "Source" button. A popover on desktop, a bottom sheet on a small screen (`useIsMobile`, under 768px).
 * An empty `refs` list still opens the panel, which then says there is no source.
 */
export function QuestionSourceButton({ sourceInfo, current }: Props) {
  const { t } = useTranslation()
  const isMobile = useIsMobile()
  if (sourceInfo == null) return null

  const trigger = (
    <Button type="button" variant="outline" size="sm" className="h-11">
      <BookOpen aria-hidden />
      {t("questionSource.button")}
    </Button>
  )
  const panel = <QuestionSourcePanel sourceInfo={sourceInfo} current={current} />

  if (isMobile) {
    return (
      <Sheet>
        <SheetTrigger asChild>{trigger}</SheetTrigger>
        <SheetContent side="bottom" className="max-h-[85dvh] gap-0 overflow-hidden rounded-t-4xl">
          <SheetHeader className="border-b pr-14 text-left">
            <SheetTitle className="text-lg font-extrabold tracking-tight">{t("questionSource.button")}</SheetTitle>
            <SheetDescription className="sr-only">{t("questionSource.description")}</SheetDescription>
          </SheetHeader>
          <div className="overflow-y-auto px-4 py-4">{panel}</div>
        </SheetContent>
      </Sheet>
    )
  }

  return (
    <Popover>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent align="end" className="max-h-[min(32rem,70dvh)] w-[min(28rem,calc(100vw-2rem))] gap-3 overflow-y-auto p-4">
        <p className="font-extrabold tracking-tight">{t("questionSource.button")}</p>
        {panel}
      </PopoverContent>
    </Popover>
  )
}
