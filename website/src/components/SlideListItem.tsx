import {  CopyPlus, Pencil, Trash2 } from "lucide-react";
import { cn } from "@/utils/cn";
import { SLIDE_LAYOUT_LABEL, normalizeLayout } from "@/constants/slideLayouts";
import type { Slide } from "@/types/models/slide-deck.model";
import SlidePreview from "./SlidePreview";

interface SlideListItemProps {
  slide: Slide;
  index: number;
  selected: boolean;
  onSelect: () => void;
  onDuplicate: () => void;
  onRemove: () => void;
}

/** A read-only slide row on the left of the review screen. Click to edit on the right. */
const SlideListItem: React.FC<SlideListItemProps> = ({
  slide,
  index,
  selected,
  onSelect,
  onDuplicate,
  onRemove,
}) => {
  const number = String(index + 1).padStart(2, "0");
  const layoutLabel = SLIDE_LAYOUT_LABEL[normalizeLayout(slide.layout)];
  const summary = (slide.bullets ?? [])
    .filter((b) => b.trim().length > 0)
    .join(" · ");

  // Keep action-button clicks from also toggling selection.
  const stop =
    (fn: () => void) => (e: React.MouseEvent) => {
      e.stopPropagation();
      fn();
    };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      className={cn(
        "flex items-center gap-4 rounded-2xl border bg-white p-4 text-left transition cursor-pointer",
        selected
          ? "border-primary ring-1 ring-primary shadow-sm"
          : "border-slate-200 hover:border-slate-300 hover:shadow-sm",
      )}
    >
      {/* Thumbnail */}
      <div className="aspect-[4/3] w-[132px] shrink-0 overflow-hidden rounded-lg border border-slate-200">
        <SlidePreview slide={slide} size="sm" />
      </div>

      {/* Meta */}
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center gap-2">
          <span className="text-[13px] font-bold text-primary">{number}</span>
          <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            {layoutLabel}
          </span>
        </div>
        <h3 className="truncate text-[17px] font-bold text-slate-800">
          {slide.title?.trim() || "Untitled slide"}
        </h3>
        {summary && (
          <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-slate-500">
            {summary}
          </p>
        )}
      </div>

      {/* Actions */}
      <div className="flex shrink-0 flex-col gap-1.5 text-slate-400">
        <button
          type="button"
          onClick={stop(onSelect)}
          aria-label="Edit slide"
          className="rounded-lg p-1.5 transition hover:bg-slate-100 hover:text-slate-600"
        >
          <Pencil size={16} />
        </button>
        <button
          type="button"
          onClick={stop(onDuplicate)}
          aria-label="Duplicate slide"
          className="rounded-lg p-1.5 transition hover:bg-slate-100 hover:text-slate-600"
        >
          <CopyPlus size={16} />
        </button>
        <button
          type="button"
          onClick={stop(onRemove)}
          aria-label="Delete slide"
          className="rounded-lg p-1.5 transition hover:bg-red-50 hover:text-red-500"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </div>
  );
};

export default SlideListItem;
