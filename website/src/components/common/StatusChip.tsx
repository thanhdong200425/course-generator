import { Chip } from '@heroui/react';
import type { ExamStatus } from '../../data/dashboard.mock';

interface StatusChipProps {
  status: ExamStatus;
  size?: 'sm' | 'md' | 'lg';
}

const STATUS_CONFIG = {
  published: { color: 'success' as const, label: 'Published' },
  draft:     { className: 'bg-gray-100 text-gray-600', label: 'Draft' },
  generating: { className: 'bg-blue-50 text-blue-600 border border-blue-200', label: 'Generating' },
};

export const StatusChip: React.FC<StatusChipProps> = ({ status, size = 'sm' }) => {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.draft;

  if ('color' in cfg) {
    return (
      <Chip color={cfg.color} variant="soft" size={size} className="capitalize">
        {cfg.label}
      </Chip>
    );
  }

  return (
    <span className={`inline-flex items-center text-[11px] font-medium px-2.5 py-0.5 rounded-full ${cfg.className}`}>
      {cfg.label}
    </span>
  );
};
