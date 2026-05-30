import React, { useMemo, useState } from 'react';
import { Skeleton } from '@heroui/react';
import { useStudentMyTestsQuery } from '../../services/student-analytics.service';
import type {
  StudentMyTestDifficulty,
  StudentMyTestItem,
  StudentMyTestStatus,
} from '../../types/dtos/student-analytics.dto';

const SUBJECT_COLORS: Record<string, { bg: string; color: string; dot: string }> = {
  Biology: { bg: 'rgba(0,188,125,0.10)', color: '#00BC7D', dot: '#00BC7D' },
  Math: { bg: 'rgba(4,133,247,0.10)', color: '#0485F7', dot: '#0485F7' },
  History: { bg: 'rgba(139,92,246,0.10)', color: '#8B5CF6', dot: '#8B5CF6' },
  Chemistry: { bg: 'rgba(245,158,11,0.10)', color: '#F59E0B', dot: '#F59E0B' },
};

function scoreColor(s: number): string {
  if (s >= 8.5) return '#00BC7D';
  if (s >= 7.0) return '#0485F7';
  if (s >= 5.5) return '#F59E0B';
  return '#EF4444';
}

type SortKey = 'title' | 'subject' | 'durationSecs' | 'attempts' | 'bestScore';
type SortDir = 'asc' | 'desc';

interface Props {
  onViewResults: (id: string) => void;
}

