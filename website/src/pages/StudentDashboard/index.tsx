import React, { useState } from 'react';
import { StudentDashboardLayout } from './StudentDashboardLayout';
import { AnalyticsScreen } from './AnalyticsScreen';
import { MyTestsScreen } from './MyTestsScreen';
import { TestResultsScreen } from './TestResultsScreen';
import { SettingsScreen } from './SettingsScreen';

type NavId = 'analytics' | 'tests' | 'settings';
type Screen = NavId | 'results';

const StudentDashboard: React.FC = () => {
  const [activeNav, setActiveNav] = useState<NavId>('analytics');
  const [screen, setScreen] = useState<Screen>('analytics');
  const [resultSessionId, setResultSessionId] = useState<string | null>(null);

  const handleNav = (id: NavId) => {
    setActiveNav(id);
    setScreen(id);
  };

  const handleViewResults = (sessionId: string) => {
    setResultSessionId(sessionId);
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
      {screen === 'settings' && <SettingsScreen />}
      {screen === 'results' && resultSessionId && (
        <TestResultsScreen sessionId={resultSessionId} onBack={handleBackFromResults} />
      )}
    </StudentDashboardLayout>
  );
};

export default StudentDashboard;
