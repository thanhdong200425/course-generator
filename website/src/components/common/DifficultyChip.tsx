import { Chip } from "@heroui/react";

interface DifficultyChipProps {
  count: number;
  label: string;
  color: string;
}

const chipClassName =
  "px-3 h-7! font-[Inter,system-ui,sans-serif] bg-white border border-slate-200 text-[#586064] text-[12px] font-normal leading-4.5";

const DifficultyChip: React.FC<DifficultyChipProps> = ({
  count,
  label,
  color,
}) => (
  <Chip variant="secondary" className={chipClassName}>
    <div className="flex items-center gap-1.5">
      <span className={`w-1.5 h-1.5 rounded-full ${color}`} />
      {count} {label}
    </div>
  </Chip>
);

export default DifficultyChip;
