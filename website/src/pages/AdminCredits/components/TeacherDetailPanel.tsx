import { useTranslation } from 'react-i18next';
import InlineEdit from './InlineEdit';
import CreditStatusBadge from './CreditStatusBadge';
import CreditSummaryCard from './CreditSummaryCard';
import PipelineCallLog from './PipelineCallLog';
import {
  currentMonthLabel,
  fmtK,
  fmtUSD,
  getStatus,
  initials,
  nextResetLabel,
} from '../utils';
import type { CallLog, Teacher } from '../types';

interface TeacherDetailPanelProps {
  teacher: Teacher;
  alertPct: number;
  onQuotaChange: (n: number) => void;
  logs: CallLog[];
  logsLoading: boolean;
}

export default function TeacherDetailPanel({
  teacher,
  alertPct,
  onQuotaChange,
  logs,
  logsLoading,
}: TeacherDetailPanelProps) {
  const { t } = useTranslation();
  const status = getStatus(teacher.used, teacher.quota, alertPct);
  const pct = Math.min((teacher.used / teacher.quota) * 100, 100);
  const barClr = status === 'blocked' ? '#EF4444' : status === 'warning' ? '#F59E0B' : '#00BC7D';

  return (
    <div className="flex-1 overflow-y-auto bg-[#F2F3F5]">
      <div className="px-7 py-6 flex flex-col gap-[18px]">
        {/* Header card */}
        <div className="bg-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.04),0_4px_18px_rgba(0,0,0,0.06)] px-6 py-5">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-[14px]">
              <div
                className="w-11 h-11 rounded-full grid place-items-center text-[14px] font-bold text-white shrink-0"
                style={{ background: teacher.clr }}
              >
                {initials(teacher.name)}
              </div>
              <div>
                <div className="font-['Work_Sans'] text-[17px] font-bold tracking-[-0.3px] text-[#111218] mb-0.5">
                  {teacher.name}
                </div>
                <div className="text-[12px] text-[#8A8D96]">{teacher.email}</div>
              </div>
            </div>
            <CreditStatusBadge status={status} />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-[6px] bg-[#F2F3F5] px-3 py-[6px] rounded-[9px]">
              <span className="text-[11.5px] font-medium text-[#8A8D96] whitespace-nowrap">{t('adminCredits.detail.monthlyQuota')}</span>
              <InlineEdit value={teacher.quota} onChange={onQuotaChange} suffix={t('adminCredits.detail.monthlyQuotaSuffix')} min={1} max={9999} />
            </div>
            <div className="flex items-center gap-[6px] bg-[#F2F3F5] px-3 py-[6px] rounded-[9px]">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M6 1.5L1 10.5h10L6 1.5z" stroke="#F59E0B" strokeWidth="1.2" strokeLinejoin="round" />
                <path d="M6 6.5V4.5M6 8.5v.3" stroke="#F59E0B" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              <span className="text-[11.5px] font-medium text-[#8A8D96] whitespace-nowrap">{t('adminCredits.detail.alertAt')}</span>
              <span className="text-[12.5px] font-semibold text-[#5C5E64]">{alertPct}%</span>
              <span className="text-[11.5px] font-medium text-[#8A8D96] whitespace-nowrap">{t('adminCredits.detail.ofQuota')}</span>
            </div>
            <div className="flex items-center gap-[6px] bg-[#F2F3F5] px-3 py-[6px] rounded-[9px]">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <rect x="1" y="1.5" width="10" height="9" rx="1.5" stroke="#8A8D96" strokeWidth="1.2" />
                <path d="M3.5 1v1.5M8.5 1v1.5M1 5h10" stroke="#8A8D96" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              <span className="text-[11.5px] font-medium text-[#8A8D96] whitespace-nowrap">{t('adminCredits.detail.resets')}</span>
              <span className="text-[12.5px] font-semibold text-[#5C5E64]">{nextResetLabel()}</span>
            </div>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-4 gap-[14px]">
          <CreditSummaryCard
            label={t('adminCredits.summary.creditsUsed')}
            value={teacher.used}
            valueColor={barClr}
            progressPct={pct}
            progressColor={barClr}
            sub={t('adminCredits.summary.creditsUsedSub', {
              used: teacher.used,
              quota: teacher.quota,
              pct: pct.toFixed(0),
            })}
          />
          <CreditSummaryCard
            label={t('adminCredits.summary.promptTokens')}
            value={fmtK(teacher.promptTokens)}
            sub={t('adminCredits.summary.promptTokensSub')}
          />
          <CreditSummaryCard
            label={t('adminCredits.summary.completionTokens')}
            value={fmtK(teacher.completionTokens)}
            sub={t('adminCredits.summary.completionTokensSub')}
          />
          <CreditSummaryCard
            label={t('adminCredits.summary.estCost', { month: currentMonthLabel() })}
            value={fmtUSD(teacher.cost)}
            valueClassName="!text-[24px]"
            sub={t('adminCredits.summary.estCostSub')}
          />
        </div>

        {/* Call log */}
        <PipelineCallLog logs={logs} loading={logsLoading} />
      </div>
    </div>
  );
}
