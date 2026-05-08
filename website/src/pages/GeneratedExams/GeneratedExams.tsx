import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@heroui/react';
import { motion, type Variants } from 'framer-motion';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { StatusChip } from '../../components/common/StatusChip';
import { DifficultyBar } from '../../components/DifficultyBar';
import { MOCK_EXAMS, type MockExam, type ExamStatus } from '../../data/dashboard.mock';

const PlusIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const MoreIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16">
    <circle cx="8" cy="3" r="1.2" fill="#A1A1AA" />
    <circle cx="8" cy="8" r="1.2" fill="#A1A1AA" />
    <circle cx="8" cy="13" r="1.2" fill="#A1A1AA" />
  </svg>
);

const STATUS_OPTIONS: { value: ExamStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Draft' },
  { value: 'generating', label: 'Generating' },
];

const SORT_OPTIONS = [
  { value: 'updated', label: 'Recently updated' },
  { value: 'title', label: 'Name A–Z' },
  { value: 'questions', label: 'Most questions' },
  { value: 'assigned', label: 'Most assigned' },
];

function sortExams(exams: MockExam[], sort: string): MockExam[] {
  return [...exams].sort((a, b) => {
    if (sort === 'title') return a.title.localeCompare(b.title);
    if (sort === 'questions') return b.questions - a.questions;
    if (sort === 'assigned') return b.assigned - a.assigned;
    return 0;
  });
}

const containerVariants: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};

const cardVariants: Variants = {
  hidden: { opacity: 0, y: 6 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

const selectClass =
  'h-9 px-3 bg-white border border-gray-200 rounded-lg text-[13px] text-gray-700 shadow-sm appearance-none pr-8 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/30';
const chevronBg = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'><path d='M1 1l4 4 4-4' stroke='%235C5E64' stroke-width='1.4' fill='none' stroke-linecap='round' stroke-linejoin='round'/></svg>") right 10px center no-repeat`;

const GeneratedExams = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<ExamStatus | 'all'>('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [sort, setSort] = useState('updated');

  const subjects = useMemo(() => ['all', ...new Set(MOCK_EXAMS.map(e => e.subject))], []);

  const filtered = useMemo(() => {
    const base = MOCK_EXAMS.filter(e => {
      if (statusFilter !== 'all' && e.status !== statusFilter) return false;
      if (subjectFilter !== 'all' && e.subject !== subjectFilter) return false;
      if (search && !e.title.toLowerCase().includes(search.toLowerCase()) && !e.subject.toLowerCase().includes(search.toLowerCase())) return false;
      return true;
    });
    return sortExams(base, sort);
  }, [search, statusFilter, subjectFilter, sort]);

  const handleOpen = (exam: MockExam) => {
    if (exam.status === 'generating') {
      navigate('/generating');
    } else {
      navigate(`/exams/${exam.id}`);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col gap-6 pb-12">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Generated Exams</h1>
            <p className="text-sm text-gray-400 mt-1">{MOCK_EXAMS.length} exams total</p>
          </div>
          <button
            className="inline-flex items-center gap-2 h-9 px-4 bg-blue-600 text-white text-sm font-medium rounded-xl shadow-[0_2px_8px_rgba(37,99,235,0.2)] hover:bg-blue-700 transition-colors active:scale-[0.98]"
            onClick={() => navigate('/upload-hub')}
          >
            <PlusIcon />
            Create new exam
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex gap-2.5 items-center flex-wrap">
          {/* Search */}
          <div className="flex-1 min-w-[200px] max-w-[360px] relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              width="14" height="14" viewBox="0 0 16 16" fill="none"
            >
              <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
              <path d="M11 11l3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search exams…"
              className="w-full h-9 pl-8 pr-3 bg-white border border-gray-200 rounded-lg text-[13px] text-gray-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>

          {/* Subject filter */}
          <div className="relative">
            <select
              value={subjectFilter}
              onChange={e => setSubjectFilter(e.target.value)}
              className={selectClass}
              style={{ background: `white ${chevronBg}` }}
              aria-label="Filter by subject"
            >
              {subjects.map(s => (
                <option key={s} value={s}>{s === 'all' ? 'All subjects' : s}</option>
              ))}
            </select>
          </div>

          {/* Status segment */}
          <div className="flex bg-gray-100 rounded-lg p-0.5 gap-0.5">
            {STATUS_OPTIONS.map(opt => (
              <button
                key={opt.value}
                onClick={() => setStatusFilter(opt.value)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  statusFilter === opt.value
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-500 hover:text-gray-800'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Sort */}
          <div className="relative ml-auto">
            <select
              value={sort}
              onChange={e => setSort(e.target.value)}
              className={selectClass}
              style={{ background: `white ${chevronBg}` }}
              aria-label="Sort by"
            >
              {SORT_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Card grid */}
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-400 text-sm">
            No exams match these filters.
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid gap-4"
            style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))' }}
          >
            {filtered.map(exam => (
              <motion.div
                key={exam.id}
                variants={cardVariants}
                onClick={() => handleOpen(exam)}
                className="bg-white border border-gray-100 rounded-xl overflow-hidden flex flex-col cursor-pointer hover:border-gray-300 hover:shadow-md transition-all duration-150"
              >
                {/* Thumb */}
                <div
                  className="h-[72px] flex items-center justify-center"
                  style={{ background: exam.thumbColor }}
                >
                  <span className="text-white/90 text-3xl font-bold">{exam.subject.charAt(0)}</span>
                </div>

                {/* Body */}
                <div className="p-4 flex-1 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-[14px] text-gray-900 leading-snug tracking-tight">
                      {exam.title}
                    </h3>
                    <StatusChip status={exam.status} />
                  </div>
                  <div className="flex gap-1.5 flex-wrap">
                    <span className="text-[11px] font-medium bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md">{exam.subject}</span>
                    <span className="text-[11px] font-medium bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md">{exam.questions} questions</span>
                    {exam.assigned > 0 && (
                      <span className="text-[11px] font-medium bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md">{exam.assigned} students</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5 mt-1">
                    <div className="flex-1">
                      <DifficultyBar
                        easy={exam.difficulty.easy}
                        medium={exam.difficulty.medium}
                        hard={exam.difficulty.hard}
                        total={exam.questions}
                      />
                    </div>
                    <span className="text-[11px] text-gray-400 shrink-0">{exam.updated}</span>
                  </div>
                </div>

                {/* Footer */}
                <div className="px-4 pb-3.5 pt-3 flex items-center justify-between border-t border-gray-50">
                  <Button
                    variant="primary"
                    className="text-xs h-8 px-3 font-medium min-w-0"
                    onClick={e => { e.stopPropagation(); handleOpen(exam); }}
                  >
                    Open
                  </Button>
                  <button
                    className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-gray-100 transition-colors"
                    aria-label="More options"
                    onClick={e => e.stopPropagation()}
                  >
                    <MoreIcon />
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default GeneratedExams;
