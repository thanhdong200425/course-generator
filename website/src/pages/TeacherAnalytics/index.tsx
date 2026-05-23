import React, { useState } from "react";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import type { MockExam } from "./mockData";
import { ResultsOverview } from "./ResultsOverview";
import { ExamResultDetail } from "./ExamResultDetail";

const TeacherAnalytics: React.FC = () => {
  const [selectedExam, setSelectedExam] = useState<MockExam | null>(null);

  return (
    <DashboardLayout>
      {selectedExam ? (
        <ExamResultDetail exam={selectedExam} onBack={() => setSelectedExam(null)} />
      ) : (
        <ResultsOverview onSelectExam={setSelectedExam} />
      )}
    </DashboardLayout>
  );
};

export default TeacherAnalytics;
