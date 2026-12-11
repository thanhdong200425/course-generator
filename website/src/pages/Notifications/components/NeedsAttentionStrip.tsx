import { Button } from '@heroui/react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { ActivityItem } from '@/types/models/notification.model';
import { cn } from '@/utils/cn';

const SEVERITY: Record<string, string> = {
  EXAM_FAILED: 'border-l-error bg-red-50/50',
  EXAM_REVIEW_PENDING: 'border-l-amber-500 bg-amber-50/40',
  CREDIT_WARNING: 'border-l-amber-500 bg-amber-50/40',
  CREDIT_BLOCKED: 'border-l-error bg-red-50/50',
  SESSION_STARTED: 'border-l-primary bg-blue-50/40',
};

interface NeedsAttentionStripProps {
  items: ActivityItem[];
}

export default function NeedsAttentionStrip({ items }: NeedsAttentionStripProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isEmpty = items.length === 0;

  return (
    <section
      aria-label={t('notifications.needsAttention.title')}
      className="flex flex-col gap-2 rounded-2xl border border-amber-100 bg-amber-50/30 p-4"
    >
      <h2 className="text-xs font-bold uppercase tracking-widest text-amber-700">
        {t('notifications.needsAttention.title')}
      </h2>
      {isEmpty ? (
        <p className="rounded-xl border border-gray-100 bg-white px-4 py-3 text-sm text-slate-500">
          {t('notifications.needsAttention.empty')}
        </p>
      ) : (
      <div className="flex flex-col gap-2">
        {items.map((item) => (
          <div
            key={item.id}
            className={cn(
              'flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-100 border-l-[3px] bg-white px-4 py-3 shadow-sm',
              SEVERITY[item.type] ?? 'border-l-primary',
            )}
          >
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900">{item.title}</p>
              <p className="text-xs text-slate-500">{item.body}</p>
            </div>
            {item.action && (
              <Button
                size="sm"
                variant="outline"
                className="shrink-0 font-semibold"
                onPress={() => navigate(item.action!.href)}
              >
                {item.action.label}
              </Button>
            )}
          </div>
        ))}
      </div>
      )}
    </section>
  );
}
