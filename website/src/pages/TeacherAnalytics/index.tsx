import React, { useState } from "react";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { ResultsOverview } from "./ResultsOverview";
import { ExamResultDetail } from "./ExamResultDetail";

const TeacherAnalytics: React.FC = () => {
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);

  return (
    <DashboardLayout>
      {selectedSessionId ? (
        <ExamResultDetail
          sessionId={selectedSessionId}
          onBack={() => setSelectedSessionId(null)}
        />
      ) : (
        <ResultsOverview onSelectSession={setSelectedSessionId} />
      )}
    </DashboardLayout>
  );
};

export default TeacherAnalytics;
