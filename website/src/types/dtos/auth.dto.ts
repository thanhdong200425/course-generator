import type { User } from '../models/user.model';

export interface LoginDTO {
  email: string;
  password: string;
}

export interface SignupDTO {
  name: string;
  email: string;
  password?: string;
}

export interface AuthResponseDTO {
  user: User;
  token: string;
}
