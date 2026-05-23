import React from "react";
import type { MockStudent } from "../mockData";
import { scoreColor } from "../mockData";

interface Props {
  students: MockStudent[];
}

export const ScoreHistogram: React.FC<Props> = ({ students }) => {
  const buckets = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90].map((lo) => ({
    lo,
    count: students.filter((s) => s.pct >= lo && s.pct < (lo < 90 ? lo + 10 : 101)).length,
  }));
  const max = Math.max(...buckets.map((b) => b.count), 1);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <div className="mb-4">
        <div className="font-semibold text-gray-800 text-sm">Score Distribution</div>
      </div>
      <div className="flex items-end gap-1" style={{ height: 88 }}>
        {buckets.map((b) => {
          const h = Math.max(4, Math.round((b.count / max) * 76));
          const col = scoreColor(b.lo >= 90 ? 90 : b.lo + 5);
          return (
            <div key={b.lo} className="flex flex-col items-center gap-1" style={{ flex: 1 }}>
              <div
                title={`${b.count} student${b.count !== 1 ? "s" : ""}`}
                style={{
                  width: "100%",
                  height: h,
                  background: col,
                  borderRadius: "3px 3px 0 0",
                  opacity: 0.8,
                }}
              />
              <span className="text-[9px] text-gray-400 font-medium tabular-nums">{b.lo}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
