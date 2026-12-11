import React from "react";
import { useTranslation } from "react-i18next";
import { Card, ProgressBar } from "@heroui/react";
import type { QuestionAccuracy } from "../../../types/dtos/exam-analytics.dto";
import { scoreColor } from "../utils/score.utils";

interface Props {
  questionAccuracy: QuestionAccuracy[];
}

type ProgressColor = "success" | "accent" | "warning" | "danger";

function progressColor(pct: number): ProgressColor {
  if (pct >= 80) return "success";
  if (pct >= 60) return "accent";
  if (pct >= 40) return "warning";
  return "danger";
}

export const HardestQuestions: React.FC<Props> = ({ questionAccuracy }) => {
  const { t } = useTranslation();
  if (!questionAccuracy.length) return null;

  const sorted = [...questionAccuracy].sort((a, b) => {
    if (a.correctRate !== b.correctRate) {
      return a.correctRate - b.correctRate;
    }
    return a.orderIndex - b.orderIndex;
  });

  return (
    <Card>
      <Card.Content className="p-5">
        <div className="mb-1">
          <div className="font-semibold text-gray-800 text-sm">
            {t("teacherAnalytics.hardest.title")}
          </div>
          <div className="text-xs text-gray-400 mt-0.5">
            {t("teacherAnalytics.hardest.subtitle")}
          </div>
        </div>
        <div className="flex flex-col gap-3 mt-4">
          {sorted.map(({ orderIndex, correctRate }) => {
            const pct = Math.round(correctRate * 100);
            const col = scoreColor((correctRate * 10));
            return (
              <ProgressBar
                key={orderIndex}
                aria-label={t("teacherAnalytics.hardest.aria", {
                  n: orderIndex,
                  pct,
                })}
                value={pct}
                color={progressColor(pct)}
                size="sm"
                className="gap-1"
              >
                <div className="flex justify-between">
                  <span className="text-xs font-medium text-gray-700">
                    {t("teacherAnalytics.questionShort", { n: orderIndex })}
                  </span>
                  <span className="text-xs font-semibold" style={{ color: col }}>
                    {pct}%
                  </span>
                </div>
                <ProgressBar.Track>
                  <ProgressBar.Fill />
                </ProgressBar.Track>
              </ProgressBar>
            );
          })}
        </div>
      </Card.Content>
    </Card>
  );
};
