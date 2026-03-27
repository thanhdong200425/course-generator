import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Toast } from '@heroui/react';
import Login from './pages/Login';
import Signup from './pages/Signup';
import CreateExam from './pages/CreateExam';
import LoadingPage from './pages/Loading';
import Results from './pages/Results';
import Profile from './pages/Profile';
import { DashboardLayout } from './layouts/DashboardLayout';
import { useEffect, useState } from 'react';
import { storage } from './utils/storage.utils';
import type { Exam } from './types';

const Dashboard = () => {
  const navigate = useNavigate();
  const [exams, setExams] = useState<Exam[]>([]);

  useEffect(() => {
    const token = storage.get('auth_token');
    console.log('Dashboard Auth Check - Token:', token);
    if (!token) {
      console.log('No token found, redirecting to /login');
      navigate('/login');
      return;
    }
    setExams([]);
  }, [navigate]);

  return (
    <DashboardLayout>
      <div id="dashboard-welcome-row">
        <div>
          <h3 id="dashboard-academic-workspace-label">Không gian học thuật</h3>
          <h2 id="dashboard-main-welcome">Chào mừng trở lại, Giảng viên.</h2>
          <p id="dashboard-welcome-sub-desc">Các công cụ học thuật đã sẵn sàng cho chương trình giảng dạy hôm nay.</p>
        </div>
        <div id="dashboard-welcome-stats">
          <div id="dashboard-stats-icon-box">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M9 12h6m-6 4h6m2 5H7a2 0 0 1-2-2V5a2 0 0 1 2-2h5.586a1 0 0 1 .707.293l5.414 5.414a1 0 0 1 .293.707V19a2 0 0 1-2 2z"></path></svg>
          </div>
          <div id="dashboard-stats-content">
            <p id="dashboard-stats-label">Tổng số đề thi</p>
            <p id="dashboard-stats-value">124</p>
          </div>
        </div>
      </div>
      
      <div id="dashboard-ai-banner-row">
        <div id="dashboard-ai-banner" className="group">
          <div id="dashboard-ai-banner-content">
            <span id="dashboard-ai-engine-badge">
              ⚡ Công cụ hỗ trợ bởi AI
            </span>
            <h3 id="dashboard-ai-title">Tạo đề thi chuẩn chuyên gia trong vài giây.</h3>
            <p id="dashboard-ai-desc">
              Nhập hướng dẫn chương trình học hoặc tải lên một chương sách giáo khoa. Scholar AI của chúng tôi sẽ xử lý độ khó, định dạng và sự đa dạng.
            </p>
            <div id="dashboard-ai-actions">
              <button id="dashboard-ai-generate-btn" onClick={() => window.location.href='/create-exam'}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4"></path></svg>
                Tạo đề thi mới
              </button>
              <button id="dashboard-ai-template-btn">
                Xem mẫu đề thi
              </button>
            </div>
          </div>
          <div id="dashboard-ai-bg-icon" className="group-hover:rotate-6">
             <svg width="300" height="300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1"><path d="M22 10v6M2 10l10-5 10 5-10 5z"></path><path d="M6 12v5c3 3 9 3 12 0v-5"></path></svg>
          </div>
        </div>
      </div>

      <div className="dashboard-section-header">
        <h3 id="dashboard-section-title">Đề thi gần đây</h3>
        <button id="dashboard-view-all-btn">
          Xem tất cả kho lưu trữ <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"></path></svg>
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
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Tiêu đề</p>
                  <p className="text-sm font-bold text-gray-900 truncate">{exam.title}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Môn học</p>
                  <p className="text-sm font-medium text-gray-600">{exam.subject}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Ngày tạo</p>
                  <p className="text-sm font-medium text-gray-600">{new Date(exam.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">Trạng thái</p>
                  <div className="exam-status-badge">
                    <span className={`w-2 h-2 rounded-full ${exam.status === 'ready' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]' : 'bg-blue-500 animate-pulse'}`}></span>
                    <span className={`text-[11px] font-bold uppercase tracking-tight ${exam.status === 'ready' ? 'text-green-600' : 'text-blue-600'}`}>
                      {exam.status === 'ready' ? 'Sẵn sàng' : `Đang tạo ${exam.progress}%`}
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
            <p className="text-gray-400 font-medium">Chưa có đề thi nào được tạo. Hãy bắt đầu phiên đầu tiên của bạn ở trên.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

const App = () => {
  return (
    <>
      <Toast.Provider placement="top end" />
      <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/create-exam" element={<CreateExam />} />
        <Route path="/loading" element={<LoadingPage />} />
        <Route path="/results" element={<Results />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
    </>
  );
};

export default App;
