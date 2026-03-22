import { storage } from '../utils/storage.utils';
import type { 
  User, 
  LoginDTO, 
  SignupDTO, 
  AuthResponseDTO 
} from '../types';

const USERS_KEY = 'graduation_users';
const CURRENT_USER_KEY = 'graduation_current_user';
const TOKEN_KEY = 'auth_token';

export const authService = {
  login: async (credentials: LoginDTO): Promise<AuthResponseDTO> => {
    // In a real app: return axiosInstance.post(API_ENDPOINTS.AUTH.LOGIN, credentials);
    
    await new Promise(resolve => setTimeout(resolve, 800));
    const users = storage.get<User[]>(USERS_KEY) || [];
    const user = users.find(u => u.email === credentials.email);

    if (credentials.accessKey === 'password123') {
      const mockAccounts: Record<string, User> = {
        'sarah@edu.com': {
          id: 'u-001',
          fullName: 'Dr. Sarah Peterson',
          email: 'sarah@edu.com',
          subjectArea: 'Quantum Physics'
        },
        'james@edu.com': {
          id: 'u-002',
          fullName: 'Prof. James Miller',
          email: 'james@edu.com',
          subjectArea: 'Advanced Mathematics'
        },
        'emily@edu.com': {
          id: 'u-003',
          fullName: 'Dr. Emily Chen',
          email: 'emily@edu.com',
          subjectArea: 'Molecular Biology'
        }
      };

      const seededUser: User = mockAccounts[credentials.email] || user || {
        id: 'u-default',
        fullName: 'New Educator',
        email: credentials.email,
        subjectArea: 'General Science'
      };
      
      const response: AuthResponseDTO = {
        user: seededUser,
        token: 'mock-jwt-token-seeded-' + Date.now()
      };
      
      storage.set(CURRENT_USER_KEY, seededUser);
      storage.set(TOKEN_KEY, response.token);
      return response;
    }
    
    if (user && credentials.accessKey === user.password) { // Actual password check for signed-up users
      const response: AuthResponseDTO = {
        user,
        token: 'mock-jwt-token-' + Date.now()
      };
      storage.set(CURRENT_USER_KEY, user);
      storage.set(TOKEN_KEY, response.token);
      return response;
    }
    
    throw new Error('Invalid email or password. Try password123');
  },
  
  signup: async (userData: SignupDTO): Promise<AuthResponseDTO> => {
    // In a real app: return axiosInstance.post(API_ENDPOINTS.AUTH.SIGNUP, userData);
    
    await new Promise(resolve => setTimeout(resolve, 1000));
    const users = storage.get<User[]>(USERS_KEY) || [];
    if (users.find(u => u.email === userData.email)) {
      throw new Error('Email already exists');
    }
    
    const newUser: User = {
      ...userData,
      id: Math.random().toString(36).substring(2, 9)
    } as User;
    
    users.push(newUser);
    storage.set(USERS_KEY, users);
    
    const response: AuthResponseDTO = {
      user: newUser,
      token: 'mock-jwt-token-' + Date.now()
    };
    storage.set(CURRENT_USER_KEY, newUser);
    storage.set(TOKEN_KEY, response.token);
    return response;
  },
  
  logout: () => {
    storage.remove(CURRENT_USER_KEY);
    storage.remove(TOKEN_KEY);
    window.location.href = '/login';
  },
  
  getProfile: async (): Promise<User | null> => {
    // In a real app: return axiosInstance.get(API_ENDPOINTS.AUTH.ME);
    return storage.get<User>(CURRENT_USER_KEY);
  },
  
  updateProfile: async (userData: Partial<User>): Promise<User> => {
    await new Promise(resolve => setTimeout(resolve, 800));
    const currentUser = storage.get<User>(CURRENT_USER_KEY);
    if (!currentUser) throw new Error('Not authenticated');
    
    const updatedUser = { ...currentUser, ...userData };
    storage.set(CURRENT_USER_KEY, updatedUser);
    
    const users = storage.get<User[]>(USERS_KEY) || [];
    const index = users.findIndex(u => u.id === currentUser.id);
    if (index !== -1) {
      users[index] = updatedUser;
      storage.set(USERS_KEY, users);
    }
    
    return updatedUser;
  }
};
