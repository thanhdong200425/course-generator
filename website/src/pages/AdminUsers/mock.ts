export type UserRole = 'Student' | 'Teacher' | 'Admin';
export type UserStatus = 'Active' | 'Suspended';
export type ActionType = 'reset-password' | 'suspend' | 'activate' | 'delete';

export interface AdminUserItem {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  joined: string;
  lastActive: string;
  tests: number;
}

export const ROLE_STYLE: Record<UserRole, { bg: string; color: string; gradient: string }> = {
  Student: { bg: 'rgba(4,133,247,0.10)',   color: '#0485F7', gradient: 'linear-gradient(135deg,#0485F7,#00BC7D)' },
  Teacher: { bg: 'rgba(139,92,246,0.10)',  color: '#8B5CF6', gradient: 'linear-gradient(135deg,#8B5CF6,#EC4899)' },
  Admin:   { bg: 'rgba(245,158,11,0.10)',  color: '#F59E0B', gradient: 'linear-gradient(135deg,#F59E0B,#EF4444)' },
};

export const STATUS_STYLE: Record<UserStatus, { bg: string; color: string; dot: string }> = {
  Active:    { bg: 'rgba(0,188,125,0.10)',  color: '#00BC7D', dot: '#00BC7D' },
  Suspended: { bg: 'rgba(239,68,68,0.08)',  color: '#EF4444', dot: '#EF4444' },
};

export function getInitials(name: string): string {
  return name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

export const MOCK_USERS: AdminUserItem[] = [
  { id: 'u1',  name: 'Alex Chen',            email: 'alex.chen@school.edu',    role: 'Student', status: 'Active',    joined: 'Jan 12, 2026', lastActive: '2 hours ago',  tests: 14 },
  { id: 'u2',  name: 'Maria Garcia',         email: 'maria.garcia@school.edu', role: 'Student', status: 'Active',    joined: 'Jan 15, 2026', lastActive: '1 day ago',    tests: 8  },
  { id: 'u3',  name: 'Dr. Sarah Martinez',   email: 's.martinez@school.edu',   role: 'Teacher', status: 'Active',    joined: 'Aug 5, 2025',  lastActive: '3 hours ago',  tests: 0  },
  { id: 'u4',  name: 'James Wilson',         email: 'j.wilson@school.edu',     role: 'Student', status: 'Suspended', joined: 'Feb 2, 2026',  lastActive: '12 days ago',  tests: 3  },
  { id: 'u5',  name: 'Prof. David Williams', email: 'd.williams@school.edu',   role: 'Teacher', status: 'Active',    joined: 'Aug 5, 2025',  lastActive: 'Yesterday',    tests: 0  },
  { id: 'u6',  name: 'Emma Thompson',        email: 'e.thompson@school.edu',   role: 'Student', status: 'Active',    joined: 'Jan 18, 2026', lastActive: '5 hours ago',  tests: 11 },
  { id: 'u7',  name: 'Liam Johnson',         email: 'l.johnson@school.edu',    role: 'Student', status: 'Active',    joined: 'Jan 20, 2026', lastActive: '30 min ago',   tests: 6  },
  { id: 'u8',  name: 'System Admin',         email: 'admin@school.edu',        role: 'Admin',   status: 'Active',    joined: 'Jul 1, 2025',  lastActive: 'Just now',     tests: 0  },
  { id: 'u9',  name: 'Sofia Patel',          email: 's.patel@school.edu',      role: 'Student', status: 'Active',    joined: 'Feb 5, 2026',  lastActive: '2 days ago',   tests: 9  },
  { id: 'u10', name: 'Dr. Ji-Young Park',    email: 'j.park@school.edu',       role: 'Teacher', status: 'Suspended', joined: 'Aug 10, 2025', lastActive: '20 days ago',  tests: 0  },
  { id: 'u11', name: 'Noah Kim',             email: 'n.kim@school.edu',        role: 'Student', status: 'Active',    joined: 'Jan 22, 2026', lastActive: '1 hour ago',   tests: 7  },
  { id: 'u12', name: 'Ms. Rachel Johnson',   email: 'r.johnson@school.edu',    role: 'Teacher', status: 'Active',    joined: 'Sep 1, 2025',  lastActive: '4 hours ago',  tests: 0  },
];
