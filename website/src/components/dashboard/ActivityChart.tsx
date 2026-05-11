import { useState, useEffect, useCallback } from 'react';
import type { ActivityPoint } from '../../data/dashboard.mock';

type Range = '7d' | '30d' | '90d';

interface ActivityChartProps {
  data: Record<Range, ActivityPoint[]>;
}

function easeOut(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export const ActivityChart: React.FC<ActivityChartProps> = ({ data }) => {
  const [range, setRange] = useState<Range>('7d');
  const [animProgress, setAnimProgress] = useState(1);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const points = data[range];
  const W = 640, H = 220;
  const pad = { l: 40, r: 16, t: 16, b: 28 };
  const innerW = W - pad.l - pad.r;
  const innerH = H - pad.t - pad.b;
  const max = Math.max(...points.map(d => d.value)) * 1.15;
  const step = innerW / Math.max(points.length - 1, 1);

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

  const coords = points.map((d, i) => ({
    x: pad.l + i * step,
    y: pad.t + innerH - (d.value / max) * innerH * animProgress,
    raw: d,
  }));

  const linePath = coords.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${pad.t + innerH} L ${coords[0].x} ${pad.t + innerH} Z`;
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map(t => Math.round(max * t));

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
          <p className="text-[15px] font-semibold text-gray-900 tracking-tight">Exam activity</p>
          <p className="text-xs text-gray-400 mt-0.5">Exams generated and reviewed</p>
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

      <div className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-auto block"
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
            </linearGradient>
          </defs>

          {yTicks.map((t, i) => {
            const y = pad.t + innerH - (i / 4) * innerH;
            return (
              <g key={i}>
                <line x1={pad.l} y1={y} x2={W - pad.r} y2={y} stroke="#EEF1F4" strokeWidth="1" />
                <text x={pad.l - 8} y={y + 3} textAnchor="end" fontSize="10" fill="#A1A1AA">{t}</text>
              </g>
            );
          })}

          {points.map((d, i) => {
            const x = pad.l + i * step;
            if (points.length > 14 && i % Math.ceil(points.length / 7) !== 0) return null;
            return (
              <text key={i} x={x} y={H - 8} textAnchor="middle" fontSize="10" fill="#A1A1AA">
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
            <p className="font-semibold text-gray-900 mt-0.5">{points[hoverIdx].value} exams</p>
          </div>
        )}
      </div>
    </div>
  );
};
