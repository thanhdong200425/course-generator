import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { Skeleton } from '@heroui/react';
import { useStudentTestResultsQuery } from '../../services/student-analytics.service';
import type { StudentMyTestDifficulty } from '../../types/dtos/student-analytics.dto';

const SUBJECT_COLORS: Record<string, { bg: string; color: string }> = {
  Biology: { bg: 'rgba(0,188,125,0.10)', color: '#00BC7D' },
  Math: { bg: 'rgba(4,133,247,0.10)', color: '#0485F7' },
  History: { bg: 'rgba(139,92,246,0.10)', color: '#8B5CF6' },
  Chemistry: { bg: 'rgba(245,158,11,0.10)', color: '#F59E0B' },
};

function scoreColor(s: number): string {
  if (s >= 8.5) return '#00BC7D';
  if (s >= 7.0) return '#0485F7';
  if (s >= 5.5) return '#F59E0B';
  return '#EF4444';
}

interface Props {
  sessionId: string;
  onBack: () => void;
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

function ResultsSkeleton() {
  return (
    <>
      <Skeleton className="h-8 w-28 rounded-lg mb-4" />
      <Skeleton className="h-36 w-full rounded-2xl mb-4" />
      <Skeleton className="h-64 w-full rounded-2xl" />
    </>
  );
}

export const TestResultsScreen: React.FC<Props> = ({ sessionId, onBack }) => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useStudentTestResultsQuery(sessionId);
  const [qFilter, setQFilter] = useState<'all' | 'correct' | 'wrong'>('all');

  if (isLoading) {
    return <ResultsSkeleton />;
  }

  if (isError || !data) {
    return (
      <>
        <button type="button" className="sd-back-btn" onClick={onBack}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M9 11L5 7l4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          {t('studentDashboard.results.back')}
        </button>
        <div className="sd-section-card" style={{ textAlign: 'center', padding: 40, color: '#EF4444', fontSize: 13 }}>
          {t('studentDashboard.results.loadError')}
        </div>
      </>
    );
  }

  const sc = SUBJECT_COLORS[data.subject] ?? { bg: '#F0F1F4', color: '#8A8D96' };
  const questions = data.items;
  const correctCount = data.totalCorrect ?? questions.filter(q => q.correct).length;
  const displayScore = data.score ?? 0;
  const filteredQ = qFilter === 'all'
    ? questions
    : questions.filter(q => qFilter === 'correct' ? q.correct : !q.correct);

  const diffCls = {
    Easy: 'sd-diff-easy',
    Medium: 'sd-diff-medium',
    Hard: 'sd-diff-hard',
  }[data.difficulty as StudentMyTestDifficulty];

