import { useTranslation } from "react-i18next"
import { ChevronDown } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

/** "Show all (N)" / "Show less" under a short list. */
export function ShowAllButton({ expanded, total, onToggle }: { expanded: boolean; total: number; onToggle: () => void }) {
  const { t } = useTranslation()
  return (
    <Button variant="ghost" size="sm" onClick={onToggle} aria-expanded={expanded} className="self-center">
      {expanded ? t("teacherAnalytics.v2.detail.showLess") : t("teacherAnalytics.v2.detail.showAll", { count: total })}
      <ChevronDown
        className={cn("transition-transform duration-200 motion-reduce:transition-none", expanded && "rotate-180")}
        aria-hidden
      />
    </Button>
  )
}
