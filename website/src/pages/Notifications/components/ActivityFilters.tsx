import { Chip } from '@heroui/react';
import type { ActivityFilter } from '@/types/models/notification.model';
import { cn } from '@/utils/cn';

const FILTERS: { id: ActivityFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'exam', label: 'Exams' },
  { id: 'session', label: 'Sessions' },
  { id: 'upload', label: 'Uploads' },
  { id: 'credit', label: 'Credits' },
];

interface ActivityFiltersProps {
  active: ActivityFilter;
  onChange: (filter: ActivityFilter) => void;
}

export default function ActivityFilters({
  active,
  onChange,
}: ActivityFiltersProps) {
  return (
    <div
      role="tablist"
      aria-label="Filter activity"
      className="flex gap-2 overflow-x-auto pb-1 scrollbar-none"
    >
      {FILTERS.map((f) => {
        const isActive = active === f.id;
        return (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(f.id)}
            className={cn(
              'shrink-0 rounded-xl border px-3 py-1.5 text-[13px] font-semibold transition-colors',
              isActive
                ? 'border-primary bg-primary text-white shadow-sm'
                : 'border-gray-200 bg-white text-slate-600 hover:border-blue-200 hover:text-primary',
            )}
          >
            {f.label}
          </button>
        );
      })}
    </div>
  );
}
