import { useTranslation } from "react-i18next"
import { Ban } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

/** Shown when sign-in returns 403 (the account is suspended). */
export function SuspendedDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation()
  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-sm" showCloseButton={false}>
        <DialogHeader className="items-center text-center">
          <span className="mb-2 grid size-14 place-items-center rounded-full bg-destructive-soft text-destructive">
            <Ban className="size-7" aria-hidden />
          </span>
          <DialogTitle>{t("auth.suspended.title")}</DialogTitle>
          <DialogDescription>{t("auth.suspended.body")}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:justify-center">
          <Button variant="destructive" onClick={onClose}>
            {t("auth.suspended.ok")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
