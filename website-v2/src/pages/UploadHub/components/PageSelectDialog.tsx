import { useState } from "react"
import { useTranslation } from "react-i18next"
import { AnimatePresence, motion } from "motion/react"
import { ArrowLeft, Check, CheckCheck, Trash2, X, ZoomIn } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { SOFT_SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"
import type { PagePickerControls } from "../hooks/useFileUploads"
import type { PagePickerRequest } from "../upload-hub.types"

/**
 * Page picker: a grid of page thumbnails with checkboxes.
 * It shows the first request of the queue. When the teacher confirms, closes or deletes,
 * the next queued file appears in the same dialog.
 */
export function PageSelectDialog({ picker }: { picker: PagePickerControls }) {
  const { current } = picker
  return (
    <Dialog open={current != null} onOpenChange={(open) => !open && picker.close()}>
      <DialogContent className="flex max-h-[90vh] flex-col gap-0 p-0 sm:max-w-3xl" showCloseButton={false}>
        {/* key: a new file starts with a fresh view (no zoomed page, scroll at the top). */}
        {current && <PickerBody key={current.cardId} request={current} picker={picker} />}
      </DialogContent>
    </Dialog>
  )
}

function PickerBody({ request, picker }: { request: PagePickerRequest; picker: PagePickerControls }) {
  const { t } = useTranslation()
  const [zoomPage, setZoomPage] = useState<number | null>(null)
  const selected = new Set(request.selectedPages)
  const thumbOf = (page: number) => request.previews.find((p) => p.page === page)?.thumbnail ?? ""
  const pages = Array.from({ length: request.numPages }, (_, i) => i + 1)

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={SOFT_SPRING} className="flex min-h-0 flex-1 flex-col">
      <DialogHeader className="gap-1 border-b px-6 pt-6 pb-4">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <DialogTitle className="text-lg font-extrabold tracking-tight">{t("uploadHub.pageModal.title")}</DialogTitle>
            <DialogDescription className="truncate">
              <span className="font-bold text-foreground">{request.fileName}</span>
              <span aria-hidden> · </span>
              {t("uploadHub.pageModal.subtitle", { numPages: request.numPages, selected: request.selectedPages.length })}
            </DialogDescription>
          </div>
          <Button variant="ghost" size="icon" onClick={picker.close} aria-label={t("common.close")} className="-mt-2 -mr-3">
            <X aria-hidden />
          </Button>
        </div>
        {picker.waitingCount > 0 && (
          <p className="text-xs font-bold text-primary">{t("uploadHub.v2.pageDialog.waiting", { count: picker.waitingCount })}</p>
        )}
      </DialogHeader>

      <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
        <AnimatePresence mode="wait" initial={false}>
          {zoomPage == null ? (
            <motion.div key="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-2">
                <p className="mr-auto text-sm text-muted-foreground">{t("uploadHub.v2.pageDialog.hint")}</p>
                <Button variant="secondary" size="sm" onClick={picker.selectAll}>
                  <CheckCheck aria-hidden />
                  {t("common.selectAll")}
                </Button>
                <Button variant="ghost" size="sm" onClick={picker.deselectAll}>
                  <X aria-hidden />
                  {t("common.deselectAll")}
                </Button>
              </div>
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                {pages.map((page) => (
                  <PageTile
                    key={page}
                    page={page}
                    thumbnail={thumbOf(page)}
                    checked={selected.has(page)}
                    onToggle={() => picker.togglePage(page)}
                    onZoom={() => setZoomPage(page)}
                  />
                ))}
              </ul>
            </motion.div>
          ) : (
            <motion.div
              key="zoom"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={SOFT_SPRING}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => setZoomPage(null)}>
                  <ArrowLeft aria-hidden />
                  {t("uploadHub.v2.pageDialog.backToPages")}
                </Button>
                <span className="mr-auto text-sm font-bold">{t("uploadHub.pageModal.page", { page: zoomPage })}</span>
                <label className="flex h-11 cursor-pointer items-center gap-2 rounded-full px-3 text-sm font-bold hover:bg-muted">
                  <Checkbox checked={selected.has(zoomPage)} onCheckedChange={() => picker.togglePage(zoomPage)} />
                  {t("uploadHub.v2.pageDialog.usePage")}
                </label>
              </div>
              {thumbOf(zoomPage) ? (
                <img
                  src={thumbOf(zoomPage)}
                  alt={t("uploadHub.pageModal.page", { page: zoomPage })}
                  className="mx-auto max-h-[60vh] w-auto rounded-xl object-contain shadow-card ring-1 ring-border"
                />
              ) : (
                <p className="py-16 text-center text-sm text-muted-foreground">{t("uploadHub.pageModal.noPreview")}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <DialogFooter className="mx-0 mb-0 items-center px-6 py-4">
        <Button
          variant="ghost"
          onClick={picker.deleteFile}
          title={t("uploadHub.pageModal.deleteUploadedTooltip")}
          className="text-destructive hover:bg-destructive-soft sm:mr-auto"
        >
          <Trash2 aria-hidden />
          {t("uploadHub.pageModal.deleteUploaded")}
        </Button>
        <Button variant="outline" onClick={picker.close}>
          {t("common.cancel")}
        </Button>
        <Button onClick={() => void picker.confirm()} disabled={request.selectedPages.length === 0}>
          <Check aria-hidden />
          {t("uploadHub.pageModal.confirmProcess", { count: request.selectedPages.length })}
        </Button>
      </DialogFooter>
    </motion.div>
  )
}

interface PageTileProps {
  page: number
  thumbnail: string
  checked: boolean
  onToggle: () => void
  onZoom: () => void
}

/** One page in the grid. Click the tile to select it; the zoom button opens the big view. */
function PageTile({ page, thumbnail, checked, onToggle, onZoom }: PageTileProps) {
  const { t } = useTranslation()
  const label = t("uploadHub.pageModal.page", { page })
  return (
    <li className="relative">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        aria-label={label}
        onClick={onToggle}
        className={cn(
          "flex w-full cursor-pointer flex-col gap-2 rounded-2xl p-2 text-left outline-none ring-2 transition-[box-shadow,background-color,scale,opacity] duration-200 ease-spring",
          "focus-visible:ring-ring active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100",
          checked ? "bg-accent ring-primary" : "bg-card opacity-70 ring-border hover:opacity-100",
        )}
      >
        <span className="grid aspect-[3/4] w-full place-items-center overflow-hidden rounded-xl bg-muted">
          {thumbnail ? (
            <img src={thumbnail} alt="" className="size-full object-cover" loading="lazy" />
          ) : (
            <span className="px-2 text-center text-xs text-muted-foreground">{t("uploadHub.pageModal.noPreview")}</span>
          )}
        </span>
        <span className="flex items-center justify-between gap-2 px-1">
          <span className={cn("text-sm font-bold", checked ? "text-primary" : "text-muted-foreground")}>{label}</span>
          <span
            aria-hidden
            className={cn(
              "grid size-5 place-items-center rounded-md border-2 transition-colors",
              checked ? "border-primary bg-primary text-primary-foreground" : "border-input bg-card",
            )}
          >
            {checked && <Check className="size-3" strokeWidth={4} />}
          </span>
        </span>
      </button>
      {thumbnail && (
        <Button
          variant="secondary"
          size="icon-sm"
          onClick={onZoom}
          aria-label={`${t("uploadHub.pageModal.zoomIn")} · ${label}`}
          title={t("uploadHub.pageModal.zoomIn")}
          className="absolute top-4 right-4 shadow-card"
        >
          <ZoomIn aria-hidden />
        </Button>
      )}
    </li>
  )
}
