import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { toast, Modal, Button, Input, Select } from '@heroui/react';
import {
  useSaveExamMutation,
  getSubjects,
  getChaptersBySubject,
  type SaveCompleteExamPayload,
} from '../../services/exam.service';
import type { QuestionFormField, ReviewLocationState } from './Review';
import InputField from '../../styles/components/common/InputField';
import { cn } from '@/utils/cn';

const OPTION_LABELS = ['A', 'B', 'C', 'D'] as const;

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

const SaveExamModal: React.FC<Props> = ({ isOpen, onClose, questions, locationState }) => {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loadingSubjects, setLoadingSubjects] = useState(false);
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const needSubjectChapter = !locationState.subjectId || !locationState.chapterId;

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<ModalFormValues>({
    defaultValues: {
      title: '',
      subjectId: locationState.subjectId ?? '',
      chapterId: locationState.chapterId ?? '',
    },
  });

  const selectedSubjectId = watch('subjectId');

  useEffect(() => {
    if (!isOpen) {
      reset();
      setApiError(null);
      return;
    }
    if (!needSubjectChapter) return;
    setLoadingSubjects(true);
    getSubjects()
      .then(setSubjects)
      .catch(() => setApiError('Failed to load subjects.'))
      .finally(() => setLoadingSubjects(false));
  }, [isOpen]);

  useEffect(() => {
    if (!selectedSubjectId || !needSubjectChapter) return;
    setLoadingChapters(true);
    setChapters([]);
    getChaptersBySubject(selectedSubjectId)
      .then(setChapters)
      .catch(() => setApiError('Failed to load chapters.'))
      .finally(() => setLoadingChapters(false));
  }, [selectedSubjectId]);

  const saveExam = useSaveExamMutation({
    onSuccess: () => {
      toast.success('Exam saved successfully!');
      navigate('/dashboard');
    },
    onError: (err) => {
      setApiError(err.message ?? 'Failed to save exam. Please try again.');
    },
  });

  const onSubmit = (values: ModalFormValues) => {
    setApiError(null);
    const payload: SaveCompleteExamPayload = {
      subjectId: values.subjectId,
      chapterId: values.chapterId,
      title: values.title,
      totalQuestions: questions.length,
      difficultyEasy: questions.filter((q) => q.difficulty === 'Easy').length,
      difficultyMedium: questions.filter((q) => q.difficulty === 'Medium').length,
      difficultyHard: questions.filter((q) => q.difficulty === 'Hard').length,
      questions: questions.map((q) => ({
        question: q.text,
        optionA: q.options[0]?.text ?? '',
        optionB: q.options[1]?.text ?? '',
        optionC: q.options[2]?.text ?? '',
        optionD: q.options[3]?.text ?? '',
        correctAnswer: OPTION_LABELS[q.correctIndex] ?? 'A',
        difficulty: q.difficulty.toUpperCase(),
        explanation: q.explanation,
      })),
    };
    saveExam.mutate(payload);
  };

  return (
    <Modal
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Modal.Backdrop variant="blur" isDismissable={!saveExam.isPending}>
        <Modal.Container size="lg">
          <Modal.Dialog aria-labelledby="save-exam-heading" className='gap-2'>
            <Modal.Header>
              <Modal.Heading id="save-exam-heading" className='text-xl'>Save Exam</Modal.Heading>
              <Modal.CloseTrigger />
            </Modal.Header>

            <form onSubmit={handleSubmit(onSubmit)}>
              <Modal.Body>
                <InputField
                  label="Exam title"
                  required
                  containerClassName="modal-field"
                  labelClassName="modal-label"
                  errorMessage={errors.title?.message}
                  inputComponent={
                    <Input
                      {...register('title', { required: 'Title is required' })}
                      className={cn('modal-input', errors.title && 'error')}
                      placeholder="e.g. Chapter 3 Mid-term Quiz"
                      autoFocus
                    />
                  }
                />

                {/* Subject & Chapter — only when not provided via navigation state */}
                {needSubjectChapter && (
                  <>
                    <InputField
                      label="Subject"
                      required
                      containerClassName="modal-field"
                      labelClassName="modal-label"
                      errorMessage={errors.subjectId?.message}
                      inputComponent={
                        <Select
                          {...register('subjectId', { required: 'Subject is required' })}
                          className={cn('modal-input', errors.subjectId && 'error')}
                          isDisabled={loadingSubjects}
                        >
                          <option value="">
                            {loadingSubjects ? 'Loading…' : 'Select subject'}
                          </option>
                          {subjects.map((s) => (
                            <option key={s.id} value={s.id}>{s.name}</option>
                          ))}
                        </Select>
                      }
                    />

                    <InputField
                      label="Chapter"
                      required
                      containerClassName="modal-field"
                      labelClassName="modal-label"
                      errorMessage={errors.chapterId?.message}
                      inputComponent={
                        <select
                          {...register('chapterId', { required: 'Chapter is required' })}
                          className={cn('modal-input', errors.chapterId && 'error')}
                          disabled={!selectedSubjectId || loadingChapters}
                        >
                          <option value="">
                            {!selectedSubjectId
                              ? 'Select subject first'
                              : loadingChapters
                                ? 'Loading…'
                                : 'Select chapter'}
                          </option>
                          {chapters.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                          ))}
                        </select>
                      }
                    />
                  </>
                )}

                {apiError && <p className="modal-error">{apiError}</p>}
              </Modal.Body>

              <Modal.Footer>
                <Button
                  type="button"
                  variant="ghost"
                  onPress={onClose}
                  isDisabled={saveExam.isPending}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  isDisabled={saveExam.isPending}
                >
                  {saveExam.isPending ? 'Saving…' : 'Save Exam'}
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
