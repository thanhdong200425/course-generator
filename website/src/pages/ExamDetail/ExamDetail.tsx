import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Dropdown, Separator, Skeleton, toast } from "@heroui/react";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { DifficultyBar } from "../../components/DifficultyBar";
import { QuestionCard, QuestionCardSkeleton } from "../../components/QuestionCard";
import { useExamByIdQuery } from "../../services/exam.service";
import { thumbColorFromName } from "../../helpers/thumb";
import { formatRelativeDate } from "../../helpers/date";
import { BackIcon, EditIcon, ShareIcon } from "./icons";
import { ShareExamModal } from "./ShareExamModal";

type DifficultyFilter = "all" | "easy" | "medium" | "hard";
type DifficultySort = "asc" | "desc" | null;

const DIFFICULTY_RANK: Record<string, number> = { EASY: 0, MEDIUM: 1, HARD: 2 };

const sortItemCls =
  "px-3 py-2 rounded-lg cursor-pointer flex items-center justify-between gap-2 text-[13px] font-medium text-gray-700 hover:text-blue-600 hover:bg-gray-50";

const ExamDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [diffFilter, setDiffFilter] = useState<DifficultyFilter>("all");
  const [diffSort, setDiffSort] = useState<DifficultySort>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const { data: exam, isLoading, isError, error } = useExamByIdQuery(id!);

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
              ? `Failed to load exam: ${error?.message ?? "Unknown error"}`
              : "Exam not found."}
          </p>
          <button
            onClick={() => navigate("/generated-exams")}
            className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors"
          >
            <BackIcon />
            Back to Generated Exams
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
      toast.danger("Xuất file thất bại", {
        description: "Vui lòng thử lại sau.",
      });
    } finally {
      setIsExporting(false);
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
            Generated Exams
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
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight leading-snug mb-3">
              {exam.title}
            </h1>
            <div className="flex gap-3 text-[13px] text-gray-500 flex-wrap">
              <span>{total} questions</span>
              <Separator orientation="vertical" />
              <span>Created {formatRelativeDate(exam.createdAt)}</span>
            </div>
            <div className="flex gap-2.5 mt-5">
              <button className="inline-flex items-center gap-2 h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-xl shadow-[0_2px_8px_rgba(37,99,235,0.25)] hover:bg-blue-700 transition-colors active:scale-[0.98]">
                <EditIcon />
                Edit exam
              </button>
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="inline-flex items-center gap-2 h-9 px-4 bg-white text-gray-800 text-sm font-medium rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors active:scale-[0.98]"
              >
                <ShareIcon />
                Share
              </button>
            </div>
          </div>

          {/* Difficulty mix */}
          <div className="min-w-[240px] bg-white border border-gray-100 rounded-xl p-4">
            <p className="text-[11px] text-gray-400 mb-2.5">Difficulty mix</p>
            <DifficultyBar
              easy={easyCt}
              medium={medCt}
              hard={hardCt}
              total={total}
            />
            <div className="flex justify-between text-[11px] text-gray-400 mt-2.5">
              <span>
                <span className="text-emerald-500 font-semibold">●</span>{" "}
                {easyCt} easy
              </span>
              <span>
                <span className="text-amber-500 font-semibold">●</span> {medCt}{" "}
                medium
              </span>
              <span>
                <span className="text-red-500 font-semibold">●</span> {hardCt}{" "}
                hard
              </span>
            </div>
          </div>
        </section>

        {/* Filters + actions */}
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
                  <span className="capitalize">{d}</span>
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
                Sort
              </Dropdown.Trigger>
              <Dropdown.Popover className="min-w-56 p-1 bg-white border border-gray-200 rounded-xl shadow-xl z-100">
                <Dropdown.Menu className="flex flex-col gap-0.5">
                  <Dropdown.Item
                    key="asc"
                    textValue="Difficulty: Easy to Hard"
                    className={sortItemCls}
                    onPress={() => setDiffSort("asc")}
                  >
                    <span>Difficulty: Easy → Hard</span>
                    {diffSort === "asc" && (
                      <span className="text-blue-600">✓</span>
                    )}
                  </Dropdown.Item>
                  <Dropdown.Item
                    key="desc"
                    textValue="Difficulty: Hard to Easy"
                    className={sortItemCls}
                    onPress={() => setDiffSort("desc")}
                  >
                    <span>Difficulty: Hard → Easy</span>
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
                {isExporting ? "Exporting…" : "Export"}
              </Dropdown.Trigger>
              <Dropdown.Popover className="min-w-52 p-1 bg-white border border-gray-200 rounded-xl shadow-xl z-100">
                <Dropdown.Menu className="flex flex-col gap-0.5">
                  <Dropdown.Item
                    key="pdf"
                    textValue="PDF Document"
                    className={sortItemCls}
                    onPress={() => handleExport("pdf")}
                  >
                    PDF Document (.pdf)
                  </Dropdown.Item>
                  <Dropdown.Item
                    key="docx"
                    textValue="Word Document"
                    className={sortItemCls}
                    onPress={() => handleExport("docx")}
                  >
                    Word Document (.docx)
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
          </div>
        </div>

        {/* Questions list */}
        <div className="flex flex-col gap-3">
          {sortedQuestions.length === 0 ? (
            <div className="py-12 text-center text-gray-400 text-sm">
              {questions.length === 0
                ? "No questions available for this exam yet."
                : "No questions match this filter."}
            </div>
          ) : (
            sortedQuestions.map((q, i) => (
              <div key={q.id} className="exam-export-card">
                <QuestionCard q={q} index={i + 1} />
              </div>
            ))
          )}
        </div>
      </div>

      {shareOpen && (
        <ShareExamModal
          isOpen={shareOpen}
          onClose={() => setShareOpen(false)}
          examId={exam.id}
          examTitle={exam.title}
          subjectId={exam.subjectId}
        />
      )}
    </DashboardLayout>
  );
};

export default ExamDetail;
