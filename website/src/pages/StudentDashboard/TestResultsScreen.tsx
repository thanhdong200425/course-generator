import React, { useState } from 'react';
import {
  MY_TESTS_DATA, SUBJECT_COLORS, TEACHER_FEEDBACK,
  getAttempts, getQuestions, scoreColor,
} from './mock';

interface Props {
  testId: string;
  onBack: () => void;
}

export const TestResultsScreen: React.FC<Props> = ({ testId, onBack }) => {
  const test = MY_TESTS_DATA.find(t => t.id === testId);
  if (!test) return null;

  const sc = SUBJECT_COLORS[test.subject] ?? { bg: '#F0F1F4', color: '#8A8D96' };
  const attempts = getAttempts(testId);
  const [selectedN, setSelectedN] = useState(attempts.length || 1);
  const [qFilter, setQFilter] = useState<'all' | 'correct' | 'wrong'>('all');

  const attempt = attempts.find(a => a.n === selectedN) ?? { n: 1, score: test.bestScore ?? 0 };
  const questions = getQuestions(test.subject, test.questions, attempt.score);
  const correctCount = questions.filter(q => q.correct).length;
  const passed = attempt.score >= 6.0;

  const filteredQ = qFilter === 'all'
    ? questions
    : questions.filter(q => qFilter === 'correct' ? q.correct : !q.correct);

  const diffCls = { Easy: 'sd-diff-easy', Medium: 'sd-diff-medium', Hard: 'sd-diff-hard' }[test.difficulty];

  return (
    <>
      {/* Back nav */}
      <button className="sd-back-btn" onClick={onBack}>
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
          <path d="M9 11L5 7l4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        My Tests
      </button>

      {/* Score hero */}
      <div className="sd-section-card">
        <div className="sd-result-hero">
          <div>
            <div className="sd-result-tags">
              <span className="sd-subject-tag" style={{ background: sc.bg, color: sc.color }}>{test.subject}</span>
              <span className={`sd-diff-badge ${diffCls}`}>{test.difficulty}</span>
              <span style={{ fontSize: 12, color: '#8A8D96' }}>by {test.assignedBy}</span>
            </div>
            <div className="sd-result-title">{test.title}</div>
            <div style={{ fontSize: 12.5, color: '#8A8D96' }}>
              {test.questions} questions · {test.timeLimit} min · Due {test.dueDate}
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div className="sd-result-score" style={{ color: scoreColor(attempt.score) }}>
              {attempt.score}
              <span className="sd-result-score-denom">/10</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
              <span style={{ fontSize: 12, color: '#8A8D96' }}>{correctCount}/{questions.length} correct</span>
              <span className={`sd-status-badge ${passed ? 'sd-badge-completed' : 'sd-badge-in-progress'}`}>
                <span className="sd-badge-dot" style={{ background: passed ? '#00BC7D' : '#F59E0B' }} />
                {passed ? 'Passed' : 'Below passing'}
              </span>
            </div>
          </div>
        </div>

        {/* Attempt selector */}
        {attempts.length > 1 && (
          <div className="sd-attempt-selector">
            {attempts.map(a => (
              <button
                key={a.n}
                className={`sd-attempt-selector-btn${selectedN === a.n ? ' sd-attempt-selector-btn-act' : ''}`}
                onClick={() => { setSelectedN(a.n); setQFilter('all'); }}
              >
                Attempt {a.n}
                <span style={{
                  fontFamily: "'Work Sans', sans-serif",
                  fontWeight: 700,
                  fontSize: 13,
                  color: scoreColor(a.score),
                }}>
                  {a.score}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Teacher feedback */}
      {TEACHER_FEEDBACK[testId] && (
        <div className="sd-section-card">
          <div className="sd-sc-header" style={{ marginBottom: 14 }}>
            <div>
              <div className="sd-sc-title">Teacher Feedback</div>
              <div className="sd-sc-sub">from {test.assignedBy}</div>
            </div>
          </div>
          <div className="sd-feedback-block">
            "{TEACHER_FEEDBACK[testId]}"
          </div>
        </div>
      )}

      {/* Questions breakdown */}
      <div className="sd-section-card">
        <div className="sd-sc-header">
          <div>
            <div className="sd-sc-title">Questions</div>
            <div className="sd-sc-sub">{correctCount} correct · {questions.length - correctCount} incorrect</div>
          </div>
          <div className="sd-range-tabs">
            {([['all', 'All'], ['correct', 'Correct'], ['wrong', 'Incorrect']] as const).map(([k, l]) => (
              <button
                key={k}
                className={`sd-range-tab${qFilter === k ? ' sd-range-tab-act' : ''}`}
                onClick={() => setQFilter(k)}
              >
                {l}
                {k !== 'all' && (
                  <span style={{ marginLeft: 4, opacity: 0.6, fontSize: 10 }}>
                    ({k === 'correct' ? correctCount : questions.length - correctCount})
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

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
                <div className="sd-question-num">Q{q.n}</div>
                <div className="sd-question-text">{q.text}</div>
                <div className="sd-question-answers">
                  <div className="sd-answer-pair">
                    <span className="sd-answer-label">Your answer</span>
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
                      <span className="sd-answer-label">Correct answer</span>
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
      </div>
    </>
  );
};
