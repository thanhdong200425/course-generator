import { z } from "zod";

/**
 * Validation for the UploadHub generator sidebar.
 *
 * The Generate button is shared between two tabs ("Creating exam" /
 * "Creating slide"), so validity depends on the active tab. We model that with
 * a discriminated union keyed on `mode`: only the active branch is validated.
 *
 * Cross-field rules (the difficulty allocation must sum to `numQuestions`) and
 * the shared source-file requirement live in a top-level `.superRefine`, since
 * zod v4 does not allow refinements on individual discriminated-union members.
 */

export const QUESTION_TYPES = ["multiple", "single"] as const;
export const SLIDE_DENSITIES = ["concise", "balanced", "detailed"] as const;
export const SLIDE_LANGUAGES = ["en", "vi"] as const;

export const MIN_QUESTIONS = 5;
export const MAX_QUESTIONS = 50;
export const MIN_SLIDES = 5;
export const MAX_SLIDES = 30;

const examMember = z.object({
  mode: z.literal("exam"),
  /** True when ≥1 uploaded file has finished processing and none are still in flight. */
  sourceReady: z.boolean(),
  questionTypes: z
    .array(z.enum(QUESTION_TYPES))
    .min(1, "validation.selectQuestionType"),
  numQuestions: z.number().int().min(MIN_QUESTIONS).max(MAX_QUESTIONS),
  easyCount: z.number().int().min(0),
  mediumCount: z.number().int().min(0),
  hardCount: z.number().int().min(0),
  /** Optional teacher focus: what the exam should cover. Drives retrieval. */
  focus: z.string().max(300).optional(),
});

const slideMember = z.object({
  mode: z.literal("slide"),
  sourceReady: z.boolean(),
  numSlides: z.number().int().min(MIN_SLIDES).max(MAX_SLIDES),
  density: z.enum(SLIDE_DENSITIES),
  language: z.enum(SLIDE_LANGUAGES),
});

export const uploadHubSchema = z
  .discriminatedUnion("mode", [examMember, slideMember])
  .superRefine((data, ctx) => {
    if (!data.sourceReady) {
      ctx.addIssue({
        code: "custom",
        path: ["sourceReady"],
        // i18n key; resolve with t(error.message) where displayed.
        message: "validation.sourceRequired",
      });
    }

    if (data.mode === "exam") {
      const allocated = data.easyCount + data.mediumCount + data.hardCount;
      if (allocated !== data.numQuestions) {
        ctx.addIssue({
          code: "custom",
          path: ["hardCount"],
          // i18n key; resolve with t(error.message, { count }) where displayed.
          message: "validation.allocateAll",
        });
      }
    }
  });

/** The validated, branch-narrowed result (exam | slide). */
export type UploadHubValidatedValues = z.infer<typeof uploadHubSchema>;

/**
 * Flat working shape held by `useForm`. Both tabs' fields coexist in the form
 * at once (values persist when toggling tabs), while `uploadHubSchema` only
 * validates the branch matching the current `mode`. RHF's generics don't play
 * well with a union form type, so the form is typed flat and the resolver is
 * cast to it; runtime validation still goes through the discriminated union.
 */
export interface UploadHubFormValues {
  mode: "exam" | "slide";
  sourceReady: boolean;
  questionTypes: (typeof QUESTION_TYPES)[number][];
  numQuestions: number;
  easyCount: number;
  mediumCount: number;
  hardCount: number;
  focus?: string;
  numSlides: number;
  density: (typeof SLIDE_DENSITIES)[number];
  language: (typeof SLIDE_LANGUAGES)[number];
}
