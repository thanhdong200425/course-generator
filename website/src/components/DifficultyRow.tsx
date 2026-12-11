import React from 'react';
import { Button, Chip } from '@heroui/react';

type DifficultyTone = 'easy' | 'medium' | 'hard';

interface DifficultyRowProps {
  label: string;
  bloomLabel: string;
  tone: DifficultyTone;
  value: number;
  max: number;
  onDecrease: () => void;
  onIncrease: () => void;
}

const toneClasses: Record<
  DifficultyTone,
  { dot: string; chip: string; value: string; fill: string }
> = {
  easy: {
    dot: 'bg-emerald-500',
    chip: 'bg-emerald-100 text-emerald-700',
    value: 'text-emerald-700',
    fill: 'bg-emerald-500',
  },
  medium: {
    dot: 'bg-amber-500',
    chip: 'bg-amber-100 text-amber-700',
    value: 'text-amber-700',
    fill: 'bg-amber-500',
  },
  hard: {
    dot: 'bg-red-500',
    chip: 'bg-red-100 text-red-700',
    value: 'text-red-700',
    fill: 'bg-red-500',
  },
};

export const DifficultyRow: React.FC<DifficultyRowProps> = ({
  label,
  bloomLabel,
  tone,
  value,
  max,
  onDecrease,
  onIncrease,
}) => {
  const classes = toneClasses[tone];
  const sliderMax = Math.max(max, value, 1);
  const fillPct = Math.min(100, (value / sliderMax) * 100);

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
          <span className={`h-2 w-2 shrink-0 rounded-full ${classes.dot}`} />
          <span className="text-[13px] font-medium text-slate-800">{label}</span>
          <Chip variant="soft" className={`h-5 text-[10px] ${classes.chip}`}>
            {bloomLabel}
          </Chip>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button isIconOnly size="sm" variant="tertiary" className="h-5 min-w-5 w-5 rounded" onPress={onDecrease}>
            −
          </Button>
          <span className={`min-w-6 text-center text-[13px] font-bold ${classes.value}`}>{value}</span>
          <Button isIconOnly size="sm" variant="tertiary" className="h-5 min-w-5 w-5 rounded" onPress={onIncrease}>
            +
          </Button>
        </div>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
        <div className={`h-full rounded-full transition-[width] ${classes.fill}`} style={{ width: `${fillPct}%` }} />
      </div>
      <div className="flex items-center justify-between text-[10px] text-slate-400">
        <span>0</span>
        <span>Tối đa: {max}</span>
      </div>
    </div>
  );
};

