import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useForm, useFieldArray } from "react-hook-form";
import { useQueryClient } from "@tanstack/react-query";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Dropdown, Separator, Skeleton, toast } from "@heroui/react";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { DifficultyBar } from "../../components/DifficultyBar";
import { QuestionCard, QuestionCardSkeleton } from "../../components/QuestionCard";
import SortableQuestionCard from "@/components/SortableQuestionCard";
import type {
  ReviewFormValues,
  QuestionFormField,
} from "@/components/SortableOptionRow";
import {
  useExamByIdQuery,
  useUpdateExamMutation,
  useUpdateQuestionMutation,
  useCreateQuestionMutation,
  useCreateExamQuestionMutation,
  useDeleteExamQuestionMutation,
  useReorderExamQuestionsMutation,
} from "../../services/exam.service";
import type {
  DifficultyLevel,
  Exam,
  Question,
} from "../../types/models/exam.model";
import { thumbColorFromName } from "../../helpers/thumb";
import { formatRelativeDate } from "../../helpers/date";
import { BackIcon, EditIcon, ShareIcon } from "./icons";
import { ShareExamModal } from "./ShareExamModal";
import { useExamSessionByExamIdQuery } from "../../services/exam-session.service";

type DifficultyFilter = "all" | "easy" | "medium" | "hard";
type DifficultySort = "asc" | "desc" | null;

const DIFFICULTY_RANK: Record<string, number> = { EASY: 0, MEDIUM: 1, HARD: 2 };

const sortItemCls =
  "px-3 py-2 rounded-lg cursor-pointer flex items-center justify-between gap-2 text-[13px] font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50";

const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

/** Form question shape: the Review shape plus hidden ids for the save diff. */
type EditFormQuestion = QuestionFormField & {
  itemId: string | null;
  questionId: string | null;
};

/** Shape sent to the questions API (PATCH/POST). */
interface QuestionBody {
  question: string;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: string;
  difficulty: DifficultyLevel;
  explanation?: string;
}

const toFormDifficulty = (d: DifficultyLevel): QuestionFormField["difficulty"] =>
  d === "EASY" ? "Easy" : d === "HARD" ? "Hard" : "Medium";

const toModelDifficulty = (
  d: QuestionFormField["difficulty"],
): DifficultyLevel => (d === "Easy" ? "EASY" : d === "Hard" ? "HARD" : "MEDIUM");

/** Build react-hook-form questions (with id metadata) from an exam. */
const buildFormQuestions = (exam: Exam): EditFormQuestion[] =>
  (exam.examItems ?? [])
    .slice()
    .sort((a, b) => a.orderIndex - b.orderIndex)
    .map((it) => {
      const q = it.question;
      const opts = [q.optionA, q.optionB, q.optionC, q.optionD];
      let correctIndex = OPTION_LETTERS.indexOf(
        (q.correctAnswer ?? "").trim().toUpperCase() as (typeof OPTION_LETTERS)[number],
      );
      if (correctIndex < 0) {
        const byText = opts.findIndex((o) => o === q.correctAnswer);
        correctIndex = byText >= 0 ? byText : 0;
      }
      return {
        itemId: it.id,
        questionId: q.id,
        text: q.name,
        difficulty: toFormDifficulty(q.difficulty),
        explanation: q.explanation ?? "",
        correctIndex,
        options: opts.map((text) => ({ text })),
      };
    });

/** Convert a form question's content into the API question body. */
const toQuestionBody = (q: QuestionFormField): QuestionBody => {
  const opts = [0, 1, 2, 3].map((k) => q.options[k]?.text ?? "");
  return {
    question: q.text,
    optionA: opts[0],
    optionB: opts[1],
    optionC: opts[2],
    optionD: opts[3],
    correctAnswer: OPTION_LETTERS[q.correctIndex] ?? "A",
    difficulty: toModelDifficulty(q.difficulty),
    explanation: q.explanation || undefined,
  };
};

