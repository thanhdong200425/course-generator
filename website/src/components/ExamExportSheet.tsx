import React from "react";
import { useTranslation } from "react-i18next";
import { QuestionCard } from "./QuestionCard";
import { formQuestionsToModel } from "@/helpers/question";
import type { QuestionFormField } from "@/components/SortableOptionRow";

interface Props {
  title: string;
  questions: QuestionFormField[];
}

/**
 * Off-screen, read-only render of the draft exam used purely as the capture
 * source for the PDF export (`exportExamCardsToPdf`). Mirrors the ExamDetail
 * layout: an `#exam-export-header` element plus one `.exam-export-card` per
 * question (reusing the same read-only `QuestionCard`). Kept in the DOM so its
 * entrance animations settle before any export is triggered.
 */
const ExamExportSheet: React.FC<Props> = ({ title, questions }) => {
  const { t } = useTranslation();
  const modelQuestions = formQuestionsToModel(questions);
  const easy = questions.filter((q) => q.difficulty === "Easy").length;
  const medium = questions.filter((q) => q.difficulty === "Medium").length;
  const hard = questions.filter((q) => q.difficulty === "Hard").length;

  return (
    <div
      aria-hidden
      className="fixed top-0 left-[-9999px] w-[800px] bg-white flex flex-col gap-3 p-6"
    >
      <section
        id="exam-export-header"
        className="bg-white border border-gray-100 rounded-xl px-6 py-5"
      >
        <h1 className="text-2xl font-bold text-gray-900 leading-snug">
          {title}
        </h1>
        <div className="flex gap-4 mt-3 text-[13px] text-gray-500 flex-wrap">
          <span>{t("review.exportSheetCount", { count: questions.length })}</span>
          <span>
            <span className="text-emerald-500 font-semibold">●</span>{" "}
            {t("difficulty.easy")}: {easy}
          </span>
          <span>
            <span className="text-amber-500 font-semibold">●</span>{" "}
            {t("difficulty.medium")}: {medium}
          </span>
          <span>
            <span className="text-red-500 font-semibold">●</span>{" "}
            {t("difficulty.hard")}: {hard}
          </span>
        </div>
      </section>

      {modelQuestions.map((q, i) => (
        <div key={i} className="exam-export-card">
          <QuestionCard q={q} index={i + 1} />
        </div>
      ))}
    </div>
  );
};

export default ExamExportSheet;
