import React, { useState } from 'react';
import { StudentDashboardLayout } from './StudentDashboardLayout';
import { AnalyticsScreen } from './AnalyticsScreen';
import { MyTestsScreen } from './MyTestsScreen';
import { TestResultsScreen } from './TestResultsScreen';

type NavId = 'analytics' | 'tests' | 'grades' | 'settings';
type Screen = NavId | 'results';

const StudentDashboard: React.FC = () => {
  const [activeNav, setActiveNav] = useState<NavId>('analytics');
  const [screen, setScreen] = useState<Screen>('analytics');
  const [resultTestId, setResultTestId] = useState<string | null>(null);

  const handleNav = (id: NavId) => {
    setActiveNav(id);
    setScreen(id);
  };

  const handleViewResults = (id: string) => {
    setResultTestId(id);
    setScreen('results');
  };

  const handleBackFromResults = () => {
    setScreen('tests');
    setActiveNav('tests');
  };

  return (
    <StudentDashboardLayout activeNav={activeNav} onNav={handleNav}>
      {screen === 'analytics' && <AnalyticsScreen />}
      {screen === 'tests' && <MyTestsScreen onViewResults={handleViewResults} />}
      {screen === 'results' && resultTestId && (
        <TestResultsScreen testId={resultTestId} onBack={handleBackFromResults} />
      )}
    </StudentDashboardLayout>
  );
};

export default StudentDashboard;
