import { FileText, Minus, Plus } from "lucide-react";
import { cn } from "@/utils/cn";
import { SLIDE_LAYOUTS } from "@/constants/slideLayouts";
import type { SlideLayout } from "@/types/dtos/generate-slides.dto";
import type { Slide } from "@/types/models/slide-deck.model";
import SlidePreview from "./SlidePreview";

interface SlideEditorPanelProps {
  slide: Slide;
  index: number;
  onChange: (patch: Partial<Slide>) => void;
}

/** Right-hand "Edit slide" panel: live preview + layout, title and bullet editors. */
const SlideEditorPanel: React.FC<SlideEditorPanelProps> = ({
  slide,
  index,
  onChange,
}) => {
  const setLayout = (layout: SlideLayout) => onChange({ layout });

  const updateBullet = (i: number, value: string) => {
    const bullets = [...slide.bullets];
    bullets[i] = value;
    onChange({ bullets });
  };

  const removeBullet = (i: number) =>
    onChange({ bullets: slide.bullets.filter((_, idx) => idx !== i) });

  const addBullet = () => onChange({ bullets: [...slide.bullets, ""] });

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-[17px] font-bold text-slate-800">
          Edit slide {index + 1}
        </h2>
        <span className="inline-flex items-center rounded-full bg-[#EEF3FF] px-2.5 py-1 text-[12px] font-semibold text-primary">
          Live
        </span>
      </div>

      {/* Live preview */}
      <div className="mb-6 overflow-hidden rounded-xl border border-slate-200 shadow-sm">
        <SlidePreview slide={slide} size="lg" />
      </div>

      {/* Layout */}
      <div className="mb-5">
        <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Layout
        </label>
        <div className="grid grid-cols-3 gap-2">
          {SLIDE_LAYOUTS.map(({ value, label }) => {
            const active = slide.layout === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setLayout(value)}
                className={cn(
                  "rounded-xl border px-3 py-2 text-[13px] font-medium transition",
                  active
                    ? "border-primary bg-[#EEF3FF] text-primary"
                    : "border-slate-200 text-slate-600 hover:bg-slate-50",
                )}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Title */}
      <div className="mb-5">
        <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Title
        </label>
        <input
          value={slide.title}
          onChange={(e) => onChange({ title: e.target.value })}
          placeholder="Slide title"
          className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[14px] text-slate-800 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
      </div>

      {/* Bullets */}
      <div className="mb-5">
        <label className="mb-2 block text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Bullets
        </label>
        <div className="flex flex-col gap-2">
          {slide.bullets.map((bullet, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                value={bullet}
                onChange={(e) => updateBullet(i, e.target.value)}
                placeholder="Bullet point"
                className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-[14px] text-slate-700 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="button"
                onClick={() => removeBullet(i)}
                aria-label="Remove bullet"
                className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-500"
              >
                <Minus size={16} />
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addBullet}
          className="mt-3 inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:text-[#004bb8]"
        >
          <Plus size={16} /> Add bullet
        </button>
      </div>

      {/* Source */}
      <div className="flex items-center gap-2 border-t border-slate-100 pt-4 text-[13px] text-slate-400">
        <FileText size={15} />
        <span>Source: Generated summary</span>
      </div>
    </div>
  );
};

export default SlideEditorPanel;
