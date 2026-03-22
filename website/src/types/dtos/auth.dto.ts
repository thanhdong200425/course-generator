import type { User } from '../models/user.model';

export interface LoginDTO {
  email: string;
  accessKey: string;
}

export interface SignupDTO {
  fullName: string;
  email: string;
  password?: string;
  subjectArea?: string;
}

export interface AuthResponseDTO {
  user: User;
  token: string;
}