function formatDuration(secs: number | null): string {
  if (secs == null) return '—';
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function formatTimeLimit(mins: number | null): string {
  if (mins == null) return 'Untimed';
  return `${mins} min`;
}

/* ── Subject tag ── */
function SubjectTag({ subject }: { subject: string }) {
  const sc = SUBJECT_COLORS[subject] ?? { bg: '#F0F1F4', color: '#8A8D96' };
  return (
    <span className="sd-subject-tag" style={{ background: sc.bg, color: sc.color }}>
      {subject}
    </span>
  );
}

/* ── Status badge ── */
function StatusBadge({ status }: { status: StudentMyTestStatus }) {
  const done = status === 'completed';
  return (
    <span className={`sd-status-badge ${done ? 'sd-badge-completed' : 'sd-badge-in-progress'}`}>
      <span className="sd-badge-dot" style={{ background: done ? '#00BC7D' : '#F59E0B' }} />
      {done ? 'Completed' : 'In Progress'}
    </span>
  );
}

/* ── Difficulty badge ── */
function DiffBadge({ difficulty }: { difficulty: StudentMyTestDifficulty }) {
  const cls = { Easy: 'sd-diff-easy', Medium: 'sd-diff-medium', Hard: 'sd-diff-hard' }[difficulty];
  return <span className={`sd-diff-badge ${cls}`}>{difficulty}</span>;
}

/* ── Sortable TH ── */
function SortTh({
  label, col, sortBy, sortDir, onSort,
}: {
  label: string;
  col: SortKey;
  sortBy: SortKey;
  sortDir: SortDir;
  onSort: (col: SortKey) => void;
}) {
  const active = sortBy === col;
  return (
    <th
      className={`sd-th-sort${active ? ' sd-th-active' : ''}`}
      onClick={() => onSort(col)}
    >
      {label}
      <span style={{ marginLeft: 4, opacity: active ? 1 : 0.35, fontSize: 10 }}>
        {active ? (sortDir === 'asc' ? '↑' : '↓') : '↕'}
      </span>
    </th>
  );
}

/* ── Table view ── */
function TableView({ tests, sortBy, sortDir, onSort, onViewResults }: {
  tests: StudentMyTestItem[];
  sortBy: SortKey;
  sortDir: SortDir;
  onSort: (col: SortKey) => void;
  onViewResults: (id: string) => void;
}) {
  return (
    <table className="sd-tests-table">
      <thead>
        <tr>
          <SortTh label="Test"       col="title"     sortBy={sortBy} sortDir={sortDir} onSort={onSort} />
          <SortTh label="Subject"    col="subject"   sortBy={sortBy} sortDir={sortDir} onSort={onSort} />
          <th>Status</th>
          <SortTh label="Due"        col="durationSecs" sortBy={sortBy} sortDir={sortDir} onSort={onSort} />
          <th>Difficulty</th>
          <SortTh label="Attempts"   col="attempts"  sortBy={sortBy} sortDir={sortDir} onSort={onSort} />
          <SortTh label="Best Score" col="bestScore" sortBy={sortBy} sortDir={sortDir} onSort={onSort} />
          <th />
        </tr>
      </thead>
      <tbody>
        {tests.map(t => (
          <tr key={t.sessionId}>
            <td style={{ minWidth: 190 }}>
              <div className="sd-td-title-main">{t.title}</div>
              <div className="sd-td-title-sub">
                {t.questions} q · {formatTimeLimit(t.timeLimit)} · {t.assignedBy}
              </div>
            </td>
            <td><SubjectTag subject={t.subject} /></td>
            <td><StatusBadge status={t.status} /></td>
            <td style={{ fontSize: 12.5, color: '#5C5E64', whiteSpace: 'nowrap' }}>
              {formatDuration(t.durationSecs)}
            </td>
            <td><DiffBadge difficulty={t.difficulty} /></td>
            <td style={{ fontSize: 13, color: '#5C5E64', fontWeight: 500, textAlign: 'center' }}>{t.attempts}</td>
            <td>
              {t.bestScore != null
                ? <span className="sd-score-num" style={{ color: scoreColor(t.bestScore) }}>{t.bestScore}<em>/10</em></span>
                : <span style={{ fontSize: 12, color: '#8A8D96' }}>—</span>}
            </td>
            <td>
              <button className="sd-action-btn" onClick={() => onViewResults(t.sessionId)}>
                View Results
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/* ── Card list view ── */
function CardListView({ tests, onViewResults }: { tests: StudentMyTestItem[]; onViewResults: (id: string) => void }) {
  return (
    <div className="sd-test-card-list">
      {tests.map(t => {
        const sc = SUBJECT_COLORS[t.subject] ?? { dot: '#8A8D96', bg: '#F0F1F4', color: '#8A8D96' };
        return (
          <div className="sd-test-card-row" key={t.sessionId}>
            <div className="sd-tcr-subj-dot" style={{ background: sc.dot }} />
            <div className="sd-tcr-body">
              <div className="sd-tcr-top">
                <span className="sd-tcr-title">{t.title}</span>
                <SubjectTag subject={t.subject} />
                <StatusBadge status={t.status} />
                <DiffBadge difficulty={t.difficulty} />
              </div>
              <div className="sd-tcr-meta">
                <span className="sd-tcr-meta-item">
                  <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                    <circle cx="5.5" cy="5.5" r="4" stroke="currentColor" strokeWidth="1.2"/>
                    <path d="M5.5 3.5v2.5l1.5 1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                  </svg>
                  {formatTimeLimit(t.timeLimit)}
                </span>
                <span className="sd-tcr-meta-item">
                  <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                    <rect x="1" y="1.5" width="9" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
                    <path d="M3.5 4.5h4M3.5 6.5h2.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/>
                  </svg>
                  {t.questions} questions
                </span>
                <span className="sd-tcr-meta-item">{t.attempts} attempt{t.attempts !== 1 ? 's' : ''}</span>
                <span className="sd-tcr-meta-item">{formatDuration(t.durationSecs)}</span>
                <span className="sd-tcr-meta-item">by {t.assignedBy}</span>
              </div>
            </div>
            <div className="sd-tcr-score-block">
              {t.bestScore != null ? (
                <>
                  <div className="sd-tcr-score-val" style={{ color: scoreColor(t.bestScore) }}>
                    {t.bestScore}<em>/10</em>
                  </div>
                  <div className="sd-tcr-score-label">best score</div>
                </>
              ) : (
                <div style={{ fontSize: 12, color: '#8A8D96', fontStyle: 'italic' }}>Not scored</div>
              )}
            </div>
            <button className="sd-action-btn" onClick={() => onViewResults(t.sessionId)}>
              View Results
            </button>
          </div>
        );
      })}
    </div>
  );
}

function TableSkeleton() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, padding: '8px 0' }}>
      {Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full rounded-lg" />
      ))}
    </div>
  );
}

