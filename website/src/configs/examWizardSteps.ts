import type { StepConfig } from "../components/StepIndicator";

/** High-level exam flow: Configure → Generate → Review */
export type ExamWizardPhase = 1 | 2 | 3;

const DEFINITIONS: Omit<StepConfig, "active">[] = [
  { number: 1, label: "Cấu hình", subtitle: "Thông số đề thi" },
  { number: 2, label: "Tạo đề", subtitle: "Sinh câu hỏi AI" },
  { number: 3, label: "Kiểm tra", subtitle: "Xem xét và xuất bản" },
];

/**
 * Steps shown on Create Exam, Loading, and Results — same copy, one active phase.
 */
export function getExamWizardSteps(activePhase: ExamWizardPhase): StepConfig[] {
  return DEFINITIONS.map((step) => ({
    ...step,
    active: step.number === activePhase,
  }));
}
