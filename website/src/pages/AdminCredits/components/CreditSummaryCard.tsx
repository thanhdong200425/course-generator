interface CreditSummaryCardProps {
  label: string;
  value: string | number;
  valueColor?: string;
  valueClassName?: string;
  sub?: React.ReactNode;
  progressPct?: number;
  progressColor?: string;
}

export default function CreditSummaryCard({
  label,
  value,
  valueColor,
  valueClassName = '',
  sub,
  progressPct,
  progressColor,
}: CreditSummaryCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.04),0_4px_18px_rgba(0,0,0,0.06)] px-5 py-[18px]">
      <div className="text-[11.5px] font-medium text-[#8A8D96] mb-2">{label}</div>
      <div
        className={`font-['Work_Sans'] text-[28px] font-bold tracking-[-1px] leading-none mb-[5px] ${valueClassName}`}
        style={{ color: valueColor ?? '#111218' }}
      >
        {value}
      </div>
      {progressPct !== undefined && (
        <div className="h-[5px] bg-[#E4E5E9] rounded-[5px] overflow-hidden my-[6px]">
          <div
            className="h-full rounded-[5px] transition-[width] duration-300"
            style={{ width: `${progressPct}%`, background: progressColor }}
          />
        </div>
      )}
      {sub && <div className="text-[11.5px] text-[#8A8D96]">{sub}</div>}
    </div>
  );
}
