import React from 'react';
import type { TestComparisonAttempt } from '@/types/dtos/student-analytics.dto';

function accuracyColor(percent: number): string {
  if (percent >= 85) return '#00BC7D';
  if (percent >= 70) return '#0485F7';
  if (percent >= 55) return '#F59E0B';
  return '#EF4444';
}

interface AttemptCardProps {
  attempt: TestComparisonAttempt;
  prev: TestComparisonAttempt | null;
  bestScore: number;
}

export const AttemptCard: React.FC<AttemptCardProps> = ({ attempt, prev, bestScore }) => {
  const delta = prev ? Math.round((attempt.score - prev.score) * 10) / 10 : null;
  const isBest = attempt.score === bestScore;

  return (
    <div className={`sd-attempt-card${isBest ? ' sd-attempt-best' : ''}`}>
      <div className="sd-ac-badge-wrap">
        <span className="sd-ac-num">Attempt {attempt.n} · {attempt.date}</span>
        {isBest && <span className="sd-best-badge">Best</span>}
      </div>

      <div className="sd-ac-score">
        {attempt.score}<em>/10</em>
      </div>

      {delta !== null && (
        <div
          className="sd-ac-delta"
          style={{ color: delta > 0 ? '#00BC7D' : delta < 0 ? '#EF4444' : '#8A8D96' }}
        >
          {delta > 0 ? '▲' : delta < 0 ? '▼' : '→'} {Math.abs(delta)} pts vs prev attempt
        </div>
      )}

      <div className="sd-ac-stats">
        <div className="sd-ac-stat">
          <span className="sd-ac-stat-l">Time taken</span>
          <span className="sd-ac-stat-v">{attempt.time} min</span>
        </div>
        <div className="sd-ac-stat">
          <span className="sd-ac-stat-l">Accuracy</span>
          <span className="sd-ac-stat-v" style={{ color: accuracyColor(attempt.accuracy) }}>
            {attempt.accuracy}%
          </span>
        </div>
      </div>
    </div>
  );
};
