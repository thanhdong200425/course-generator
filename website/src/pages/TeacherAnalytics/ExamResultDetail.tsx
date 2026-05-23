import React, { useMemo, useState } from "react";
import { Avatar, Button, Card, Chip } from "@heroui/react";
import type { MockExam, MockStudent } from "./mockData";
import {
  getStudents,
  getQAccuracy,
  avgScore,
  fmtTime,
  scoreColor,
} from "./mockData";
import { StatCard } from "./components/StatCard";
import { ScoreHistogram } from "./components/ScoreHistogram";
import { HardestQuestions } from "./components/HardestQuestions";
import { StudentBreakdownPanel } from "./components/StudentBreakdownPanel";

interface Props {
  exam: MockExam;
  onBack: () => void;
}

type ScoreColor = "success" | "default" | "warning" | "danger";

function scoreChipColor(pct: number): ScoreColor {
  if (pct >= 80) return "success";
  if (pct >= 60) return "default";
  if (pct >= 40) return "warning";
  return "danger";
}

export const ExamResultDetail: React.FC<Props> = ({ exam, onBack }) => {
  const [selectedStudent, setSelectedStudent] = useState<MockStudent | null>(
    null,
  );

  const students = useMemo(() => getStudents(exam), [exam]);
  const qAcc = getQAccuracy(exam.id);
  const avg = avgScore(students);
  const avgT = Math.round(
    students.reduce((a, s) => a + s.timeSecs, 0) / students.length,
  );
  const passRate = Math.round(
    (students.filter((s) => s.pct >= 60).length / students.length) * 100,
  );

  const sorted = [...students].sort((a, b) => b.pct - a.pct);

  const toggleStudent = (s: MockStudent) => {
    setSelectedStudent((prev) => (prev?.id === s.id ? null : s));
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-gray-400">
        <Button
          variant="ghost"
          size="sm"
          onPress={onBack}
          className="inline-flex items-center gap-1 text-[#0056D2] px-0 h-auto font-medium hover:bg-transparent hover:underline"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path
              d="M7.5 2.5L4 6l3.5 3.5"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Results
        </Button>
        <span>/</span>
        <span className="text-gray-600 truncate max-w-xs">{exam.title}</span>
      </div>

      {/* Hero */}
      <Card>
        <Card.Content className="px-6 py-5">
          <div className="flex items-center gap-3 mb-3">
            <div
              className="w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center text-white font-bold text-base"
              style={{ background: exam.thumbColor }}
            >
              {exam.subject.charAt(0)}
            </div>
            <span className="text-sm text-gray-400">{exam.subject}</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">
            {exam.title}
          </h1>
          <p className="text-sm text-gray-400 mt-1.5">
            {students.length} of {exam.assigned} students submitted ·{" "}
            {exam.questions} questions
          </p>
        </Card.Content>
      </Card>

      {/* Stat tiles */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          label="Submissions"
          value={`${students.length}/${exam.assigned}`}
          sub={`${Math.round((students.length / exam.assigned) * 100)}% completion`}
          color="#0056D2"
        />
        <StatCard
          label="Average score"
          value={`${avg}%`}
          sub={avg >= 70 ? "Good performance" : "Needs attention"}
          color={scoreColor(avg)}
        />
        <StatCard
          label="Avg. time"
          value={fmtTime(avgT)}
          sub="per submission"
          color="#7c3aed"
        />
        <StatCard
          label="Pass rate"
          value={`${passRate}%`}
          sub="scored ≥ 60%"
          color={passRate >= 70 ? "#16a34a" : "#f59e0b"}
        />
      </div>

      {/* Main 2-column grid */}
      <div
        className="grid gap-6 items-start"
        style={{
          gridTemplateColumns: selectedStudent ? "1fr 1fr" : "1.5fr 1fr",
        }}
      >
        {/* Student submissions table */}
        <Card className="overflow-hidden">
          <Card.Header className="px-5 py-4 border-b border-gray-100">
            <div>
              <p className="font-semibold text-gray-800 text-sm">
                Student Submissions
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                Click a row to see full answer breakdown
              </p>
            </div>
          </Card.Header>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="text-left px-5 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                  Student
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                  Score
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                  Time
                </th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-gray-400 uppercase tracking-wide">
                  Submitted
                </th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((s) => {
                const isSelected = selectedStudent?.id === s.id;
                const initials = s.name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <tr
                    key={s.id}
                    onClick={() => toggleStudent(s)}
                    className="border-b border-gray-50 last:border-0 cursor-pointer transition-colors hover:bg-gray-50"
                    style={{ background: isSelected ? "#eff6ff" : undefined }}
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <Avatar.Root
                          className="w-7 h-7 flex-shrink-0"
                          style={{
                            background: `linear-gradient(135deg, hsl(${s.id * 47}deg 65% 55%), hsl(${s.id * 47 + 40}deg 65% 45%))`,
                          }}
                        >
                          <Avatar.Fallback className="text-white text-[10px] font-bold bg-transparent">
                            {initials}
                          </Avatar.Fallback>
                        </Avatar.Root>
                        <span className="font-medium text-gray-800 text-sm">
                          {s.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="font-semibold text-sm"
                          style={{ color: scoreColor(s.pct) }}
                        >
                          {s.correct}/{s.total}
                        </span>
                        <Chip
                          color={scoreChipColor(s.pct)}
                          variant="soft"
                          size="sm"
                        >
                          {s.pct}%
                        </Chip>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-gray-400">
                      {fmtTime(s.timeSecs)}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-gray-400">
                      {s.submittedAt}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>

        {/* Right column: charts or student breakdown */}
        {selectedStudent ? (
          <StudentBreakdownPanel
            student={selectedStudent}
            onClose={() => setSelectedStudent(null)}
          />
        ) : (
          <div className="flex flex-col gap-4">
            <ScoreHistogram students={students} />
            <HardestQuestions qAcc={qAcc} />
          </div>
        )}
      </div>
    </div>
  );
};
