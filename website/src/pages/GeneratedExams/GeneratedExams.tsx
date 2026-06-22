import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button, Skeleton } from "@heroui/react";
import { motion, type Variants } from "framer-motion";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { StatusChip } from "../../components/common/StatusChip";
import { DifficultyBar } from "../../components/DifficultyBar";
import { useExamsQuery } from "../../services/exam.service";
import { thumbColorFromName } from "../../helpers/thumb";
import { formatRelativeDate } from "../../helpers/date";
import { EXAM_SORT_OPTIONS, sortExams } from "../../helpers/exam";
import type { ExamListItem } from "../../types/models/exam.model";

const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path
      d="M7 2v10M2 7h10"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
  </svg>
);

const MoreIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16">
    <circle cx="8" cy="3" r="1.2" fill="#A1A1AA" />
    <circle cx="8" cy="8" r="1.2" fill="#A1A1AA" />
    <circle cx="8" cy="13" r="1.2" fill="#A1A1AA" />
  </svg>
);

type StatusFilter = "all" | "ready";

const STATUS_OPTIONS: { value: StatusFilter; labelKey: string }[] = [
  { value: "all", labelKey: "generatedExams.status.all" },
  { value: "ready", labelKey: "generatedExams.status.ready" },
];

const SORT_OPTIONS = EXAM_SORT_OPTIONS;

const SORT_LABEL_KEYS: Record<string, string> = {
  updated: "generatedExams.sort.updated",
  title: "generatedExams.sort.title",
  questions: "generatedExams.sort.questions",
};

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 6 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

const selectClass =
  "h-9 px-3 bg-white border border-gray-200 rounded-lg text-[13px] text-gray-700 shadow-sm appearance-none pr-8 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/30";
const chevronBg = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path d='M1 1l4 4 4-4' stroke='%235C5E64' stroke-width='1.4' fill='none' stroke-linecap='round' stroke-linejoin='round'/></svg>") right 10px center no-repeat`;

const ExamCardSkeleton = () => (
  <div className="bg-white border border-gray-100 rounded-xl overflow-hidden flex flex-col">
    <Skeleton className="h-[72px] w-full" />
    <div className="p-4 flex flex-col gap-2">
      <Skeleton className="h-4 w-3/4 rounded-md" />
      <div className="flex gap-1.5">
        <Skeleton className="h-5 w-16 rounded-md" />
        <Skeleton className="h-5 w-20 rounded-md" />
      </div>
      <Skeleton className="h-1.5 w-full rounded-full mt-1" />
    </div>
    <div className="px-4 pb-3.5 pt-3 border-t border-gray-50">
      <Skeleton className="h-8 w-16 rounded-lg" />
    </div>
  </div>
);