  return (
    <>
      <button type="button" className="sd-back-btn" onClick={onBack}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M9 11L5 7l4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        {t('studentDashboard.results.back')}
      </button>

      <div className="sd-section-card">
        <div className="sd-result-hero">
          <div>
            <div className="sd-result-tags">
              <span className="sd-subject-tag" style={{ background: sc.bg, color: sc.color }}>{data.subject}</span>
              <span className={`sd-diff-badge ${diffCls}`}>{t(`studentDashboard.myTests.difficulty.${data.difficulty as StudentMyTestDifficulty}`)}</span>
              <span style={{ fontSize: 12, color: '#8A8D96' }}>{t('studentDashboard.results.by', { name: data.assignedBy })}</span>
            </div>
            <div className="sd-result-title">{data.title}</div>
            <div style={{ fontSize: 12.5, color: '#8A8D96' }}>
              {t('studentDashboard.results.meta', {
                questions: data.questionCount,
                timeLimit: formatTimeLimit(data.timeLimitMins, t),
                duration: formatDuration(data.durationSecs),
              })}
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            {data.submitted && data.score != null ? (
              <>
                <div className="sd-result-score" style={{ color: scoreColor(displayScore) }}>
                  {displayScore}
                  <span className="sd-result-score-denom">{t('studentDashboard.units.outOfTen')}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
                  <span style={{ fontSize: 12, color: '#8A8D96' }}>
                    {t('studentDashboard.results.correctOf', { correct: correctCount, total: data.totalQuestions })}
                  </span>
                  <span className={`sd-status-badge ${data.passed ? 'sd-badge-completed' : 'sd-badge-in-progress'}`}>
                    <span className="sd-badge-dot" style={{ background: data.passed ? '#00BC7D' : '#F59E0B' }} />
                    {data.passed ? t('studentDashboard.results.passed') : t('studentDashboard.results.belowPassing')}
                  </span>
                </div>
              </>
            ) : (
              <div style={{ fontSize: 13, color: '#8A8D96', fontStyle: 'italic' }}>
                {t('studentDashboard.results.notSubmitted')}
              </div>
            )}
          </div>
        </div>
      </div>

      {data.teacherFeedback && (
        <div className="sd-section-card">
          <div className="sd-sc-header" style={{ marginBottom: 14 }}>
            <div>
              <div className="sd-sc-title">{t('studentDashboard.results.teacherFeedback.title')}</div>
              <div className="sd-sc-sub">{t('studentDashboard.results.teacherFeedback.from', { name: data.assignedBy })}</div>
            </div>
          </div>
          <div className="sd-feedback-block">
            &ldquo;{data.teacherFeedback}&rdquo;
          </div>
        </div>
      )}

      <div className="sd-section-card">
        <div className="sd-sc-header">
          <div>
            <div className="sd-sc-title">{t('studentDashboard.results.questions.title')}</div>
            <div className="sd-sc-sub">
              {data.submitted
                ? t('studentDashboard.results.questions.breakdown', { correct: correctCount, incorrect: data.totalQuestions - correctCount })
                : t('studentDashboard.results.questions.submitPrompt')}
            </div>
          </div>
          {data.submitted && questions.length > 0 && (
            <div className="sd-range-tabs">
              {([['all', t('studentDashboard.results.filter.all')], ['correct', t('studentDashboard.results.filter.correct')], ['wrong', t('studentDashboard.results.filter.incorrect')]] as const).map(([k, l]) => (
                <button
                  key={k}
                  type="button"
                  className={`sd-range-tab${qFilter === k ? ' sd-range-tab-act' : ''}`}
                  onClick={() => setQFilter(k)}
                >
                  {l}
                  {k !== 'all' && (
                    <span style={{ marginLeft: 4, opacity: 0.6, fontSize: 10 }}>
                      ({k === 'correct' ? correctCount : data.totalQuestions - correctCount})
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {!data.submitted ? (
          <div style={{ textAlign: 'center', padding: '24px 0', color: '#8A8D96', fontSize: 13 }}>
            {t('studentDashboard.results.questions.noAnswers')}
          </div>
        ) : filteredQ.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 0', color: '#8A8D96', fontSize: 13 }}>
            {t('studentDashboard.results.questions.noMatch')}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {filteredQ.map(q => (
              <div
                key={q.n}
                className="sd-question-row"
                style={{
                  background: q.correct ? 'rgba(0,188,125,0.03)' : 'rgba(239,68,68,0.03)',
                  border: `1.5px solid ${q.correct ? 'rgba(0,188,125,0.15)' : 'rgba(239,68,68,0.14)'}`,
                }}
              >
                <div
                  className="sd-question-icon"
                  style={{
                    background: q.correct ? 'rgba(0,188,125,0.12)' : 'rgba(239,68,68,0.10)',
                  }}
                >
                  {q.correct ? (
                    <svg width="11" height="9" viewBox="0 0 11 9" fill="none">
                      <path d="M1.5 4.5l3 3 5-6" stroke="#00BC7D" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  ) : (
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path d="M2 2l6 6M8 2l-6 6" stroke="#EF4444" strokeWidth="1.6" strokeLinecap="round"/>
                    </svg>
                  )}
                </div>

                <div style={{ flex: 1 }}>
                  <div className="sd-question-num">{t('studentDashboard.results.questionNum', { n: q.n })}</div>
                  <div className="sd-question-text">{q.text}</div>
                  <div className="sd-question-answers">
                    <div className="sd-answer-pair">
                      <span className="sd-answer-label">{t('studentDashboard.results.yourAnswer')}</span>
                      <span
                        className="sd-answer-val"
                        style={{
                          background: q.correct ? 'rgba(0,188,125,0.10)' : 'rgba(239,68,68,0.08)',
                          color: q.correct ? '#00BC7D' : '#EF4444',
                        }}
                      >
                        {q.studentAnswer}
                      </span>
                    </div>
                    {!q.correct && (
                      <div className="sd-answer-pair">
                        <span className="sd-answer-label">{t('studentDashboard.results.correctAnswer')}</span>
                        <span className="sd-answer-val" style={{ background: 'rgba(0,188,125,0.10)', color: '#00BC7D' }}>
                          {q.correctAnswer}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
};
