import { Button, Chip } from '@heroui/react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type {
  ActivityItem as ActivityItemType,
  ActivityType,
} from '@/types/models/notification.model';
import { formatRelativeDate } from '@/helpers/date';
import { cn } from '@/utils/cn';

const TYPE_CHIP: Record<
  ActivityType,
  {
    labelKey: string;
    color: 'success' | 'warning' | 'danger' | 'accent' | 'default';
  }
> = {
  EXAM_GENERATED: { labelKey: 'notifications.chip.exam', color: 'success' },
  EXAM_FAILED: { labelKey: 'notifications.chip.exam', color: 'danger' },
  EXAM_REVIEW_PENDING: {
    labelKey: 'notifications.chip.review',
    color: 'warning',
  },
  SESSION_SUBMISSION: {
    labelKey: 'notifications.chip.session',
    color: 'accent',
  },
  SESSION_STARTED: { labelKey: 'notifications.chip.session', color: 'accent' },
  CREDIT_WARNING: { labelKey: 'notifications.chip.credit', color: 'warning' },
  CREDIT_BLOCKED: { labelKey: 'notifications.chip.credit', color: 'danger' },
  PDF_UPLOAD: { labelKey: 'notifications.chip.upload', color: 'default' },
  CREDIT_USAGE: { labelKey: 'notifications.chip.credit', color: 'accent' },
};

interface ActivityItemProps {
  item: ActivityItemType;
}

export default function ActivityItem({ item }: ActivityItemProps) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const chip = TYPE_CHIP[item.type];

  const handleClick = () => {
    if (item.action?.href) navigate(item.action.href);
  };

  const handleAction = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (item.action?.href) navigate(item.action.href);
  };

  return (
    <article
      role="article"
      onClick={handleClick}
      className={cn(
        'group flex cursor-pointer gap-4 rounded-xl border border-gray-100 bg-white p-4 shadow-sm transition-all hover:border-blue-100 hover:shadow-md',
        item.action && 'cursor-pointer',
      )}
    >
      <div className="mt-0.5 shrink-0">
        <TypeIcon type={item.type} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="mb-1 flex flex-wrap items-start justify-between gap-2">
          <h4 className="text-sm font-semibold text-slate-900">{item.title}</h4>
          <div className="flex shrink-0 items-center gap-2">
            <Chip size="sm" color={chip.color} variant="soft" className="text-[10px] uppercase">
              {t(chip.labelKey)}
            </Chip>
            <time
              className="text-[11px] font-medium text-slate-400"
              dateTime={item.occurredAt}
            >
              {formatRelativeDate(item.occurredAt)}
            </time>
          </div>
        </div>

        <p className="line-clamp-2 text-sm text-slate-600">{item.body}</p>

        {item.action && (
          <Button
            size="sm"
            variant="ghost"
            className="mt-2 h-8 px-0 text-primary"
            onClick={handleAction}
          >
            {item.action.label} →
          </Button>
        )}
      </div>
    </article>
  );
}

function TypeIcon({ type }: { type: ActivityType }) {
  const className = 'flex h-10 w-10 items-center justify-center rounded-xl';

  const colors: Partial<Record<ActivityType, string>> = {
    EXAM_GENERATED: 'bg-green-50 text-success',
    EXAM_FAILED: 'bg-red-50 text-error',
    SESSION_SUBMISSION: 'bg-blue-50 text-primary',
    PDF_UPLOAD: 'bg-slate-100 text-slate-600',
    CREDIT_USAGE: 'bg-indigo-50 text-indigo-600',
    CREDIT_WARNING: 'bg-amber-50 text-amber-600',
    CREDIT_BLOCKED: 'bg-red-50 text-error',
  };

  const isCredit =
    type === 'CREDIT_USAGE' ||
    type === 'CREDIT_WARNING' ||
    type === 'CREDIT_BLOCKED';

  return (
    <div className={cn(className, colors[type] ?? 'bg-blue-50 text-primary')}>
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden
      >
        {isCredit ? (
          <>
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v10M9.5 9.5c0-1 1-1.5 2.5-1.5s2.5.5 2.5 1.5-1 1.5-2.5 1.5-2.5.5-2.5 1.5-2.5 1.5 1 .5 2.5 1.5 2.5 1.5" />
          </>
        ) : (
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
        )}
      </svg>
    </div>
  );
}
