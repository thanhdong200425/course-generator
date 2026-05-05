import React, { useState, useEffect } from "react";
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
import { Check, ChevronDown } from "@gravity-ui/icons";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import type { GeneratedQuestionResponse } from "../../types/dtos/generate-questions.dto";
import SaveExamModal from "../../components/modals/SaveExamModal";
import SortableQuestionCard from "@/components/SortableQuestionCard";
import type {
  ReviewFormValues,
  QuestionFormField,
  OptionField,
} from "@/components/SortableOptionRow";

export type { OptionField, QuestionFormField };

export interface ReviewLocationState {
  questions?: GeneratedQuestionResponse[];
  difficultyEasy?: number;
  difficultyMedium?: number;
  difficultyHard?: number;
  subjectId?: string;
  chapterId?: string;
}

// ── Constants ─────────────────────────────────────────────────────────────────

const steps = [
  { id: "01", label: "Config" },
  { id: "02", label: "Generating" },
  { id: "03", label: "Review" },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function transformQuestions(
  raw: GeneratedQuestionResponse[],
): QuestionFormField[] {
  return raw.map((q) => {
    const correctIndex = q.options.findIndex((t) =>
      q.correctOptions.includes(t),
    );
    return {
      text: q.question,
      difficulty: (q.difficulty.charAt(0).toUpperCase() +
        q.difficulty.slice(1)) as QuestionFormField["difficulty"],
      explanation: q.answer,
      correctIndex: correctIndex >= 0 ? correctIndex : 0,
      options: q.options.map((text) => ({ text })),
    };
  });
}

// ── Review (main page) ────────────────────────────────────────────────────────

const Review: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);

  const locationState = (location.state ?? {}) as ReviewLocationState;
  const rawQuestions = locationState.questions ?? null;

  useEffect(() => {
    if (!rawQuestions) navigate("/dashboard", { replace: true });
  }, []);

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
      <div className="flex flex-col w-full max-w-[1024px] mx-auto px-4 py-8">
        {/* Stepper */}
        <div className="upload-hub-stepper mb-12">
          {steps.map((step, index) => {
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
                <div className="step-label">{step.label}</div>
              </div>
            );
          })}
        </div>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <h1 className="text-[#2B3437] font-['Work Sans',system-ui,sans-serif] text-[24px] font-bold leading-8 m-0">
              Review your exam
            </h1>
            <Chip className="bg-[#EEF3FF] text-[#0162DD] font-[Inter,system-ui,sans-serif] text-[12px] font-medium leading-[18px] h-[26px] px-2 rounded-[5px] border-0 inline-flex items-center justify-center">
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
                Export
                <ChevronDown width={16} />
              </Dropdown.Trigger>
              <Dropdown.Popover className="min-w-40 p-1 bg-white border border-slate-200 rounded-xl shadow-xl z-100">
                <Dropdown.Menu className="flex flex-col gap-0.5">
                  <Dropdown.Item className="px-3 py-2 rounded-lg cursor-pointer flex items-center gap-2 font-[Inter,system-ui,sans-serif] text-[13px] font-medium leading-[19.5px] tracking-[-0.076px] text-[#2B3437] hover:text-[#0162DD] hover:bg-slate-50">
                    PDF Document (.pdf)
                  </Dropdown.Item>
                  <Dropdown.Item className="px-3 py-2 rounded-lg cursor-pointer flex items-center gap-2 font-[Inter,system-ui,sans-serif] text-[13px] font-medium leading-[19.5px] tracking-[-0.076px] text-[#2B3437] hover:text-[#0162DD] hover:bg-slate-50">
                    Word Document (.docx)
                  </Dropdown.Item>
                  <Dropdown.Item className="px-3 py-2 rounded-lg cursor-pointer flex items-center gap-2 font-[Inter,system-ui,sans-serif] text-[13px] font-medium leading-[19.5px] tracking-[-0.076px] text-[#2B3437] hover:text-[#0162DD] hover:bg-slate-50">
                    Markdown (.md)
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
              <span>Save exam</span>
            </Button>
          </div>
        </div>

        {/* Stats — live-updated via watch */}
        <div className="flex items-center gap-4 mb-8">
          <Chip
            variant="secondary"
            className="px-3 h-7! font-[Inter,system-ui,sans-serif] bg-white border border-slate-200 text-[#586064] text-[12px] font-normal leading-[18px]"
          >
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
              {easyCnt} Easy
            </div>
          </Chip>
          <Chip
            variant="secondary"
            className="px-3 h-7! font-[Inter,system-ui,sans-serif] bg-white border border-slate-200 text-[#586064] text-[12px] font-normal leading-[18px]"
          >
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
              {mediumCnt} Medium
            </div>
          </Chip>
          <Chip
            variant="secondary"
            className="px-3 h-7! font-[Inter,system-ui,sans-serif] bg-white border border-slate-200 text-[#586064] text-[12px] font-normal leading-[18px]"
          >
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
              {hardCnt} Hard
            </div>
          </Chip>
        </div>

        {/* Question list */}
        <div className="flex flex-col items-center w-full max-w-[966px] mx-auto">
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
