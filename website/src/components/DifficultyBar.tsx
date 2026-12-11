import React from 'react';

interface DifficultyBarProps {
  easy: number;
  medium: number;
  hard: number;
  total: number;
}

export const DifficultyBar: React.FC<DifficultyBarProps> = ({ easy, medium, hard, total }) => {
  const safeTotal = total || 1;
  const easyWidth = (easy / safeTotal) * 100;
  const mediumWidth = (medium / safeTotal) * 100;
  const hardWidth = (hard / safeTotal) * 100;

  return (
    <div className="flex h-1.5 w-full overflow-hidden rounded-full">
      <div className="bg-emerald-500" style={{ width: `${easyWidth}%` }} />
      <div className="bg-amber-500" style={{ width: `${mediumWidth}%` }} />
      <div className="bg-red-500" style={{ width: `${hardWidth}%` }} />
    </div>
  );
};

