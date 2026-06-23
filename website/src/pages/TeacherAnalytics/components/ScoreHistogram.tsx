import React from "react";
import { useTranslation } from "react-i18next";
import { Card } from "@heroui/react";
import type { SessionSubmissionAnalytics } from "../../../types/dtos/exam-analytics.dto";
import { scoreColor } from "../utils/score.utils";

interface Props {
  submissions: SessionSubmissionAnalytics[];
}

export const ScoreHistogram: React.FC<Props> = ({ submissions }) => {
  const { t } = useTranslation();
  const scored = submissions.filter((s) => s.score != null);
  const buckets = Array.from({ length: 11 }, (_, lo) => ({
    lo,
    count: scored.filter((s) => {
      const score = s.score as number;
      if (lo === 10) return score >= 10;
      return score >= lo && score < lo + 1;
    }).length,
  }));
  const max = Math.max(...buckets.map((b) => b.count), 1);

  return (
    <Card>
      <Card.Content className="p-5">
        <div className="mb-4">
          <div className="font-semibold text-gray-800 text-sm">
            {t("teacherAnalytics.histogram.title")}
          </div>
          <p className="text-xs text-gray-400 mt-0.5">
            {t("teacherAnalytics.histogram.subtitle")}
          </p>
        </div>
        {scored.length === 0 ? (
          <p className="text-xs text-gray-400 py-6 text-center">
            {t("teacherAnalytics.histogram.empty")}
          </p>
        ) : (
          <div className="flex items-end gap-1" style={{ height: 88 }}>
            {buckets.map((b) => {
              const h = Math.max(4, Math.round((b.count / max) * 76));
              const col = scoreColor(b.lo === 10 ? 10 : b.lo + 0.5);
              return (
                <div key={b.lo} className="flex flex-col items-center gap-1 flex-1">
                  <div
                    title={t("teacherAnalytics.histogram.studentsCount", {
                      count: b.count,
                    })}
                    style={{
                      width: "100%",
                      height: h,
                      background: col,
                      borderRadius: "3px 3px 0 0",
                      opacity: 0.8,
                    }}
                  />
                  <span className="text-[9px] text-gray-400 font-medium tabular-nums">
                    {b.lo}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </Card.Content>
    </Card>
  );
};
