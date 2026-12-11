import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { useForm, useWatch } from "react-hook-form";
import { toast, Modal, Button, Input } from "@heroui/react";
import {
  useSaveExamMutation,
  getSubjects,
  getChaptersBySubject,
  type SaveCompleteExamPayload,
} from "../../services/exam.service";
import type {
  QuestionFormField,
  ReviewLocationState,
} from "../../pages/Review/Review";
import InputField from "../common/InputField";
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
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [, setChapters] = useState<Chapter[]>([]);
  const [, setLoadingSubjects] = useState(false);
  const [, setLoadingChapters] = useState(false);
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
      .catch(() => setApiError(t("saveExamModal.subjectsLoadFailed")))
      .finally(() => setLoadingSubjects(false));
  }, [isOpen, needSubjectChapter, reset, t]);

  useEffect(() => {
    if (!selectedSubjectId || !needSubjectChapter) return;
    queueMicrotask(() => {
      setLoadingChapters(true);
      setChapters([]);
    });
    getChaptersBySubject(selectedSubjectId)
      .then(setChapters)
      .catch(() => setApiError(t("saveExamModal.chaptersLoadFailed")))
      .finally(() => setLoadingChapters(false));
  }, [selectedSubjectId, needSubjectChapter, t]);

  const saveExam = useSaveExamMutation({
    onSuccess: () => {
      toast.success(t("saveExamModal.saveSuccess"));
      navigate("/dashboard");
    },
    onError: (err) => {
      setApiError(err.message ?? t("saveExamModal.saveFailed"));
    },
  });

  const onSubmit = (values: ModalFormValues) => {
    setApiError(null);
    const payload: SaveCompleteExamPayload = {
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
                {t("saveExamModal.heading")}
              </Modal.Heading>
              <Modal.CloseTrigger />
            </Modal.Header>

            <form onSubmit={handleSubmit(onSubmit)}>
              <Modal.Body>
                <InputField
                  label={t("saveExamModal.titleLabel")}
                  required
                  containerClassName="gap-1.5 px-1 py-2"
                  labelClassName="font-['Inter',system-ui,sans-serif] text-[13px] font-medium text-slate-700"
                  errorMessage={
                    errors.title?.message ? t(errors.title.message) : undefined
                  }
                  inputComponent={
                    <Input
                      {...register("title", {
                        required: "validation.titleRequired",
                      })}
                      className={cn(
                        "w-full box-border font-['Inter',system-ui,sans-serif] text-[14px] px-3.5 py-2.5 rounded-[10px] border border-slate-200 bg-white text-slate-800 outline-none transition-colors shadow-none",
                        errors.title && "border-red-500",
                      )}
                      placeholder={t("saveExamModal.titlePlaceholder")}
                    />
                  }
                />

                {/* Subject & Chapter — only when not provided via navigation state */}
                {/* {needSubjectChapter && (
                  <>
                    <SelectField<ModalFormValues>
                      label="Subject"
                      containerClassName="gap-1.5 px-1"
                      labelClassName="font-['Inter',system-ui,sans-serif] text-[13px] font-medium text-slate-700"
                      errorMessage={errors.subjectId?.message}
                      control={control}
                      name="subjectId"
                      rules={{ required: "Subject is required" }}
                      className={cn(
                        "w-full box-border font-['Inter',system-ui,sans-serif] text-[14px] px-3.5 py-2.5 rounded-[10px] border border-slate-200 bg-white text-slate-800 outline-none transition-colors shadow-none  :focus-visible:border-red-500",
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
                      containerClassName="gap-1.5 px-1"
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
                )} */}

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
                  {t("common.cancel")}
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  isDisabled={saveExam.isPending}
                >
                  {saveExam.isPending
                    ? t("saveExamModal.saving")
                    : t("saveExamModal.heading")}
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
