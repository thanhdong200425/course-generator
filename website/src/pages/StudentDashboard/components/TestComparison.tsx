import React, { useState } from 'react';
import { TESTS } from '../mock';
import { AttemptCard } from './AttemptCard';
import type { Attempt } from '../mock';

function MiniAttemptChart({ attempts }: { attempts: Attempt[] }) {
  if (attempts.length < 2) return null;

  const W = 480, H = 90;
  const PAD = { t: 24, r: 40, b: 22, l: 40 };
  const cW = W - PAD.l - PAD.r;
  const cH = H - PAD.t - PAD.b;

  const scores = attempts.map(a => a.score);
  const minS = Math.min(...scores) - 0.8;
  const maxS = Math.max(...scores) + 0.8;
  const xOf = (i: number) => PAD.l + (i / (attempts.length - 1)) * cW;
  const yOf = (v: number) => PAD.t + cH - ((v - minS) / (maxS - minS)) * cH;
  const pts = attempts.map((a, i) => ({ ...a, x: xOf(i), y: yOf(a.score) }));
  const bestS = Math.max(...scores);

  const lp = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const ap =
    lp +
    ` L${pts[pts.length - 1].x.toFixed(1)},${(PAD.t + cH).toFixed(1)}` +
    ` L${pts[0].x.toFixed(1)},${(PAD.t + cH).toFixed(1)} Z`;

  return (
    <div style={{ margin: '16px 0 12px' }}>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', maxWidth: 480, height: 'auto' }}>
        <defs>
          <linearGradient id="sd-mg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0485F7" stopOpacity="0.10" />
            <stop offset="100%" stopColor="#0485F7" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={ap} fill="url(#sd-mg)" />
        <path
          d={lp} fill="none"
          stroke="#0485F7" strokeWidth="2"
          strokeDasharray="5 3" strokeLinecap="round" strokeLinejoin="round"
        />
        {pts.map((p, i) => {
          const isBest = p.score === bestS;
          return (
            <g key={i}>
              <circle
                cx={p.x} cy={p.y} r={isBest ? 5.5 : 4}
                fill={isBest ? '#0485F7' : '#fff'}
                stroke="#0485F7" strokeWidth="2"
              />
              <text
                x={p.x} y={p.y - 12} textAnchor="middle"
                fill="#111218" fontSize="11.5" fontWeight="700" fontFamily="Inter,sans-serif"
              >
                {p.score}/10
              </text>
              <text
                x={p.x} y={H - 1} textAnchor="middle"
                fill="#8A8D96" fontSize="9.5" fontFamily="Inter,sans-serif"
              >
                Attempt {p.n}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export const TestComparison: React.FC = () => {
  const [testId, setTestId] = useState('t1');
  const test = TESTS.find(t => t.id === testId)!;
  const bestScore = Math.max(...test.attempts.map(a => a.score));

  return (
    <div className="sd-section-card">
      <div className="sd-sc-header">
        <div>
          <div className="sd-sc-title">Test Comparison</div>
          <div className="sd-sc-sub">Your performance across attempts on the same test</div>
        </div>
      </div>

      <div className="sd-test-chips">
        {TESTS.map(t => (
          <button
            key={t.id}
            className={`sd-test-chip${testId === t.id ? ' sd-test-chip-act' : ''}`}
            onClick={() => setTestId(t.id)}
          >
            {t.name}
            <small>({t.attempts.length} attempt{t.attempts.length !== 1 ? 's' : ''})</small>
          </button>
        ))}
      </div>

      {test.attempts.length === 1 ? (
        <div className="sd-one-attempt">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <circle cx="16" cy="16" r="14" fill="#F0F1F4" />
            <path d="M16 10v7M16 19.5v1.5" stroke="#8A8D96" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <div>
            <strong>Only 1 attempt so far</strong>
            <span>Retake this test to compare your improvement</span>
          </div>
        </div>
      ) : (
        <>
          <MiniAttemptChart attempts={test.attempts} />
          <div className="sd-attempts-grid">
            {test.attempts.map((a, i) => (
              <AttemptCard
                key={a.n}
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
