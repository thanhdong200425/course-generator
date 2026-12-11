import React from 'react';
import { Chip } from '@heroui/react';
import { useTranslation } from 'react-i18next';
import type { ExamStatus } from '../../types/models/exam.model';

interface StatusChipProps {
  status: ExamStatus;
  size?: 'sm' | 'md' | 'lg';
}

const STATUS_CONFIG: Record<ExamStatus, { labelKey: string; className: string } | { labelKey: string; color: 'success' | 'warning' | 'danger' | 'default' }> = {
  ready:      { color: 'success' as const, labelKey: 'status.ready' },
  draft:      { className: 'bg-gray-100 text-gray-600', labelKey: 'status.draft' },
  generating: { className: 'bg-blue-50 text-blue-600 border border-blue-200', labelKey: 'status.generating' },
  failed:     { color: 'danger' as const, labelKey: 'status.failed' },
};

export const StatusChip: React.FC<StatusChipProps> = ({ status, size = 'sm' }) => {
  const { t } = useTranslation();
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.draft;

  if ('color' in cfg) {
    return (
      <Chip color={cfg.color} variant="soft" size={size} className="capitalize">
        {t(cfg.labelKey)}
      </Chip>
    );
  }

  return (
    <span className={`inline-flex items-center text-[11px] font-medium px-2.5 py-0.5 rounded-full ${cfg.className}`}>
      {t(cfg.labelKey)}
    </span>
  );
};
