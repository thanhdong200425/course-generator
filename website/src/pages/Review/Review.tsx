import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  useForm,
  useFieldArray,
  Controller,
  type Control,
  type UseFormRegister,
  type UseFormSetValue,
  type UseFormWatch,
} from 'react-hook-form';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Button, Card, Chip, Dropdown, ListBox, Select } from '@heroui/react';
import { Check, ChevronDown } from '@gravity-ui/icons';
import { motion } from 'framer-motion';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import type { GeneratedQuestionResponse } from '../../types/dtos/generate-questions.dto';
import SaveExamModal from './SaveExamModal';
import { cn } from '@/utils/cn';

// ── Shared types ──────────────────────────────────────────────────────────────

export interface OptionField {
  text: string;
}

export interface QuestionFormField {
  text: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  explanation: string;
  correctIndex: number;
  options: OptionField[];
}

export interface ReviewLocationState {
  questions?: GeneratedQuestionResponse[];
  difficultyEasy?: number;
  difficultyMedium?: number;
  difficultyHard?: number;
  subjectId?: string;
  chapterId?: string;
}

interface ReviewFormValues {
  questions: QuestionFormField[];
}

// ── Constants ─────────────────────────────────────────────────────────────────

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

const steps = [
  { id: '01', label: 'Config' },
  { id: '02', label: 'Generating' },
  { id: '03', label: 'Review' },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function transformQuestions(raw: GeneratedQuestionResponse[]): QuestionFormField[] {
  return raw.map((q) => {
    const correctIndex = q.options.findIndex((t) => q.correctOptions.includes(t));
    return {
      text: q.question,
      difficulty: (q.difficulty.charAt(0).toUpperCase() +
        q.difficulty.slice(1)) as QuestionFormField['difficulty'],
      explanation: q.answer,
      correctIndex: correctIndex >= 0 ? correctIndex : 0,
      options: q.options.map((text) => ({ text })),
    };
  });
}

// ── GripIcon ──────────────────────────────────────────────────────────────────

const GripIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 14 14" fill="none">
    <circle cx="4.5" cy="3.5" r="1" fill="currentColor" />
    <circle cx="9.5" cy="3.5" r="1" fill="currentColor" />
    <circle cx="4.5" cy="7" r="1" fill="currentColor" />
    <circle cx="9.5" cy="7" r="1" fill="currentColor" />
    <circle cx="4.5" cy="10.5" r="1" fill="currentColor" />
    <circle cx="9.5" cy="10.5" r="1" fill="currentColor" />
  </svg>
);

// ── SortableOptionRow ─────────────────────────────────────────────────────────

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
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
      }}
      className={cn(
        'flex items-center justify-between p-4 rounded-2xl border-2 transition-all',
        isCorrect
          ? 'border-emerald-500 bg-emerald-50/30'
          : 'border-slate-100 bg-white hover:border-slate-200',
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
            'w-8 h-8 rounded-full flex items-center justify-center font-[Inter,system-ui,sans-serif] text-[12px] font-medium leading-[18px] transition-colors',
            isCorrect ? 'bg-emerald-500 text-white' : 'bg-slate-50 text-zinc-500',
          )}
        >
          {OPTION_LABELS[optionIndex]}
        </div>
        <input
          {...register(`questions.${questionIndex}.options.${optionIndex}.text`)}
          className={cn(
            'flex-1 min-w-0 font-[Inter,system-ui,sans-serif] text-[14px] font-normal leading-5 tracking-[-0.15px] text-[#2B3437] border-0 outline-none bg-transparent',
            isCorrect && 'text-emerald-700 font-semibold',
          )}
          placeholder={`Option ${OPTION_LABELS[optionIndex]}`}
        />
      </div>
      <button
        type="button"
        onClick={onMarkCorrect}
        className="shrink-0 border-0 bg-transparent cursor-pointer px-2 py-1 rounded-md transition-colors hover:bg-black/5"
        title={isCorrect ? 'Correct answer' : 'Mark as correct'}
      >
        {isCorrect ? (
          <span className="flex items-center gap-1 text-emerald-500 font-[Inter,system-ui,sans-serif] text-[11px] font-medium leading-[16.5px] tracking-[0.064px] whitespace-nowrap">
            Correct
          </span>
        ) : (
          <span className="font-[Inter,system-ui,sans-serif] text-[11px] font-medium text-slate-400 whitespace-nowrap">
            Mark correct
          </span>
        )}
      </button>
    </div>
  );
};

