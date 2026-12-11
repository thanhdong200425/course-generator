import { cn } from '@/utils/cn';
import { useTranslation } from 'react-i18next';

interface ExamStatCardProps {
  period: string;
  subtitle?: string;
  value: number;
  iconBg: string;
  icon: React.ReactNode;
}

export default function ExamStatCard({
  period,
  subtitle,
  value,
  iconBg,
  icon,
}: ExamStatCardProps) {
  const { t } = useTranslation();
  return (
    <div className="bg-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.04),0_4px_18px_rgba(0,0,0,0.06)] px-6 pt-6 pb-[22px] flex flex-col gap-1.5 relative overflow-hidden">
      <div className="text-[11.5px] font-semibold text-[#5C5E64] tracking-[0.2px]">{period}</div>
      <div className="font-['Work_Sans'] font-bold text-[44px] tracking-[-2px] text-[#111218] leading-none my-0.5">
        {value}
      </div>
      <div className="text-[12.5px] text-[#8A8D96]">
        {subtitle ?? t('adminAnalytics.examsGenerated.subtitle')}
      </div>
      <div className={cn('absolute bottom-5 right-5 w-[38px] h-[38px] rounded-[11px] grid place-items-center', iconBg)}>
        {icon}
      </div>
    </div>
  );
}
