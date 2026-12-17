import { useTranslation } from "react-i18next"
import { Loader2 } from "@/components/icons"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  isClosing: boolean
  onConfirm: () => void
}

/** "Close this session?" The dialog stays open while the request runs, and closes on success. */
export function CloseSessionDialog({ open, onOpenChange, isClosing, onConfirm }: Props) {
  const { t } = useTranslation()
  return (
    <AlertDialog open={open} onOpenChange={(next) => !isClosing && onOpenChange(next)}>
      <AlertDialogContent className="gap-5 p-6">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-xl font-extrabold tracking-tight">{t("shareExamModal.closeConfirm.title")}</AlertDialogTitle>
          <AlertDialogDescription>{t("shareExamModal.closeConfirm.description")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="-mx-6 -mb-6 p-6">
          <AlertDialogCancel disabled={isClosing}>{t("shareExamModal.closeConfirm.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isClosing}
            onClick={(e) => {
              // Keep the dialog open until the request ends (the parent closes it on success).
              e.preventDefault()
              onConfirm()
            }}
          >
            {isClosing && <Loader2 className="animate-spin" aria-hidden />}
            {isClosing ? t("shareExamModal.closingSession") : t("shareExamModal.closeConfirm.confirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
