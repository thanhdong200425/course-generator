import { storage } from '../utils/storage.utils';
import type { 
  User, 
  LoginDTO, 
  SignupDTO, 
  AuthResponseDTO 
} from '../types';

const CURRENT_USER_KEY = 'graduation_current_user';
const TOKEN_KEY = 'auth_token';

export const authService = {
  // ... (login and signup remain the same)
  login: async (credentials: LoginDTO): Promise<AuthResponseDTO> => {
    try {
      const { axiosInstance } = await import('../api/axios.instance');
      const { API_ENDPOINTS } = await import('../api/endpoints');
      
      const response = await axiosInstance.post<any, any>(
        API_ENDPOINTS.AUTH.LOGIN, 
        credentials
      );
      
      console.log('DEBUG: Login Response from BE:', response);
      
      const token = response.token || response.accessToken || response.data?.token || response.data?.accessToken;
      const user = response.user || response.data?.user;

      if (token && user) {
        storage.set(TOKEN_KEY, token);
        storage.set(CURRENT_USER_KEY, user);
        console.log('DEBUG: Token & User saved to storage');
      } else {
        console.warn('DEBUG: Response structure issue. Token:', !!token, 'User:', !!user);
      }
      
      return { user, token };
    } catch (error: any) {
      console.error('Login Error:', error);
      throw error;
    }
  },
  
  signup: async (userData: SignupDTO): Promise<AuthResponseDTO> => {
    try {
      const { axiosInstance } = await import('../api/axios.instance');
      const { API_ENDPOINTS } = await import('../api/endpoints');

      const response = await axiosInstance.post<any, any>(
        API_ENDPOINTS.AUTH.SIGNUP, 
        userData
      );
      
      console.log('DEBUG: Signup Response from BE:', response);
      
      const token = response.token || response.accessToken || response.data?.token || response.data?.accessToken;
      const user = response.user || response.data?.user;

      if (token && user) {
        storage.set(TOKEN_KEY, token);
        storage.set(CURRENT_USER_KEY, user);
        console.log('DEBUG: Token & User saved to storage (Signup)');
      }
      
      return { user, token };
    } catch (error: any) {
      console.error('Signup Error:', error);
      throw error;
    }
  },
  
  logout: () => {
    storage.remove(CURRENT_USER_KEY);
    storage.remove(TOKEN_KEY);
    window.location.href = '/login';
  },
  
  getProfile: async (): Promise<User | null> => {
    try {
      const { axiosInstance } = await import('../api/axios.instance');
      const { API_ENDPOINTS } = await import('../api/endpoints');
      
      const response = await axiosInstance.get<any, User>(API_ENDPOINTS.AUTH.ME);
      return response;
    } catch (error) {
      console.error('Get Profile Error:', error);
      return null;
    }
  },
  
  updateProfile: async (userData: Partial<User>): Promise<User> => {
    try {
      const { axiosInstance } = await import('../api/axios.instance');
      const { API_ENDPOINTS } = await import('../api/endpoints');
      
      const currentUser = await authService.getProfile();
      if (!currentUser?.id) throw new Error('User ID not found');

      const response = await axiosInstance.patch<any, User>(
        API_ENDPOINTS.USERS.BY_ID(currentUser.id),
        userData
      );
      
      // Update local storage cache (optional but helpful for sync)
      storage.set(CURRENT_USER_KEY, response);
      
      return response;
    } catch (error: any) {
      console.error('Update Profile Error:', error);
      throw error;
    }
  }
};
