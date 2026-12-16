import { useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { AnimatePresence, motion } from "motion/react"
import { toast } from "sonner"
import { ArrowRight, CloudUpload, FileText, Paperclip, X } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { usePageFileDrag } from "@/hooks/use-page-file-drag"
import { POP, SPRING } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { ACCEPTED_UPLOAD_EXTENSIONS, type UploadHandoffState } from "@/types/models/upload-handoff.model"

const fileKey = (f: File) => `${f.name}-${f.size}-${f.lastModified}`
const isAccepted = (f: File) => ACCEPTED_UPLOAD_EXTENSIONS.some((ext) => f.name.toLowerCase().endsWith(ext))
const sizeLabel = (bytes: number) => `${(bytes / 1048576).toFixed(1)} MB`

/**
 * The hero of the Dashboard (layout "C"): drop a textbook, pick Exam or Slides, start.
 * Files can be dropped on the box or anywhere on the page. "Start" hands them to Upload Hub.
 */
export function CreateBox() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const inputRef = useRef<HTMLInputElement>(null)
  const [files, setFiles] = useState<File[]>([])
  const [mode, setMode] = useState<UploadHandoffState["mode"]>("exam")
  const [overBox, setOverBox] = useState(0) // drag depth over the box (children fire their own enter/leave)

  const addFiles = (incoming: File[]) => {
    const rejected = incoming.filter((f) => !isAccepted(f))
    if (rejected.length) toast.error(t("dashboard.create.unsupported", { names: rejected.map((f) => f.name).join(", ") }))
    setFiles((prev) => {
      const known = new Set(prev.map(fileKey))
      return [...prev, ...incoming.filter((f) => isAccepted(f) && !known.has(fileKey(f)))]
    })
    setOverBox(0)
  }

  // A drop anywhere on the page lands here too.
  const pageDragging = usePageFileDrag(addFiles)
  const over = overBox > 0

  const start = () => {
    const state: UploadHandoffState = { files, mode }
    navigate("/upload-hub", { state })
  }

  return (
    <motion.section
      animate={{ scale: over ? 1.02 : pageDragging ? 1.01 : 1 }}
      transition={SPRING}
      onDragEnter={() => setOverBox((d) => d + 1)}
      onDragLeave={() => setOverBox((d) => Math.max(0, d - 1))}
      className={cn(
        "relative rounded-[34px] bg-card p-3 shadow-float ring-2 transition-[box-shadow] duration-200",
        over ? "ring-primary" : pageDragging ? "ring-primary/50" : "ring-border",
      )}
    >
      <div
        className={cn(
          "flex flex-col items-center gap-3 rounded-[26px] border-2 border-dashed px-6 py-9 text-center transition-colors duration-200",
          over ? "border-primary bg-accent" : "border-input",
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
        <div>
          <h2 className="text-xl font-extrabold tracking-tight">{over ? t("dashboard.create.dropNow") : t("dashboard.create.dropTitle")}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("dashboard.create.dropHint")}</p>
        </div>

        {files.length > 0 && (
          <ul className="mt-2 flex w-full flex-wrap justify-center gap-2" aria-label={t("dashboard.create.filesCount", { count: files.length })}>
            <AnimatePresence initial={false}>
              {files.map((f) => (
                <motion.li
                  key={fileKey(f)}
                  layout
                  initial={{ opacity: 0, scale: 0.6, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  transition={POP}
                  className="flex h-10 max-w-full items-center gap-2 rounded-2xl bg-accent pr-1 pl-3 text-sm font-bold text-accent-foreground"
                >
                  <FileText className="size-4 shrink-0" aria-hidden />
                  <span className="truncate">{f.name}</span>
                  <span className="shrink-0 text-xs font-semibold text-muted-foreground">{sizeLabel(f.size)}</span>
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    onClick={() => setFiles((prev) => prev.filter((x) => x !== f))}
                    aria-label={t("dashboard.create.remove", { name: f.name })}
                  >
                    <X aria-hidden />
                  </Button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 px-1 pt-3">
        <Button variant="ghost" size="sm" onClick={() => inputRef.current?.click()}>
          <Paperclip aria-hidden />
          {t("dashboard.create.choose")}
        </Button>
        <input
          ref={inputRef}
          type="file"
          multiple
          hidden
          accept={ACCEPTED_UPLOAD_EXTENSIONS.join(",")}
          onChange={(e) => {
            addFiles(Array.from(e.target.files ?? []))
            e.target.value = "" // so the same file can be picked again
          }}
        />
        <Tabs value={mode} onValueChange={(v) => setMode(v as UploadHandoffState["mode"])} aria-label={t("dashboard.create.modeLabel")}>
          <TabsList className="h-10 bg-muted">
            <TabsTrigger value="exam">{t("dashboard.create.modeExam")}</TabsTrigger>
            <TabsTrigger value="slide">{t("dashboard.create.modeSlide")}</TabsTrigger>
          </TabsList>
        </Tabs>
        <Button onClick={start} className="ml-auto">
          {t("dashboard.create.start")}
          <ArrowRight aria-hidden />
        </Button>
      </div>
    </motion.section>
  )
}