// ── SortableQuestionCard ──────────────────────────────────────────────────────

interface SortableQuestionCardProps {
  id: string;
  index: number;
  control: Control<ReviewFormValues>;
  register: UseFormRegister<ReviewFormValues>;
  setValue: UseFormSetValue<ReviewFormValues>;
  watch: UseFormWatch<ReviewFormValues>;
}

const SortableQuestionCard: React.FC<SortableQuestionCardProps> = ({
  id,
  index,
  control,
  register,
  setValue,
  watch,
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  const { fields: optionFields, move: moveOption } = useFieldArray({
    control,
    name: `questions.${index}.options` as const,
  });

  const correctIndex = watch(`questions.${index}.correctIndex`);
  const difficulty = watch(`questions.${index}.difficulty`);

  const optionSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  const handleOptionDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const fromIndex = optionFields.findIndex((f) => f.id === active.id);
    const toIndex = optionFields.findIndex((f) => f.id === over.id);
    if (fromIndex === -1 || toIndex === -1) return;

    // Keep correctIndex tracking the same option after reorder
    let newCorrectIndex = correctIndex;
    if (correctIndex === fromIndex) {
      newCorrectIndex = toIndex;
    } else if (fromIndex < toIndex) {
      if (correctIndex > fromIndex && correctIndex <= toIndex) newCorrectIndex = correctIndex - 1;
    } else {
      if (correctIndex >= toIndex && correctIndex < fromIndex) newCorrectIndex = correctIndex + 1;
    }

    moveOption(fromIndex, toIndex);
    if (newCorrectIndex !== correctIndex) {
      setValue(`questions.${index}.correctIndex`, newCorrectIndex);
    }
  };

  const paddedIndex = String(index + 1).padStart(2, '0');

  return (
    <motion.div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
        zIndex: isDragging ? 10 : undefined,
        position: 'relative',
        borderColor: isDragging ? '#0162DD' : undefined,
      }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <Card className="w-full rounded-3xl border border-slate-100 shadow-[0_2px_4px_0_rgba(0,0,0,0.04),0_1px_2px_0_rgba(0,0,0,0.06)] bg-white overflow-visible p-0 mb-6">
        {/* Card header */}
        <div className="flex p-6 pb-3 items-start justify-between gap-3">
          <div className="flex gap-3 flex-1">
            <button
              type="button"
              className="inline-flex items-center justify-center cursor-grab text-slate-300 w-7 h-7 p-1 rounded-md border-0 bg-transparent transition-colors touch-none shrink-0 hover:text-slate-400 hover:bg-slate-100 active:cursor-grabbing self-start mt-1"
              {...attributes}
              {...listeners}
            >
              <GripIcon size={16} />
            </button>
            <div className="w-10 h-10 rounded-xl bg-[#EEF3FF] text-[#0162DD] flex items-center justify-center font-[Inter,system-ui,sans-serif] font-medium text-[13px] leading-[19.5px] tracking-[-0.076px] shrink-0">
              {paddedIndex}
            </div>
            <div className="flex flex-col gap-3 flex-1">
              <textarea
                {...register(`questions.${index}.text`)}
                className="font-[Inter,system-ui,sans-serif] text-[15px] font-medium leading-[22px] tracking-[-0.234px] text-[#2B3437] w-full max-w-[680px] resize-none border-[1.5px] border-transparent rounded-lg bg-transparent px-2 py-1 -mx-2 -my-1 outline-none transition-colors overflow-hidden hover:border-slate-200 hover:bg-zinc-50 focus:border-[#0162DD] focus:bg-white"
                placeholder="Enter question text…"
                rows={2}
                onInput={(e) => {
                  const el = e.currentTarget;
                  el.style.height = 'auto';
                  el.style.height = `${el.scrollHeight}px`;
                }}
              />
              <div className="flex gap-3">
                <Controller
                  control={control}
                  name={`questions.${index}.difficulty`}
                  render={({ field }) => (
                    <Select
                      aria-label="Difficulty"
                      value={field.value ?? 'Easy'}
                      onChange={(key) => field.onChange(key ? String(key) : 'Easy')}
                    >
                      <Select.Trigger
                        className={cn(
                          "inline-flex items-center justify-center gap-1.5 h-[23px] min-h-[23px] px-2.5 py-[3px] rounded-full border-0 shadow-none font-[Inter,system-ui,sans-serif] text-[11px] font-medium leading-[16.5px] tracking-[0.064px] cursor-pointer",
                          (difficulty ?? 'Easy').toLowerCase() === 'easy' &&
                            'bg-emerald-50 text-emerald-700',
                          (difficulty ?? 'Easy').toLowerCase() === 'medium' &&
                            'bg-orange-50 text-orange-700',
                          (difficulty ?? 'Easy').toLowerCase() === 'hard' &&
                            'bg-red-100 text-red-700',
                        )}
                      >
                        <Select.Value />
                      </Select.Trigger>
                      <Select.Popover>
                        <ListBox>
                          {(['Easy', 'Medium', 'Hard'] as const).map((lvl) => (
                            <ListBox.Item key={lvl} id={lvl} textValue={lvl}>
                              {lvl}
                              <ListBox.ItemIndicator />
                            </ListBox.Item>
                          ))}
                        </ListBox>
                      </Select.Popover>
                    </Select>
                  )}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Options with DnD */}
        <div className="flex flex-col px-6 pb-3 gap-2 pl-20">
          <DndContext
            sensors={optionSensors}
            collisionDetection={closestCenter}
            onDragEnd={handleOptionDragEnd}
          >
            <SortableContext
              items={optionFields.map((f) => f.id)}
              strategy={verticalListSortingStrategy}
            >
              {optionFields.map((optField, optIdx) => (
                <SortableOptionRow
                  key={optField.id}
                  id={optField.id}
                  optionIndex={optIdx}
                  questionIndex={index}
                  isCorrect={correctIndex === optIdx}
                  register={register}
                  onMarkCorrect={() => setValue(`questions.${index}.correctIndex`, optIdx)}
                />
              ))}
            </SortableContext>
          </DndContext>
        </div>

        {/* Explanation */}
        <div className="flex flex-col px-6 pb-5 gap-3 pl-20">
          <div className="flex p-[14px] px-4 items-start gap-2.5 self-stretch rounded-[14px] border border-[#C7D8FF] bg-[#F5F8FF]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="15"
              height="15"
              viewBox="0 0 15 15"
              fill="none"
              className="shrink-0 mt-0.5"
            >
              <path
                d="M9.375 8.75C9.5 8.125 9.8125 7.6875 10.3125 7.1875C10.9375 6.625 11.25 5.8125 11.25 5C11.25 4.00544 10.8549 3.05161 10.1517 2.34835C9.44839 1.64509 8.49456 1.25 7.5 1.25C6.50544 1.25 5.55161 1.64509 4.84835 2.34835C4.14509 3.05161 3.75 4.00544 3.75 5C3.75 5.625 3.875 6.375 4.6875 7.1875C5.125 7.625 5.5 8.125 5.625 8.75"
                stroke="#0162DD"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M5.625 11.25H9.375"
                stroke="#0162DD"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M6.25 13.75H8.75"
                stroke="#0162DD"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <textarea
              {...register(`questions.${index}.explanation`)}
              className="flex-1 font-[Inter,system-ui,sans-serif] text-[13px] font-normal leading-5 text-[#3B4F6B] resize-none border-0 outline-none bg-transparent p-0 overflow-hidden w-full"
              placeholder="Add explanation…"
              rows={2}
              onInput={(e) => {
                const el = e.currentTarget;
                el.style.height = 'auto';
                el.style.height = `${el.scrollHeight}px`;
              }}
            />
          </div>
        </div>
      </Card>
    </motion.div>
  );
};

// ── Review (main page) ────────────────────────────────────────────────────────

const Review: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);

  const locationState = (location.state ?? {}) as ReviewLocationState;
  const rawQuestions = locationState.questions ?? null;

  useEffect(() => {
    if (!rawQuestions) navigate('/dashboard', { replace: true });
  }, []);

  const { control, register, watch, setValue } = useForm<ReviewFormValues>({
    defaultValues: { questions: rawQuestions ? transformQuestions(rawQuestions) : [] },
  });

  const { fields, move } = useFieldArray({ control, name: 'questions', keyName: 'rhfId' });

  const watchedQuestions = watch('questions');
  const easyCnt = watchedQuestions.filter((q) => q.difficulty === 'Easy').length;
  const mediumCnt = watchedQuestions.filter((q) => q.difficulty === 'Medium').length;
  const hardCnt = watchedQuestions.filter((q) => q.difficulty === 'Hard').length;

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
                className={`step-item ${isActive || isCompleted ? 'step-active' : 'step-inactive'}`}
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
