import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  useForm,
  useFieldArray,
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
import { Button, Card, Chip, Dropdown } from '@heroui/react';
import { Check, ChevronDown } from '@gravity-ui/icons';
import { motion } from 'framer-motion';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import type { GeneratedQuestionResponse } from '../../types/dtos/generate-questions.dto';
import SaveExamModal from './SaveExamModal';
import '../../styles/pages/review.css';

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
      className={`option-item ${isCorrect ? 'correct' : 'incorrect'}`}
    >
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          className="drag-handle flex-shrink-0"
          {...attributes}
          {...listeners}
        >
          <GripIcon size={12} />
        </button>
        <div className={`option-badge ${isCorrect ? 'correct' : 'incorrect'}`}>
          {OPTION_LABELS[optionIndex]}
        </div>
        <input
          {...register(`questions.${questionIndex}.options.${optionIndex}.text`)}
          className={`option-input ${isCorrect ? 'correct' : ''}`}
          placeholder={`Option ${OPTION_LABELS[optionIndex]}`}
        />
      </div>
      <button
        type="button"
        onClick={onMarkCorrect}
        className={`correct-toggle ${isCorrect ? 'active' : ''}`}
        title={isCorrect ? 'Correct answer' : 'Mark as correct'}
      >
        {isCorrect ? (
          <span className="correct-label">Correct</span>
        ) : (
          <span className="mark-correct-label">Mark correct</span>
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
      <Card className="question-card">
        {/* Card header */}
        <div className="question-card-header">
          <div className="flex gap-3 flex-1">
            <button
              type="button"
              className="drag-handle question-drag-handle flex-shrink-0 self-start mt-1"
              {...attributes}
              {...listeners}
            >
              <GripIcon size={16} />
            </button>
            <div className="question-index-badge flex-shrink-0">{paddedIndex}</div>
            <div className="question-content-area">
              <textarea
                {...register(`questions.${index}.text`)}
                className="question-textarea"
                placeholder="Enter question text…"
                rows={2}
                onInput={(e) => {
                  const el = e.currentTarget;
                  el.style.height = 'auto';
                  el.style.height = `${el.scrollHeight}px`;
                }}
              />
              <div className="question-tags">
                <select
                  {...register(`questions.${index}.difficulty`)}
                  className={`difficulty-select ${(difficulty ?? 'Easy').toLowerCase()}`}
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Options with DnD */}
        <div className="question-options-container option-indent">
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
        <div className="question-explanation-container option-indent">
          <div className="explanation-box">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="15"
              height="15"
              viewBox="0 0 15 15"
              fill="none"
              className="flex-shrink-0 mt-0.5"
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
              className="explanation-textarea"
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
      <div className="review-page-container">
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
        <div className="review-header">
          <div className="review-title-group">
            <h1 className="review-title">Review your exam</h1>
            <Chip className="review-count-chip">{fields.length}</Chip>
          </div>
          <div className="review-actions">
            <Dropdown>
              <Dropdown.Trigger className="review-export-btn">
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
                  <Dropdown.Item className="export-menu-item px-3 py-2 rounded-lg cursor-pointer flex items-center gap-2">
                    PDF Document (.pdf)
                  </Dropdown.Item>
                  <Dropdown.Item className="export-menu-item px-3 py-2 rounded-lg cursor-pointer flex items-center gap-2">
                    Word Document (.docx)
                  </Dropdown.Item>
                  <Dropdown.Item className="export-menu-item px-3 py-2 rounded-lg cursor-pointer flex items-center gap-2">
                    Markdown (.md)
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
            <Button className="review-save-btn" onClick={() => setModalOpen(true)}>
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
        <div className="review-stats">
          <Chip variant="secondary" className="review-stats-chip">
            <div className="flex items-center gap-1.5">
              <span className="stats-dot bg-green-500" />
              {easyCnt} Easy
            </div>
          </Chip>
          <Chip variant="secondary" className="review-stats-chip">
            <div className="flex items-center gap-1.5">
              <span className="stats-dot bg-orange-500" />
              {mediumCnt} Medium
            </div>
          </Chip>
          <Chip variant="secondary" className="review-stats-chip">
            <div className="flex items-center gap-1.5">
              <span className="stats-dot bg-red-500" />
              {hardCnt} Hard
            </div>
          </Chip>
        </div>

        {/* Question list */}
        <div className="review-question-list">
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
