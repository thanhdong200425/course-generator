import type { ReactNode } from 'react';
import AdminSidebar from '@/pages/AdminUsers/components/AdminSidebar';
import { cn } from '@/utils/cn';

interface AdminPageShellProps {
  children: ReactNode;
  className?: string;
}

export default function AdminPageShell({ children, className }: AdminPageShellProps) {
  return (
    <div className="flex h-dvh overflow-hidden bg-[#F2F3F5]">
      <AdminSidebar />
      <main className="min-h-0 flex-1 overflow-y-auto bg-[#F2F3F5]">
        <div className={cn('mx-auto max-w-3xl px-8 py-7', className)}>{children}</div>
      </main>
    </div>
  );
}
