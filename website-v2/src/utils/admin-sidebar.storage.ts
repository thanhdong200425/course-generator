export const ADMIN_SIDEBAR_COLLAPSED_KEY = 'admin-sidebar-collapsed';
export const ADMIN_SIDEBAR_CHANGED_EVENT = 'admin-sidebar-changed';

export function loadAdminSidebarCollapsed(): boolean {
  try {
    return localStorage.getItem(ADMIN_SIDEBAR_COLLAPSED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveAdminSidebarCollapsed(collapsed: boolean): void {
  try {
    localStorage.setItem(ADMIN_SIDEBAR_COLLAPSED_KEY, String(collapsed));
    window.dispatchEvent(
      new CustomEvent(ADMIN_SIDEBAR_CHANGED_EVENT, { detail: collapsed }),
    );
  } catch {
    /* ignore */
  }
}
