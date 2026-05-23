import React from "react";
import { Card, ProgressBar } from "@heroui/react";
import { scoreColor } from "../mockData";

interface Props {
  qAcc: number[];
}

type ProgressColor = "success" | "accent" | "warning" | "danger";

function progressColor(pct: number): ProgressColor {
  if (pct >= 80) return "success";
  if (pct >= 60) return "accent";
  if (pct >= 40) return "warning";
  return "danger";
}

export const HardestQuestions: React.FC<Props> = ({ qAcc }) => {
  if (!qAcc.length) return null;

  const worst = [...qAcc.map((a, i) => ({ i, a }))]
    .sort((x, y) => x.a - y.a)
    .slice(0, 8);

  return (
    <Card>
      <Card.Content className="p-5">
        <div className="mb-1">
          <div className="font-semibold text-gray-800 text-sm">Hardest Questions</div>
          <div className="text-xs text-gray-400 mt-0.5">Lowest % correct across students</div>
        </div>
        <div className="flex flex-col gap-3 mt-4">
          {worst.map(({ i, a }) => {
            const pct = Math.round(a * 100);
            const col = scoreColor(pct);
            return (
              <ProgressBar
                key={i}
                aria-label={`Question ${i + 1}, ${pct}% correct`}
                value={pct}
                color={progressColor(pct)}
                size="sm"
                className="gap-1"
              >
                <div className="flex justify-between">
                  <span className="text-xs font-medium text-gray-700">Q{i + 1}</span>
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
