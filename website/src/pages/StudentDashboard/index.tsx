import React, { useState } from 'react';
import { StudentDashboardLayout } from './StudentDashboardLayout';
import { AnalyticsScreen } from './AnalyticsScreen';

type NavId = 'analytics' | 'tests' | 'grades' | 'settings';

const StudentDashboard: React.FC = () => {
  const [activeNav, setActiveNav] = useState<NavId>('analytics');

  return (
    <StudentDashboardLayout activeNav={activeNav} onNav={setActiveNav}>
      {activeNav === 'analytics' && <AnalyticsScreen />}
    </StudentDashboardLayout>
  );
};

export default StudentDashboard;
