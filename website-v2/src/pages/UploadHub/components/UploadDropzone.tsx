import { useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { CloudUpload } from "@/components/icons"
import { SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"

interface UploadDropzoneProps {
  onFiles: (files: File[]) => void
  /** True while files are dragged anywhere over the page (from usePageFileDrag). */
  pageDragging: boolean
  quotaLimit: number | null
  usedCount: number
}

/**
 * Big drop zone of step 1. Same look and motion as the Dashboard create box:
 * it springs up and turns blue when files are over it, and the icon bounces.
 * The page-wide drop is handled by the page (usePageFileDrag); this box only shows the state.
 */
export function UploadDropzone({ onFiles, pageDragging, quotaLimit, usedCount }: UploadDropzoneProps) {
  const { t } = useTranslation()
  const inputRef = useRef<HTMLInputElement>(null)
  const [overBox, setOverBox] = useState(0) // drag depth over the box (children fire their own enter/leave)
  const isFull = quotaLimit != null && usedCount >= quotaLimit
  const over = overBox > 0 && !isFull

  return (
    <div className="flex flex-col items-center gap-3">
      <motion.div
        animate={{ scale: over ? 1.02 : pageDragging && !isFull ? 1.01 : 1 }}
        transition={SPRING}
        onDragEnter={() => setOverBox((d) => d + 1)}
        onDragLeave={() => setOverBox((d) => Math.max(0, d - 1))}
        onDrop={() => setOverBox(0)}
        className={cn(
          "w-full rounded-[34px] bg-card p-3 shadow-float ring-2 transition-[box-shadow] duration-200",
          over ? "ring-primary" : pageDragging && !isFull ? "ring-primary/50" : "ring-border",
        )}
      >
        <button
          type="button"
          disabled={isFull}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "flex w-full cursor-pointer flex-col items-center gap-3 rounded-[26px] border-2 border-dashed px-6 py-12 text-center outline-none transition-colors duration-200",
            "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60",
            over ? "border-primary bg-accent" : "border-input hover:bg-muted/50",
          )}
        >
          <motion.span
            animate={over ? { y: [0, -8, 0] } : { y: 0 }}
            transition={over ? { duration: 0.8, repeat: Infinity, ease: "easeInOut" } : SPRING}
            className={cn(
              "grid size-16 place-items-center rounded-[22px] transition-colors",
              over ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground",
            )}
          >
            <CloudUpload className="size-8" aria-hidden />
          </motion.span>
          <span>
            <span className="block text-xl font-extrabold tracking-tight">
              {over ? t("uploadHub.v2.drop.release") : t("uploadHub.v2.drop.title")}
            </span>
            <span className="mt-1 block text-sm text-muted-foreground">{t("uploadHub.v2.drop.hint")}</span>
          </span>
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          accept="application/pdf,.pdf"
          disabled={isFull}
          onChange={(e) => {
            onFiles(Array.from(e.target.files ?? []))
            e.target.value = "" // so the same file can be picked again
          }}
        />
      </motion.div>

      {quotaLimit != null && (
        <p className={cn("text-sm font-semibold", isFull ? "text-destructive" : "text-muted-foreground")}>
          {isFull ? t("uploadHub.quotaFull", { limit: quotaLimit }) : t("uploadHub.v2.quota", { used: usedCount, limit: quotaLimit })}
        </p>
      )}
    </div>
  )
}
