import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { toast, Modal, Button, Input } from "@heroui/react";
import {
  useSaveExamMutation,
  getSubjects,
  getChaptersBySubject,
  type SaveCompleteExamPayload,
} from "../../services/exam.service";
import type { QuestionFormField, ReviewLocationState } from "./Review";
import InputField from "../../styles/components/common/InputField";
import SelectField from "../../styles/components/common/SelectField";
import { cn } from "@/utils/cn";

const OPTION_LABELS = ["A", "B", "C", "D"] as const;

interface Subject {
  id: string;
  name: string;
}

interface Chapter {
  id: string;
  name: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
  questions: QuestionFormField[];
  locationState: ReviewLocationState;
}

interface ModalFormValues {
  title: string;
  subjectId: string;
  chapterId: string;
}

const SaveExamModal: React.FC<Props> = ({
  isOpen,
  onClose,
  questions,
  locationState,
}) => {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const needSubjectChapter =
    !locationState.subjectId || !locationState.chapterId;

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<ModalFormValues>({
    defaultValues: {
      title: "",
      subjectId: locationState.subjectId ?? "",
      chapterId: locationState.chapterId ?? "",
    },
  });

  const selectedSubjectId = useWatch({ control, name: "subjectId" });

  useEffect(() => {
    if (!isOpen) {
      reset();
      queueMicrotask(() => setApiError(null));
      return;
    }
    if (!needSubjectChapter) return;
    queueMicrotask(() => setLoadingSubjects(true));
    getSubjects()
      .then(setSubjects)
      .catch(() => setApiError("Failed to load subjects."))
      .finally(() => setLoadingSubjects(false));
  }, [isOpen, needSubjectChapter, reset]);

  useEffect(() => {
    if (!selectedSubjectId || !needSubjectChapter) return;
    queueMicrotask(() => {
      setLoadingChapters(true);
      setChapters([]);
    });
    getChaptersBySubject(selectedSubjectId)
      .then(setChapters)
      .catch(() => setApiError("Failed to load chapters."))
      .finally(() => setLoadingChapters(false));
  }, [selectedSubjectId, needSubjectChapter]);

  const saveExam = useSaveExamMutation({
    onSuccess: () => {
      toast.success("Exam saved successfully!");
      navigate("/dashboard");
    },
    onError: (err) => {
      setApiError(err.message ?? "Failed to save exam. Please try again.");
    },
  });

  const onSubmit = (values: ModalFormValues) => {
    setApiError(null);
    const payload: SaveCompleteExamPayload = {
      subjectId: values.subjectId,
      chapterId: values.chapterId,
      title: values.title,
      totalQuestions: questions.length,
      difficultyEasy: questions.filter((q) => q.difficulty === "Easy").length,
      difficultyMedium: questions.filter((q) => q.difficulty === "Medium")
        .length,
      difficultyHard: questions.filter((q) => q.difficulty === "Hard").length,
      questions: questions.map((q) => ({
        question: q.text,
        optionA: q.options[0]?.text ?? "",
        optionB: q.options[1]?.text ?? "",
        optionC: q.options[2]?.text ?? "",
        optionD: q.options[3]?.text ?? "",
        correctAnswer: OPTION_LABELS[q.correctIndex] ?? "A",
        difficulty: q.difficulty.toUpperCase(),
        explanation: q.explanation,
      })),
    };
    saveExam.mutate(payload);
  };

  console.log({ subjects });

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Modal.Backdrop variant="blur" isDismissable={!saveExam.isPending}>
        <Modal.Container size="lg">
          <Modal.Dialog aria-labelledby="save-exam-heading" className="gap-2">
            <Modal.Header>
              <Modal.Heading id="save-exam-heading" className="text-xl">
                Save Exam
              </Modal.Heading>
              <Modal.CloseTrigger />
            </Modal.Header>

            <form onSubmit={handleSubmit(onSubmit)}>
              <Modal.Body>
                <InputField
                  label="Exam title"
                  required
                  containerClassName="flex flex-col gap-1.5"
                  labelClassName="font-['Inter',system-ui,sans-serif] text-[13px] font-medium text-slate-700"
                  errorMessage={errors.title?.message}
                  inputComponent={
                    <Input
                      {...register("title", { required: "Title is required" })}
                      className={cn(
                        "w-full box-border font-['Inter',system-ui,sans-serif] text-[14px] px-3.5 py-2.5 rounded-[10px] border border-slate-200 bg-white text-slate-800 outline-none transition-colors focus-visible:border-[#0162DD] data-[focus-visible=true]:border-[#0162DD] shadow-none",
                        errors.title && "border-red-500",
                      )}
                      placeholder="e.g. Chapter 3 Mid-term Quiz"
                      autoFocus
                    />
                  }
                />

                {/* Subject & Chapter — only when not provided via navigation state */}
                {needSubjectChapter && (
                  <>
                    <SelectField<ModalFormValues>
                      label="Subject"
                      required
                      containerClassName="flex flex-col gap-1.5"
                      labelClassName="font-['Inter',system-ui,sans-serif] text-[13px] font-medium text-slate-700"
                      errorMessage={errors.subjectId?.message}
                      control={control}
                      name="subjectId"
                      rules={{ required: "Subject is required" }}
                      className={cn(
                        "w-full box-border font-['Inter',system-ui,sans-serif] text-[14px] px-3.5 py-2.5 rounded-[10px] border border-slate-200 bg-white text-slate-800 outline-none transition-colors shadow-none",
                        errors.subjectId && "border-red-500",
                      )}
                      isDisabled={loadingSubjects}
                      placeholder={
                        loadingSubjects ? "Loading…" : "Select subject"
                      }
                      items={subjects.map((s) => ({
                        key: s.id,
                        label: s.name,
                      }))}
                    />

                    <SelectField<ModalFormValues>
                      label="Chapter"
                      required
                      containerClassName="flex flex-col gap-1.5"
                      labelClassName="font-['Inter',system-ui,sans-serif] text-[13px] font-medium text-slate-700"
                      errorMessage={errors.chapterId?.message}
                      control={control}
                      name="chapterId"
                      rules={{ required: "Chapter is required" }}
                      className={cn(
                        "w-full box-border font-['Inter',system-ui,sans-serif] text-[14px] px-3.5 py-2.5 rounded-[10px] border border-slate-200 bg-white text-slate-800 outline-none transition-colors shadow-none",
                        errors.chapterId && "border-red-500",
                      )}
                      isDisabled={!selectedSubjectId || loadingChapters}
                      placeholder={
                        !selectedSubjectId
                          ? "Select subject first"
                          : loadingChapters
                            ? "Loading…"
                            : "Select chapter"
                      }
                      items={chapters.map((c) => ({
                        key: c.id,
                        label: c.name,
                      }))}
                    />
                  </>
                )}

                {apiError && (
                  <p className="m-0 font-['Inter',system-ui,sans-serif] text-[13px] text-red-500 bg-red-50 px-3.5 py-2.5 rounded-lg border border-red-300">
                    {apiError}
                  </p>
                )}
              </Modal.Body>

              <Modal.Footer>
                <Button
                  type="button"
                  variant="ghost"
                  onPress={onClose}
                  isDisabled={saveExam.isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  isDisabled={saveExam.isPending}
                >
                  {saveExam.isPending ? "Saving…" : "Save Exam"}
                </Button>
              </Modal.Footer>
            </form>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
};

export default SaveExamModal;
