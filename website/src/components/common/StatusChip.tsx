import React from 'react';
import { Chip } from '@heroui/react';
import type { ExamStatus } from '../../types/models/exam.model';

interface StatusChipProps {
  status: ExamStatus;
  size?: 'sm' | 'md' | 'lg';
}

const STATUS_CONFIG: Record<ExamStatus, { label: string; className: string } | { label: string; color: 'success' | 'warning' | 'danger' | 'default' }> = {
  ready:      { color: 'success' as const, label: 'Ready' },
  draft:      { className: 'bg-gray-100 text-gray-600', label: 'Draft' },
  generating: { className: 'bg-blue-50 text-blue-600 border border-blue-200', label: 'Generating' },
  failed:     { color: 'danger' as const, label: 'Failed' },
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
