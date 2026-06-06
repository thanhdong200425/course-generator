import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { adminAuthService } from '@/services/admin-auth.service';

interface AdminProtectedRouteProps {
  children: ReactNode;
}

export default function AdminProtectedRoute({ children }: AdminProtectedRouteProps) {
  const location = useLocation();
  const token = adminAuthService.getToken();

  if (!token) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
}
