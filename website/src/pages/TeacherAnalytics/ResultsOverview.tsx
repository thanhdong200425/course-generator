import React, { useMemo } from "react";
import { Button, Card, Table } from "@heroui/react";
import type { MockExam } from "./mockData";
import { MOCK_EXAMS, getStudents, avgScore, scoreColor, scoreBg } from "./mockData";
import { StatCard } from "./components/StatCard";

interface Props {
  onSelectExam: (exam: MockExam) => void;
}

export const ResultsOverview: React.FC<Props> = ({ onSelectExam }) => {
  const allStudents = useMemo(() => MOCK_EXAMS.flatMap((e) => getStudents(e)), []);
  const totalSubs = allStudents.length;
  const overallAvg = avgScore(allStudents);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Results</h1>
        <p className="text-sm text-gray-500 mt-1">Submission stats across all your published exams</p>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <StatCard label="Total submissions" value={totalSubs} sub="across all exams" color="#0056D2" />
        <StatCard label="Average score" value={`${overallAvg}%`} sub="all exams combined" color={scoreColor(overallAvg)} />
        <StatCard label="Exams with results" value={MOCK_EXAMS.length} sub="published exams" color="#7c3aed" />
      </div>

      <Card className="overflow-hidden">
        <Card.Header className="px-6 py-4 border-b border-gray-100">
          <div>
            <p className="font-semibold text-gray-800">Published Exams</p>
            <p className="text-xs text-gray-400 mt-0.5">Click any exam to view detailed results</p>
          </div>
        </Card.Header>
        <Table>
          <Table.ScrollContainer>
            <Table.Content aria-label="Published exams" className="text-sm">
              <Table.Header>
                <Table.Column isRowHeader className="px-6">
                  Exam
                </Table.Column>
                <Table.Column className="px-4">Submissions</Table.Column>
                <Table.Column className="px-4">Avg. score</Table.Column>
                <Table.Column className="px-4">Range</Table.Column>
                <Table.Column className="px-4 w-20" />
              </Table.Header>
              <Table.Body>
                {MOCK_EXAMS.map((exam) => {
                  const subs = getStudents(exam);
                  const avg = avgScore(subs);
                  const lo = Math.min(...subs.map((s) => s.pct));
                  const hi = Math.max(...subs.map((s) => s.pct));
                  return (
                    <Table.Row
                      key={exam.id}
                      id={exam.id}
                      textValue={exam.title}
                      className="cursor-pointer"
                      onAction={() => onSelectExam(exam)}
                    >
                      <Table.Cell className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-xl flex-shrink-0 flex items-center justify-center text-white font-bold text-sm"
                            style={{ background: exam.thumbColor }}
                          >
                            {exam.subject.charAt(0)}
                          </div>
                          <div>
                            <div className="font-medium text-gray-800 text-sm">{exam.title}</div>
                            <div className="text-xs text-gray-400 mt-0.5">
                              {exam.subject} · {exam.questions} questions
                            </div>
                          </div>
                        </div>
                      </Table.Cell>
                      <Table.Cell className="px-4 py-4">
                        <span className="font-semibold text-gray-800">{subs.length}</span>
                        <span className="text-gray-400"> / {exam.assigned}</span>
                      </Table.Cell>
                      <Table.Cell className="px-4 py-4">
                        <span
                          className="text-xs font-semibold px-2.5 py-1 rounded-lg"
                          style={{ color: scoreColor(avg), background: scoreBg(avg) }}
                        >
                          {avg}%
                        </span>
                      </Table.Cell>
                      <Table.Cell className="px-4 py-4 text-xs text-gray-400">
                        {lo}%–{hi}%
                      </Table.Cell>
                      <Table.Cell className="px-4 py-4">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-xs font-semibold text-[#0056D2] px-0 h-auto min-w-0 hover:bg-transparent hover:underline"
                          onPress={() => onSelectExam(exam)}
                        >
                          View →
                        </Button>
                      </Table.Cell>
                    </Table.Row>
                  );
                })}
              </Table.Body>
            </Table.Content>
          </Table.ScrollContainer>
        </Table>
      </Card>
    </div>
  );
};
