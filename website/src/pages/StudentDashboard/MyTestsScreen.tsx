import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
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

function formatTimeLimit(mins: number | null, t: TFunction): string {
  if (mins == null) return t('studentDashboard.myTests.untimed');
  return t('studentDashboard.myTests.timeLimit', { count: mins });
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
  const { t } = useTranslation();
  const done = status === 'completed';
  return (
    <span className={`sd-status-badge ${done ? 'sd-badge-completed' : 'sd-badge-in-progress'}`}>
      <span className="sd-badge-dot" style={{ background: done ? '#00BC7D' : '#F59E0B' }} />
      {done ? t('studentDashboard.myTests.status.completed') : t('studentDashboard.myTests.status.inProgress')}
    </span>
  );
}

/* ── Difficulty badge ── */
function DiffBadge({ difficulty }: { difficulty: StudentMyTestDifficulty }) {
  const { t } = useTranslation();
  const cls = { Easy: 'sd-diff-easy', Medium: 'sd-diff-medium', Hard: 'sd-diff-hard' }[difficulty];
  return <span className={`sd-diff-badge ${cls}`}>{t(`studentDashboard.myTests.difficulty.${difficulty}`)}</span>;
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
  const { t } = useTranslation();
  return (
    <table className="sd-tests-table">
      <thead>
        <tr>
          <SortTh label={t('studentDashboard.myTests.table.test')}       col="title"     sortBy={sortBy} sortDir={sortDir} onSort={onSort} />
          <SortTh label={t('studentDashboard.myTests.table.subject')}    col="subject"   sortBy={sortBy} sortDir={sortDir} onSort={onSort} />
          <th>{t('studentDashboard.myTests.table.status')}</th>
          <SortTh label={t('studentDashboard.myTests.table.due')}        col="durationSecs" sortBy={sortBy} sortDir={sortDir} onSort={onSort} />
          <th>{t('studentDashboard.myTests.table.difficulty')}</th>
          <SortTh label={t('studentDashboard.myTests.table.attempts')}   col="attempts"  sortBy={sortBy} sortDir={sortDir} onSort={onSort} />
          <SortTh label={t('studentDashboard.myTests.table.bestScore')} col="bestScore" sortBy={sortBy} sortDir={sortDir} onSort={onSort} />
          <th />
        </tr>
      </thead>
      <tbody>
        {tests.map(item => (
          <tr key={item.sessionId}>
            <td style={{ minWidth: 190 }}>
              <div className="sd-td-title-main">{item.title}</div>
              <div className="sd-td-title-sub">
                {t('studentDashboard.myTests.questionsShort', { count: item.questions })} · {formatTimeLimit(item.timeLimit, t)} · {item.assignedBy}
              </div>
            </td>
            <td><SubjectTag subject={item.subject} /></td>
            <td><StatusBadge status={item.status} /></td>
            <td style={{ fontSize: 12.5, color: '#5C5E64', whiteSpace: 'nowrap' }}>
              {formatDuration(item.durationSecs)}
            </td>
            <td><DiffBadge difficulty={item.difficulty} /></td>
            <td style={{ fontSize: 13, color: '#5C5E64', fontWeight: 500, textAlign: 'center' }}>{item.attempts}</td>
            <td>
              {item.bestScore != null
                ? <span className="sd-score-num" style={{ color: scoreColor(item.bestScore) }}>{item.bestScore}<em>{t('studentDashboard.units.outOfTen')}</em></span>
                : <span style={{ fontSize: 12, color: '#8A8D96' }}>—</span>}
            </td>
            <td>
              <button className="sd-action-btn" onClick={() => onViewResults(item.sessionId)}>
                {t('studentDashboard.myTests.viewResults')}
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
  const { t } = useTranslation();
  return (
    <div className="sd-test-card-list">
      {tests.map(item => {
        const sc = SUBJECT_COLORS[item.subject] ?? { dot: '#8A8D96', bg: '#F0F1F4', color: '#8A8D96' };
        return (
          <div className="sd-test-card-row" key={item.sessionId}>
            <div className="sd-tcr-subj-dot" style={{ background: sc.dot }} />
            <div className="sd-tcr-body">
              <div className="sd-tcr-top">
                <span className="sd-tcr-title">{item.title}</span>
                <SubjectTag subject={item.subject} />
                <StatusBadge status={item.status} />
                <DiffBadge difficulty={item.difficulty} />
              </div>
              <div className="sd-tcr-meta">
                <span className="sd-tcr-meta-item">
                  <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                    <circle cx="5.5" cy="5.5" r="4" stroke="currentColor" strokeWidth="1.2"/>
                    <path d="M5.5 3.5v2.5l1.5 1" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                  </svg>
                  {formatTimeLimit(item.timeLimit, t)}
                </span>
                <span className="sd-tcr-meta-item">
                  <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                    <rect x="1" y="1.5" width="9" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
                    <path d="M3.5 4.5h4M3.5 6.5h2.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/>
                  </svg>
                  {t('studentDashboard.myTests.questions', { count: item.questions })}
                </span>
                <span className="sd-tcr-meta-item">{t('studentDashboard.myTests.attemptsCount', { count: item.attempts })}</span>
                <span className="sd-tcr-meta-item">{formatDuration(item.durationSecs)}</span>
                <span className="sd-tcr-meta-item">{t('studentDashboard.myTests.by', { name: item.assignedBy })}</span>
              </div>
            </div>
            <div className="sd-tcr-score-block">
              {item.bestScore != null ? (
                <>
                  <div className="sd-tcr-score-val" style={{ color: scoreColor(item.bestScore) }}>
                    {item.bestScore}<em>{t('studentDashboard.units.outOfTen')}</em>
                  </div>
                  <div className="sd-tcr-score-label">{t('studentDashboard.myTests.bestScoreLabel')}</div>
                </>
              ) : (
                <div style={{ fontSize: 12, color: '#8A8D96', fontStyle: 'italic' }}>{t('studentDashboard.myTests.notScored')}</div>
              )}
            </div>
            <button className="sd-action-btn" onClick={() => onViewResults(item.sessionId)}>
              {t('studentDashboard.myTests.viewResults')}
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
  const { t } = useTranslation();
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
          <div className="sd-page-title">{t('studentDashboard.myTests.title')}</div>
          <div className="sd-page-subtitle">
            {isLoading
              ? t('studentDashboard.myTests.loading')
              : t('studentDashboard.myTests.summary', { count: totalCount, inProgress })}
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
            <option value="all">{t('studentDashboard.myTests.filters.allStatuses')}</option>
            <option value="completed">{t('studentDashboard.myTests.status.completed')}</option>
            <option value="in-progress">{t('studentDashboard.myTests.status.inProgress')}</option>
          </select>

          <select
            className="sd-filter-select"
            value={subjectFilter}
            onChange={e => setSubjectFilter(e.target.value)}
            disabled={isLoading}
          >
            <option value="all">{t('studentDashboard.myTests.filters.allSubjects')}</option>
            {subjects.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          <span style={{ fontSize: 12, color: '#8A8D96' }}>
            {t('studentDashboard.myTests.results', { count: filtered.length })}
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
              {t('studentDashboard.myTests.view.table')}
            </button>
            <button
              className={`sd-view-btn${view === 'cards' ? ' sd-view-btn-act' : ''}`}
              onClick={() => setView('cards')}
            >
              <svg width="12" height="10" viewBox="0 0 12 10" fill="none">
                <rect y="0" width="12" height="4" rx="1.5" fill="currentColor" opacity="0.7"/>
                <rect y="6" width="12" height="4" rx="1.5" fill="currentColor" opacity="0.7"/>
              </svg>
              {t('studentDashboard.myTests.view.cards')}
            </button>
          </div>
        </div>

        {isLoading ? (
          <TableSkeleton />
        ) : isError ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#EF4444', fontSize: 13 }}>
            {t('studentDashboard.myTests.loadError')}
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#8A8D96', fontSize: 13 }}>
            {tests.length === 0
              ? t('studentDashboard.myTests.emptyNone')
              : t('studentDashboard.myTests.emptyFiltered')}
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
