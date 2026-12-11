import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Copy } from "lucide-react";
import { Button, Modal, toast } from "@heroui/react";
import {
  useCloseExamSessionMutation,
  useCreateExamSessionMutation,
  useGenerateCodeQuery,
} from "../../services/exam-session.service";
import type { ExamSessionByExamResponse } from "../../types/dtos/exam-session.dto";
import { configs } from "@/configs";

interface ShareExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  examId: string;
  examTitle: string;
  examSession: ExamSessionByExamResponse | null;
  onSessionChanged: () => void;
}

const CopyIcon = () => <Copy className="size-3.5 shrink-0" strokeWidth={2} />;

async function copyText(
  value: string,
  successMessage: string,
  errorMessage: string,
) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(successMessage);
  } catch {
    toast.danger(errorMessage);
  }
}

export const ShareExamModal = ({
  isOpen,
  onClose,
  examId,
  examTitle,
  examSession,
  onSessionChanged,
}: ShareExamModalProps) => {
  const { t } = useTranslation();
  const sessionTimeLimit =
    examSession?.timeLimitMins != null ? String(examSession.timeLimitMins) : "";
  const [timeLimitDraft, setTimeLimitDraft] = useState<string | null>(null);
  const [closeConfirmOpen, setCloseConfirmOpen] = useState(false);
  const timeLimit = timeLimitDraft ?? sessionTimeLimit;

  const isActive = examSession?.status === "ACTIVE";
  const isClosed = examSession?.status === "CLOSED";
  const isDraft = !examSession;
  const canCopy = isActive;

  const { mutate: createSession, isPending } = useCreateExamSessionMutation({
    onSuccess: () => {
      onSessionChanged();
    },
  });

  const { mutate: closeSession, isPending: isClosing } =
    useCloseExamSessionMutation({
      onSuccess: () => {
        toast.success(t("shareExamModal.toastSessionClosed"));
        setCloseConfirmOpen(false);
        onSessionChanged();
      },
      onError: () => {
        toast.danger(t("shareExamModal.toastSessionCloseFailed"));
      },
    });

  const shouldGenerateCode = isOpen && (isDraft || isClosed);
  const { data: codeData } = useGenerateCodeQuery(shouldGenerateCode);
  const publishInviteCode = codeData?.inviteCode ?? "";
  const baseUrl = configs.frontendUrl;

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setTimeLimitDraft(null);
      setCloseConfirmOpen(false);
      onClose();
    }
  };

  const handlePublish = () => {
    if (!publishInviteCode) return;

    createSession({
      examId,
      inviteCode: publishInviteCode,
      timeLimitMins: timeLimit ? parseInt(timeLimit, 10) : undefined,
      showAnswers: true,
    });
  };

  const handleConfirmClose = () => {
    if (!examSession?.id) return;
    closeSession(examSession.id);
  };

  const displayInviteCode =
    examSession?.inviteCode ?? publishInviteCode;
  const displayJoinUrl =
    examSession?.publicLink ?? `${baseUrl}/join/${publishInviteCode}`;

  const statusBadge = isActive
    ? {
        label: t("shareExamModal.statusActive"),
        dotClass: "bg-emerald-500",
        badgeClass: "bg-emerald-50 text-emerald-600",
      }
    : isClosed
      ? {
          label: t("shareExamModal.statusClosed"),
          dotClass: "bg-amber-500",
          badgeClass: "bg-amber-50 text-amber-700",
        }
      : {
          label: t("status.draft"),
          dotClass: "bg-gray-400",
          badgeClass: "bg-gray-50 text-gray-600",
        };

  const subtitle = isActive
    ? t("shareExamModal.subtitleActive")
    : isClosed
      ? t("shareExamModal.subtitleClosed")
      : t("shareExamModal.subtitleDraft");

  return (
    <>
    <Modal
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
    >
      <Modal.Backdrop variant="opaque" className="bg-black/40">
        <Modal.Container placement="center" className="p-4 w-full">
          <Modal.Dialog
            aria-labelledby="share-exam-heading"
            className="w-full max-w-lg mx-auto rounded-2xl border-0 shadow-lg gap-0 pb-6"
          >
            <div className="flex justify-center pt-3 pb-1 shrink-0">
              <span className="w-10 h-1 rounded-full bg-gray-200" aria-hidden />
            </div>

            <Modal.Header className="flex flex-col items-start gap-1 px-6 pt-3 pb-4 border-b-0">
              <div className="flex w-full items-start justify-between gap-3">
                <div>
                  <Modal.Heading
                    id="share-exam-heading"
                    className="text-lg font-bold text-gray-900 leading-snug"
                  >
                    {examTitle}
                  </Modal.Heading>
                  <p className="text-sm text-gray-500 font-normal mt-0.5">
                    {subtitle}
                  </p>
                </div>
                <Modal.CloseTrigger className="shrink-0 mt-0.5 rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600" />
              </div>
            </Modal.Header>

            <Modal.Body className="px-6 flex flex-col gap-4 pt-2">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">
                  {t("shareExamModal.timeLimitLabel")}
                </label>
                <input
                  type="number"
                  placeholder={t("shareExamModal.timeLimitPlaceholder")}
                  value={timeLimit}
                  onChange={(e) => setTimeLimitDraft(e.target.value)}
                  disabled={isActive}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-500">
                    {t("shareExamModal.inviteCodeLabel")}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${statusBadge.badgeClass}`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${statusBadge.dotClass}`}
                    />
                    {statusBadge.label}
                  </span>
                </div>
                <div
                  className={`flex items-center gap-2 rounded-xl border px-4 py-3.5 ${isClosed ? "bg-gray-50 border-gray-200" : "bg-blue-50/80 border-blue-100"}`}
                >
                  <span
                    className={`flex-1 text-xl font-bold tracking-wide ${isClosed ? "text-gray-500" : "text-blue-600"}`}
                  >
                    {displayInviteCode || t("shareExamModal.generatingCode")}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    isDisabled={!canCopy || !displayInviteCode}
                    className="shrink-0 h-9 px-3 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm font-medium gap-1.5"
                    onPress={() =>
                      copyText(
                        displayInviteCode,
                        t("shareExamModal.toastInviteCodeCopied"),
                        t("shareExamModal.toastCopyFailed"),
                      )
                    }
                  >
                    <CopyIcon />
                    {t("shareExamModal.copy")}
                  </Button>
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-gray-500 mb-2">
                  {t("shareExamModal.publicLinkLabel")}
                </span>
                <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5">
                  <span className="flex-1 text-sm text-gray-600 truncate min-w-0">
                    {displayInviteCode
                      ? displayJoinUrl
                      : t("shareExamModal.generatingLink")}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    isDisabled={!canCopy || !displayInviteCode}
                    className="shrink-0 h-9 px-3 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm font-medium gap-1.5"
                    onPress={() =>
                      copyText(
                        displayJoinUrl,
                        t("shareExamModal.toastLinkCopied"),
                        t("shareExamModal.toastCopyFailed"),
                      )
                    }
                  >
                    <CopyIcon />
                    {t("shareExamModal.copy")}
                  </Button>
                </div>
              </div>
            </Modal.Body>

            <Modal.Footer className="px-6 pt-4 border-t-0">
              {isActive ? (
                <div className="flex w-full gap-3">
                  <Button
                    className="flex-1 h-11 rounded-xl bg-gray-100 text-gray-800 text-sm font-semibold hover:bg-gray-200 active:scale-[0.98] transition-all"
                    onPress={onClose}
                  >
                    {t("shareExamModal.done")}
                  </Button>
                  <Button
                    className="flex-1 h-11 rounded-xl bg-red-50 text-red-700 text-sm font-semibold border border-red-200 hover:bg-red-100 active:scale-[0.98] transition-all"
                    onPress={() => setCloseConfirmOpen(true)}
                    isDisabled={isClosing}
                  >
                    {t("shareExamModal.closeSession")}
                  </Button>
                </div>
              ) : (
                <Button
                  onPress={handlePublish}
                  isDisabled={isPending || !publishInviteCode}
                  className="w-full h-11 rounded-xl bg-blue-600 text-white text-sm font-semibold shadow-[0_2px_8px_rgba(37,99,235,0.25)] hover:bg-blue-700 active:scale-[0.98] transition-all"
                >
                  {isPending
                    ? isClosed
                      ? t("shareExamModal.republishing")
                      : t("shareExamModal.publishing")
                    : isClosed
                      ? t("shareExamModal.republish")
                      : t("shareExamModal.acceptSubmissions")}
                </Button>
              )}
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>

    <Modal
      isOpen={closeConfirmOpen}
      onOpenChange={(open) => {
        if (!open && !isClosing) setCloseConfirmOpen(false);
      }}
    >
      <Modal.Backdrop variant="opaque" className="bg-black/40">
        <Modal.Container placement="center" className="p-4 w-full">
          <Modal.Dialog
            aria-labelledby="close-session-heading"
            className="w-full max-w-md mx-auto rounded-2xl border-0 shadow-lg gap-0 pb-6"
          >
            <Modal.Header className="flex flex-col items-start gap-1 px-6 pt-6 pb-2 border-b-0">
              <Modal.Heading
                id="close-session-heading"
                className="text-lg font-bold text-gray-900"
              >
                {t("shareExamModal.closeConfirm.title")}
              </Modal.Heading>
              <p className="text-sm text-gray-500 font-normal">
                {t("shareExamModal.closeConfirm.description")}
              </p>
            </Modal.Header>
            <Modal.Footer className="px-6 pt-4 border-t-0 flex gap-3 justify-end">
              <Button
                variant="secondary"
                className="h-10 px-4 rounded-xl text-sm font-medium"
                onPress={() => setCloseConfirmOpen(false)}
                isDisabled={isClosing}
              >
                {t("shareExamModal.closeConfirm.cancel")}
              </Button>
              <Button
                className="h-10 px-4 rounded-xl bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
                onPress={handleConfirmClose}
                isDisabled={isClosing}
              >
                {isClosing
                  ? t("shareExamModal.closingSession")
                  : t("shareExamModal.closeConfirm.confirm")}
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
    </>
  );
};
