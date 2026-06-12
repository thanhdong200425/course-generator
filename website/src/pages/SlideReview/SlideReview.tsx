import React, { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Button, Chip } from "@heroui/react";
import { Check, ChevronDown, Download } from "lucide-react";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { EXAM_STEPS } from "@/constants/steps";
import SortableSlideCard from "@/components/SortableSlideCard";
import SaveSlideDeckModal from "@/components/modals/SaveSlideDeckModal";
import type {
  GeneratedSlideResponse,
  SlideDensity,
  SlideLanguage,
} from "../../types/dtos/generate-slides.dto";
import type { Slide } from "../../types/models/slide-deck.model";
import {
  exportSlidesToPdf,
  exportSlidesToPptx,
} from "../../utils/slideExportUtils";

export interface SlideReviewLocationState {
  slides?: GeneratedSlideResponse[];
  density?: SlideDensity;
  language?: SlideLanguage;
  subjectId?: string;
  chapterId?: string;
}

type EditableSlide = Slide & { _id: string };

const SlideReview: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const locationState = (location.state ?? {}) as SlideReviewLocationState;
  const rawSlides = locationState.slides ?? null;

  const [slides, setSlides] = useState<EditableSlide[]>(
    () =>
      (rawSlides ?? []).map((s, i) => ({
        _id: `slide-${i}`,
        title: s.title,
        bullets: s.bullets,
        notes: s.notes,
      })),
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);

  useEffect(() => {
    if (!rawSlides) navigate("/dashboard", { replace: true });
  }, [navigate, rawSlides]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    setSlides((prev) => {
      const from = prev.findIndex((s) => s._id === active.id);
      const to = prev.findIndex((s) => s._id === over.id);
      if (from === -1 || to === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const patchSlide = (id: string, patch: Partial<Slide>) =>
    setSlides((prev) =>
      prev.map((s) => (s._id === id ? { ...s, ...patch } : s)),
    );

  const removeSlide = (id: string) =>
    setSlides((prev) => prev.filter((s) => s._id !== id));

  const plainSlides: Slide[] = useMemo(
    () =>
      slides.map(({ title, bullets, notes }) => ({ title, bullets, notes })),
    [slides],
  );

  const handleDownload = async (format: "pptx" | "pdf") => {
    setDownloadOpen(false);
    const deck = { title: "Untitled deck", slides: plainSlides };
    try {
      if (format === "pptx") await exportSlidesToPptx(deck);
      else exportSlidesToPdf(deck);
    } catch (error) {
      console.error(`Export to ${format} failed:`, error);
    }
  };

  return (
    <DashboardLayout backgroundColor="#F8F9FA">
      <div className="flex flex-col w-full max-w-5xl mx-auto px-4 py-8">
        {/* Stepper */}
        <div className="upload-hub-stepper mb-12">
          {EXAM_STEPS.map((step, index) => {
            const isCompleted = index < 2;
            const isActive = index === 2;
            return (
              <div
                key={step.id}
                className={`step-item ${isActive || isCompleted ? "step-active" : "step-inactive"}`}
              >
                <div className="step-number">
                  {isCompleted ? <Check width={16} height={16} /> : step.id}
                </div>
                <div className="step-label">{step.label}</div>
              </div>
            );
          })}
        </div>

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <h1 className="text-[#2B3437] text-[24px] font-bold leading-8 m-0">
              Review your slides
            </h1>
            <Chip className="bg-[#EEF3FF] text-[#0162DD] text-[12px] font-medium h-6.5 px-2 rounded-[5px] border-0 inline-flex items-center justify-center">
              {slides.length}
            </Chip>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setDownloadOpen((o) => !o)}
                className="border border-slate-200 text-[13px] font-medium text-slate-600 bg-white h-10 px-4 rounded-xl inline-flex items-center gap-2 transition cursor-pointer hover:bg-slate-50"
              >
                <Download size={16} />
                Export
                <ChevronDown size={16} />
              </button>
              {downloadOpen && (
                <div className="absolute top-full right-0 mt-2 w-52 bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-1">
                  <button
                    onClick={() => handleDownload("pptx")}
                    className="w-full text-left px-3 py-2 rounded-lg text-[13px] font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 flex items-center justify-between"
                  >
                    PowerPoint (.pptx)
                    <span className="text-[10px] font-bold bg-orange-50 text-orange-500 px-1.5 py-0.5 rounded">
                      PPTX
                    </span>
                  </button>
                  <button
                    onClick={() => handleDownload("pdf")}
                    className="w-full text-left px-3 py-2 rounded-lg text-[13px] font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 flex items-center justify-between"
                  >
                    PDF Document (.pdf)
                    <span className="text-[10px] font-bold bg-red-50 text-red-500 px-1.5 py-0.5 rounded">
                      PDF
                    </span>
                  </button>
                </div>
              )}
            </div>
            <Button
              className="bg-primary text-white text-[13px] font-medium h-10 px-5 rounded-xl inline-flex items-center gap-2 shadow-[0_10px_15px_-3px_rgba(0,86,210,0.2)] transition border-0 cursor-pointer hover:bg-[#004bb8]"
              isDisabled={slides.length === 0}
              onClick={() => setModalOpen(true)}
            >
              <Check size={18} />
              <span>Save deck</span>
            </Button>
          </div>
        </div>

        {/* Slide list */}
        <div className="w-full space-y-5">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={slides.map((s) => s._id)}
              strategy={verticalListSortingStrategy}
            >
              {slides.map((slide, index) => (
                <SortableSlideCard
                  key={slide._id}
                  id={slide._id}
                  index={index}
                  slide={slide}
                  onChange={(patch) => patchSlide(slide._id, patch)}
                  onRemove={() => removeSlide(slide._id)}
                />
              ))}
            </SortableContext>
          </DndContext>

          {slides.length === 0 && (
            <p className="py-16 text-center text-slate-400 text-sm">
              No slides left. Go back and generate again.
            </p>
          )}
        </div>
      </div>

      <SaveSlideDeckModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        slides={plainSlides}
        density={locationState.density ?? "balanced"}
        language={locationState.language ?? "en"}
        subjectId={locationState.subjectId}
        chapterId={locationState.chapterId}
      />
    </DashboardLayout>
  );
};

export default SlideReview;
