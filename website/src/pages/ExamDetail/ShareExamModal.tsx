import { useEffect, useMemo, useState } from "react";
import { Copy } from "lucide-react";
import { Button, Modal, Switch, toast } from "@heroui/react";
import { getSubjects } from "../../services/exam.service";
import {
  buildInviteCode,
  buildJoinUrl,
} from "../../utils/shareExam.utils";

interface ShareExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  examId: string;
  examTitle: string;
  subjectId?: string | null;
}

const CopyIcon = () => <Copy className="size-3.5 shrink-0" strokeWidth={2} />;

async function copyText(label: string, value: string) {
  try {
    await navigator.clipboard.writeText(value);
    toast.success(`${label} copied to clipboard`);
  } catch {
    toast.danger("Could not copy to clipboard");
  }
}

export const ShareExamModal = ({
  isOpen,
  onClose,
  examId,
  examTitle,
  subjectId,
}: ShareExamModalProps) => {
  const [acceptSubmissions, setAcceptSubmissions] = useState(true);
  const [subjectName, setSubjectName] = useState<string | null>(null);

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

  const inviteCode = useMemo(
    () => buildInviteCode(examId, subjectName),
    [examId, subjectName],
  );
  const joinUrl = useMemo(() => buildJoinUrl(inviteCode), [inviteCode]);

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Modal.Backdrop variant="opaque" className="bg-black/40">
        {/* Override sm:w-fit so the container fills full width for bottom-sheet behaviour */}
        <Modal.Container
          placement="bottom"
          className="p-0 sm:p-0 w-full sm:w-full"
        >
          <Modal.Dialog
            aria-labelledby="share-exam-heading"
            className="w-full max-w-lg mx-auto rounded-t-2xl rounded-b-none border-0 shadow-[0_-8px_40px_rgba(0,0,0,0.12)] gap-0 pb-8"
          >
            {/* Drag handle */}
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
                    Share the invite code or link with your students
                  </p>
                </div>
                <Modal.CloseTrigger className="shrink-0 mt-0.5 rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600" />
              </div>
            </Modal.Header>

            <Modal.Body className="px-6 flex flex-col gap-4 pt-2">
              {/* Invite code row */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-500">
                    Invite code
                  </span>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${
                      acceptSubmissions
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    <span
                      className={`size-1.5 rounded-full ${
                        acceptSubmissions ? "bg-emerald-500" : "bg-gray-400"
                      }`}
                    />
                    {acceptSubmissions ? "Open" : "Closed"}
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-blue-50/80 border border-blue-100 px-4 py-3.5">
                  <span className="flex-1 text-xl font-bold tracking-wide text-blue-600">
                    {inviteCode}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="shrink-0 h-9 px-3 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm font-medium gap-1.5"
                    onPress={() => copyText("Invite code", inviteCode)}
                  >
                    <CopyIcon />
                    Copy
                  </Button>
                </div>
              </div>

              {/* Public link row */}
              <div>
                <span className="block text-xs font-medium text-gray-500 mb-2">
                  Public link
                </span>
                <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-3 py-2.5">
                  <span className="flex-1 text-sm text-gray-600 truncate min-w-0">
                    {joinUrl}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="shrink-0 h-9 px-3 rounded-lg border border-gray-200 bg-white text-gray-800 text-sm font-medium gap-1.5"
                    onPress={() => copyText("Link", joinUrl)}
                  >
                    <CopyIcon />
                    Copy
                  </Button>
                </div>
              </div>

              {/* Accept submissions */}
              <div className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 bg-white px-4 py-3.5">
                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    Accept submissions
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                    Toggle off to stop students from joining or submitting
                  </p>
                </div>
                <Switch
                  isSelected={acceptSubmissions}
                  onChange={setAcceptSubmissions}
                  aria-label="Accept submissions"
                >
                  <Switch.Control>
                    <Switch.Thumb />
                  </Switch.Control>
                </Switch>
              </div>
            </Modal.Body>

            <Modal.Footer className="px-6 pt-4 border-t-0">
              <Button
                slot="close"
                className="w-full h-11 rounded-xl bg-blue-600 text-white text-sm font-semibold shadow-[0_2px_8px_rgba(37,99,235,0.25)] hover:bg-blue-700 active:scale-[0.98] transition-all"
              >
                Done
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
};
