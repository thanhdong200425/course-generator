import { useState, useRef, useEffect } from "react";
import { cn } from "@/utils/cn";
import { motion } from "motion/react";
import { useTranslation } from "react-i18next";

export interface MonthValue {
  year: number;
  month: number; // 1-indexed
}

interface MonthPickerProps {
  value?: MonthValue;
  onChange?: (value: MonthValue) => void;
  className?: string;
}

export default function MonthPicker({
  value,
  onChange,
  className,
}: MonthPickerProps) {
  const { t } = useTranslation();
  const months = t("adminAnalytics.monthPicker.months", {
    returnObjects: true,
  }) as string[];
  const now = new Date();
  const defaultValue: MonthValue = {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
  };

  const [internalSelected, setInternalSelected] =
    useState<MonthValue>(defaultValue);
  const selected = value ?? internalSelected;

  const [viewYear, setViewYear] = useState(selected.year);
  const [open, setOpen] = useState(false);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  useEffect(() => {
    if (!open) return;
    function onClickOutside(e: MouseEvent) {
      if (
        !triggerRef.current?.contains(e.target as Node) &&
        !popoverRef.current?.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, [open]);

  function selectMonth(month: number) {
    if (isFutureMonth(viewYear, month)) return;
    const next = { year: viewYear, month };
    setInternalSelected(next);
    onChange?.(next);
    setOpen(false);
  }

  function isFutureMonth(year: number, month: number) {
    return year > currentYear || (year === currentYear && month > currentMonth);
  }

  const canGoNextYear = viewYear < currentYear;

  const label = `${months[selected.month - 1]} ${selected.year}`;

  return (
    <div className={cn("relative inline-block", className)}>
      {/* Trigger */}
      <button
        ref={triggerRef}
        onClick={() => {
          setViewYear(selected.year);
          setOpen((o) => !o);
        }}
        className={cn(
          "flex items-center gap-1.5 text-[12.5px] font-medium text-[#8A8D96] bg-white",
          "border border-[#E4E5E9] px-3.5 py-[7px] rounded-[9px]",
          "shadow-[0_1px_3px_rgba(0,0,0,0.03)] cursor-pointer",
          "transition-[border-color,box-shadow]",
          "hover:border-[#0485F7] hover:shadow-[0_0_0_3px_rgba(4,133,247,0.08)] hover:text-[#5C5E64]",
          open &&
            "border-[#0485F7] shadow-[0_0_0_3px_rgba(4,133,247,0.08)] text-[#5C5E64]",
        )}
      >
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
          <rect
            x="1"
            y="2"
            width="11"
            height="10"
            rx="2"
            stroke="currentColor"
            strokeWidth="1.3"
          />
          <path
            d="M4 1v2M9 1v2M1 5.5h11"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </svg>
        {label}
        <svg
          width="10"
          height="10"
          viewBox="0 0 10 10"
          fill="none"
          className={cn(
            "transition-transform duration-150",
            open && "rotate-180",
          )}
        >
          <path
            d="M2 3.5l3 3 3-3"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {/* Popover */}
      {open && (
        <motion.div
          ref={popoverRef}
          className={cn(
            "absolute right-0 top-[calc(100%+6px)] z-50",
            "bg-white border border-[#E4E5E9] rounded-[14px]",
            "shadow-[0_4px_24px_rgba(0,0,0,0.10),0_1px_4px_rgba(0,0,0,0.05)]",
            "w-[228px] p-4",
            "animate-in fade-in-0 zoom-in-95 duration-150",
          )}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.1 }}
        >
          {/* Year navigation */}
          <div className="flex items-center justify-between mb-3">
            <button
              onClick={() => setViewYear((y) => y - 1)}
              aria-label={t("adminAnalytics.monthPicker.previousYear")}
              className="w-7 h-7 flex items-center justify-center rounded-[7px] text-[#8A8D96] hover:bg-[#F2F3F5] hover:text-[#111218] transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M9 3L5 7l4 4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
            <span className="text-[13.5px] font-semibold text-[#111218] tracking-[-0.2px]">
              {viewYear}
            </span>
            <button
              onClick={() => canGoNextYear && setViewYear((y) => y + 1)}
              disabled={!canGoNextYear}
              aria-label={t("adminAnalytics.monthPicker.nextYear")}
              className={cn(
                "w-7 h-7 flex items-center justify-center rounded-[7px] transition-colors",
                canGoNextYear
                  ? "text-[#8A8D96] hover:bg-[#F2F3F5] hover:text-[#111218]"
                  : "text-[#C8CAD0] cursor-not-allowed",
              )}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path
                  d="M5 3l4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>

          {/* Month grid */}
          <div className="grid grid-cols-4 gap-1">
            {months.map((name, i) => {
              const month = i + 1;
              const isSelected =
                selected.year === viewYear && selected.month === month;
              const isCurrent =
                currentYear === viewYear && currentMonth === month;
              const isFuture = isFutureMonth(viewYear, month);

              return (
                <button
                  key={name}
                  onClick={() => selectMonth(month)}
                  disabled={isFuture}
                  className={cn(
                    "h-9 rounded-[8px] text-[12.5px] font-medium transition-all",
                    isFuture
                      ? "text-[#C8CAD0] cursor-not-allowed"
                      : isSelected
                        ? "bg-[#0485F7] text-white shadow-[0_2px_8px_rgba(4,133,247,0.28)]"
                        : isCurrent
                          ? "text-[#0485F7] hover:bg-[rgba(4,133,247,0.07)]"
                          : "text-[#5C5E64] hover:bg-[#F2F3F5]",
                  )}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </motion.div>
      )}
    </div>
  );
}
