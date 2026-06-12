import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Plus, Trash2, X } from "lucide-react";
import type { Slide } from "../types/models/slide-deck.model";

interface Props {
  id: string;
  index: number;
  slide: Slide;
  onChange: (patch: Partial<Slide>) => void;
  onRemove: () => void;
}

/** A draggable, inline-editable slide card used on the Slide Review screen. */
const SortableSlideCard: React.FC<Props> = ({
  id,
  index,
  slide,
  onChange,
  onRemove,
}) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };

  const updateBullet = (i: number, value: string) => {
    const bullets = [...slide.bullets];
    bullets[i] = value;
    onChange({ bullets });
  };

  const removeBullet = (i: number) => {
    onChange({ bullets: slide.bullets.filter((_, idx) => idx !== i) });
  };

  const addBullet = () => {
    onChange({ bullets: [...slide.bullets, ""] });
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"
    >
      <div className="flex items-center gap-2 mb-3">
        <button
          type="button"
          className="cursor-grab active:cursor-grabbing text-slate-400 hover:text-slate-600 touch-none"
          aria-label="Drag to reorder"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={18} />
        </button>
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-blue-50 text-blue-600 text-xs font-bold">
          {index + 1}
        </span>
        <input
          value={slide.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="Slide title"
          className="flex-1 text-lg font-bold text-slate-800 bg-transparent border-b border-transparent hover:border-slate-200 focus:border-blue-500 focus:outline-none px-1 py-0.5"
        />
        <button
          type="button"
          onClick={onRemove}
          className="text-slate-400 hover:text-red-500 p-1"
          aria-label="Delete slide"
        >
          <Trash2 size={16} />
        </button>
      </div>

      <div className="flex flex-col gap-2 pl-8">
        {slide.bullets.map((bullet, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="text-slate-400 text-sm select-none">•</span>
            <input
              value={bullet}
              onChange={(e) => updateBullet(i, e.target.value)}
              placeholder="Bullet point"
              className="flex-1 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded-md px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white"
            />
            <button
              type="button"
              onClick={() => removeBullet(i)}
              className="text-slate-300 hover:text-red-500 p-1"
              aria-label="Remove bullet"
            >
              <X size={14} />
            </button>
          </div>
        ))}
        <button
          type="button"
          onClick={addBullet}
          className="self-start inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 mt-1"
        >
          <Plus size={14} /> Add bullet
        </button>
      </div>

      <div className="mt-4 pl-8">
        <label className="block text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
          Presenter notes
        </label>
        <textarea
          value={slide.notes}
          onChange={(e) => onChange({ notes: e.target.value })}
          rows={2}
          placeholder="Speaking notes for this slide…"
          className="w-full text-sm text-slate-600 bg-slate-50 border border-slate-200 rounded-md px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:bg-white resize-none"
        />
      </div>
    </div>
  );
};

export default SortableSlideCard;