const GeneratedExams = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [sort, setSort] = useState("updated");

  const { data: exams = [], isLoading, isError, error } = useExamsQuery();

  const subjects = useMemo(
    () => [
      "all",
      ...new Set(exams.map((e) => e.subjectName ?? e.subjectId ?? "Unknown")),
    ],
    [exams],
  );

  const filtered = useMemo(() => {
    const base = exams.filter((e) => {
      const subjectLabel = e.subjectName ?? e.subjectId ?? "Unknown";
      if (subjectFilter !== "all" && subjectLabel !== subjectFilter)
        return false;
      if (
        search &&
        !e.title.toLowerCase().includes(search.toLowerCase()) &&
        !subjectLabel.toLowerCase().includes(search.toLowerCase())
      )
        return false;
      return true;
    });
    return sortExams(base, sort);
  }, [exams, search, statusFilter, subjectFilter, sort]);

  const handleOpen = (exam: ExamListItem) => {
    navigate(`/exams/${exam.id}`);
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 pb-12">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
              {t("generatedExams.title")}
            </h1>
            <p className="text-sm text-gray-400 mt-1">
              {isLoading
                ? t("common.loading")
                : t("generatedExams.examCount", { count: exams.length })}
            </p>
          </div>
          <button
            className="inline-flex items-center gap-2 h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-xl shadow-[0_2px_8px_rgba(37,99,235,0.2)] hover:bg-blue-700 transition-colors active:scale-[0.98]"
            onClick={() => navigate("/upload-hub")}
          >
            <PlusIcon />
            {t("generatedExams.createNew")}
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex gap-2.5 items-center flex-wrap">
          {/* Search */}
          <div className="flex-1 min-w-[200px] max-w-[360px] relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              width="14"
              height="14"
              viewBox="0 0 16 16"
              fill="none"
            >
              <circle
                cx="7"
                cy="7"
                r="5"
                stroke="currentColor"
                strokeWidth="1.5"
              />
              <path
                d="M11 11l3 3"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("generatedExams.searchPlaceholder")}
              className="w-full h-9 pl-8 pr-3 bg-white border border-gray-200 rounded-lg text-[13px] text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>

          {/* Subject filter */}
          <div className="relative">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className={selectClass}
              style={{ background: `white ${chevronBg}` }}
              aria-label={t("generatedExams.filterBySubject")}
            >
              {subjects.map((s) => (
                <option key={s} value={s}>
                  {s === "all" ? t("generatedExams.allSubjects") : s}
                </option>
              ))}
            </select>
          </div>

          {/* Status segment */}
          <div className="flex bg-gray-100 rounded-lg p-0.5 gap-0.5">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setStatusFilter(opt.value)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  statusFilter === opt.value
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                {t(opt.labelKey)}
              </button>
            ))}
          </div>

          {/* Sort */}
          <div className="relative ml-auto">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className={selectClass}
              style={{ background: `white ${chevronBg}` }}
              aria-label={t("generatedExams.sortBy")}
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {SORT_LABEL_KEYS[opt.value]
                    ? t(SORT_LABEL_KEYS[opt.value])
                    : opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Error state */}
        {isError && (
          <div className="py-10 text-center text-sm text-red-500">
            {t("generatedExams.loadError", {
              message: error?.message ?? t("generatedExams.unknownError"),
            })}
          </div>
        )}

        {/* Loading skeletons */}
        {isLoading && (
          <div
            className="grid gap-4"
            style={{
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
            }}
          >
            {Array.from({ length: 6 }).map((_, i) => (
              <ExamCardSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Card grid */}
        {!isLoading &&
          !isError &&
          (filtered.length === 0 ? (
            <div className="py-16 text-center text-gray-400 text-sm">
              {t("generatedExams.emptyFiltered")}
            </div>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid gap-4"
              style={{
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              }}
            >
              {filtered.map((exam) => {
                const subjectLabel =
                  exam.subjectName ?? exam.subjectId ?? "Unknown";
                const thumbColor = thumbColorFromName(
                  exam.subjectName ?? exam.subjectId,
                );
                return (
                  <motion.div
                    key={exam.id}
                    variants={cardVariants}
                    onClick={() => handleOpen(exam)}
                    className="bg-white border border-gray-100 rounded-xl overflow-hidden flex flex-col cursor-pointer hover:border-gray-300 hover:shadow-md transition-all duration-150"
                  >
                    {/* Thumb */}
                    <div
                      className="h-[72px] flex items-center justify-center"
                      style={{ background: thumbColor }}
                    >
                      <span className="text-white/90 text-3xl font-bold">
                        {subjectLabel.charAt(0).toUpperCase()}
                      </span>
                    </div>

                    {/* Body */}
                    <div className="p-4 flex-1 flex flex-col gap-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-[14px] text-gray-900 leading-snug tracking-tight">
                          {exam.title}
                        </h3>
                        <StatusChip status="ready" />
                      </div>
                      <div className="flex gap-1.5 flex-wrap">
                        <span className="text-[11px] font-medium bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md">
                          {subjectLabel}
                        </span>
                        <span className="text-[11px] font-medium bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md">
                          {t("generatedExams.questionCount", {
                            count: exam.totalQuestions,
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2.5 mt-1">
                        <div className="flex-1">
                          <DifficultyBar
                            easy={exam.difficultyEasy}
                            medium={exam.difficultyMedium}
                            hard={exam.difficultyHard}
                            total={exam.totalQuestions}
                          />
                        </div>
                        <span className="text-[11px] text-gray-400 shrink-0">
                          {formatRelativeDate(exam.updatedAt)}
                        </span>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="px-4 pb-3.5 pt-3 flex items-center justify-between border-t border-gray-50">
                      <Button
                        variant="primary"
                        className="text-xs h-8 px-3 font-medium min-w-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpen(exam);
                        }}
                      >
                        {t("generatedExams.open")}
                      </Button>
                      <button
                        className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-gray-100 transition-colors"
                        aria-label={t("generatedExams.moreOptions")}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <MoreIcon />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          ))}
      </div>
    </DashboardLayout>
  );
};

export default GeneratedExams;
