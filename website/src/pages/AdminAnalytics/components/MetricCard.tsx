import { cn } from '@/utils/cn';

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  iconBg: string;
  footer?: React.ReactNode;
}

export default function MetricCard({ label, value, icon, iconBg, footer }: MetricCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.04),0_4px_18px_rgba(0,0,0,0.06)] p-5 flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-[#8A8D96]">{label}</span>
        <div className={cn('w-8 h-8 rounded-[9px] grid place-items-center shrink-0', iconBg)}>
          {icon}
        </div>
      </div>
      <div className="font-['Work_Sans'] font-bold text-[30px] leading-none tracking-[-1px] text-[#111218]">
        {typeof value === 'number' ? value.toLocaleString() : value}
      </div>
      {footer && <div className="text-xs text-[#8A8D96]">{footer}</div>}
    </div>
  );
}
