import React from 'react';
import { Sidebar } from '../components/Sidebar';

interface LayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div id="dashboard-layout">
      <Sidebar />
      <div id="dashboard-main-column">
        <header id="dashboard-header">
          <div id="dashboard-search-wrapper">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
              <SearchIcon />
            </span>
            <input 
              id="dashboard-search-input"
              type="text" 
              placeholder="Tìm kiếm đề thi hoặc câu hỏi..."
            />
          </div>
          <div id="dashboard-header-right">
            <div className="flex items-center gap-2">
              <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                <BellIcon />
              </button>
              <button className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all">
                <HelpIcon />
              </button>
            </div>
            <div className="h-6 w-px bg-gray-100 mx-2"></div>
            <div id="dashboard-profile-trigger" className="group">
              <div className="text-right">
                <p className="text-xs font-bold text-gray-900 leading-none mb-1">Giảng viên Nguyễn</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter">Quản lý chuyên môn</p>
              </div>
              <div className="w-10 h-10 bg-blue-100 rounded-xl overflow-hidden border-2 border-white shadow-sm ring-1 ring-blue-50">
                <img src="https://ui-avatars.com/api/?name=Teacher+Nguyen&background=0056D2&color=fff" alt="Profile" />
              </div>
            </div>
          </div>
        </header>
        <main id="dashboard-main-content">
          <div className="w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

const SearchIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

const BellIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0"></path>
  </svg>
);

const HelpIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="12" cy="12" r="10"></circle>
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"></path>
  </svg>
);
