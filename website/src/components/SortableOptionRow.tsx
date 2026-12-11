import React from "react";
import { useTranslation } from "react-i18next";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { UseFormRegister } from "react-hook-form";
import { cn } from "@/utils/cn";

export interface OptionField {
  text: string;
}

export interface QuestionFormField {
  text: string;
  difficulty: "Easy" | "Medium" | "Hard";
  explanation: string;
  correctIndex: number;
  options: OptionField[];
}

export interface ReviewFormValues {
  questions: QuestionFormField[];
}

const OPTION_LABELS = ["A", "B", "C", "D"] as const;

export const GripIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <circle cx="4.5" cy="3.5" r="1" fill="currentColor" />
    <circle cx="9.5" cy="3.5" r="1" fill="currentColor" />
    <circle cx="4.5" cy="7" r="1" fill="currentColor" />
    <circle cx="9.5" cy="7" r="1" fill="currentColor" />
    <circle cx="4.5" cy="10.5" r="1" fill="currentColor" />
    <circle cx="9.5" cy="10.5" r="1" fill="currentColor" />
  </svg>
);

interface SortableOptionRowProps {
  id: string;
  optionIndex: number;
  questionIndex: number;
  isCorrect: boolean;
  register: UseFormRegister<ReviewFormValues>;
  onMarkCorrect: () => void;
}

const SortableOptionRow: React.FC<SortableOptionRowProps> = ({
  id,
  optionIndex,
  questionIndex,
  isCorrect,
  register,
  onMarkCorrect,
}) => {
  const { t } = useTranslation();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
      }}
      className={cn(
        "flex items-center justify-between p-4 rounded-2xl border-2 transition-all",
        isCorrect
          ? "border-emerald-500 bg-emerald-50/30"
          : "border-slate-100 bg-white hover:border-slate-200",
      )}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          className="inline-flex items-center justify-center cursor-grab text-slate-300 w-6 h-6 p-1 rounded-md border-0 bg-transparent transition-colors touch-none shrink-0 hover:text-slate-400 hover:bg-slate-100 active:cursor-grabbing"
          {...attributes}
          {...listeners}
        >
          <GripIcon size={12} />
        </button>
        <div
          className={cn(
            "w-8 h-8 rounded-full flex items-center justify-center font-[Inter,system-ui,sans-serif] text-[12px] font-medium leading-[18px] transition-colors",
            isCorrect
              ? "bg-emerald-500 text-white"
              : "bg-slate-50 text-zinc-500",
          )}
        >
          {OPTION_LABELS[optionIndex]}
        </div>
        <input
          {...register(
            `questions.${questionIndex}.options.${optionIndex}.text`,
          )}
          className={cn(
            "flex-1 min-w-0 font-[Inter,system-ui,sans-serif] text-[14px] font-normal leading-5 tracking-[-0.15px] text-[#2B3437] border-0 outline-none bg-transparent",
            isCorrect && "text-emerald-700 font-semibold",
          )}
          placeholder={t("questionEditor.optionPlaceholder", {
            label: OPTION_LABELS[optionIndex],
          })}
        />
      </div>
      <button
        type="button"
        onClick={onMarkCorrect}
        className="shrink-0 border-0 bg-transparent cursor-pointer px-2 py-1 rounded-md transition-colors hover:bg-black/5"
        title={
          isCorrect
            ? t("questionEditor.correctAnswer")
            : t("questionEditor.markAsCorrect")
        }
      >
        {isCorrect ? (
          <span className="flex items-center gap-1 text-emerald-500 font-[Inter,system-ui,sans-serif] text-[11px] font-medium leading-[16.5px] tracking-[0.064px] whitespace-nowrap">
            {t("questionEditor.correct")}
          </span>
        ) : (
          <span className="font-[Inter,system-ui,sans-serif] text-[11px] font-medium text-slate-400 whitespace-nowrap">
            {t("questionEditor.markCorrect")}
          </span>
        )}
      </button>
    </div>
  );
};

export default SortableOptionRow;
