import { useEffect, useMemo, useRef, useState, type RefObject } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { motion } from "motion/react"
import { Check, Loader2 } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Celebrate } from "@/components/common/Celebrate"
import { FormField } from "@/components/common/FormField"
import { fieldA11y } from "@/components/common/field-a11y"
import { useMotionPreference } from "@/components/theme/motion-preference"
import { clearReviewDraft } from "@/lib/review-draft"
import { examIdFromSaveResponse, rememberSavedExam } from "@/lib/saved-exams"
import { POP } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { useSaveExamMutation } from "@/services/exam.service"
import type { QuestionFormField } from "@/types/models/review-form.model"
import { buildSavePayload } from "../review-utils"
import { InlineError } from "./InlineError"

/** Time to see the burst before we leave the page. */
const LEAVE_DELAY_MS = 900

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  jobId: string
  getQuestions: () => QuestionFormField[]
  /** Set to true at once on success, so the autosave does not write the draft again. */
  savedRef: RefObject<boolean>
}

/** Backend message when there is one (NestJS sends a string or a list), else our own text. */
function saveErrorMessage(err: unknown, fallback: string): string {
  const message = (err as { response?: { data?: { message?: unknown } } })?.response?.data?.message
  if (typeof message === "string" && message.trim()) return message
  if (Array.isArray(message) && message.length > 0) return message.join(" ")
  return fallback
}

/**
 * "Lưu đề thi" dialog: one required title, then POST /exams/generate.
 * Success (DESIGN.md Motion #5): spinner → "Đã lưu" + burst → toast → clear the draft → the saved exam.
 */
export function SaveExamDialog({ open, onOpenChange, ...rest }: Props) {
  const [busy, setBusy] = useState(false)

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        // While saving (or after success, before we leave) the dialog must stay open.
        if (!next && busy) return
        onOpenChange(next)
      }}
    >
      <DialogContent className="gap-5 p-6 sm:max-w-md" showCloseButton={!busy}>
        {/* Mounted only while open, so the form starts empty every time (like the old modal's reset). */}
        <SaveExamForm {...rest} onBusyChange={setBusy} onCancel={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

interface FormProps extends Omit<Props, "open" | "onOpenChange"> {
  onBusyChange: (busy: boolean) => void
  onCancel: () => void
}

function SaveExamForm({ jobId, getQuestions, savedRef, onBusyChange, onCancel }: FormProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { reduced } = useMotionPreference()
  const [apiError, setApiError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [fire, setFire] = useState(0)
  const leaveTimer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(leaveTimer.current), [])

  const schema = useMemo(() => z.object({ title: z.string().trim().min(1, t("validation.titleRequired")) }), [t])
  type Values = z.infer<typeof schema>
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { title: "" } })

  const saveExam = useSaveExamMutation({
    onMutate: () => onBusyChange(true),
    onSuccess: (data) => {
      savedRef.current = true
      clearReviewDraft(jobId)
      const examId = examIdFromSaveResponse(data)
      if (examId) rememberSavedExam(jobId, examId)
      setSaved(true)
      setFire((n) => n + 1)
      toast.success(t("saveExamModal.saveSuccess"))
      // Open the new exam. The Dashboard does not list it yet (it counts only exams with a session).
      const next = examId ? `/exams/${examId}` : "/generated-exams"
      leaveTimer.current = window.setTimeout(() => navigate(next), reduced ? 0 : LEAVE_DELAY_MS)
    },
    onError: (err) => {
      onBusyChange(false)
      setApiError(saveErrorMessage(err, t("saveExamModal.saveFailed")))
    },
  })

  const onSubmit = (values: Values) => {
    setApiError(null)
    saveExam.mutate(buildSavePayload(values.title, getQuestions()))
  }

  const pending = saveExam.isPending
  const error = errors.title?.message

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
      <DialogHeader>
        <DialogTitle className="text-xl font-extrabold tracking-tight">{t("saveExamModal.heading")}</DialogTitle>
        <DialogDescription>{t("review.v2.saveDescription", { count: getQuestions().length })}</DialogDescription>
      </DialogHeader>

      <FormField id="save-exam-title" label={t("saveExamModal.titleLabel")} error={error}>
        <Input
          {...fieldA11y("save-exam-title", error)}
          {...register("title")}
          autoFocus
          disabled={pending || saved}
          placeholder={t("saveExamModal.titlePlaceholder")}
        />
      </FormField>

      <InlineError message={apiError} />

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={pending || saved}>
          {t("common.cancel")}
        </Button>
        <span className="relative inline-flex">
          <Button
            type="submit"
            disabled={pending}
            aria-disabled={saved || undefined}
            onClick={(e) => saved && e.preventDefault()}
            className={cn(
              "min-w-40 w-full sm:w-auto",
              saved && "bg-success text-background shadow-[0_4px_0_color-mix(in_oklch,var(--success),black_30%)] disabled:opacity-100",
            )}
          >
            {saved ? (
              <motion.span className="inline-flex items-center gap-2" initial={{ scale: 0.9 }} animate={{ scale: 1 }} transition={POP}>
                <Check aria-hidden />
                {t("review.v2.saved")}
              </motion.span>
            ) : pending ? (
              <>
                <Loader2 className="animate-spin" aria-hidden />
                {t("saveExamModal.saving")}
              </>
            ) : (
              <>
                <Check aria-hidden />
                {t("review.saveExam")}
              </>
            )}
          </Button>
          <Celebrate fire={fire} />
        </span>
      </div>
    </form>
  )
}
