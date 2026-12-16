import { useTranslation } from "react-i18next"
import { motion } from "motion/react"
import { ArrowLeft, FileText, Loader2, Sparkles } from "@/components/icons"
import { useWatch, type UseFormReturn } from "react-hook-form"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { fadeUpItem, staggerList } from "@/lib/motion"
import type { UploadHubFormValues } from "../upload-hub.schemas"
import type { UploadedFile } from "../upload-hub.types"
import { ExamSettings } from "./ExamSettings"
import { SlideSettings } from "./SlideSettings"

interface SettingsStepProps {
  form: UseFormReturn<UploadHubFormValues>
  readyFiles: UploadedFile[]
  isGenerating: boolean
  onGenerate: () => void
  onBack: () => void
}

/** Step 2: the ready files, Exam / Slide tabs, the settings of the mode, and the generate button. */
export function SettingsStep({ form, readyFiles, isGenerating, onGenerate, onBack }: SettingsStepProps) {
  const { t } = useTranslation()
  const mode = useWatch({ control: form.control, name: "mode" })
  const { isValid } = form.formState

  return (
    <div className="flex flex-col gap-7">
      <header className="text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-balance md:text-4xl">{t("uploadHub.v2.settings.title")}</h1>
        <p className="mt-2 text-muted-foreground">{t("uploadHub.v2.settings.subtitle")}</p>
      </header>

      <section aria-label={t("uploadHub.v2.settings.filesLabel")} className="flex flex-wrap items-center gap-2">
        <motion.ul variants={staggerList} initial="hidden" animate="visible" className="flex min-w-0 flex-1 flex-wrap gap-2">
          {readyFiles.map((f) => (
            <motion.li
              key={f.id}
              variants={fadeUpItem}
              className="flex h-10 max-w-full items-center gap-2 rounded-2xl bg-accent px-3 text-sm font-bold text-accent-foreground"
            >
              <FileText className="size-4 shrink-0" aria-hidden />
              <span className="truncate">{f.name}</span>
            </motion.li>
          ))}
        </motion.ul>
        <Button variant="ghost" size="sm" onClick={onBack} className="h-11">
          <ArrowLeft aria-hidden />
          {t("uploadHub.v2.settings.changeDocs")}
        </Button>
      </section>

      {/* A div, not a form: Enter in a number field must not start a paid generation. */}
      <div
        className="flex flex-col gap-7 rounded-[34px] bg-card p-6 shadow-card ring-1 ring-transparent sm:p-8 dark:ring-border"
      >
        <Tabs
          value={mode}
          onValueChange={(v) => form.setValue("mode", v as UploadHubFormValues["mode"], { shouldValidate: true })}
          aria-label={t("uploadHub.creationMode")}
          className="gap-7"
        >
          <TabsList className="h-12 w-full sm:w-fit sm:self-center">
            <TabsTrigger value="exam" className="px-6">
              {t("uploadHub.tabExam")}
            </TabsTrigger>
            <TabsTrigger value="slide" className="px-6">
              {t("uploadHub.tabSlide")}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="exam">
            <motion.div initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}>
              <ExamSettings form={form} />
            </motion.div>
          </TabsContent>
          <TabsContent value="slide">
            <motion.div initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}>
              <SlideSettings control={form.control} />
            </motion.div>
          </TabsContent>
        </Tabs>

        <div className="flex flex-col items-center gap-2 border-t pt-6">
          <Button size="lg" onClick={onGenerate} disabled={isGenerating || !isValid} className="w-full sm:w-auto sm:min-w-56">
            {isGenerating ? <Loader2 className="animate-spin motion-reduce:animate-none" aria-hidden /> : <Sparkles aria-hidden />}
            {isGenerating ? t("common.starting") : mode === "exam" ? t("uploadHub.v2.generateExam") : t("uploadHub.v2.generateSlide")}
          </Button>
          <p className="text-xs text-muted-foreground">{t("uploadHub.estimatedProcessing", { seconds: 45 })}</p>
        </div>
      </div>
    </div>
  )
}
