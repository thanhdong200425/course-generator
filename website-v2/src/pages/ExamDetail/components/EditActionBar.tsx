import { useTranslation } from "react-i18next"
import { Loader2, Save } from "@/components/icons"
import { Button } from "@/components/ui/button"

interface Props {
  count: number
  isSaving: boolean
  onCancel: () => void
  onSave: () => void
}

/**
 * Sticky bar at the bottom in edit mode: the question count, "Huỷ" and "Lưu thay đổi".
 * Glass is allowed here: the bar floats over the scrolling question list (DESIGN.md → Glass).
 */
export function EditActionBar({ count, isSaving, onCancel, onSave }: Props) {
  const { t } = useTranslation()

  return (
    <div className="sticky bottom-4 z-30 mt-2">
      <div className="flex items-center gap-3 rounded-full bg-background/80 py-2 pr-2 pl-5 shadow-float ring-1 ring-border backdrop-blur-md">
        <p className="mr-auto hidden text-sm font-bold text-muted-foreground sm:block">{t("examDetail.editingCount", { count })}</p>
        <Button variant="ghost" onClick={onCancel} disabled={isSaving} className="ml-auto sm:ml-0">
          {t("common.cancel")}
        </Button>
        <Button onClick={onSave} disabled={isSaving} className="min-w-36">
          {isSaving ? <Loader2 className="animate-spin" aria-hidden /> : <Save aria-hidden />}
          {isSaving ? t("examDetail.saving") : t("examDetail.saveChanges")}
        </Button>
      </div>
    </div>
  )
}
