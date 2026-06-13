import { Image as ImageIcon } from "lucide-react";
import { cn } from "@/utils/cn";
import { normalizeLayout } from "@/constants/slideLayouts";
import type { Slide } from "@/types/models/slide-deck.model";

interface SlidePreviewProps {
  slide: Pick<Slide, "title" | "bullets" | "layout">;
  /** Base font-size driving the em-scaled content. `sm` = list thumbnail, `lg` = live preview. */
  size?: "sm" | "lg";
  className?: string;
}

/**
 * Renders a slide visually according to its layout. All inner sizing is in `em`
 * relative to the root font-size, so the same markup scales for the small list
 * thumbnail and the large editor preview.
 */
const SlidePreview: React.FC<SlidePreviewProps> = ({
  slide,
  size = "lg",
  className,
}) => {
  const layout = normalizeLayout(slide.layout);
  const title = slide.title?.trim() || "Untitled slide";
  const bullets = (slide.bullets ?? []).filter((b) => b.trim().length > 0);
  const baseFontSize = size === "sm" ? "6px" : "13px";

  const bulletList = (marker: "dot" | "square") => (
    <ul className="flex flex-col gap-[0.45em]">
      {bullets.map((b, i) => (
        <li
          key={i}
          className="flex items-start gap-[0.5em] text-[1em] leading-snug text-slate-600"
        >
          <span
            className={cn(
              "mt-[0.35em] shrink-0 bg-primary",
              marker === "dot"
                ? "w-[0.35em] h-[0.35em] rounded-full"
                : "w-[0.35em] h-[0.35em] rounded-[0.05em]",
            )}
          />
          <span className="line-clamp-2">{b}</span>
        </li>
      ))}
    </ul>
  );

  const renderBody = () => {
    switch (layout) {
      case "cover":
        return (
          <div className="flex h-full flex-col justify-center px-[1.4em] py-[1.2em]">
            <div className="mb-[0.7em] text-[0.7em] font-bold uppercase tracking-[0.18em] text-primary">
              Testmaker · Deck
            </div>
            <div className="text-[1.9em] font-extrabold leading-[1.1] text-slate-900 line-clamp-3">
              {title}
            </div>
            {bullets[0] && (
              <div className="mt-[0.6em] text-[1em] text-slate-500 line-clamp-2">
                {bullets[0]}
              </div>
            )}
          </div>
        );

      case "agenda":
        return (
          <div className="flex h-full flex-col px-[1.4em] py-[1.2em]">
            <div className="mb-[0.7em] text-[1.3em] font-bold text-slate-900 line-clamp-1">
              {title}
            </div>
            {bulletList("square")}
          </div>
        );

      case "two-column":
        return (
          <div className="flex h-full flex-col px-[1.4em] py-[1.2em]">
            <div className="mb-[0.7em] text-[1.3em] font-bold text-slate-900 line-clamp-1">
              {title}
            </div>
            <div className="flex min-h-0 flex-1 gap-[0.9em]">
              <div className="flex-1">{bulletList("dot")}</div>
              <div className="flex flex-1 items-center justify-center rounded-[0.4em] bg-slate-100 text-slate-300">
                <ImageIcon className="h-[1.6em] w-[1.6em]" />
              </div>
            </div>
          </div>
        );

      case "quote":
        return (
          <div className="flex h-full flex-col justify-center border-l-[0.35em] border-primary px-[1.4em] py-[1.2em]">
            <div className="font-serif text-[2.4em] leading-[0.6] text-primary">
              &ldquo;
            </div>
            <div className="mt-[0.3em] text-[1.25em] font-semibold leading-snug text-slate-800 line-clamp-4">
              {title}
            </div>
            {bullets[0] && (
              <div className="mt-[0.7em] text-[0.95em] text-slate-500 line-clamp-1">
                — {bullets[0]}
              </div>
            )}
          </div>
        );

      case "big-stat":
        return (
          <div className="flex h-full flex-col items-center justify-center px-[1.2em] py-[1.2em] text-center">
            <div className="text-[2.6em] font-extrabold leading-none text-primary line-clamp-2">
              {title}
            </div>
            {bullets[0] && (
              <div className="mt-[0.6em] text-[0.95em] text-slate-500 line-clamp-2">
                {bullets[0]}
              </div>
            )}
          </div>
        );

      case "bullets":
      default:
        return (
          <div className="flex h-full flex-col px-[1.4em] py-[1.2em]">
            <div className="mb-[0.7em] text-[1.3em] font-bold text-slate-900 line-clamp-2">
              {title}
            </div>
            {bulletList("dot")}
          </div>
        );
    }
  };

  return (
    <div
      className={cn("h-full w-full overflow-hidden bg-white text-slate-900", className)}
      style={{ fontSize: baseFontSize }}
    >
      {renderBody()}
    </div>
  );
};

export default SlidePreview;
