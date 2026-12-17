import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { configs } from "@/configs"
import { Copy, Loader2 } from "@/components/icons"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"
import {
  useCloseExamSessionMutation,
  useCreateExamSessionMutation,
  useExamSessionByExamIdQuery,
  useGenerateCodeQuery,
} from "@/services/exam-session.service"
import type { ExamSessionByExamResponse } from "@/types/dtos/exam-session.dto"
import { CloseSessionDialog } from "./CloseSessionDialog"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  examId: string
  examTitle: string
}

type SessionState = "draft" | "active" | "closed"

const stateOf = (session: ExamSessionByExamResponse | null): SessionState =>
  session?.status === "ACTIVE" ? "active" : session?.status === "CLOSED" ? "closed" : "draft"

async function copyText(value: string, successMessage: string, errorMessage: string) {
  try {
    await navigator.clipboard.writeText(value)
    toast.success(successMessage)
  } catch {
    toast.error(errorMessage)
  }
}

/**
 * Share an exam with students. Ported from the old ShareExamModal. Three states:
 * - draft (no session): set a time limit, then "Nhận bài làm" publishes a new session.
 * - active: copy the invite code or the join link, or close the session (asks first).
 * - closed: the old code is shown greyed out; "Xuất bản lại" publishes a new session with a new code.
 */
export function ShareExamDialog({ open, onOpenChange, examId, examTitle }: Props) {
  const { t } = useTranslation()
  // Loaded with the page (like the old page), so the dialog opens with the right state.
  const { data, isLoading } = useExamSessionByExamIdQuery(examId)
  const session = data ?? null
  const state = stateOf(session)
  const subtitle =
    state === "active" ? t("shareExamModal.subtitleActive") : state === "closed" ? t("shareExamModal.subtitleClosed") : t("shareExamModal.subtitleDraft")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 p-6 sm:max-w-lg">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-xl leading-snug font-extrabold tracking-tight">{examTitle}</DialogTitle>
          <DialogDescription>{isLoading ? t("common.loading") : subtitle}</DialogDescription>
        </DialogHeader>
        {isLoading ? (
          <div className="grid place-items-center py-10" role="status" aria-label={t("common.loading")}>
            <Loader2 className="size-6 animate-spin text-muted-foreground" aria-hidden />
          </div>
        ) : (
          // Mounted only while the dialog is open, so the draft time limit resets on every open (like the old modal).
          <ShareExamBody examId={examId} session={session} state={state} onClose={() => onOpenChange(false)} />
        )}
      </DialogContent>
    </Dialog>
  )
}

