import { useEffect, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { useTranslation } from "react-i18next"
import { AnimatePresence, motion, type Variants } from "motion/react"
import { toast } from "sonner"
import { useForm, type Resolver } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import axiosInstance from "@/api/axios.instance"
import { API_ENDPOINTS } from "@/api/endpoints"
import { FlowSteps } from "@/components/common/FlowSteps"
import { usePageFileDrag } from "@/hooks/use-page-file-drag"
import { SOFT_SPRING } from "@/lib/motion"
import { generatingPath, type SlideJobSettings } from "@/types/models/create-flow.model"
import type { UploadHandoffState } from "@/types/models/upload-handoff.model"
import { DocumentsStep } from "./components/DocumentsStep"
import { PageSelectDialog } from "./components/PageSelectDialog"
import { SettingsStep } from "./components/SettingsStep"
import { useFileUploads } from "./hooks/useFileUploads"
import { evenSplit, uploadHubSchema, type UploadHubFormValues } from "./upload-hub.schemas"

type Step = "documents" | "settings"

const DEFAULT_QUESTIONS = 10
const defaultSplit = evenSplit(DEFAULT_QUESTIONS)

/** Step 1 ↔ step 2: slide in from the side we move to, and fade. `custom` is the direction (1 or -1). */
const stepVariants: Variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 48 }),
  center: { opacity: 1, x: 0, transition: SOFT_SPRING },
  exit: (dir: number) => ({ opacity: 0, x: dir * -48, transition: { duration: 0.15 } }),
}

const isHandoff = (state: unknown): state is UploadHandoffState =>
  typeof state === "object" && state != null && Array.isArray((state as UploadHandoffState).files)

/**
 * Upload Hub: two steps in one column.
 * 1. Documents: upload PDFs, pick pages, wait until they are ready.
 * 2. Settings: Exam or Slide settings, then start the generation job.
 */
export default function UploadHub() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()

  // The Dashboard can pass files and a mode in router state. Read it once, on the first render.
  const [handoff] = useState(() => (isHandoff(location.state) ? location.state : null))
  const handoffStarted = useRef(false)

  const [step, setStep] = useState<Step>("documents")
  const [direction, setDirection] = useState(1)
  const [isGenerating, setIsGenerating] = useState(false)

  const uploads = useFileUploads()
  const { readyFiles, filesReady, handleFiles, initialLoadDone } = uploads

  const form = useForm<UploadHubFormValues>({
    mode: "onChange",
    // The schema is a union; the form type is flat (see the schema file), so the resolver is cast.
    resolver: zodResolver(uploadHubSchema) as unknown as Resolver<UploadHubFormValues>,
    defaultValues: {
      mode: handoff?.mode ?? "exam",
      sourceReady: false,
      questionTypes: ["multiple"],
      numQuestions: DEFAULT_QUESTIONS,
      easyCount: defaultSplit.easy,
      mediumCount: defaultSplit.medium,
      hardCount: defaultSplit.hard,
      focus: "",
      numSlides: 8,
      density: "balanced",
      language: "en",
    },
  })

  // Copy file readiness into the form, so it counts in formState.isValid.
  useEffect(() => {
    form.setValue("sourceReady", filesReady, { shouldValidate: true })
  }, [filesReady, form])

  // Clear the router state at once, so a refresh does not upload the files again.
  useEffect(() => {
    if (location.state != null) navigate(location.pathname, { replace: true, state: null })
  }, [location.pathname, location.state, navigate])

  // Start the hand-off upload once. Wait for the list and the quota, so the quota check
  // and the merge with old uploads work. The ref guards against StrictMode running effects twice.
  useEffect(() => {
    if (!handoff || !initialLoadDone || handoffStarted.current) return
    handoffStarted.current = true
    handleFiles(handoff.files)
  }, [handoff, initialLoadDone, handleFiles])

  // Step 2 needs ready files. If none are ready (for example a new drop), show step 1.
  const currentStep: Step = filesReady ? step : "documents"

  const goTo = (next: Step) => {
    setDirection(next === "settings" ? 1 : -1)
    setStep(next)
  }

  // Files dropped anywhere on the page. On step 2, go back to step 1 to show them.
  const pageDragging = usePageFileDrag((dropped) => {
    if (currentStep === "settings") goTo("documents")
    handleFiles(dropped)
  })

  const onValid = async (data: UploadHubFormValues) => {
    if (isGenerating) return
    const uploadIds = readyFiles.map((f) => f.uploadId!)
    setIsGenerating(true)

    if (data.mode === "slide") {
      const slideSettings: SlideJobSettings = { numSlides: data.numSlides, density: data.density, language: data.language }
      try {
        const response = (await axiosInstance.post(API_ENDPOINTS.SLIDE_GENERATION.GENERATE_SLIDES, {
          uploadIds,
          ...slideSettings,
        })) as unknown as { jobId: string }
        navigate(generatingPath(response.jobId, "slide"), { state: slideSettings })
      } catch {
        toast.error(t("uploadHub.toasts.slideStartFailed"))
        setIsGenerating(false)
      }
      return
    }

    try {
      const response = (await axiosInstance.post(API_ENDPOINTS.EXAM_GENERATION.GENERATE_QUESTIONS, {
        uploadIds,
        numQuestions: data.numQuestions,
        difficultyDist: { easy: data.easyCount, medium: data.mediumCount, hard: data.hardCount },
        // Leave it out when blank, so the backend uses its general query.
        focus: data.focus?.trim() || undefined,
      })) as unknown as { jobId: string }
      navigate(generatingPath(response.jobId, "exam"))
    } catch {
      toast.error(t("uploadHub.toasts.startFailed"))
      setIsGenerating(false)
    }
  }

  return (
    <div className="mx-auto flex max-w-[760px] flex-col gap-8 pt-6 pb-10">
      <FlowSteps current={currentStep} />

      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.div key={currentStep} custom={direction} variants={stepVariants} initial="enter" animate="center" exit="exit">
          {currentStep === "documents" ? (
            <DocumentsStep uploads={uploads} pageDragging={pageDragging} onContinue={() => goTo("settings")} />
          ) : (
            <SettingsStep
              form={form}
              readyFiles={readyFiles}
              isGenerating={isGenerating}
              onGenerate={form.handleSubmit(onValid)}
              onBack={() => goTo("documents")}
            />
          )}
        </motion.div>
      </AnimatePresence>

      <PageSelectDialog picker={uploads.picker} />
    </div>
  )
}
