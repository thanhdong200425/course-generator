import { useCallback, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { AnimatePresence, motion } from "motion/react"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import type { SlideDraftSettings } from "@/lib/slide-draft"
import { staggerList } from "@/lib/motion"
import { useSlideExport } from "@/pages/SlideDeckDetail/hooks/useSlideExport"
import type { SaveCompleteSlideDeckPayload } from "@/services/slide.service"
import type { GeneratedSlideResponse } from "@/types/dtos/generate-slides.dto"
import type { Slide } from "@/types/models/slide-deck.model"
import { useIsDesktop } from "../hooks/useIsDesktop"
import { useSlideDraftAutosave } from "../hooks/useSlideDraftAutosave"
import { useSlideEditor } from "../hooks/useSlideEditor"
import { guessLanguage } from "../slide-review-utils"
import { SaveSlideDeckDialog } from "./SaveSlideDeckDialog"
import { SlideEditorPanel } from "./SlideEditorPanel"
import { SlideListItem } from "./SlideListItem"
import { SlideReviewActionBar } from "./SlideReviewActionBar"

interface Props {
  jobId: string
  generated: GeneratedSlideResponse[]
  settings: SlideDraftSettings
  initialSlides: Slide[]
}

/** Drop empty bullets (for example a new bullet the teacher never filled) before save and export. */
const cleanSlides = (slides: Slide[]): Slide[] => slides.map((s) => ({ ...s, bullets: s.bullets.filter((b) => b.trim().length > 0) }))

/**
 * The editor of Slide review: slide list on the left, editor panel on the right (sticky on desktop,
 * a bottom Sheet on smaller screens), the action bar and the save dialog.
 * Mount it with `key={jobId}`: the first slides are read only once.
 */
export function SlideReviewEditor({ jobId, generated, settings, initialSlides }: Props) {
  const { t } = useTranslation()
  const isDesktop = useIsDesktop()
  const editor = useSlideEditor(initialSlides)
  const { slides, plainSlides, selected, selectedId, selectedIndex, select, patch, duplicate, remove } = editor

  const savedRef = useRef(false)
  const [saveOpen, setSaveOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const { exporting, run } = useSlideExport()

  useSlideDraftAutosave({ jobId, generated, settings, slides: plainSlides, savedRef })

  // On small screens, picking a slide opens the editor Sheet.
  const openEditor = (id: string) => {
    select(id)
    if (!isDesktop) setSheetOpen(true)
  }

  const buildPayload = useCallback(
    (title: string): SaveCompleteSlideDeckPayload => {
      const clean = cleanSlides(plainSlides)
      return {
        title,
        numSlides: clean.length,
        // A draft fetched from the job has no settings: use the old default density, and guess the language.
        density: settings.density ?? "balanced",
        language: settings.language ?? guessLanguage(generated),
        slides: clean,
        ...(settings.subjectId ? { subjectId: settings.subjectId } : {}),
        ...(settings.chapterId ? { chapterId: settings.chapterId } : {}),
      }
    },
    [plainSlides, settings, generated],
  )

  const exportDeck = (format: "pptx" | "pdf") => {
    const clean = cleanSlides(plainSlides)
    // No deck title before save: use the first slide title (usually the cover).
    const title = clean[0]?.title.trim() || t("slides.untitledDeck")
    void run(format, { title, slides: clean })
  }

  const panel = selected ? (
    <SlideEditorPanel slide={selected} index={selectedIndex} onChange={(change) => patch(selected._id, change)} />
  ) : (
    <p className="py-10 text-center text-muted-foreground">{t("slideReview.selectHint")}</p>
  )

  return (
    <>
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{t("slideReview.title")}</h1>
        <p className="text-muted-foreground">{t("slideReview.subtitle", { count: slides.length })}</p>
      </header>

      {slides.length === 0 ? (
        <p className="rounded-xl bg-card px-6 py-14 text-center text-muted-foreground shadow-card dark:ring-1 dark:ring-border">
          {t("slideReview.noSlidesLeft")}
        </p>
      ) : (
        <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
          <motion.ul variants={staggerList} initial="hidden" animate="visible" className="relative flex min-w-0 flex-1 flex-col gap-3">
            {/* popLayout: a removed row leaves the layout at once, and the rows below slide up. */}
            <AnimatePresence mode="popLayout">
              {slides.map((slide, index) => (
                <SlideListItem
                  key={slide._id}
                  slide={slide}
                  index={index}
                  selected={slide._id === selectedId}
                  onSelect={() => openEditor(slide._id)}
                  onEdit={() => openEditor(slide._id)}
                  onDuplicate={() => duplicate(slide._id)}
                  onRemove={() => remove(slide._id)}
                />
              ))}
            </AnimatePresence>
          </motion.ul>

          {isDesktop && (
            <aside className="sticky top-24 max-h-[calc(100dvh-12rem)] w-[400px] shrink-0 overflow-y-auto rounded-xl bg-card p-6 shadow-card dark:ring-1 dark:ring-border">
              {panel}
            </aside>
          )}
        </div>
      )}

      <SlideReviewActionBar count={slides.length} exporting={exporting} onExport={exportDeck} onSave={() => setSaveOpen(true)} />

      {!isDesktop && (
        <Sheet open={sheetOpen && selected !== null} onOpenChange={setSheetOpen}>
          <SheetContent side="bottom" className="mx-auto max-h-[90dvh] w-full max-w-2xl gap-5 overflow-y-auto rounded-t-[30px] p-5 pb-8">
            <SheetHeader className="p-0 pr-10">
              <SheetTitle className="text-lg font-extrabold tracking-tight">
                {t("slideReview.editTitle", { number: selectedIndex + 1 })}
              </SheetTitle>
              <SheetDescription className="sr-only">{t("slideReview.subtitle", { count: slides.length })}</SheetDescription>
            </SheetHeader>
            {selected && (
              <SlideEditorPanel slide={selected} index={selectedIndex} onChange={(change) => patch(selected._id, change)} hideHeading />
            )}
          </SheetContent>
        </Sheet>
      )}

      <SaveSlideDeckDialog
        open={saveOpen}
        onOpenChange={setSaveOpen}
        jobId={jobId}
        buildPayload={buildPayload}
        count={slides.length}
        savedRef={savedRef}
      />
    </>
  )
}