function ShareExamBody({
  examId,
  session,
  state,
  onClose,
}: {
  examId: string
  session: ExamSessionByExamResponse | null
  state: SessionState
  onClose: () => void
}) {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const [timeLimitDraft, setTimeLimitDraft] = useState<string | null>(null)
  const [closeConfirmOpen, setCloseConfirmOpen] = useState(false)

  const isActive = state === "active"
  const isClosed = state === "closed"
  const sessionTimeLimit = session?.timeLimitMins != null ? String(session.timeLimitMins) : ""
  const timeLimit = timeLimitDraft ?? sessionTimeLimit

  const refreshSession = () => queryClient.invalidateQueries({ queryKey: ["exam-session-by-exam", examId] })

  const { mutate: createSession, isPending } = useCreateExamSessionMutation({
    onSuccess: () => void refreshSession(),
    onError: () => toast.error(t("examDetail.v2.publishFailed")),
  })

  const { mutate: closeSession, isPending: isClosing } = useCloseExamSessionMutation({
    onSuccess: () => {
      toast.success(t("shareExamModal.toastSessionClosed"))
      setCloseConfirmOpen(false)
      void refreshSession()
    },
    onError: () => toast.error(t("shareExamModal.toastSessionCloseFailed")),
  })

  // A new invite code is needed only to publish (draft) or publish again (closed).
  const { data: codeData } = useGenerateCodeQuery(!isActive)
  const publishInviteCode = codeData?.inviteCode ?? ""

  const displayInviteCode = session?.inviteCode ?? publishInviteCode
  // Build the join link ourselves, on the student app (the old app until Phase 5).
  // Do NOT use session.publicLink: the backend hard-codes "http://localhost:5173" in it
  // (backend/src/exam-sessions/exam-sessions.service.ts).
  const joinUrl = `${configs.studentAppUrl}/join/${displayInviteCode}`
  const canCopy = isActive && !!displayInviteCode

  const handlePublish = () => {
    if (!publishInviteCode) return
    createSession({
      examId,
      inviteCode: publishInviteCode,
      timeLimitMins: timeLimit ? parseInt(timeLimit, 10) : undefined,
      showAnswers: true,
    })
  }

  const statusBadge = isActive
    ? { variant: "ready" as const, label: t("shareExamModal.statusActive") }
    : isClosed
      ? { variant: "pending" as const, label: t("shareExamModal.statusClosed") }
      : { variant: "draft" as const, label: t("status.draft") }

  return (
    <>
      <div className="flex flex-col gap-2">
        <label htmlFor="share-time-limit" className="text-sm font-bold">
          {t("shareExamModal.timeLimitLabel")}
        </label>
        <Input
          id="share-time-limit"
          type="number"
          inputMode="numeric"
          min={1}
          placeholder={t("shareExamModal.timeLimitPlaceholder")}
          value={timeLimit}
          onChange={(e) => setTimeLimitDraft(e.target.value)}
          disabled={isActive}
        />
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-sm font-bold">{t("shareExamModal.inviteCodeLabel")}</span>
          <Badge variant={statusBadge.variant}>{statusBadge.label}</Badge>
        </div>
        <div className={cn("flex items-center gap-3 rounded-2xl py-2 pr-2 pl-5", isClosed ? "bg-muted" : "bg-accent")}>
          <span
            className={cn(
              "min-w-0 flex-1 truncate text-2xl font-extrabold tracking-[0.15em]",
              isClosed ? "text-muted-foreground" : "text-accent-foreground",
              !displayInviteCode && "text-base font-bold tracking-normal",
            )}
          >
            {displayInviteCode || t("shareExamModal.generatingCode")}
          </span>
          <Button
            variant="outline"
            size="sm"
            className="h-11"
            disabled={!canCopy}
            onClick={() => copyText(displayInviteCode, t("shareExamModal.toastInviteCodeCopied"), t("shareExamModal.toastCopyFailed"))}
          >
            <Copy aria-hidden />
            {t("shareExamModal.copy")}
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-bold">{t("shareExamModal.publicLinkLabel")}</span>
        <div className="flex items-center gap-3 rounded-2xl bg-muted/60 py-2 pr-2 pl-4 ring-1 ring-border/60">
          <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">{displayInviteCode ? joinUrl : t("shareExamModal.generatingLink")}</span>
          <Button
            variant="outline"
            size="sm"
            className="h-11"
            disabled={!canCopy}
            onClick={() => copyText(joinUrl, t("shareExamModal.toastLinkCopied"), t("shareExamModal.toastCopyFailed"))}
          >
            <Copy aria-hidden />
            {t("shareExamModal.copy")}
          </Button>
        </div>
      </div>

      <div className="mt-1 flex flex-col-reverse gap-3 sm:flex-row">
        {isActive ? (
          <>
            <Button variant="secondary" className="flex-1" onClick={onClose}>
              {t("shareExamModal.done")}
            </Button>
            <Button
              variant="outline"
              className="flex-1 border-destructive/30 text-destructive hover:bg-destructive-soft"
              disabled={isClosing}
              onClick={() => setCloseConfirmOpen(true)}
            >
              {t("shareExamModal.closeSession")}
            </Button>
          </>
        ) : (
          <Button className="w-full" disabled={isPending || !publishInviteCode} onClick={handlePublish}>
            {isPending && <Loader2 className="animate-spin" aria-hidden />}
            {isPending
              ? isClosed
                ? t("shareExamModal.republishing")
                : t("shareExamModal.publishing")
              : isClosed
                ? t("shareExamModal.republish")
                : t("shareExamModal.acceptSubmissions")}
          </Button>
        )}
      </div>

      <CloseSessionDialog
        open={closeConfirmOpen}
        onOpenChange={setCloseConfirmOpen}
        isClosing={isClosing}
        onConfirm={() => session?.id && closeSession(session.id)}
      />
    </>
  )
}
