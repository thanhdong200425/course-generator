import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import { useForm, useFieldArray } from "react-hook-form";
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
import { Button, Chip, Dropdown } from "@heroui/react";
import { Check, ChevronDown } from "lucide-react";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import type { GeneratedQuestionResponse } from "../../types/dtos/generate-questions.dto";
import SaveExamModal from "../../components/modals/SaveExamModal";
import SortableQuestionCard from "@/components/SortableQuestionCard";
import type {
  ReviewFormValues,
  QuestionFormField,
  OptionField,
} from "@/components/SortableOptionRow";
import { transformQuestions } from "@/helpers/question";
import { EXAM_STEPS } from "@/constants/steps";
import DifficultyChip from "@/components/common/DifficultyChip";

const dropdownItemCls =
  "px-3 py-2 rounded-lg cursor-pointer flex items-center gap-2 font-[Inter,system-ui,sans-serif] text-[13px] font-medium leading-[19.5px] tracking-[-0.076px] text-[#2B3437] hover:text-[#0162DD] hover:bg-slate-50";

export type { OptionField, QuestionFormField };

export interface ReviewLocationState {
  questions?: GeneratedQuestionResponse[];
  difficultyEasy?: number;
  difficultyMedium?: number;
  difficultyHard?: number;
  subjectId?: string;
  chapterId?: string;
}

const Review: React.FC = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);

  const locationState = (location.state ?? {}) as ReviewLocationState;
  const rawQuestions = locationState.questions ?? null;

  useEffect(() => {
    if (!rawQuestions) navigate("/dashboard", { replace: true });
  }, [navigate, rawQuestions]);

  const { control, register, watch, setValue } = useForm<ReviewFormValues>({
    defaultValues: {
      questions: rawQuestions ? transformQuestions(rawQuestions) : [],
    },
  });

  const { fields, move } = useFieldArray({
    control,
    name: "questions",
    keyName: "rhfId",
  });

  const watchedQuestions = watch("questions");
  const easyCnt = watchedQuestions.filter(
    (q) => q.difficulty === "Easy",
  ).length;
  const mediumCnt = watchedQuestions.filter(
    (q) => q.difficulty === "Medium",
  ).length;
  const hardCnt = watchedQuestions.filter(
    (q) => q.difficulty === "Hard",
  ).length;

  const questionSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const handleQuestionDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const fromIndex = fields.findIndex((f) => f.rhfId === active.id);
    const toIndex = fields.findIndex((f) => f.rhfId === over.id);
    if (fromIndex !== -1 && toIndex !== -1) move(fromIndex, toIndex);
  };

  return (
    <DashboardLayout backgroundColor="#F8F9FA">
      <div className="flex flex-col w-full max-w-5xl mx-auto px-4 py-8">
        {/* Stepper */}
        <div className="upload-hub-stepper mb-12">
          {EXAM_STEPS.map((step, index) => {
            const isCompleted = index < 2;
            const isActive = index === 2;
            return (
              <div
                key={step.id}
                className={`step-item ${isActive || isCompleted ? "step-active" : "step-inactive"}`}
              >
                <div className="step-number">
                  {isCompleted ? <Check width={16} height={16} /> : step.id}
                </div>
                <div className="step-label">{t(step.key)}</div>
              </div>
            );
          })}
        </div>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <h1 className="text-[#2B3437] font-['Work Sans',system-ui,sans-serif] text-[24px] font-bold leading-8 m-0">
              {t("review.title")}
            </h1>
            <Chip className="bg-[#EEF3FF] text-[#0162DD] font-[Inter,system-ui,sans-serif] text-[12px] font-medium leading-4.5 h-6.5 px-2 rounded-[5px] border-0 inline-flex items-center justify-center">
              {fields.length}
            </Chip>
          </div>
          <div className="flex items-center gap-3">
            <Dropdown>
              <Dropdown.Trigger className="border border-slate-200 font-[Inter,system-ui,sans-serif] text-[13px] font-medium leading-[19.5px] tracking-[-0.076px] text-slate-600 bg-white h-10 px-4 rounded-xl inline-flex items-center gap-2 transition cursor-pointer hover:bg-slate-50">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 15V3" />
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                  <path d="m7 10 5 5 5-5" />
                </svg>
                {t("review.export")}
                <ChevronDown width={16} />
              </Dropdown.Trigger>
              <Dropdown.Popover className="min-w-40 p-1 bg-white border border-slate-200 rounded-xl shadow-xl z-100">
                <Dropdown.Menu className="flex flex-col gap-0.5">
                  <Dropdown.Item className={dropdownItemCls}>
                    {t("review.exportPdf")}
                  </Dropdown.Item>
                  <Dropdown.Item className={dropdownItemCls}>
                    {t("review.exportDocx")}
                  </Dropdown.Item>
                  <Dropdown.Item className={dropdownItemCls}>
                    {t("review.exportMarkdown")}
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
            <Button
              className="bg-primary text-white font-[Inter,system-ui,sans-serif] text-[13px] font-medium leading-[19.5px] tracking-[-0.076px] h-10 px-5 rounded-xl inline-flex items-center gap-2 shadow-[0_10px_15px_-3px_rgba(0,86,210,0.2)] transition border-0 cursor-pointer hover:bg-[#004bb8] hover:-translate-y-px"
              onClick={() => setModalOpen(true)}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              <span>{t("review.saveExam")}</span>
            </Button>
          </div>
        </div>

        {/* Stats — live-updated via watch */}
        <div className="flex items-center gap-4 mb-8">
          <DifficultyChip
            count={easyCnt}
            label={t("difficulty.easy")}
            color="bg-green-500"
          />
          <DifficultyChip
            count={mediumCnt}
            label={t("difficulty.medium")}
            color="bg-orange-500"
          />
          <DifficultyChip
            count={hardCnt}
            label={t("difficulty.hard")}
            color="bg-red-500"
          />
        </div>

        {/* Question list */}
        <div className="flex flex-col items-center w-full max-w-241.5 mx-auto">
          <div className="w-full space-y-6">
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
                  <SortableQuestionCard
                    key={field.rhfId}
                    id={field.rhfId}
                    index={index}
                    control={control}
                    register={register}
                    setValue={setValue}
                    watch={watch}
                  />
                ))}
              </SortableContext>
            </DndContext>
          </div>
        </div>
      </div>

      <SaveExamModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        questions={watchedQuestions}
        locationState={locationState}
      />
    </DashboardLayout>
  );
};

export default Review;
