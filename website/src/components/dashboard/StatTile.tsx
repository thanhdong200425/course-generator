import { useMemo } from "react";
import type { StatItem } from "../../data/dashboard.mock";

type StatTileProps = StatItem;

function SparklineSvg({ data }: { data: number[] }) {
  const path = useMemo(() => {
    const w = 88,
      h = 28;
    const min = Math.min(...data),
      max = Math.max(...data);
    const range = max - min || 1;
    return data
      .map((v, i) => {
        const x = (i / (data.length - 1)) * w;
        const y = h - ((v - min) / range) * h;
        return `${i === 0 ? "M" : "L"} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(" ");
  }, [data]);

  return (
    <svg width="88" height="28" viewBox="0 0 88 28" aria-hidden="true">
      <path
        d={path}
        fill="none"
        stroke="#2563eb"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export const StatTile: React.FC<StatTileProps> = ({
  label,
  value,
  delta,
  deltaDir,
  sparkline,
}) => {
  const deltaClass =
    deltaDir === "up"
      ? "bg-emerald-50 text-emerald-700"
      : deltaDir === "down"
        ? "bg-red-50 text-red-700"
        : "bg-gray-100 text-gray-500";

  const deltaIcon = deltaDir === "up" ? "↑" : deltaDir === "down" ? "↓" : "→";

  return (
    <div className="bg-white border border-gray-100 rounded-xl p-5 flex flex-col gap-3.5 hover:border-gray-200 transition-colors">
      <div className="flex justify-between items-center">
        <span className="text-xs font-medium text-gray-500">{label}</span>
        <span
          className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${deltaClass}`}
        >
          {deltaIcon} {delta}
        </span>
      </div>
      <div className="flex justify-between items-end">
        <span className="text-[28px] font-bold text-gray-900 leading-none tracking-tight">
          {value}
        </span>
        <SparklineSvg data={sparkline} />
      </div>
    </div>
  );
};
