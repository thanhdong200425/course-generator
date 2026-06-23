import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Skeleton } from '@heroui/react';
import { useStudentTestComparisonQuery } from '@/services/student-analytics.service';
import type { TestComparisonAttempt } from '@/types/dtos/student-analytics.dto';
import { AttemptCard } from './AttemptCard';

function MiniAttemptChart({ attempts }: { attempts: TestComparisonAttempt[] }) {
  const { t } = useTranslation();
  if (attempts.length < 2) return null;

  const W = 480,
    H = 90;
  const PAD = { t: 24, r: 40, b: 22, l: 40 };
  const cW = W - PAD.l - PAD.r;
  const cH = H - PAD.t - PAD.b;

  const scores = attempts.map((a) => a.score);
  const minS = Math.min(...scores) - 0.8;
  const maxS = Math.max(...scores) + 0.8;
  const xOf = (i: number) => PAD.l + (i / (attempts.length - 1)) * cW;
  const yOf = (v: number) => PAD.t + cH - ((v - minS) / (maxS - minS)) * cH;
  const pts = attempts.map((a, i) => ({ ...a, x: xOf(i), y: yOf(a.score) }));
  const bestS = Math.max(...scores);

  const lp = pts
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');
  const ap =
    lp +
    ` L${pts[pts.length - 1].x.toFixed(1)},${(PAD.t + cH).toFixed(1)}` +
    ` L${pts[0].x.toFixed(1)},${(PAD.t + cH).toFixed(1)} Z`;

  return (
    <div style={{ margin: '16px 0 12px' }}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', maxWidth: 480, height: 'auto' }}
      >
        <defs>
          <linearGradient id="sd-mg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0485F7" stopOpacity="0.10" />
            <stop offset="100%" stopColor="#0485F7" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={ap} fill="url(#sd-mg)" />
        <path
          d={lp}
          fill="none"
          stroke="#0485F7"
          strokeWidth="2"
          strokeDasharray="5 3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {pts.map((p) => {
          const isBest = p.score === bestS;
          return (
            <g key={p.submissionId}>
              <circle
                cx={p.x}
                cy={p.y}
                r={isBest ? 5.5 : 4}
                fill={isBest ? '#0485F7' : '#fff'}
                stroke="#0485F7"
                strokeWidth="2"
              />
              <text
                x={p.x}
                y={p.y - 12}
                textAnchor="middle"
                fill="#111218"
                fontSize="11.5"
                fontWeight="700"
                fontFamily="Inter,sans-serif"
              >
                {p.score}{t('studentDashboard.units.outOfTen')}
              </text>
              <text
                x={p.x}
                y={H - 1}
                textAnchor="middle"
                fill="#8A8D96"
                fontSize="9.5"
                fontFamily="Inter,sans-serif"
              >
                {t('studentDashboard.comparison.attemptLabel', { n: p.n })}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

interface TestComparisonProps {
  enabled?: boolean;
}

export const TestComparison: React.FC<TestComparisonProps> = ({
  enabled = true,
}) => {
  const { t } = useTranslation();
  const { data, isLoading, isError } = useStudentTestComparisonQuery({
    enabled,
  });

  const tests = data?.tests ?? [];
  const [examId, setExamId] = useState<string | null>(null);

  useEffect(() => {
    if (!data) return;
    setExamId((prev) => {
      if (prev && data.tests.some((t) => t.examId === prev)) return prev;
      return data.defaultExamId;
    });
  }, [data]);

  if (isLoading) {
    return (
      <div className="sd-section-card">
        <Skeleton className="h-6 w-48 rounded-lg mb-3" />
        <Skeleton className="h-10 w-full rounded-xl mb-4" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="sd-section-card">
        <div className="sd-sc-title">{t('studentDashboard.comparison.title')}</div>
        <p className="sd-chart-empty" style={{ marginTop: 12 }}>
          {t('studentDashboard.comparison.loadError')}
        </p>
      </div>
    );
  }

  if (tests.length === 0) {
    return null;
  }

  const test = tests.find((t) => t.examId === examId) ?? tests[0];
  const bestScore = test.bestScore;

  return (
    <div className="sd-section-card">
      <div className="sd-sc-header">
        <div>
          <div className="sd-sc-title">{t('studentDashboard.comparison.title')}</div>
          <div className="sd-sc-sub">
            {t('studentDashboard.comparison.subtitle')}
          </div>
        </div>
      </div>

      <div className="sd-test-chips">
        {tests.map((entry) => (
          <button
            key={entry.examId}
            type="button"
            className={`sd-test-chip${test.examId === entry.examId ? ' sd-test-chip-act' : ''}`}
            onClick={() => setExamId(entry.examId)}
          >
            {entry.name}
            <small>
              ({t('studentDashboard.comparison.attemptsCount', { count: entry.attemptCount })})
            </small>
          </button>
        ))}
      </div>

      {test.attempts.length === 1 ? (
        <div className="sd-one-attempt">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="14" fill="#F0F1F4" />
            <path
              d="M16 10v7M16 19.5v1.5"
              stroke="#8A8D96"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <div>
            <strong>{t('studentDashboard.comparison.oneAttemptTitle')}</strong>
            <span>{t('studentDashboard.comparison.oneAttemptSubtitle')}</span>
          </div>
        </div>
      ) : (
        <>
          <MiniAttemptChart attempts={test.attempts} />
          <div className="sd-attempts-grid">
            {test.attempts.map((a, i) => (
              <AttemptCard
                key={a.submissionId}
                attempt={a}
                prev={i > 0 ? test.attempts[i - 1] : null}
                bestScore={bestScore}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