/* ── Main screen ── */
export const MyTestsScreen: React.FC<Props> = ({ onViewResults }) => {
  const { data, isLoading, isError } = useStudentMyTestsQuery();
  const tests = data?.tests ?? [];

  const [view, setView] = useState<'table' | 'cards'>('table');
  const [statusFilter, setStatusFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortKey>('durationSecs');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const subjects = useMemo(
    () => [...new Set(tests.map(t => t.subject))],
    [tests],
  );

  const filtered = useMemo(() => {
    return tests
      .filter(t => statusFilter === 'all' || t.status === statusFilter)
      .filter(t => subjectFilter === 'all' || t.subject === subjectFilter)
      .slice()
      .sort((a, b) => {
        let av: number | string;
        let bv: number | string;
        if (sortBy === 'bestScore') {
          av = a.bestScore ?? -1;
          bv = b.bestScore ?? -1;
        } else if (sortBy === 'durationSecs') {
          av = a.durationSecs ?? -1;
          bv = b.durationSecs ?? -1;
        } else if (sortBy === 'title' || sortBy === 'subject') {
          av = a[sortBy].toLowerCase();
          bv = b[sortBy].toLowerCase();
        } else {
          av = a[sortBy];
          bv = b[sortBy];
        }
        if (av === bv) return 0;
        return sortDir === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
      });
  }, [tests, statusFilter, subjectFilter, sortBy, sortDir]);

  const toggleSort = (key: SortKey) => {
    if (sortBy === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(key); setSortDir('asc'); }
  };

  const totalCount = data?.totalCount ?? 0;
  const inProgress = data?.inProgressCount ?? 0;

  return (
    <>
      <div className="sd-page-header">
        <div>
          <div className="sd-page-title">My Tests</div>
          <div className="sd-page-subtitle">
            {isLoading
              ? 'Loading tests…'
              : `${totalCount} test${totalCount !== 1 ? 's' : ''} total · ${inProgress} in progress`}
          </div>
        </div>
      </div>

      <div className="sd-section-card">
        <div className="sd-filter-bar">
          <select
            className="sd-filter-select"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            disabled={isLoading}
          >
            <option value="all">All statuses</option>
            <option value="completed">Completed</option>
            <option value="in-progress">In Progress</option>
          </select>

          <select
            className="sd-filter-select"
            value={subjectFilter}
            onChange={e => setSubjectFilter(e.target.value)}
            disabled={isLoading}
          >
            <option value="all">All subjects</option>
            {subjects.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          <span style={{ fontSize: 12, color: '#8A8D96' }}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </span>

          <div className="sd-view-toggle">
            <button
              className={`sd-view-btn${view === 'table' ? ' sd-view-btn-act' : ''}`}
              onClick={() => setView('table')}
            >
              <svg width="12" height="10" viewBox="0 0 12 10" fill="none">
                <rect y="0" width="12" height="2" rx="1" fill="currentColor"/>
                <rect y="4" width="12" height="2" rx="1" fill="currentColor"/>
                <rect y="8" width="12" height="2" rx="1" fill="currentColor"/>
              </svg>
              Table
            </button>
            <button
              className={`sd-view-btn${view === 'cards' ? ' sd-view-btn-act' : ''}`}
              onClick={() => setView('cards')}
            >
              <svg width="12" height="10" viewBox="0 0 12 10" fill="none">
                <rect y="0" width="12" height="4" rx="1.5" fill="currentColor" opacity="0.7"/>
                <rect y="6" width="12" height="4" rx="1.5" fill="currentColor" opacity="0.7"/>
              </svg>
              Cards
            </button>
          </div>
        </div>

        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#EF4444', fontSize: 13 }}>
            Could not load your tests. Please try again later.
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#8A8D96', fontSize: 13 }}>
            {tests.length === 0
              ? 'No tests yet. Join an exam to see it here.'
              : 'No tests match your filters.'}
          </div>
        ) : view === 'table' ? (
          <TableView
            tests={filtered}
            sortBy={sortBy}
            sortDir={sortDir}
            onSort={toggleSort}
            onViewResults={onViewResults}
          />
        ) : (
          <CardListView tests={filtered} onViewResults={onViewResults} />
        )}
      </div>
    </>
  );
};
