import { useState, useMemo, useRef, useCallback } from 'react';
import { cn } from '@/utils/cn';
import { useTranslation } from 'react-i18next';

interface DAUChartProps {
  data: { date: Date; value: number }[];
  isLoading?: boolean;
}

const VW = 880;
const VH = 220;
const PAD = { t: 16, r: 16, b: 44, l: 46 };
const cW = VW - PAD.l - PAD.r;
const cH = VH - PAD.t - PAD.b;

function xS(i: number, len: number) {
  return PAD.l + (i / Math.max(len - 1, 1)) * cW;
}
function yS(v: number, maxVal: number) {
  return PAD.t + cH - (v / maxVal) * cH;
}

function buildPath(points: { x: number; y: number }[]) {
  if (!points.length) return '';
  let p = `M${points[0].x},${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const dx = (points[i].x - points[i - 1].x) / 3;
    p += ` C${points[i - 1].x + dx},${points[i - 1].y} ${points[i].x - dx},${points[i].y} ${points[i].x},${points[i].y}`;
  }
  return p;
}

function fmtShort(date: Date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
function fmtFull(date: Date) {
  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function DAUChart({ data: allData, isLoading }: DAUChartProps) {
  const { t } = useTranslation();
  const [range, setRange] = useState(30);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [hoverPos, setHoverPos] = useState({ x: 0, y: 0 });
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const data = useMemo(() => allData.slice(Math.max(0, allData.length - range)), [allData, range]);
  const maxVal = useMemo(
    () => Math.ceil((Math.max(...data.map((d) => d.value)) * 1.2) / 50) * 50,
    [data],
  );

  const pts = useMemo(
    () =>
      data.map((d, i) => ({
        x: xS(i, data.length),
        y: yS(d.value, maxVal),
        date: d.date,
        value: d.value,
      })),
    [data, maxVal],
  );

  const linePath = useMemo(() => buildPath(pts), [pts]);
  const areaPath = useMemo(() => {
    if (!pts.length) return '';
    const last = pts[pts.length - 1];
    const first = pts[0];
    const base = VH - PAD.b;
    return `${linePath} L${last.x},${base} L${first.x},${base} Z`;
  }, [linePath, pts]);

  const yTicks = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => {
        const v = Math.round((maxVal / 4) * i);
        return { v, y: yS(v, maxVal) };
      }),
    [maxVal],
  );

  const xLabels = useMemo(() => {
    const step = range === 7 ? 1 : range === 30 ? 6 : 15;
    return data.reduce<{ i: number; d: (typeof data)[0] }[]>((acc, d, i) => {
      if (i % step === 0 || i === data.length - 1) acc.push({ i, d });
      return acc;
    }, []);
  }, [data, range]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const svg = svgRef.current;
      const container = containerRef.current;
      if (!svg || !container) return;

      const svgRect = svg.getBoundingClientRect();
      const cRect = container.getBoundingClientRect();
      const mouseX = ((e.clientX - svgRect.left) / svgRect.width) * VW;

      let minD = Infinity;
      let best = 0;
      pts.forEach((p, i) => {
        const d = Math.abs(p.x - mouseX);
        if (d < minD) {
          minD = d;
          best = i;
        }
      });

      setHoverIdx(best);
      setHoverPos({
        x: e.clientX - cRect.left,
        y: (pts[best].y / VH) * svgRect.height + (svgRect.top - cRect.top),
      });
    },
    [pts],
  );

  const hovered = hoverIdx !== null ? pts[hoverIdx] : null;

  return (
    <div className={cn("bg-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.04),0_4px_18px_rgba(0,0,0,0.06)]", isLoading && "opacity-60 pointer-events-none")}>
      <div className="flex items-start justify-between px-6 pt-[22px]">
        <div>
          <div className="font-['Work_Sans'] text-base font-bold tracking-[-0.3px] text-[#111218] mb-0.5">
            {t('adminAnalytics.dau.title')}
          </div>
          <div className="text-xs text-[#8A8D96]">{t('adminAnalytics.dau.subtitle')}</div>
        </div>
        <div className="flex bg-[#F2F3F5] rounded-[9px] p-[3px] gap-0.5">
          {([7, 30, 90] as const).map((r) => (
            <button
              key={r}
              onClick={() => {
                setRange(r);
                setHoverIdx(null);
              }}
              className={cn(
                'h-7 px-[13px] rounded-[7px] text-xs font-medium transition-all',
                r === range
                  ? 'bg-white text-[#0485F7] shadow-[0_1px_3px_rgba(0,0,0,0.09),0_0_0_1px_rgba(4,133,247,0.12)]'
                  : 'text-[#8A8D96] hover:text-[#5C5E64]',
              )}
            >
              {r}D
            </button>
          ))}
        </div>
      </div>

      <div
        ref={containerRef}
        className="px-6 pb-5 pt-3 relative select-none cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseLeave={() => setHoverIdx(null)}
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VW} ${VH}`}
          width="100%"
          style={{ display: 'block', overflow: 'visible' }}
        >
          <defs>
            <linearGradient id="dauGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0485F7" stopOpacity="0.13" />
              <stop offset="100%" stopColor="#0485F7" stopOpacity="0" />
            </linearGradient>
          </defs>

          {yTicks.map(({ v, y }) => (
            <g key={v}>
              <line
                x1={PAD.l}
                y1={y}
                x2={VW - PAD.r}
                y2={y}
                stroke="#E4E5E9"
                strokeWidth="1"
                strokeDasharray={v === 0 ? '' : '3,5'}
              />
              <text
                x={PAD.l - 9}
                y={y + 4}
                textAnchor="end"
                fill="#8A8D96"
                fontSize="11.5"
                fontFamily="Inter,sans-serif"
              >
                {v}
              </text>
            </g>
          ))}

          <path d={areaPath} fill="url(#dauGrad)" />
          <path
            d={linePath}
            fill="none"
            stroke="#0485F7"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {xLabels.map(({ i, d }) => (
            <text
              key={i}
              x={xS(i, data.length)}
              y={VH - PAD.b + 17}
              textAnchor="middle"
              fill="#8A8D96"
              fontSize="11"
              fontFamily="Inter,sans-serif"
            >
              {fmtShort(d.date)}
            </text>
          ))}

          {hovered && (
            <g>
              <line
                x1={hovered.x}
                y1={PAD.t}
                x2={hovered.x}
                y2={VH - PAD.b}
                stroke="#0485F7"
                strokeWidth="1.5"
                strokeDasharray="4,3"
                opacity="0.4"
              />
              <circle cx={hovered.x} cy={hovered.y} r="5.5" fill="white" stroke="#0485F7" strokeWidth="2.5" />
            </g>
          )}
        </svg>

        {hovered && (
          <div
            className="absolute bg-white border border-[#E4E5E9] rounded-[10px] px-[13px] py-[9px] pointer-events-none shadow-[0_4px_18px_rgba(0,0,0,0.10)] whitespace-nowrap z-20"
            style={{
              left: hoverPos.x,
              top: hoverPos.y,
              transform: 'translate(-50%, calc(-100% - 14px))',
            }}
          >
            <div className="text-[11px] text-[#8A8D96] mb-[3px]">{fmtFull(hovered.date)}</div>
            <div className="font-['Work_Sans'] text-xl font-bold tracking-[-0.5px] text-[#111218] flex items-baseline gap-[5px]">
              {hovered.value.toLocaleString()}
              <span className="font-['Inter'] text-[11.5px] font-normal text-[#8A8D96]">{t('adminAnalytics.dau.activeUsers')}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
