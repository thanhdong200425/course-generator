import { Chip } from '@heroui/react';
import {
  getCreditStatus,
  nextCreditResetLabel,
  type CreditStatus,
} from '@/utils/credit-status.utils';
import type { TeacherCreditSummary } from '@/types/models/teacher-settings.model';
import { cn } from '@/utils/cn';

const STATUS_CONFIG: Record<
  CreditStatus,
  { label: string; chipClass: string }
> = {
  ok: { label: 'Normal', chipClass: 'bg-green-50 text-success' },
  warning: { label: 'Low', chipClass: 'bg-amber-50 text-amber-600' },
  blocked: { label: 'Exhausted', chipClass: 'bg-red-50 text-error' },
};

interface CreditUsageBarProps {
  credit: TeacherCreditSummary;
}

export default function CreditUsageBar({ credit }: CreditUsageBarProps) {
  const { used, quota, alertThresholdPct } = credit;
  const pct = quota > 0 ? Math.min(100, Math.round((used / quota) * 100)) : 0;
  const status = getCreditStatus(used, quota, alertThresholdPct);
  const statusCfg = STATUS_CONFIG[status];

  return (
    <div className="rounded-xl border border-gray-100 bg-slate-50/80 p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-bold text-slate-900">AI credits this month</p>
          <p className="font-mono text-xs text-slate-500">
            {used} / {quota} credits · 1 credit = 1,000 tokens
          </p>
        </div>
        <Chip size="sm" className={cn('font-semibold', statusCfg.chipClass)}>
          {statusCfg.label}
        </Chip>
      </div>

      <div className="h-2.5 overflow-hidden rounded-full bg-slate-200">
        <div
          className={cn(
            'h-full rounded-full transition-all',
            status === 'blocked'
              ? 'bg-error'
              : status === 'warning'
                ? 'bg-amber-500'
                : 'bg-primary',
          )}
          style={{ width: `${pct}%` }}
        />
      </div>

      <p className="mt-2 text-[11px] text-slate-400">
        Alert at {alertThresholdPct}% quota · Resets on {nextCreditResetLabel()}
      </p>
    </div>
  );
}
