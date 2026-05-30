import type { User, UserRole } from '../models/user.model';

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
