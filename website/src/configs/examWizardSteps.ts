import type { TFunction } from "i18next";
import type { StepConfig } from "../components/StepIndicator";

/** High-level exam flow: Configure → Generate → Review */
export type ExamWizardPhase = 1 | 2 | 3;

const DEFINITIONS: {
  number: ExamWizardPhase;
  labelKey: string;
  subtitleKey: string;
}[] = [
  {
    number: 1,
    labelKey: "wizard.phases.configure.label",
    subtitleKey: "wizard.phases.configure.subtitle",
  },
  {
    number: 2,
    labelKey: "wizard.phases.generate.label",
    subtitleKey: "wizard.phases.generate.subtitle",
  },
  {
    number: 3,
    labelKey: "wizard.phases.review.label",
    subtitleKey: "wizard.phases.review.subtitle",
  },
];

/**
 * Steps shown on Create Exam, Loading, and Results — same copy, one active phase.
 * Pass the `t` from `useTranslation()` so labels follow the active language.
 */
export function getExamWizardSteps(
  activePhase: ExamWizardPhase,
  t: TFunction,
): StepConfig[] {
  return DEFINITIONS.map((step) => ({
    number: step.number,
    label: t(step.labelKey),
    subtitle: t(step.subtitleKey),
    active: step.number === activePhase,
  }));
}
