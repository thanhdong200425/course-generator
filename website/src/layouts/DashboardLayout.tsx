import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Sidebar } from '../components/Sidebar';
import { authService } from '../services/auth.service';
import { storage } from '../utils/storage.utils';
import type { User } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  backgroundColor?: string;
}

import { BackToTop } from '../components/BackToTop';

const SIDEBAR_COLLAPSED_KEY = 'sidebar_collapsed';
const RAIL_WIDTH = 76;

export const DashboardLayout: React.FC<LayoutProps> = ({ children, backgroundColor }) => {
  const [user, setUser] = useState<User | null>(null);
  const [sidebarWidth, setSidebarWidth] = useState(256);
  const [isResizing, setIsResizing] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(
    () => storage.get<boolean>(SIDEBAR_COLLAPSED_KEY) ?? false,
  );
  const resizingRef = useRef(false);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      storage.set(SIDEBAR_COLLAPSED_KEY, next);
      return next;
    });
  }, []);

  const effectiveWidth = collapsed ? RAIL_WIDTH : sidebarWidth;

  useEffect(() => {
    authService.getProfile().then(data => {
      if (data) setUser(data);
    });
  }, []);

  const handleLogout = () => {
    authService.logout();
  };

  const startResizing = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    resizingRef.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizing(false);
    resizingRef.current = false;
    document.body.style.cursor = 'default';
    document.body.style.userSelect = 'auto';
  }, []);

  const resize = useCallback((e: MouseEvent) => {
    if (!resizingRef.current) return;

    // Constraints: Min 200px, Max 480px
    let newWidth = e.clientX;
    if (newWidth < 200) newWidth = 200;
    if (newWidth > 480) newWidth = 480;

    setSidebarWidth(newWidth);
  }, []);

  useEffect(() => {
    if (isResizing) {
      window.addEventListener('mousemove', resize);
      window.addEventListener('mouseup', stopResizing);
    } else {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    }

    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing, resize, stopResizing]);

  return (
    <div
      id="dashboard-layout"
      style={{
        background: backgroundColor || 'linear-gradient(157deg, #eef2ff 6%, #f1f5f9 50%, #e8edf5 94%)',
      }}
    >
      <div
        id="sidebar-container"
        style={{
          width: `${effectiveWidth}px`,
          transition: isResizing ? 'none' : 'width 0.28s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
        className="relative flex flex-col h-full"
      >
        <Sidebar collapsed={collapsed} user={user} onLogout={handleLogout} />

        {/* Collapse / expand toggle */}
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-pressed={collapsed}
          className="sidebar-collapse-toggle"
        >
          <CollapseChevronIcon collapsed={collapsed} />
        </button>

        {/* Resize Handle — only when expanded */}
        {!collapsed && (
          <div
            onMouseDown={startResizing}
            className={`
              absolute top-0 -right-1.5 w-3 h-full cursor-col-resize z-[60] group
              ${isResizing ? 'active-resizing' : ''}
            `}
          >
            <div className="absolute top-0 right-1 w-[2px] h-full bg-transparent group-hover:bg-blue-400/30 transition-colors" />
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 px-1 py-3 bg-white border border-slate-200 rounded-lg shadow-sm opacity-0 group-hover:opacity-100 transition-opacity ${isResizing ? '!opacity-100 !bg-blue-600 !border-blue-600 text-white' : 'text-slate-400'}`}>
              <ResizeHandleIcon />
            </div>
          </div>
        )}
      </div>

      <div
        id="dashboard-main-column"
        style={{ marginLeft: 0 }} // Flexbox takes care of layout, but we need to ensure Sidebar container has a fixed width
        className="flex-1 flex flex-col h-full"
      >
        <main id="dashboard-main-content">
          <div className="w-full">
            {children}
          </div>
        </main>
        </div>
      <BackToTop />
    </div>
  );
};

const CollapseChevronIcon = ({ collapsed }: { collapsed: boolean }) => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    style={{
      transform: collapsed ? 'rotate(180deg)' : 'rotate(0deg)',
      transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    }}
  >
    <polyline points="15 18 9 12 15 6"></polyline>
  </svg>
);

const ResizeHandleIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="16 18 22 12 16 6"></polyline>
    <polyline points="8 6 2 12 8 18"></polyline>
  </svg>
);
