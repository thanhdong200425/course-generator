import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Copy } from "lucide-react";
import { Button, Modal, toast } from "@heroui/react";
import { getSubjects } from "../../services/exam.service";
import {
  useCreateExamSessionMutation,
  useGenerateCodeQuery,
} from "../../services/exam-session.service";
import { configs } from "@/configs";

interface ShareExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  examId: string;
  examTitle: string;
  subjectId?: string | null;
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
  subjectId,
}: ShareExamModalProps) => {
  const { t } = useTranslation();
  const [, setSubjectName] = useState<string | null>(null);
  const [timeLimit, setTimeLimit] = useState<string>(""); // minutes as string for input
  const [generatedInviteCode, setGeneratedInviteCode] = useState<string>("");

  const {
    mutate: createSession,
    data: sessionData,
    isPending,
  } = useCreateExamSessionMutation();
  const { data: codeData } = useGenerateCodeQuery(
    isOpen && !sessionData && !generatedInviteCode,
  );
  const baseUrl = configs.frontendUrl;

  useEffect(() => {
    if (!subjectId) return;

    let cancelled = false;
    getSubjects()
      .then((subjects: { id: string; name: string }[]) => {
        if (cancelled) return;
        const match = subjects.find((s) => s.id === subjectId);
        setSubjectName(match?.name ?? null);
      })
      .catch(() => {
        if (!cancelled) setSubjectName(null);
      });

    return () => {
      cancelled = true;
    };
  }, [subjectId]);

  useEffect(() => {
    if (codeData?.inviteCode) {
      setGeneratedInviteCode(codeData.inviteCode);
    }
  }, [codeData]);

  const handlePublish = () => {
    createSession({
      examId,
      inviteCode: generatedInviteCode,
      timeLimitMins: timeLimit ? parseInt(timeLimit, 10) : undefined,
      showAnswers: true, // Always show answers
    });
  };

  const inviteCode = sessionData?.inviteCode || generatedInviteCode;
  const joinUrl =
    sessionData?.publicLink || `${baseUrl}/join/${generatedInviteCode}`;

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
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
                    {sessionData
                      ? t("shareExamModal.subtitleActive")
                      : t("shareExamModal.subtitleDraft")}
                  </p>
                </div>
                <Modal.CloseTrigger className="shrink-0 mt-0.5 rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600" />
              </div>
            </Modal.Header>

            <Modal.Body className="px-6 flex flex-col gap-4 pt-2">
              {/* FR-02: Time limit */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">
                  {t("shareExamModal.timeLimitLabel")}
                </label>
                <input
                  type="number"
                  placeholder={t("shareExamModal.timeLimitPlaceholder")}
                  value={timeLimit}
                  onChange={(e) => setTimeLimit(e.target.value)}
                  disabled={!!sessionData}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-50 disabled:text-gray-500"
                />
              </div>

              {/* Invite code row */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-500">
                    {t("shareExamModal.inviteCodeLabel")}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${sessionData ? "bg-emerald-50 text-emerald-600" : "bg-gray-50 text-gray-600"}`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${sessionData ? "bg-emerald-500" : "bg-gray-400"}`}
                    />
                    {sessionData
                      ? t("shareExamModal.statusActive")
                      : t("status.draft")}
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-blue-50/80 border border-blue-100 px-4 py-3.5">
                  <span className="flex-1 text-xl font-bold tracking-wide text-blue-600">
                    {inviteCode || t("shareExamModal.generatingCode")}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="shrink-0 h-9 px-3 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm font-medium gap-1.5"
                    onPress={() =>
                      copyText(
                        inviteCode!,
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

              {/* Public link row */}
              <div>
                <span className="block text-xs font-medium text-gray-500 mb-2">
                  {t("shareExamModal.publicLinkLabel")}
                </span>
                <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5">
                  <span className="flex-1 text-sm text-gray-600 truncate min-w-0">
                    {generatedInviteCode
                      ? joinUrl
                      : t("shareExamModal.generatingLink")}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="shrink-0 h-9 px-3 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm font-medium gap-1.5"
                    onPress={() =>
                      copyText(
                        joinUrl!,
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
              {!sessionData ? (
                <Button
                  onPress={handlePublish}
                  isDisabled={isPending}
                  className="w-full h-11 rounded-xl bg-blue-600 text-white text-sm font-semibold shadow-[0_2px_8px_rgba(37,99,235,0.25)] hover:bg-blue-700 active:scale-[0.98] transition-all"
                >
                  {isPending
                    ? t("shareExamModal.publishing")
                    : t("shareExamModal.acceptSubmissions")}
                </Button>
              ) : (
                <Button
                  className="w-full h-11 rounded-xl bg-gray-100 text-gray-800 text-sm font-semibold hover:bg-gray-200 active:scale-[0.98] transition-all"
                  onPress={onClose}
                >
                  {t("shareExamModal.done")}
                </Button>
              )}
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
};
