import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@heroui/react';
import { motion } from 'framer-motion';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusChip } from '../../components/common/StatusChip';
import { DifficultyBar } from '../../components/DifficultyBar';
import { MOCK_EXAMS, MOCK_QUESTIONS, getDefaultQuestions, type MockQuestion, type DifficultyLevel } from '../../data/dashboard.mock';

type DifficultyFilter = 'all' | DifficultyLevel;

const BackIcon = () => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
    <path d="M7.5 2.5L4 6l3.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const EditIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path d="M2 11h10M2 11l1-3.5 6-6a1.4 1.4 0 0 1 2 2l-6 6L2 11z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ShareIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <circle cx="3.5" cy="7" r="1.5" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="10.5" cy="3.5" r="1.5" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="10.5" cy="10.5" r="1.5" stroke="currentColor" strokeWidth="1.4" />
    <path d="M5 6.3l4-2M5 7.7l4 2" stroke="currentColor" strokeWidth="1.4" />
  </svg>
);

const RegenerateIcon = () => (
  <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
    <path d="M11.5 6a4.5 4.5 0 1 1-1.4-3.2M11.5 1.5V4h-2.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChevronIcon = ({ open }: { open: boolean }) => (
  <svg
    width="13" height="13" viewBox="0 0 14 14" fill="none"
    style={{ transform: open ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}
  >
    <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const DIFF_COLOR: Record<DifficultyLevel, { bg: string; text: string }> = {
  easy:   { bg: '#E6F9F1', text: '#00734D' },
  medium: { bg: '#FEF4E2', text: '#92400E' },
  hard:   { bg: '#FEEAEA', text: '#B91C1C' },
};

function QuestionCard({ q, index }: { q: MockQuestion; index: number }) {
  const [expanded, setExpanded] = useState(true);
  const diff = DIFF_COLOR[q.difficulty];

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04, duration: 0.3 }}
      className="bg-white border border-gray-100 rounded-xl p-5"
    >
      <div className="flex items-start gap-3.5">
        {/* Index badge */}
        <div className="w-7 h-7 rounded-lg bg-gray-100 flex items-center justify-center text-xs font-semibold text-gray-500 shrink-0 tabular-nums">
          {index}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex gap-2 flex-wrap mb-2">
            <span
              className="text-[11px] font-medium px-2 py-0.5 rounded-md"
              style={{ background: '#EEF3FF', color: '#1A52D9' }}
            >
              {q.type}
            </span>
            <span
              className="text-[11px] font-medium px-2 py-0.5 rounded-md capitalize"
              style={{ background: diff.bg, color: diff.text }}
            >
              {q.difficulty}
            </span>
            {q.topic && (
              <span className="text-[11px] font-medium bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md">
                {q.topic}
              </span>
            )}
          </div>
          <p className="text-[14px] font-medium text-gray-900 leading-snug">{q.text}</p>
        </div>

        <div className="flex gap-1 shrink-0">
          <button
            title="Regenerate"
            className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <RegenerateIcon />
          </button>
          <button
            title="Edit"
            className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <EditIcon />
          </button>
          <button
            title={expanded ? 'Collapse' : 'Expand'}
            onClick={() => setExpanded(v => !v)}
            className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <ChevronIcon open={expanded} />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-3 pl-[42px]">
          {q.type === 'MCQ' && q.choices && (
            <div className="flex flex-col gap-2">
              {q.choices.map((c, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg border"
                  style={{
                    background: c.correct ? '#E6F9F1' : '#FAFBFC',
                    borderColor: c.correct ? '#A8E6C9' : '#F0F0F0',
                  }}
                >
                  <div
                    className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                    style={{
                      background: c.correct ? '#00BC7D' : '#fff',
                      border: c.correct ? 'none' : '1.5px solid #D4D4D8',
                    }}
                  >
                    {c.correct && (
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path d="M2 5l2 2 4-4" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </div>
                  <span
                    className="text-[13px]"
                    style={{ color: c.correct ? '#00734D' : '#2B3437', fontWeight: c.correct ? 500 : 400 }}
                  >
                    {String.fromCharCode(65 + i)}. {c.text}
                  </span>
                </div>
              ))}
            </div>
          )}

          {q.type === 'True/False' && (
            <div className="flex gap-2.5">
              {['True', 'False'].map(opt => {
                const correct = q.answer === opt;
                return (
                  <div
                    key={opt}
                    className="flex-1 flex items-center gap-2.5 px-3 py-2.5 rounded-lg border"
                    style={{
                      background: correct ? '#E6F9F1' : '#FAFBFC',
                      borderColor: correct ? '#A8E6C9' : '#F0F0F0',
                    }}
                  >
                    {correct && (
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <circle cx="7" cy="7" r="7" fill="#00BC7D" />
                        <path d="M3.5 7L6 9.5L10.5 4.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                    <span
                      className="text-[13px]"
                      style={{ color: correct ? '#00734D' : '#2B3437', fontWeight: correct ? 500 : 400 }}
                    >
                      {opt}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {q.type === 'Short Answer' && q.answer && (
            <div
              className="px-3 py-2.5 rounded-lg text-[13px]"
              style={{ background: '#E6F9F1', border: '1px solid #A8E6C9', color: '#00734D' }}
            >
              <span className="text-[10px] uppercase tracking-wider opacity-60 mr-2">Answer</span>
              {q.answer}
            </div>
          )}

          {q.source && (
            <div className="mt-2.5 flex items-center gap-1.5 text-[12px] text-gray-400">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M2.5 1.5h5l2 2v7H2.5v-9zM7 1.5v2h2" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
              </svg>
              From: {q.source}
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
}

const ExamDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [diffFilter, setDiffFilter] = useState<DifficultyFilter>('all');

  const exam = MOCK_EXAMS.find(e => e.id === id);
  if (!exam) {
    return (
      <DashboardLayout>
        <div className="py-20 text-center text-gray-400">Exam not found.</div>
      </DashboardLayout>
    );
  }

  const allQuestions = MOCK_QUESTIONS[id!] ?? getDefaultQuestions(exam);
  const filteredQuestions = diffFilter === 'all' ? allQuestions : allQuestions.filter(q => q.difficulty === diffFilter);
  const total = exam.difficulty.easy + exam.difficulty.medium + exam.difficulty.hard;

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 pb-12">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-gray-400">
          <button
            className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-medium transition-colors"
            onClick={() => navigate('/generated-exams')}
          >
            <BackIcon />
            Generated Exams
          </button>
          <span>/</span>
          <span className="text-gray-600">{exam.title}</span>
        </div>

        {/* Header hero */}
        <section className="relative bg-linear-to-br from-blue-50/60 to-white border border-gray-100 rounded-2xl px-7 py-6 grid grid-cols-[1fr_auto] gap-8 items-center overflow-hidden">
          <div className="absolute w-64 h-64 right-[-80px] top-[-100px] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.06)_0%,transparent_70%)] pointer-events-none" />

          <div>
            <div className="flex items-center gap-3 mb-3">
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold text-lg"
                style={{ background: exam.thumbColor }}
              >
                {exam.subject.charAt(0)}
              </div>
              <StatusChip status={exam.status} size="md" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight leading-snug mb-3">
              {exam.title}
            </h1>
            <div className="flex gap-3 text-[13px] text-gray-500 flex-wrap">
              <strong className="text-gray-800">{exam.subject}</strong>
              <span>•</span>
              <span>{total} questions</span>
              <span>•</span>
              <span>~{Math.round(total * 1.5)} min</span>
              <span>•</span>
              <span>Updated {exam.updated}</span>
            </div>
            <div className="flex gap-2.5 mt-5">
              <button className="inline-flex items-center gap-2 h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-xl shadow-[0_2px_8px_rgba(37,99,235,0.25)] hover:bg-blue-700 transition-colors active:scale-[0.98]">
                <EditIcon />
                Edit exam
              </button>
              <button className="inline-flex items-center gap-2 h-9 px-4 bg-white text-gray-800 text-sm font-medium rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors active:scale-[0.98]">
                <ShareIcon />
                Share
              </button>
              <button className="inline-flex items-center gap-2 h-9 px-4 bg-white text-gray-800 text-sm font-medium rounded-xl border border-gray-200 hover:bg-gray-50 transition-colors active:scale-[0.98]">
                Assign to class
              </button>
            </div>
          </div>

          {/* Difficulty mix */}
          <div className="min-w-[240px] bg-white border border-gray-100 rounded-xl p-4">
            <p className="text-[11px] text-gray-400 mb-2.5">Difficulty mix</p>
            <DifficultyBar
              easy={exam.difficulty.easy}
              medium={exam.difficulty.medium}
              hard={exam.difficulty.hard}
              total={total}
            />
            <div className="flex justify-between text-[11px] text-gray-400 mt-2.5">
              <span><span className="text-emerald-500 font-semibold">●</span> {exam.difficulty.easy} easy</span>
              <span><span className="text-amber-500 font-semibold">●</span> {exam.difficulty.medium} medium</span>
              <span><span className="text-red-500 font-semibold">●</span> {exam.difficulty.hard} hard</span>
            </div>
          </div>
        </section>

        {/* Filters + actions */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex bg-gray-100 rounded-lg p-0.5 gap-0.5">
            {(['all', 'easy', 'medium', 'hard'] as DifficultyFilter[]).map(d => {
              const count = d === 'all' ? total : exam.difficulty[d as DifficultyLevel];
              return (
                <button
                  key={d}
                  onClick={() => setDiffFilter(d)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
                    diffFilter === d ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-800'
                  }`}
                >
                  <span className="capitalize">{d}</span>
                  <span className="text-gray-400 font-normal">{count}</span>
                </button>
              );
            })}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="text-xs bg-white border-gray-200 text-gray-700">
              Sort
            </Button>
            <Button variant="outline" size="sm" className="text-xs bg-white border-gray-200 text-gray-700">
              Export
            </Button>
          </div>
        </div>

        {/* Questions */}
        <div className="flex flex-col gap-3">
          {filteredQuestions.map((q, i) => (
            <QuestionCard key={q.id} q={q} index={i + 1} />
          ))}
          {filteredQuestions.length === 0 && (
            <div className="py-12 text-center text-gray-400 text-sm">
              No questions match this filter.
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ExamDetail;
