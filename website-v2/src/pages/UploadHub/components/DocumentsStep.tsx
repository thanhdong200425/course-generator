import { useTranslation } from "react-i18next"
import { AnimatePresence } from "motion/react"
import { ArrowRight, Loader2 } from "@/components/icons"
import { Button } from "@/components/ui/button"
import type { useFileUploads } from "../hooks/useFileUploads"
import { FileCard } from "./FileCard"
import { UploadDropzone } from "./UploadDropzone"

interface DocumentsStepProps {
  uploads: ReturnType<typeof useFileUploads>
  pageDragging: boolean
  onContinue: () => void
}

/** Step 1: drop zone, quota line, file list, "Continue". */
export function DocumentsStep({ uploads, pageDragging, onContinue }: DocumentsStepProps) {
  const { t } = useTranslation()
  const { files, isLoadingFiles, filesReady } = uploads
  const busy = files.some((f) => f.status === "transferring" || f.status === "processing")

  return (
    <div className="flex flex-col gap-7">
      <header className="text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-balance md:text-4xl">{t("uploadHub.v2.documents.title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("uploadHub.v2.documents.subtitle")}</p>
      </header>

      <UploadDropzone onFiles={uploads.handleFiles} pageDragging={pageDragging} quotaLimit={uploads.quotaLimit} usedCount={uploads.usedSlots} />

      <section aria-labelledby="uploaded-files-title" className="flex flex-col gap-3">
        <h2 id="uploaded-files-title" className="text-lg font-extrabold tracking-tight">
          {t("uploadHub.uploadedFiles")}
        </h2>
        {isLoadingFiles && files.length === 0 ? (
          <p className="flex items-center gap-2 py-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden />
            {t("uploadHub.loadingUploads")}
          </p>
        ) : files.length === 0 ? (
          <p className="rounded-xl bg-muted/60 px-4 py-6 text-center text-sm text-muted-foreground">{t("uploadHub.v2.documents.empty")}</p>
        ) : null}
        <ul>
          <AnimatePresence initial={false}>
            {files.map((file) => (
              <FileCard
                key={file.id}
                file={file}
                openingPicker={uploads.openingPickerFor === file.id}
                onOpenPicker={(f) => void uploads.openPicker(f)}
                onRetry={uploads.retryFile}
                onDelete={(f) => void uploads.deleteFile(f.id, f.uploadId)}
              />
            ))}
          </AnimatePresence>
        </ul>
      </section>

      <div className="flex flex-col items-center gap-2 pb-4">
        <Button size="lg" onClick={onContinue} disabled={!filesReady} className="min-w-48">
          {t("uploadHub.v2.continue")}
          <ArrowRight aria-hidden />
        </Button>
        {!filesReady && files.length > 0 && (
          <p className="text-sm text-muted-foreground">{busy ? t("uploadHub.v2.continueWait") : t("uploadHub.v2.continueNeedFile")}</p>
        )}
      </div>
    </div>
  )
}
