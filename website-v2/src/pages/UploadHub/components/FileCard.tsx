import { useTranslation } from "react-i18next"
import { AnimatePresence, motion } from "motion/react"
import { AlertCircle, Check, FileText, Files, Loader2, RotateCw, Trash2 } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { POP } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { isWaitingForPages, type UploadedFile } from "../upload-hub.types"

interface FileCardProps {
  file: UploadedFile
  openingPicker: boolean
  onOpenPicker: (file: UploadedFile) => void
  onRetry: (file: UploadedFile) => void
  onDelete: (file: UploadedFile) => void
}

/** The status line under the file name. */
function StatusText({ file }: { file: UploadedFile }) {
  const { t } = useTranslation()
  if (file.status === "transferring") {
    return (
      <span className="text-primary">
        {file.progress >= 100 ? t("uploadHub.fileCard.generatingPreviews") : t("uploadHub.fileCard.uploading", { progress: file.progress })}
      </span>
    )
  }
  if (file.status === "error") return <span className="text-destructive">{t("uploadHub.fileCard.processingFailed")}</span>
  if (isWaitingForPages(file)) return <span className="text-warning">{t("uploadHub.v2.status.waitingPages")}</span>
  if (file.status === "processing") {
    return <span className="text-primary">{t("uploadHub.fileCard.processing", { progress: file.progress })}</span>
  }
  return <span className="text-success">{t("uploadHub.v2.status.ready")}</span>
}

/** One file in the list of step 1. It enters with a pop and leaves by folding (height → 0). */
export function FileCard({ file, openingPicker, onOpenPicker, onRetry, onDelete }: FileCardProps) {
  const { t } = useTranslation()
  const waiting = isWaitingForPages(file)
  const busy = file.status === "transferring" || (file.status === "processing" && !waiting)
  const isError = file.status === "error"

  return (
    <motion.li
      layout
      initial={{ opacity: 0, scale: 0.9, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0, height: "auto" }}
      exit={{ opacity: 0, height: 0, scale: 0.98 }}
      transition={POP}
      className="overflow-hidden"
    >
      {/* Padding lives in the inner div, so the fold can reach height 0. */}
      <div className="pb-3">
        <div
          className={cn(
            "flex flex-col gap-3 rounded-xl bg-card p-4 shadow-card ring-1 ring-transparent dark:ring-border",
            isError && "bg-destructive-soft ring-destructive/30 dark:ring-destructive/40",
            waiting && "ring-warning/40 dark:ring-warning/40",
          )}
        >
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "relative grid size-11 shrink-0 place-items-center rounded-2xl",
                isError ? "bg-card text-destructive" : "bg-accent text-accent-foreground",
              )}
            >
              {busy ? (
                <Loader2 className="size-5 animate-spin motion-reduce:animate-none" aria-hidden />
              ) : isError ? (
                <AlertCircle className="size-5" aria-hidden />
              ) : (
                <FileText className="size-5" aria-hidden />
              )}
              <AnimatePresence>
                {file.status === "done" && (
                  <motion.span
                    key="check"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    transition={POP}
                    className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full bg-success text-primary-foreground ring-2 ring-card"
                  >
                    <Check className="size-3" strokeWidth={4} aria-hidden />
                  </motion.span>
                )}
              </AnimatePresence>
            </span>

            <div className="min-w-0 flex-1">
              <p className="truncate font-bold" title={file.name}>
                {file.name}
              </p>
              <p className="truncate text-sm font-semibold text-muted-foreground">
                <StatusText file={file} />
                <span aria-hidden> · </span>
                {t("uploadHub.fileCard.uploadedAt", { size: file.size, time: file.uploadTime })}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {waiting && (
                <Button variant="outline" size="sm" onClick={() => onOpenPicker(file)} disabled={openingPicker}>
                  {openingPicker ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : <Files aria-hidden />}
                  {t("uploadHub.v2.fileCard.pages")}
                </Button>
              )}
              {isError && file.canRetry && (
                <Button variant="outline" size="sm" onClick={() => onRetry(file)}>
                  <RotateCw aria-hidden />
                  {t("uploadHub.v2.fileCard.retry")}
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete(file)}
                disabled={busy}
                aria-label={t("uploadHub.v2.fileCard.delete", { name: file.name })}
                title={t("uploadHub.fileCard.deleteFile")}
                className="text-muted-foreground hover:text-destructive"
              >
                <Trash2 aria-hidden />
              </Button>
            </div>
          </div>

          {busy && <Progress value={file.status === "transferring" ? file.progress / 2 : file.progress} className="h-2.5" aria-label={file.name} />}
        </div>
      </div>
    </motion.li>
  )
}
