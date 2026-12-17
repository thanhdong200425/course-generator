import { useEffect, useMemo, useRef, useState, type RefObject } from "react"
import { useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { motion } from "motion/react"
import { useQueryClient } from "@tanstack/react-query"
import { Check, Loader2, Save } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Celebrate } from "@/components/common/Celebrate"
import { FormField } from "@/components/common/FormField"
import { fieldA11y } from "@/components/common/field-a11y"
import { useMotionPreference } from "@/components/theme/motion-preference"
import { clearSlideDraft, rememberSavedSlideDeck } from "@/lib/slide-draft"
import { POP } from "@/lib/motion"
import { cn } from "@/lib/utils"
import { useSaveSlideDeckMutation, type SaveCompleteSlideDeckPayload } from "@/services/slide.service"
import { InlineError } from "./InlineError"

/** Time to see the burst before we leave the page. */
const LEAVE_DELAY_MS = 900

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  jobId: string
  /** Everything in the payload except the title. */
  buildPayload: (title: string) => SaveCompleteSlideDeckPayload
  count: number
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
 * "Lưu bộ slide" dialog: one required title, then POST /slide-decks/save.
 * Success: spinner → "Đã lưu" + burst → toast → clear the draft → open the new deck.
 */
export function SaveSlideDeckDialog({ open, onOpenChange, ...rest }: Props) {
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
        {/* Mounted only while open, so the form starts empty every time. */}
        <SaveSlideDeckForm {...rest} onBusyChange={setBusy} onCancel={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}

interface FormProps extends Omit<Props, "open" | "onOpenChange"> {
  onBusyChange: (busy: boolean) => void
  onCancel: () => void
}

function SaveSlideDeckForm({ jobId, buildPayload, count, savedRef, onBusyChange, onCancel }: FormProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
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

  const saveDeck = useSaveSlideDeckMutation({
    onMutate: () => onBusyChange(true),
    onSuccess: (deck) => {
      savedRef.current = true
      clearSlideDraft(jobId)
      const deckId = typeof deck?.id === "string" && deck.id ? deck.id : null
      if (deckId) rememberSavedSlideDeck(jobId, deckId)
      void queryClient.invalidateQueries({ queryKey: ["slide-decks"] })
      setSaved(true)
      setFire((n) => n + 1)
      toast.success(t("saveSlideDeckModal.saveSuccess"))
      const target = deckId ? `/slide-decks/${deckId}` : "/generated-slides"
      // replace: Back from the new deck should not return to this (now saved) review.
      leaveTimer.current = window.setTimeout(() => navigate(target, { replace: true }), reduced ? 0 : LEAVE_DELAY_MS)
    },
    onError: (err) => {
      onBusyChange(false)
      setApiError(saveErrorMessage(err, t("saveSlideDeckModal.saveFailed")))
    },
  })

  const onSubmit = (values: Values) => {
    setApiError(null)
    saveDeck.mutate(buildPayload(values.title.trim()))
  }

  const pending = saveDeck.isPending
  const error = errors.title?.message

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5" noValidate>
      <DialogHeader>
        <DialogTitle className="text-xl font-extrabold tracking-tight">{t("saveSlideDeckModal.heading")}</DialogTitle>
        <DialogDescription>{t("saveSlideDeckModal.description", { count })}</DialogDescription>
      </DialogHeader>

      <FormField id="save-deck-title" label={t("saveSlideDeckModal.titleLabel")} error={error}>
        <Input
          {...fieldA11y("save-deck-title", error)}
          {...register("title")}
          autoFocus
          disabled={pending || saved}
          placeholder={t("saveSlideDeckModal.titlePlaceholder")}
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
              "w-full min-w-40 sm:w-auto",
              saved && "bg-success text-background shadow-[0_4px_0_color-mix(in_oklch,var(--success),black_30%)] disabled:opacity-100",
            )}
          >
            {saved ? (
              <motion.span className="inline-flex items-center gap-2" initial={{ scale: 0.9 }} animate={{ scale: 1 }} transition={POP}>
                <Check aria-hidden />
                {t("slideReview.saved")}
              </motion.span>
            ) : pending ? (
              <>
                <Loader2 className="animate-spin" aria-hidden />
                {t("saveSlideDeckModal.saving")}
              </>
            ) : (
              <>
                <Save aria-hidden />
                {t("saveSlideDeckModal.save")}
              </>
            )}
          </Button>
          <Celebrate fire={fire} />
        </span>
      </div>
    </form>
  )
}
