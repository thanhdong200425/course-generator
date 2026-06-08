import { cn } from "@/utils/cn";

export interface SegmentedOption {
  key: string;
  label: string;
}

interface SegmentedControlProps {
  options: SegmentedOption[];
  value: string;
  onChange: (key: string) => void;
  "aria-label"?: string;
  className?: string;
}

/**
 * Compact pill segmented control — a row of options where the active one is
 * highlighted. Used for single-choice settings such as slide density.
 */
export default function SegmentedControl({
  options,
  value,
  onChange,
  "aria-label": ariaLabel,
  className,
}: SegmentedControlProps) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        "flex w-full p-1 gap-1 rounded-[28px] bg-white border border-slate-200",
        className,
      )}
    >
      {options.map((option) => {
        const isActive = option.key === value;
        return (
          <button
            key={option.key}
            type="button"
            role="radio"
            aria-checked={isActive}
            className={cn(
              "flex-1 h-8 px-2 rounded-3xl border-none text-sm font-medium cursor-pointer transition-all",
              isActive
                ? "bg-blue-600 text-white shadow-[0_2px_8px_rgba(37,99,235,0.3)]"
                : "bg-transparent text-[#586064] hover:text-[#18181b]",
            )}
            onClick={() => onChange(option.key)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