/** Whether a question body differs from the original question. */
const isQuestionChanged = (q: Question, body: QuestionBody): boolean =>
  q.name !== body.question ||
  q.optionA !== body.optionA ||
  q.optionB !== body.optionB ||
  q.optionC !== body.optionC ||
  q.optionD !== body.optionD ||
  q.correctAnswer !== body.correctAnswer ||
  q.difficulty !== body.difficulty ||
  (q.explanation ?? "") !== (body.explanation ?? "");

const blankFormQuestion = (): EditFormQuestion => ({
  itemId: null,
  questionId: null,
  text: "",
  difficulty: "Medium",
  explanation: "",
  correctIndex: 0,
  options: [{ text: "" }, { text: "" }, { text: "" }, { text: "" }],
});

const ExamDetail = () => {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [diffFilter, setDiffFilter] = useState<DifficultyFilter>("all");
  const [diffSort, setDiffSort] = useState<DifficultySort>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editTitle, setEditTitle] = useState("");

  const { control, register, watch, setValue, reset, getValues } =
    useForm<ReviewFormValues>({ defaultValues: { questions: [] } });
  const { fields, move, append, remove } = useFieldArray({
    control,
    name: "questions",
    keyName: "rhfId",
  });
  const questionSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const queryClient = useQueryClient();
  const { data: exam, isLoading, isError, error } = useExamByIdQuery(id!);
  const { data: examSession } = useExamSessionByExamIdQuery(id ?? "");

  const updateExam = useUpdateExamMutation();
  const updateQuestion = useUpdateQuestionMutation();
  const createQuestion = useCreateQuestionMutation();
  const createExamQuestion = useCreateExamQuestionMutation();
  const deleteExamQuestion = useDeleteExamQuestionMutation();
  const reorderExamQuestions = useReorderExamQuestionsMutation();

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col gap-6 pb-12">
          <div className="flex items-center gap-2">
            <Skeleton className="h-4 w-32 rounded" />
            <span className="text-gray-200">/</span>
            <Skeleton className="h-4 w-48 rounded" />
          </div>
          <Skeleton className="h-52 w-full rounded-2xl" />
          <div className="flex items-center justify-between">
            <Skeleton className="h-9 w-64 rounded-lg" />
            <div className="flex gap-2">
              <Skeleton className="h-8 w-14 rounded-lg" />
              <Skeleton className="h-8 w-18 rounded-lg" />
            </div>
          </div>
          {Array.from({ length: 4 }).map((_, i) => (
            <QuestionCardSkeleton key={i} />
          ))}
        </div>
      </DashboardLayout>
    );
  }

  if (isError || !exam) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center gap-4 py-20 text-center">
          <p className="text-gray-400 text-sm">
            {isError
              ? t("examDetail.loadFailed", {
                  error: error?.message ?? t("examDetail.unknownError"),
                })
              : t("examDetail.notFound")}
          </p>
          <button
            onClick={() => navigate("/generated-exams")}
            className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
          >
            <BackIcon />
            {t("examDetail.backToExams")}
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const questions = exam.examItems?.map((item) => item.question) ?? [];
  const thumbColor = thumbColorFromName(exam.subjectId ?? "");
  const total = questions.length || exam.totalQuestions;

  const easyCt = questions.filter((q) => q.difficulty === "EASY").length;
  const medCt = questions.filter((q) => q.difficulty === "MEDIUM").length;
  const hardCt = questions.filter((q) => q.difficulty === "HARD").length;

  const filteredQuestions =
    diffFilter === "all"
      ? questions
      : questions.filter((q) => q.difficulty.toLowerCase() === diffFilter);

  const sortedQuestions = diffSort
    ? [...filteredQuestions].sort((a, b) => {
        const delta =
          (DIFFICULTY_RANK[a.difficulty] ?? 0) -
          (DIFFICULTY_RANK[b.difficulty] ?? 0);
        return diffSort === "asc" ? delta : -delta;
      })
    : filteredQuestions;

  const diffCount: Record<DifficultyFilter, number> = {
    all: total,
    easy: easyCt,
    medium: medCt,
    hard: hardCt,
  };

  const handleExport = async (format: "pdf" | "docx") => {
    if (isExporting) return;
    setIsExporting(true);
    try {
      if (format === "docx") {
        const { exportExamModelToDocx } = await import(
          "../../utils/exportUtils"
        );
        await exportExamModelToDocx(exam);
      } else {
        const { exportExamCardsToPdf } = await import(
          "../../utils/exportUtils"
        );
        const header = document.getElementById("exam-export-header");
        const cards = Array.from(
          document.querySelectorAll<HTMLElement>(".exam-export-card"),
        );
        await exportExamCardsToPdf(exam, header, cards);
      }
    } catch (err) {
      console.error(`Export to ${format} failed:`, err);
      toast.danger(t("examDetail.toast.exportFailed"), {
        description: t("examDetail.toast.tryAgainLater"),
      });
    } finally {
      setIsExporting(false);
    }
  };

  const canAddQuestion = !!exam.chapterId;

  const enterEdit = () => {
    setEditTitle(exam.title);
    reset({ questions: buildFormQuestions(exam) as QuestionFormField[] });
    setIsEditing(true);
  };

  const cancelEdit = () => {
    if (isSaving) return;
    setIsEditing(false);
  };

  const handleQuestionDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const fromIndex = fields.findIndex((f) => f.rhfId === active.id);
    const toIndex = fields.findIndex((f) => f.rhfId === over.id);
    if (fromIndex !== -1 && toIndex !== -1) move(fromIndex, toIndex);
  };

  const handleSaveEdit = async () => {
    if (isSaving) return;

    // Content (edited values) and id-metadata (order-correct) by index.
    const content = getValues("questions");
    const meta = fields as unknown as EditFormQuestion[];

    const invalid = content.some(
      (q) =>
        !q.text.trim() || [0, 1, 2, 3].some((k) => !q.options[k]?.text.trim()),
    );
    if (invalid) {
      toast.danger(t("examDetail.toast.cannotSave"), {
        description: t("examDetail.toast.questionRequirements"),
      });
      return;
    }

    setIsSaving(true);
    try {
      const original = exam.examItems ?? [];
      const originalById = new Map(original.map((it) => [it.id, it]));

      // 1. Delete removed links.
      const keptItemIds = new Set(
        meta.map((m) => m.itemId).filter(Boolean) as string[],
      );
      for (const it of original) {
        if (!keptItemIds.has(it.id)) {
          await deleteExamQuestion.mutateAsync(it.id);
        }
      }

      // 2. Walk the edited list in order: create new, patch changed existing.
      const orderedItemIds: string[] = [];
      for (let i = 0; i < content.length; i++) {
        const body = toQuestionBody(content[i]);
        const m = meta[i];
        if (!m?.itemId) {
          const created = await createQuestion.mutateAsync({
            chapterId: exam.chapterId as string,
            ...body,
          });
          const link = await createExamQuestion.mutateAsync({
            examId: exam.id,
            questionId: created.id,
            orderIndex: orderedItemIds.length,
          });
          orderedItemIds.push(link.id);
        } else {
          const orig = originalById.get(m.itemId);
          if (orig && m.questionId && isQuestionChanged(orig.question, body)) {
            await updateQuestion.mutateAsync({ id: m.questionId, body });
          }
          orderedItemIds.push(m.itemId);
        }
      }

      // 3. Persist order if it changed.
      const originalOrder = original
        .slice()
        .sort((a, b) => a.orderIndex - b.orderIndex)
        .map((it) => it.id);
      const orderChanged =
        orderedItemIds.length !== originalOrder.length ||
        orderedItemIds.some((oid, i) => oid !== originalOrder[i]);
      if (orderedItemIds.length > 0 && orderChanged) {
        await reorderExamQuestions.mutateAsync({
          examId: exam.id,
          orderedItemIds,
        });
      }

      // 4. Update exam metadata (title + recomputed difficulty counts).
      const easy = content.filter((q) => q.difficulty === "Easy").length;
      const medium = content.filter((q) => q.difficulty === "Medium").length;
      const hard = content.filter((q) => q.difficulty === "Hard").length;
      const nextTitle = editTitle.trim() || exam.title;
      const metaChanged =
        nextTitle !== exam.title ||
        content.length !== exam.totalQuestions ||
        easy !== exam.difficultyEasy ||
        medium !== exam.difficultyMedium ||
        hard !== exam.difficultyHard;
      if (metaChanged) {
        await updateExam.mutateAsync({
          id: exam.id,
          body: {
            title: nextTitle,
            totalQuestions: content.length,
            difficultyEasy: easy,
            difficultyMedium: medium,
            difficultyHard: hard,
          },
        });
      }

      await queryClient.invalidateQueries({ queryKey: ["exam", id] });
      await queryClient.invalidateQueries({ queryKey: ["exams"] });
      toast.success(t("examDetail.toast.updateSuccess"));
      setIsEditing(false);
    } catch (err) {
      console.error("Save exam edits failed:", err);
      toast.danger(t("examDetail.toast.updateFailed"), {
        description: t("examDetail.toast.tryAgainLater"),
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 pb-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <button
            className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-medium transition-colors"
            onClick={() => navigate("/generated-exams")}
          >
            <BackIcon />
            {t("examDetail.breadcrumb")}
          </button>
          <span>/</span>
          <span className="text-gray-600 truncate max-w-[40ch]">
            {exam.title}
          </span>
        </div>

        {/* Header hero */}
        <section
          id="exam-export-header"
          className="relative bg-linear-to-br from-blue-50/60 to-white border border-gray-100 rounded-2xl px-7 py-6 grid grid-cols-[1fr_auto] gap-8 items-center overflow-hidden"
        >
          <div className="absolute w-64 h-64 right-[-80px] top-[-100px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.06)_0%,transparent_70%)] pointer-events-none" />

          <div>
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-lg shrink-0"
                style={{ background: thumbColor }}
              >
                {exam.subjectId?.charAt(0).toUpperCase() ?? ""}
              </div>
            </div>
            {isEditing ? (
              <input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder={t("examDetail.titlePlaceholder")}
                className="w-full max-w-[640px] text-2xl font-bold text-gray-900 tracking-tight leading-snug mb-3 bg-white border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
              />
            ) : (
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight leading-snug mb-3">
                {exam.title}
              </h1>
            )}
            <div className="flex gap-3 text-[13px] text-gray-500 flex-wrap">
              <span>
                {t("examDetail.questionsCount", {
                  count: isEditing ? fields.length : total,
                })}
              </span>
              <Separator orientation="vertical" />
              <span>
                {t("examDetail.createdAt", {
                  date: formatRelativeDate(exam.createdAt),
                })}
              </span>
            </div>
            <div className="flex gap-2.5 mt-5">
              {isEditing ? (
                <>
                  <button
                    type="button"
                    onClick={handleSaveEdit}
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 h-9 px-4 bg-emerald-600 text-white text-sm font-medium rounded-xl shadow-[0_2px_8px_rgba(5,150,105,0.25)] hover:bg-emerald-700 transition-colors active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {isSaving ? t("examDetail.saving") : t("examDetail.saveChanges")}
                  </button>
                  <button
                    type="button"
                    onClick={cancelEdit}
                    disabled={isSaving}
                    className="inline-flex items-center gap-2 h-9 px-4 bg-white text-gray-800 text-sm font-medium rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors active:scale-[0.98] disabled:opacity-60"
                  >
                    {t("common.cancel")}
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={enterEdit}
                    className="inline-flex items-center gap-2 h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-xl shadow-[0_2px_8px_rgba(37,99,235,0.25)] hover:bg-blue-700 transition-colors active:scale-[0.98]"
                  >
                    <EditIcon />
                    {t("examDetail.editExam")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShareOpen(true)}
                    className="inline-flex items-center gap-2 h-9 px-4 bg-white text-gray-800 text-sm font-medium rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors active:scale-[0.98]"
                  >
                    <ShareIcon />
                    {t("examDetail.share")}
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Difficulty mix */}
          <div className="min-w-[240px] bg-white border border-gray-100 rounded-xl p-4">
            <p className="text-[11px] text-gray-400 mb-2.5">
              {t("examDetail.difficultyMix")}
            </p>
            <DifficultyBar
              easy={easyCt}
              medium={medCt}
              hard={hardCt}
              total={total}
            />
            <div className="flex justify-between text-[11px] text-gray-400 mt-2.5">
              <span>
                <span className="text-emerald-500 font-semibold">●</span>{" "}
                {t("examDetail.easyCount", { count: easyCt })}
              </span>
              <span>
                <span className="text-amber-500 font-semibold">●</span>{" "}
                {t("examDetail.mediumCount", { count: medCt })}
              </span>
              <span>
                <span className="text-red-500 font-semibold">●</span>{" "}
                {t("examDetail.hardCount", { count: hardCt })}
              </span>
            </div>
          </div>
        </section>

        {/* Filters + actions */}
        {!isEditing && (
        <div className="flex items-center justify-between gap-3">
          <div className="flex bg-gray-100 rounded-lg p-0.5 gap-0.5">
            {(["all", "easy", "medium", "hard"] as DifficultyFilter[]).map(
              (d) => (
                <button
                  key={d}
                  onClick={() => setDiffFilter(d)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
                    diffFilter === d
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-500 hover:text-gray-800"
                  }`}
                >
                  <span>
                    {d === "all"
                      ? t("examDetail.filterAll")
                      : t(`difficulty.${d}`)}
                  </span>
                  <span className="text-gray-400 font-normal">
                    {diffCount[d]}
                  </span>
                </button>
              ),
            )}
          </div>
          <div className="flex gap-2">
            <Dropdown>
              <Dropdown.Trigger className="inline-flex items-center gap-1.5 h-8 px-3 bg-white border border-gray-200 rounded-lg text-xs text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer data-pressed:scale-[0.98]">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path
                    d="M2 4h8M3.5 6.5h5M5 9h2"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </svg>
                {t("examDetail.sort")}
              </Dropdown.Trigger>
              <Dropdown.Popover className="min-w-56 p-1 bg-white border border-gray-200 rounded-xl shadow-xl z-100">
                <Dropdown.Menu className="flex flex-col gap-0.5">
                  <Dropdown.Item
                    key="asc"
                    textValue={t("examDetail.sortEasyToHard")}
                    className={sortItemCls}
                    onPress={() => setDiffSort("asc")}
                  >
                    <span>{t("examDetail.sortEasyToHard")}</span>
                    {diffSort === "asc" && (
                      <span className="text-blue-600">✓</span>
                    )}
                  </Dropdown.Item>
                  <Dropdown.Item
                    key="desc"
                    textValue={t("examDetail.sortHardToEasy")}
                    className={sortItemCls}
                    onPress={() => setDiffSort("desc")}
                  >
                    <span>{t("examDetail.sortHardToEasy")}</span>
                    {diffSort === "desc" && (
                      <span className="text-blue-600">✓</span>
                    )}
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
            <Dropdown>
              <Dropdown.Trigger
                isDisabled={isExporting}
                className="inline-flex items-center gap-1.5 h-8 px-3 bg-white border border-gray-200 rounded-lg text-xs text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer data-pressed:scale-[0.98] data-disabled:opacity-50 data-disabled:cursor-not-allowed"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path
                    d="M6 2v8M3 5l3-3 3 3"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {isExporting ? t("examDetail.exporting") : t("examDetail.export")}
              </Dropdown.Trigger>
              <Dropdown.Popover className="min-w-52 p-1 bg-white border border-gray-200 rounded-xl shadow-xl z-100">
                <Dropdown.Menu className="flex flex-col gap-0.5">
                  <Dropdown.Item
                    key="pdf"
                    textValue={t("examDetail.exportPdf")}
                    className={sortItemCls}
                    onPress={() => handleExport("pdf")}
                  >
                    {t("examDetail.exportPdf")}
                  </Dropdown.Item>
                  <Dropdown.Item
                    key="docx"
                    textValue={t("examDetail.exportDocx")}
                    className={sortItemCls}
                    onPress={() => handleExport("docx")}
                  >
                    {t("examDetail.exportDocx")}
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          </div>
        </div>
        )}

        {isEditing && (
          <div className="flex items-center justify-between gap-3">
            <p className="text-[13px] text-gray-500">
              {t("examDetail.editingCount", { count: fields.length })}
            </p>
            <button
              type="button"
              onClick={() => append(blankFormQuestion() as QuestionFormField)}
              disabled={!canAddQuestion}
              title={
                canAddQuestion ? undefined : t("examDetail.noChapterTooltip")
              }
              className="inline-flex items-center gap-1.5 h-8 px-3 bg-blue-600 text-white rounded-lg text-xs font-medium hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {t("examDetail.addQuestion")}
            </button>
          </div>
        )}

        {/* Questions list */}
        {isEditing ? (
          fields.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-sm">
              {t("examDetail.noQuestionsYet")}
            </div>
          ) : (
            <DndContext
              sensors={questionSensors}
              collisionDetection={closestCenter}
              onDragEnd={handleQuestionDragEnd}
            >
              <SortableContext
                items={fields.map((f) => f.rhfId)}
                strategy={verticalListSortingStrategy}
              >
                {fields.map((field, index) => (
                  <div key={field.rhfId} className="relative">
                    <button
                      type="button"
                      title={t("examDetail.deleteQuestion")}
                      onClick={() => remove(index)}
                      className="absolute top-5 right-5 z-10 w-8 h-8 flex items-center justify-center rounded-lg bg-white border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition-colors"
                    >
                      <svg width="15" height="15" viewBox="0 0 14 14" fill="none">
                        <path
                          d="M2.5 3.5h9M5.5 3.5V2.5a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v1M3.5 3.5l.5 8a1 1 0 0 0 1 1h4a1 1 0 0 0 1-1l.5-8"
                          stroke="currentColor"
                          strokeWidth="1.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </button>
                    <SortableQuestionCard
                      id={field.rhfId}
                      index={index}
                      control={control}
                      register={register}
                      setValue={setValue}
                      watch={watch}
                    />
                  </div>
                ))}
              </SortableContext>
            </DndContext>
          )
        ) : (
          <div className="flex flex-col gap-3">
            {sortedQuestions.length === 0 ? (
              <div className="py-12 text-center text-gray-400 text-sm">
                {questions.length === 0
                  ? t("examDetail.noQuestionsAvailable")
                  : t("examDetail.noQuestionsMatch")}
              </div>
            ) : (
              sortedQuestions.map((q, i) => (
                <div key={q.id} className="exam-export-card">
                  <QuestionCard q={q} index={i + 1} />
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {shareOpen && (
        <ShareExamModal
          isOpen={shareOpen}
          onClose={() => setShareOpen(false)}
          examId={exam.id}
          examTitle={exam.title}
          examSession={examSession ?? null}
          onSessionChanged={() => {
            void queryClient.invalidateQueries({
              queryKey: ["exam-session-by-exam", exam.id],
            });
          }}
        />
      )}
    </DashboardLayout>
  );
};

export default ExamDetail;
