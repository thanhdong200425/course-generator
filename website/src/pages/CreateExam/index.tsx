import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button, Card, Chip, TextArea, toast } from '@heroui/react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StepIndicator } from '../../components/StepIndicator';
import { getExamWizardSteps } from '../../configs/examWizardSteps';
import { ChapterTagsBox } from '../../components/ChapterTagsBox';
import { DifficultyBar } from '../../components/DifficultyBar';
import { DifficultyRow } from '../../components/DifficultyRow';
import {
  useGenerateQuestionsMutation,
  getSubjects,
  getChaptersBySubject,
} from '../../services/exam.service';
import {
  buildExamFromGenerated,
  parseChapterNoFromLabel,
} from '../../utils/generatedQuestionsMapper';
import type { GeneratedQuestionResponse } from '../../types/dtos/generate-questions.dto';

type DifficultyKey = 'easy' | 'medium' | 'hard';

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

/** HeroUI Card shell for right column — matches Figma glass card */
const createExamSideCardClassName =
  'min-w-0 w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white/85 shadow-[0px_1px_3px_0px_rgba(15,23,42,0.05),0px_8px_24px_0px_rgba(15,23,42,0.04)]';

const CreateExamPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState<Array<{ id: string; name: string; grade: number }>>(
    [],
  );
  const [availableChapters, setAvailableChapters] = useState<Array<{ id: string; name: string }>>([]);
  const generateQuestions = useGenerateQuestionsMutation();

  const [formData, setFormData] = useState({
    subjectId: '',
    subject: '',
    grade: '',
    chapters: [] as string[],
    selectedChapterIds: [] as string[], // Added to store real IDs
    questionCount: 20,
    difficultyDistribution: {
      easy: 6,
      medium: 10,
      hard: 4,
    },
    additionalRequirements: '',
  });

  useEffect(() => {
    const fetchSubjects = async () => {
      try {
        const data = await getSubjects();
        setSubjects(data);
        if (data.length > 0) {
          setFormData((prev) => ({
            ...prev,
            subjectId: data[0].id,
            subject: data[0].name,
            grade: data[0].grade.toString(),
          }));
        }
      } catch (err) {
        console.error('Failed to fetch subjects:', err);
        toast.danger(t('createExam.toast.subjectsLoadFailed'));
      }
    };
    fetchSubjects();
  }, [t]);

  useEffect(() => {
    if (!formData.subjectId) return;
    const fetchChapters = async () => {
      try {
        const data = await getChaptersBySubject(formData.subjectId);
        setAvailableChapters(data);
        setFormData((prev) => ({ ...prev, chapters: [], selectedChapterIds: [] }));
      } catch (err) {
        console.error('Failed to fetch chapters:', err);
        toast.danger(t('createExam.toast.chaptersLoadFailed'));
      }
    };
    fetchChapters();
  }, [formData.subjectId, t]);

  const totalAssigned = useMemo(
    () =>
      formData.difficultyDistribution.easy +
      formData.difficultyDistribution.medium +
      formData.difficultyDistribution.hard,
    [formData.difficultyDistribution],
  );

  const availableForIncrease = (key: DifficultyKey) => {
    const current = formData.difficultyDistribution[key];
    return formData.questionCount - (totalAssigned - current);
  };

  const updateQuestionCount = (rawValue: number) => {
    const nextCount = clamp(rawValue, 5, 100);
    setFormData((prev) => {
      const prevTotal =
        prev.difficultyDistribution.easy +
        prev.difficultyDistribution.medium +
        prev.difficultyDistribution.hard;
      if (prevTotal === nextCount) return { ...prev, questionCount: nextCount };

      const ratio = nextCount / Math.max(prevTotal, 1);
      let easy = Math.max(
        0,
        Math.round(prev.difficultyDistribution.easy * ratio),
      );
      let medium = Math.max(
        0,
        Math.round(prev.difficultyDistribution.medium * ratio),
      );
      let hard = Math.max(
        0,
        Math.round(prev.difficultyDistribution.hard * ratio),
      );
      let currentTotal = easy + medium + hard;

      while (currentTotal < nextCount) {
        medium += 1;
        currentTotal += 1;
      }
      while (currentTotal > nextCount && medium > 0) {
        medium -= 1;
        currentTotal -= 1;
      }
      while (currentTotal > nextCount && easy > 0) {
        easy -= 1;
        currentTotal -= 1;
      }
      while (currentTotal > nextCount && hard > 0) {
        hard -= 1;
        currentTotal -= 1;
      }

      return {
        ...prev,
        questionCount: nextCount,
        difficultyDistribution: { easy, medium, hard },
      };
    });
  };

  const adjustDifficulty = (key: DifficultyKey, delta: number) => {
    setFormData((prev) => {
      const current = prev.difficultyDistribution[key];
      if (delta > 0) {
        const maxForKey =
          prev.questionCount -
          (prev.difficultyDistribution.easy +
            prev.difficultyDistribution.medium +
            prev.difficultyDistribution.hard -
            current);
        if (current >= maxForKey) return prev;
      } else if (current <= 0) {
        return prev;
      }

      return {
        ...prev,
        difficultyDistribution: {
          ...prev.difficultyDistribution,
          [key]: current + delta,
        },
      };
    });
  };
  const handleStartGenerating = () => {
    if (formData.chapters.length === 0) {
      toast.warning(t('createExam.toast.noChapterTitle'), {
        description: t('createExam.toast.noChapterDescription'),
      });
      return;
    }

    const firstChapterName = formData.chapters[0];
    const firstChapterId = formData.selectedChapterIds[0];
    const chapterNo = parseChapterNoFromLabel(firstChapterName);

    console.group('🚀 Bắt đầu tạo đề thi');
    console.log('Payload gửi đi:', {
      subject_code: formData.subjectId,
      chapter_no: parseInt(chapterNo, 10),
      num_questions: formData.questionCount,
      difficulty_dist: { ...formData.difficultyDistribution },
    });

    generateQuestions.mutate(
      {
        subject_code: formData.subjectId,
        chapter_no: parseInt(chapterNo, 10),
        num_questions: formData.questionCount,
        difficulty_dist: { ...formData.difficultyDistribution },
      },
      {
        onSuccess: (generated: GeneratedQuestionResponse[]) => {
          console.log('✅ Phản hồi từ Backend thành công:', generated);
          // Safety: Resolve IDs from source lists if formData ones are missing
          const finalSubjectId = formData.subjectId || subjects.find(s => s.name === formData.subject)?.id || '';
          const finalChapterId = firstChapterId || availableChapters.find(c => formData.chapters.includes(c.name))?.id || '';

          console.log('Phân giải ID cuối cùng:', {
            subjectId: finalSubjectId,
            chapterId: finalChapterId,
          });
          
          const exam = buildExamFromGenerated(generated, {
            subject: formData.subject,
            subjectId: finalSubjectId,
            chapters: formData.chapters,
            chapterId: finalChapterId,
            grade: formData.grade,
            chapterNo: parseInt(chapterNo),
          });
          
          console.log('Đối tượng Exam đã dựng:', exam);
          console.groupEnd();
          navigate('/results', { state: { exam } });
        },
        onError: (err) => {
          console.error('❌ Lỗi tương tác Backend:', err);
          console.groupEnd();
          toast.danger(t('createExam.toast.generateFailed'), {
            description:
              err instanceof Error
                ? err.message
                : t('createExam.toast.tryAgainLater'),
          });
        },
      },
    );
  };

  return (
    <DashboardLayout>
      <div id="create-exam-wrapper">
        <StepIndicator steps={getExamWizardSteps(1, t)} />

        <div id="create-exam-main-grid" className="mt-4">
          <Card
            className="rounded-2xl border border-slate-200/80 bg-white/85 shadow-[0px_1px_3px_0px_rgba(15,23,42,0.05),0px_8px_24px_0px_rgba(15,23,42,0.04)]"
            id="create-exam-form-card"
          >
            <Card.Content className="p-7">
              <div className="mb-6 flex items-start justify-between border-b border-slate-100 pb-5">
                <div>
                  <h2 className="text-[28px] font-bold leading-8 text-blue-600">
                    {t('createExam.header.title')}
                  </h2>
                  <p className="mt-1 text-[13px] text-slate-500">
                    {t('createExam.header.subtitle')}
                  </p>
                </div>
                <Chip
                  className="bg-blue-50 text-blue-600 border border-blue-200"
                  variant="soft"
                >
                  {t('createExam.header.aiReady')}
                </Chip>
              </div>

              <div className="space-y-6">
                <FieldLabel label={t('createExam.fields.subject')} />
                <select
                  value={formData.subjectId}
                  onChange={(e) => {
                    const subject = subjects.find(
                      (item) => item.id === e.target.value,
                    );
                    setFormData((prev) => ({
                      ...prev,
                      subjectId: e.target.value,
                      subject: subject?.name || "",
                      grade: subject?.grade?.toString() || "",
                    }));
                  }}
                  className="h-11 w-full rounded-xl border border-slate-300/70 bg-slate-50/90 px-4 text-sm text-slate-700 shadow-[inset_0px_1px_2px_0px_rgba(15,23,42,0.04)] outline-none focus:border-blue-400"
                >
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name}
                    </option>
                  ))}
                </select>

                <div className="space-y-2.5">
                  <FieldLabel label={t('createExam.fields.chapter')} />
                  <select
                    value=""
                    onChange={(e) => {
                      const chapterId = e.target.value;
                      const chapter = availableChapters.find((c) => c.id === chapterId);
                      if (
                        !chapter ||
                        formData.selectedChapterIds.includes(chapterId)
                      )
                        return;
                      setFormData((prev) => ({
                        ...prev,
                        chapters: [...prev.chapters, chapter.name],
                        selectedChapterIds: [...prev.selectedChapterIds, chapterId],
                      }));
                    }}
                    className="h-11 w-full rounded-xl border border-slate-300/70 bg-slate-50/90 px-4 text-sm text-slate-700 shadow-[inset_0px_1px_2px_0px_rgba(15,23,42,0.04)] outline-none focus:border-blue-400"
                  >
                    <option value="" disabled>
                      {t('createExam.fields.chapterPlaceholder')}
                    </option>
                    {availableChapters
                      .filter((chapter) => !formData.chapters.includes(chapter.name))
                      .map((chapter) => (
                        <option key={chapter.id} value={chapter.id}>
                          {chapter.name}
                        </option>
                      ))}
                  </select>

                  <ChapterTagsBox
                    chapters={formData.chapters}
                    onRemove={(chapter) => {
                      const index = formData.chapters.indexOf(chapter);
                      setFormData((prev) => ({
                        ...prev,
                        chapters: prev.chapters.filter((item) => item !== chapter),
                        selectedChapterIds: prev.selectedChapterIds.filter((_, i) => i !== index),
                      }));
                    }}
                  />
                </div>

                <div className="space-y-2.5">
                  <FieldLabel label={t('createExam.fields.questionCount')} />
                  <div className="h-14 w-full rounded-[14px] border border-slate-300/70 bg-slate-50/90 px-4 shadow-[inset_0px_1px_2px_0px_rgba(15,23,42,0.04)]">
                    <input
                      type="number"
                      min={5}
                      max={100}
                      value={formData.questionCount}
                      onChange={(e) =>
                        updateQuestionCount(parseInt(e.target.value || "0", 10))
                      }
                      className="h-full w-full bg-transparent text-sm font-medium text-slate-800 outline-none"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400">
                    {t('createExam.fields.questionCountHint')}
                  </p>
                </div>

                <div className="space-y-2.5">
                  <FieldLabel label={t('createExam.fields.additionalRequirements')} />
                  <TextArea
                    value={formData.additionalRequirements}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        additionalRequirements: e.target.value,
                      }))
                    }
                    placeholder={t('createExam.fields.additionalRequirementsPlaceholder')}
                    className="w-full"
                    maxLength={300}
                  />
                  <p className="text-right text-[11px] text-slate-400">
                    {t('createExam.fields.charCount', {
                      count: formData.additionalRequirements.length,
                    })}
                  </p>
                </div>
              </div>
            </Card.Content>
          </Card>

          <div id="create-exam-stats-panel">
            <Card className={createExamSideCardClassName}>
              <Card.Header className="flex flex-row items-start gap-3 border-0 p-5 pb-3">
                <div
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[10px] bg-indigo-100 text-indigo-600"
                  aria-hidden
                >
                  <BarChartIcon />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <Card.Title className="text-[14px] font-semibold leading-tight text-slate-800">
                    {t('createExam.difficulty.structureTitle')}
                  </Card.Title>
                  <Card.Description className="text-[11px] leading-snug text-slate-400">
                    {t('createExam.difficulty.total', {
                      assigned: totalAssigned,
                      total: formData.questionCount,
                    })}
                  </Card.Description>
                </div>
              </Card.Header>

              <Card.Content className="flex flex-col gap-4 px-5 pb-5 pt-0">
                <Chip
                  className="w-fit border border-emerald-300/80 bg-emerald-50 text-emerald-700"
                  variant="soft"
                >
                  {t('createExam.difficulty.exactCount')}
                </Chip>

                <DifficultyBar
                  easy={formData.difficultyDistribution.easy}
                  medium={formData.difficultyDistribution.medium}
                  hard={formData.difficultyDistribution.hard}
                  total={formData.questionCount}
                />

                <div className="flex flex-col gap-4">
                  <DifficultyRow
                    tone="easy"
                    label={t('difficulty.easy')}
                    bloomLabel={t('createExam.bloom.easy')}
                    value={formData.difficultyDistribution.easy}
                    max={availableForIncrease("easy")}
                    onDecrease={() => adjustDifficulty("easy", -1)}
                    onIncrease={() => adjustDifficulty("easy", 1)}
                  />
                  <DifficultyRow
                    tone="medium"
                    label={t('difficulty.medium')}
                    bloomLabel={t('createExam.bloom.medium')}
                    value={formData.difficultyDistribution.medium}
                    max={availableForIncrease("medium")}
                    onDecrease={() => adjustDifficulty("medium", -1)}
                    onIncrease={() => adjustDifficulty("medium", 1)}
                  />
                  <DifficultyRow
                    tone="hard"
                    label={t('difficulty.hard')}
                    bloomLabel={t('createExam.bloom.hard')}
                    value={formData.difficultyDistribution.hard}
                    max={availableForIncrease("hard")}
                    onDecrease={() => adjustDifficulty("hard", -1)}
                    onIncrease={() => adjustDifficulty("hard", 1)}
                  />
                </div>
              </Card.Content>
            </Card>

            <Card className={createExamSideCardClassName}>
              <Card.Header className="border-0 p-5 pb-3">
                <Card.Title className="text-xl font-bold leading-snug text-slate-800">
                  {t('createExam.ready.title')}
                </Card.Title>
              </Card.Header>

              <Card.Content className="flex flex-col gap-4 px-5 pb-2 pt-0">
                <p className="text-[12.5px] leading-5 text-slate-500">
                  {t('createExam.ready.description')}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Chip
                    className="border border-blue-200 bg-blue-50 text-blue-600"
                    variant="soft"
                  >
                    {t('createExam.ready.questionCountChip', {
                      count: formData.questionCount,
                    })}
                  </Chip>
                  <Chip
                    className="border border-green-200 bg-green-50 text-green-700"
                    variant="soft"
                  >
                    {formData.subject || t('createExam.ready.subjectFallback')}
                  </Chip>
                </div>
                <Button
                  className="h-12 w-full bg-linear-to-r from-blue-600 to-indigo-600 text-white shadow-[0px_4px_14px_0px_rgba(79,70,229,0.35)]"
                  onPress={handleStartGenerating}
                  isDisabled={generateQuestions.isPending || totalAssigned !== formData.questionCount}
                >
                  {generateQuestions.isPending
                    ? t('createExam.ready.generating')
                    : t('createExam.ready.startButton')}
                </Button>
              </Card.Content>

              <Card.Footer className="flex justify-center border-0 px-5 pb-5 pt-0">
                <p className="text-center text-[11px] text-slate-400">
                  {t('createExam.ready.eta')}
                </p>
              </Card.Footer>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

const FieldLabel = ({ label }: { label: string }) => (
  <p className="text-[11px] font-semibold uppercase tracking-[0.66px] text-slate-600">
    {label}
  </p>
);

const BarChartIcon = () => (
  <svg
    className="h-4 w-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
  >
    <line x1="18" y1="20" x2="18" y2="10" />
    <line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6" y1="20" x2="6" y2="14" />
  </svg>
);

export default CreateExamPage;
