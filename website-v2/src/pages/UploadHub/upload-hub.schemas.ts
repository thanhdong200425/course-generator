import { z } from "zod"

/**
 * Validation of the Upload Hub settings (step 2).
 *
 * - One form holds the fields of both modes, so values stay when the teacher switches tabs.
 * - A discriminated union on `mode` validates only the active mode.
 * - Cross-field rules (the difficulty split must equal `numQuestions`, a ready file is needed)
 *   are in `.superRefine`. Zod v4 does not allow refinements on one union member.
 */

export const QUESTION_TYPES = ["multiple", "single"] as const
export const SLIDE_DENSITIES = ["concise", "balanced", "detailed"] as const
export const SLIDE_LANGUAGES = ["en", "vi"] as const

export const MIN_QUESTIONS = 5
export const MAX_QUESTIONS = 50
export const QUESTION_STEP = 5
export const MIN_SLIDES = 5
export const MAX_SLIDES = 30
export const FOCUS_MAX = 300

const examMember = z.object({
  mode: z.literal("exam"),
  /** True when at least one file is ready and no file is still uploading or processing. */
  sourceReady: z.boolean(),
  questionTypes: z.array(z.enum(QUESTION_TYPES)).min(1, "validation.selectQuestionType"),
  numQuestions: z.number().int().min(MIN_QUESTIONS).max(MAX_QUESTIONS),
  easyCount: z.number().int().min(0),
  mediumCount: z.number().int().min(0),
  hardCount: z.number().int().min(0),
  /** Optional: what the exam should cover. The backend uses it for retrieval. */
  focus: z.string().max(FOCUS_MAX).optional(),
})

const slideMember = z.object({
  mode: z.literal("slide"),
  sourceReady: z.boolean(),
  numSlides: z.number().int().min(MIN_SLIDES).max(MAX_SLIDES),
  density: z.enum(SLIDE_DENSITIES),
  language: z.enum(SLIDE_LANGUAGES),
})

export const uploadHubSchema = z.discriminatedUnion("mode", [examMember, slideMember]).superRefine((data, ctx) => {
  if (!data.sourceReady) {
    ctx.addIssue({ code: "custom", path: ["sourceReady"], message: "validation.sourceRequired" })
  }
  if (data.mode === "exam" && data.easyCount + data.mediumCount + data.hardCount !== data.numQuestions) {
    ctx.addIssue({ code: "custom", path: ["hardCount"], message: "validation.allocateAll" })
  }
})

/**
 * Flat shape held by `useForm`. React Hook Form does not work well with a union type,
 * so the form is typed flat and the resolver is cast. The union still runs at runtime.
 */
export interface UploadHubFormValues {
  mode: "exam" | "slide"
  sourceReady: boolean
  questionTypes: (typeof QUESTION_TYPES)[number][]
  numQuestions: number
  easyCount: number
  mediumCount: number
  hardCount: number
  focus?: string
  numSlides: number
  density: (typeof SLIDE_DENSITIES)[number]
  language: (typeof SLIDE_LANGUAGES)[number]
}

export interface DifficultySplit {
  easy: number
  medium: number
  hard: number
}

/** Split `total` into 3 parts. The extra questions go to medium first, then easy. 10 → 3/4/3. */
export function evenSplit(total: number): DifficultySplit {
  const base = Math.floor(total / 3)
  const rest = total % 3
  return { easy: base + (rest === 2 ? 1 : 0), medium: base + (rest >= 1 ? 1 : 0), hard: base }
}

/**
 * Keep the teacher's ratio when the total changes (for example 2/6/2 of 10 → 4/12/4 of 20).
 * An empty split becomes an even split. The sum always equals `total`.
 */
export function scaleSplit(prev: DifficultySplit, total: number): DifficultySplit {
  const sum = prev.easy + prev.medium + prev.hard
  if (sum === 0) return evenSplit(total)
  const easy = Math.round((prev.easy / sum) * total)
  const hard = Math.min(total - easy, Math.round((prev.hard / sum) * total))
  return { easy, medium: total - easy - hard, hard }
}
