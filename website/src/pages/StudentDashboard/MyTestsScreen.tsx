import React, { useState } from 'react';
import { MY_TESTS_DATA, SUBJECT_COLORS, dateVal, scoreColor } from './mock';
import type { MyTest } from './mock';

type SortKey = 'title' | 'subject' | 'dueDate' | 'attempts' | 'bestScore';
type SortDir = 'asc' | 'desc';

interface Props {
  onViewResults: (id: string) => void;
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
function StatusBadge({ status }: { status: MyTest['status'] }) {
  const done = status === 'completed';
  return (
    <span className={`sd-status-badge ${done ? 'sd-badge-completed' : 'sd-badge-in-progress'}`}>
      <span className="sd-badge-dot" style={{ background: done ? '#00BC7D' : '#F59E0B' }} />
      {done ? 'Completed' : 'In Progress'}
    </span>
  );
}

/* ── Difficulty badge ── */
function DiffBadge({ difficulty }: { difficulty: MyTest['difficulty'] }) {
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
  tests: MyTest[];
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
          <SortTh label="Due"        col="dueDate"   sortBy={sortBy} sortDir={sortDir} onSort={onSort} />
          <th>Difficulty</th>
          <SortTh label="Attempts"   col="attempts"  sortBy={sortBy} sortDir={sortDir} onSort={onSort} />
          <SortTh label="Best Score" col="bestScore" sortBy={sortBy} sortDir={sortDir} onSort={onSort} />
          <th />
        </tr>
      </thead>
      <tbody>
        {tests.map(t => (
          <tr key={t.id}>
            <td style={{ minWidth: 190 }}>
              <div className="sd-td-title-main">{t.title}</div>
              <div className="sd-td-title-sub">{t.questions} q · {t.timeLimit} min · {t.assignedBy}</div>
            </td>
            <td><SubjectTag subject={t.subject} /></td>
            <td><StatusBadge status={t.status} /></td>
            <td style={{ fontSize: 12.5, color: '#5C5E64', whiteSpace: 'nowrap' }}>{t.dueDate}</td>
            <td><DiffBadge difficulty={t.difficulty} /></td>
            <td style={{ fontSize: 13, color: '#5C5E64', fontWeight: 500, textAlign: 'center' }}>{t.attempts}</td>
            <td>
              {t.bestScore != null
                ? <span className="sd-score-num" style={{ color: scoreColor(t.bestScore) }}>{t.bestScore}<em>/10</em></span>
                : <span style={{ fontSize: 12, color: '#8A8D96' }}>—</span>}
            </td>
            <td>
              <button className="sd-action-btn" onClick={() => onViewResults(t.id)}>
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
function CardListView({ tests, onViewResults }: { tests: MyTest[]; onViewResults: (id: string) => void }) {
  return (
    <div className="sd-test-card-list">
      {tests.map(t => {
        const sc = SUBJECT_COLORS[t.subject] ?? { dot: '#8A8D96', bg: '#F0F1F4', color: '#8A8D96' };
        return (
          <div className="sd-test-card-row" key={t.id}>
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
                  {t.timeLimit} min
                </span>
                <span className="sd-tcr-meta-item">
                  <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                    <rect x="1" y="1.5" width="9" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.2"/>
                    <path d="M3.5 4.5h4M3.5 6.5h2.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/>
                  </svg>
                  {t.questions} questions
                </span>
                <span className="sd-tcr-meta-item">{t.attempts} attempt{t.attempts !== 1 ? 's' : ''}</span>
                <span className="sd-tcr-meta-item">Due {t.dueDate}</span>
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
            <button className="sd-action-btn" onClick={() => onViewResults(t.id)}>
              View Results
            </button>
          </div>
        );
      })}
    </div>
  );
}

/* ── Main screen ── */
export const MyTestsScreen: React.FC<Props> = ({ onViewResults }) => {
  const [view, setView] = useState<'table' | 'cards'>('table');
  const [statusFilter, setStatusFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [sortBy, setSortBy] = useState<SortKey>('dueDate');
  const [sortDir, setSortDir] = useState<SortDir>('asc');

  const subjects = [...new Set(MY_TESTS_DATA.map(t => t.subject))];

  const filtered = MY_TESTS_DATA
    .filter(t => statusFilter === 'all' || t.status === statusFilter)
    .filter(t => subjectFilter === 'all' || t.subject === subjectFilter)
    .slice()
    .sort((a, b) => {
      let av: number | string, bv: number | string;
      if (sortBy === 'bestScore') { av = a.bestScore ?? -1; bv = b.bestScore ?? -1; }
      else if (sortBy === 'dueDate') { av = dateVal(a.dueDate); bv = dateVal(b.dueDate); }
      else if (sortBy === 'title' || sortBy === 'subject') { av = a[sortBy].toLowerCase(); bv = b[sortBy].toLowerCase(); }
      else { av = a[sortBy] as number; bv = b[sortBy] as number; }
      if (av === bv) return 0;
      return sortDir === 'asc' ? (av > bv ? 1 : -1) : (av < bv ? 1 : -1);
    });

  const toggleSort = (key: SortKey) => {
    if (sortBy === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(key); setSortDir('asc'); }
  };

  const inProgress = MY_TESTS_DATA.filter(t => t.status === 'in-progress').length;

  return (
    <>
      <div className="sd-page-header">
        <div>
          <div className="sd-page-title">My Tests</div>
          <div className="sd-page-subtitle">{MY_TESTS_DATA.length} tests total · {inProgress} in progress</div>
        </div>
      </div>

      <div className="sd-section-card">
        <div className="sd-filter-bar">
          <select
            className="sd-filter-select"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="completed">Completed</option>
            <option value="in-progress">In Progress</option>
          </select>

          <select
            className="sd-filter-select"
            value={subjectFilter}
            onChange={e => setSubjectFilter(e.target.value)}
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

        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#8A8D96', fontSize: 13 }}>
            No tests match your filters.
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
