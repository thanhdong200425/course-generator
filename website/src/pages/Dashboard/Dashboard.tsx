import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { storage } from '../../utils/storage.utils';
import { motion } from 'framer-motion';
import type { Exam } from '../../types';

const Dashboard = () => {
  const navigate = useNavigate();
  const [exams, setExams] = useState<Exam[]>([]);

  useEffect(() => {
    const token = storage.get('auth_token');
    if (!token) {
      navigate('/login');
      return;
    }
    setExams([]);
  }, [navigate]);

  return (
    <DashboardLayout>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
        <div id="dashboard-welcome-row">
          <div>
            <h3 id="dashboard-academic-workspace-label">Academic Workspace</h3>
            <h2 id="dashboard-main-welcome">Welcome back, Instructor.</h2>
            <p id="dashboard-welcome-sub-desc">Your scholarly tools are ready for today's curriculum.</p>
          </div>
          <div id="dashboard-welcome-stats">
            <div id="dashboard-stats-icon-box">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                <polyline points="14 2 14 8 20 8"></polyline>
                <line x1="16" y1="13" x2="8" y2="13"></line>
                <line x1="16" y1="17" x2="8" y2="17"></line>
                <line x1="10" y1="9" x2="8" y2="9"></line>
              </svg>
            </div>
            <div id="dashboard-stats-content">
              <p id="dashboard-stats-label">Total Exams</p>
              <p id="dashboard-stats-value">124</p>
            </div>
          </div>
        </div>

        <div id="dashboard-ai-banner-row">
          <div id="dashboard-ai-banner" className="group">
            <div id="dashboard-ai-banner-content">
              <span id="dashboard-ai-engine-badge">
                ⚡ AI-Powered Suite
              </span>
              <h3 id="dashboard-ai-title">Generate expert exams in seconds.</h3>
              <p id="dashboard-ai-desc">
                Input curriculum guidelines or upload a textbook chapter. Our Scholar AI handles difficulty, formatting, and diversity.
              </p>
              <div id="dashboard-ai-actions">
                <button id="dashboard-ai-generate-btn" onClick={() => navigate('/upload-hub')}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4"></path></svg>
                  Create New Exam
                </button>
                <button id="dashboard-ai-template-btn">
                  Browse Templates
                </button>
              </div>
            </div>
            <div id="dashboard-ai-bg-icon" className="group-hover:rotate-6">
              <svg width="300" height="300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
            </div>
          </div>
        </div>

        <div className="dashboard-section-header">
          <h3 id="dashboard-section-title">Recent Exams</h3>
          <button id="dashboard-view-all-btn">
            View all archives <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"></path></svg>
          </button>
        </div>

        <div id="dashboard-exam-list">
          {exams.length > 0 ? exams.map(exam => (
            <div key={exam.id} className="exam-card group">
              <div className="exam-card-icon group-hover:bg-blue-50 group-hover:text-blue-500">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
              </div>
              <div className="exam-card-grid">
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Title</p>
                  <p className="text-sm font-bold text-gray-900 truncate">{exam.title}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Subject</p>
                  <p className="text-sm font-medium text-gray-600">{exam.subject}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Created At</p>
                  <p className="text-sm font-medium text-gray-600">{new Date(exam.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Status</p>
                  <div className="exam-status-badge">
                    <span className={`w-2 h-2 rounded-full ${exam.status === 'ready' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]' : 'bg-blue-500 animate-pulse'}`}></span>
                    <span className={`text-[11px] font-bold uppercase tracking-tight ${exam.status === 'ready' ? 'text-green-600' : 'text-blue-600'}`}>
                      {exam.status === 'ready' ? 'Ready' : `Generating ${exam.progress}%`}
                    </span>
                  </div>
                </div>
              </div>
              <div className="exam-card-actions group-hover:opacity-100">
                <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 16v1a2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1m-4-4-4 4m0 0-4-4m4 4V4"></path></svg>
                </button>
                <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                </button>
              </div>
            </div>
          )) : (
            <div className="text-center py-20 border-2 border-dashed border-gray-100 rounded-3xl">
              <p className="text-gray-400 font-medium">No exams created yet. Start your first session above.</p>
            </div>
          )}
        </div>
      </motion.div>
    </DashboardLayout>
  );
};

export default Dashboard;
