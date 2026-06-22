import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import type { TeacherDashboardActivityPoint } from '../../types/dtos/teacher-dashboard.dto';

type Range = '7d' | '30d' | '90d';

interface ActivityChartProps {
  data: Record<Range, TeacherDashboardActivityPoint[]>;
}

function easeOut(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function xAxisLabelAnchor(
  index: number,
  count: number,
): 'start' | 'middle' | 'end' {
  if (count <= 1) return 'middle';
  if (index === 0) return 'start';
  if (index === count - 1) return 'end';
  return 'middle';
}

/** Integer Y-axis ticks for exam counts (avoids duplicate 0,0,1,1,1 labels). */
function buildCountAxisTicks(maxValue: number): number[] {
  if (maxValue <= 0) return [0, 1];

  const top = Math.max(maxValue, Math.ceil(maxValue * 1.15));
  if (top <= 4) {
    return Array.from({ length: top + 1 }, (_, i) => i);
  }

  const step = Math.max(1, Math.ceil(top / 4));
  const ticks: number[] = [];
  for (let v = 0; v <= top; v += step) {
    ticks.push(v);
  }
  if (ticks[ticks.length - 1] !== top) {
    ticks.push(top);
  }
  return ticks;
}

export const ActivityChart: React.FC<ActivityChartProps> = ({ data }) => {
  const { t } = useTranslation();
  const [range, setRange] = useState<Range>('7d');
  const [animProgress, setAnimProgress] = useState(1);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const points = data[range] ?? [];
  const W = 640, H = 220;
  const pad = { l: 40, r: range === '7d' ? 36 : 28, t: 16, b: range === '7d' ? 28 : 36 };
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;
  const maxVal = points.length > 0 ? Math.max(...points.map((d) => d.value)) : 0;
  const yTicks = buildCountAxisTicks(maxVal);
  const scaleMax = yTicks[yTicks.length - 1] ?? 1;
  const step = innerW / Math.max(points.length - 1, 1);
  const baselineY = pad.t + innerH;

  useEffect(() => {
    setAnimProgress(0);
    let rafId: number;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 700);
      setAnimProgress(easeOut(t));
      if (t < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [range]);

  const coords = points.map((d, i) => {
    const value = Number.isFinite(d.value) ? d.value : 0;
    const y =
      maxVal === 0
        ? baselineY
        : pad.t + innerH - (value / scaleMax) * innerH * animProgress;
    return {
      x: pad.l + i * step,
      y: Number.isFinite(y) ? y : baselineY,
      raw: d,
    };
  });

  const linePath =
    coords.length > 0
      ? coords
          .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
          .join(' ')
      : `M ${pad.l} ${baselineY} L ${pad.l + innerW} ${baselineY}`;
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${baselineY} L ${coords[0].x.toFixed(1)} ${baselineY} Z`
      : `M ${pad.l} ${baselineY} L ${pad.l + innerW} ${baselineY} L ${pad.l + innerW} ${pad.t} L ${pad.l} ${pad.t} Z`;
  const handleMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    let nearest = 0, minDist = Infinity;
    coords.forEach((p, i) => {
      const d = Math.abs(p.x - x);
      if (d < minDist) { minDist = d; nearest = i; }
    });
    setHoverIdx(nearest);
  }, [coords]);

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5 flex flex-col gap-4">
      <div className="flex justify-between items-start gap-4">
        <div>
          <p className="text-[15px] font-semibold text-gray-900 tracking-tight">{t('dashboard.activity.title')}</p>
          <p className="text-xs text-gray-400 mt-0.5">{t('dashboard.activity.subtitle')}</p>
        </div>
        <div className="flex bg-gray-100 rounded-lg p-0.5 gap-0.5">
          {(['7d', '30d', '90d'] as Range[]).map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`min-w-0 px-2.5 h-7 text-xs font-medium rounded-md transition-all ${
                range === r
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'bg-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      {points.length === 0 ? (
        <div className="flex items-center justify-center h-48 text-sm text-gray-400">
          {t('dashboard.activity.empty')}
        </div>
      ) : (
      <div className="relative overflow-visible">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block overflow-visible"
          overflow="visible"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
            </linearGradient>
          </defs>

          {yTicks.map((tick) => {
            const y = pad.t + innerH - (tick / scaleMax) * innerH;
            return (
              <g key={tick}>
                <line x1={pad.l} y1={y} x2={W - pad.r} y2={y} stroke="#EEF1F4" strokeWidth="1" />
                <text x={pad.l - 8} y={y + 3} textAnchor="end" fontSize="10" fill="#A1A1AA">
                  {tick}
                </text>
              </g>
            );
          })}

          {points.map((d, i) => {
            const x = pad.l + i * step;
            const tickEvery =
              points.length <= 7 ? 1 : Math.ceil(points.length / 7);
            if (i % tickEvery !== 0 && i !== points.length - 1) return null;
            return (
              <text
                key={i}
                x={x}
                y={H - 6}
                textAnchor={xAxisLabelAnchor(i, points.length)}
                fontSize="9"
                fill="#A1A1AA"
              >
                {d.label}
              </text>
            );
          })}

          <path d={areaPath} fill="url(#areaFill)" />
          <path d={linePath} fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

          {coords.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={hoverIdx === i ? 5 : 0} fill="#2563eb" stroke="#fff" strokeWidth="2" />
          ))}

          {hoverIdx !== null && (
            <line
              x1={coords[hoverIdx].x} y1={pad.t}
              x2={coords[hoverIdx].x} y2={pad.t + innerH}
              stroke="#2563eb" strokeWidth="1" strokeDasharray="3 3" opacity="0.4"
            />
          )}
        </svg>

        {hoverIdx !== null && (
          <div
            className="absolute pointer-events-none bg-white border border-gray-200 rounded-lg px-3 py-2 shadow-md text-xs whitespace-nowrap"
            style={{ top: 56, left: `${(coords[hoverIdx].x / W) * 100}%`, transform: 'translateX(-50%)' }}
          >
            <p className="text-gray-400 text-[11px]">{points[hoverIdx].label}</p>
            <p className="font-semibold text-gray-900 mt-0.5">{t('dashboard.activity.examsCount', { count: points[hoverIdx].value })}</p>
          </div>
        )}
      </div>
      )}
    </div>
  );
};
