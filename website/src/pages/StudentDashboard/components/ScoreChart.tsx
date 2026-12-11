import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface DataPoint {
  date: string;
  score: number;
}

interface HoveredPoint extends DataPoint {
  x: number;
  y: number;
}

interface ScoreChartProps {
  data: DataPoint[];
  rangeKey: string;
}

function smoothPath(pts: { x: number; y: number }[]): string {
  return pts
    .map((p, i) => {
      if (i === 0) return `M${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      const pr = pts[i - 1];
      const cx = (p.x - pr.x) * 0.38;
      return `C${(pr.x + cx).toFixed(1)},${pr.y.toFixed(1)} ${(p.x - cx).toFixed(1)},${p.y.toFixed(1)} ${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');
}

export const ScoreChart: React.FC<ScoreChartProps> = ({ data, rangeKey }) => {
  const { t } = useTranslation();
  const [hovered, setHovered] = useState<HoveredPoint | null>(null);

  const W = 800, H = 200;
  const PAD = { t: 16, r: 20, b: 36, l: 46 };
  const cW = W - PAD.l - PAD.r;
  const cH = H - PAD.t - PAD.b;

  const minScore = Math.min(...data.map(d => d.score));
  const yMin = Math.max(0, Math.floor(minScore - 1));
  const yMax = 10;

  const xOf = (i: number) => PAD.l + (i / Math.max(data.length - 1, 1)) * cW;
  const yOf = (v: number) => PAD.t + cH - ((v - yMin) / (yMax - yMin)) * cH;

  const pts = data.map((d, i) => ({ ...d, x: xOf(i), y: yOf(d.score) }));
  const lp = smoothPath(pts);
  const ap =
    lp +
    ` L${pts[pts.length - 1].x.toFixed(1)},${(PAD.t + cH).toFixed(1)}` +
    ` L${pts[0].x.toFixed(1)},${(PAD.t + cH).toFixed(1)} Z`;

  const gridVals: number[] = [];
  for (let v = Math.ceil(yMin / 2) * 2; v <= yMax; v += 2) gridVals.push(v);

  const showLabel = (i: number) => {
    const n = data.length;
    if (n <= 8) return true;
    if (n <= 13) return i % 2 === 0 || i === n - 1;
    return i % 3 === 0 || i === n - 1;
  };

  const tx = hovered
    ? Math.min(Math.max(hovered.x, PAD.l + 38), W - PAD.r - 38)
    : 0;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      style={{ width: '100%', height: 'auto', overflow: 'visible' }}
    >
      <defs>
        <linearGradient id="sd-cg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0485F7" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#0485F7" stopOpacity="0" />
        </linearGradient>
      </defs>

      {gridVals.map(v => (
        <g key={v}>
          <line
            x1={PAD.l} y1={yOf(v)} x2={W - PAD.r} y2={yOf(v)}
            stroke="rgba(0,0,0,0.05)" strokeWidth="1"
          />
          <text
            x={PAD.l - 8} y={yOf(v)}
            textAnchor="end" dominantBaseline="middle"
            fill="#8A8D96" fontSize="10" fontFamily="Inter,sans-serif"
          >
            {v}{t('studentDashboard.units.outOfTen')}
          </text>
        </g>
      ))}

      <path d={ap} fill="url(#sd-cg)" />
      <path
        d={lp} fill="none"
        stroke="#0485F7" strokeWidth="2.2"
        strokeLinecap="round" strokeLinejoin="round"
      />

      {pts.map((p, i) => (
        <g
          key={`${rangeKey}-${i}`}
          onMouseEnter={() => setHovered(p)}
          onMouseLeave={() => setHovered(null)}
          style={{ cursor: 'default' }}
        >
          <circle cx={p.x} cy={p.y} r="14" fill="transparent" />
          <circle
            cx={p.x} cy={p.y}
            r={hovered === p ? 5.5 : 3.5}
            fill="#0485F7" stroke="#fff" strokeWidth="2"
            style={{ transition: 'r 0.12s ease' }}
          />
        </g>
      ))}

      {hovered && (
        <g>
          <line
            x1={hovered.x} y1={PAD.t} x2={hovered.x} y2={PAD.t + cH}
            stroke="rgba(4,133,247,0.18)" strokeWidth="1" strokeDasharray="4 4"
          />
          <rect
            x={tx - 38} y={hovered.y - 50} width="76" height="34" rx="9"
            fill="#111218"
            style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}
          />
          <text
            x={tx} y={hovered.y - 30} textAnchor="middle"
            fill="white" fontSize="13" fontWeight="700" fontFamily="Inter,sans-serif"
          >
            {hovered.score}{t('studentDashboard.units.outOfTen')}
          </text>
          <text
            x={tx} y={hovered.y - 18} textAnchor="middle"
            fill="rgba(255,255,255,0.5)" fontSize="9.5" fontFamily="Inter,sans-serif"
          >
            {hovered.date}
          </text>
        </g>
      )}

      {pts.map((p, i) =>
        showLabel(i) ? (
          <text
            key={i} x={p.x} y={H - 3}
            textAnchor="middle"
            fill="#8A8D96" fontSize="10" fontFamily="Inter,sans-serif"
          >
            {p.date}
          </text>
        ) : null
      )}
    </svg>
  );
};
