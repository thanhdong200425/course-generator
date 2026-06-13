import type { AdminUser, User, UserRole } from '../models/user.model';

export interface LoginDTO {
  email: string;
  password: string;
  /** Portal the user signed in from (TEACHER vs STUDENT tab). */
  role: UserRole;
}

export interface SignupDTO {
  name: string;
  email: string;
  password?: string;
  role: UserRole;
}

export interface AuthResponseDTO {
  user: User;
  token: string;
}

export interface AdminLoginDTO {
  email: string;
  password: string;
}

export interface AdminAuthResponseDTO {
  admin: AdminUser;
  token: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}
