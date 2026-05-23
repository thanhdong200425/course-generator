import React from "react";
import type { MockStudent } from "../mockData";
import { fmtTime } from "../mockData";

interface Props {
  student: MockStudent;
  onClose: () => void;
}

export const StudentBreakdownPanel: React.FC<Props> = ({
  student,
  onClose,
}) => (
  <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden sticky top-20">
    <div className="px-5 py-4 border-b border-gray-100 flex items-start justify-between gap-3">
      <div>
        <div className="font-semibold text-gray-800 text-sm">
          {student.name}
        </div>
        <div className="text-xs text-gray-400 mt-0.5">
          {student.correct}/{student.total} correct · {student.pct}% ·{" "}
          {fmtTime(student.timeSecs)}
        </div>
      </div>
      <button
        onClick={onClose}
        className="w-7 h-7 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors shrink-0"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path
            d="M2 2l8 8M10 2L2 10"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>

    <div className="p-4 flex flex-col gap-2 max-h-[460px] overflow-y-auto">
      {Array.from({ length: student.total }, (_, i) => {
        const ok = student.answers[i];
        return (
          <div
            key={i}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl border text-xs font-medium"
            style={{
              background: ok ? "#f0fdf4" : "#fef2f2",
              borderColor: ok ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)",
              color: ok ? "#15803d" : "#b91c1c",
            }}
          >
            <div
              className="w-5 h-5 rounded-md flex-shrink-0 flex items-center justify-center"
              style={{ background: ok ? "#16a34a" : "#ef4444" }}
            >
              {ok ? (
                <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                  <path
                    d="M1 3.5L3.5 6L8 1"
                    stroke="white"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              ) : (
                <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                  <path
                    d="M1 1l6 6M7 1L1 7"
                    stroke="white"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </svg>
              )}
            </div>
            <span>Q{i + 1}</span>
            <span className="ml-auto opacity-70">
              {ok ? "Correct" : "Incorrect"}
            </span>
          </div>
        );
      })}
    </div>
  </div>
);
