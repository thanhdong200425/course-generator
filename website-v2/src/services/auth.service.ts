import { storage } from '../utils/storage.utils';
import type {
  User,
  UserRole,
  LoginDTO,
  SignupDTO,
  AuthResponseDTO,
  ChangePasswordPayload,
} from '../types';

const CURRENT_USER_KEY = 'graduation_current_user';

/** The backend has sent the token at the top level and inside `data`. Accept both. */
type AuthApiResponse = {
  token?: string;
  accessToken?: string;
  user?: User;
  data?: { token?: string; accessToken?: string; user?: User };
};
const TOKEN_KEY = 'auth_token';

function normalizeAuthUser(
  user: User | undefined,
  fallbackRole?: UserRole,
): User | undefined {
  if (!user) {
    return undefined;
  }

  return {
    ...user,
    role: user.role ?? fallbackRole,
  };
}

function persistAuthSession(
  token: string | undefined,
  user: User | undefined,
  fallbackRole?: UserRole,
): { user: User; token: string } | null {
  const normalizedUser = normalizeAuthUser(user, fallbackRole);

  if (!token || !normalizedUser?.role) {
    return null;
  }

  storage.set(TOKEN_KEY, token);
  storage.set(CURRENT_USER_KEY, normalizedUser);

  return { user: normalizedUser, token };
}

export const authService = {
  login: async (credentials: LoginDTO): Promise<AuthResponseDTO> => {
    try {
      const { axiosInstance } = await import('../api/axios.instance');
      const { API_ENDPOINTS } = await import('../api/endpoints');
      
      const response = await axiosInstance.post<unknown, AuthApiResponse>(
        API_ENDPOINTS.AUTH.LOGIN, 
        credentials
      );
      
      const token = response.token || response.accessToken || response.data?.token || response.data?.accessToken;
      const rawUser = response.user || response.data?.user;
      const session = persistAuthSession(token, rawUser, credentials.role);

      if (!session) {
        throw new Error('Invalid authentication response from server');
      }
      
      return session;
    } catch (error) {
      console.error('Login Error:', error);
      throw error;
    }
  },
  
  signup: async (userData: SignupDTO): Promise<AuthResponseDTO> => {
    try {
      const { axiosInstance } = await import('../api/axios.instance');
      const { API_ENDPOINTS } = await import('../api/endpoints');

      const response = await axiosInstance.post<unknown, AuthApiResponse>(
        API_ENDPOINTS.AUTH.SIGNUP, 
        userData
      );
      
      const token = response.token || response.accessToken || response.data?.token || response.data?.accessToken;
      const rawUser = response.user || response.data?.user;
      const session = persistAuthSession(token, rawUser, userData.role);

      if (!session) {
        throw new Error('Invalid authentication response from server');
      }
      
      return session;
    } catch (error) {
      console.error('Signup Error:', error);
      throw error;
    }
  },
  
  getToken: (): string | null => storage.get<string>(TOKEN_KEY) ?? null,

  isAuthenticated: (): boolean => Boolean(storage.get<string>(TOKEN_KEY)),

  clearSession: () => {
    storage.remove(CURRENT_USER_KEY);
    storage.remove(TOKEN_KEY);
  },

  logout: () => {
    authService.clearSession();
    window.location.href = '/login';
  },
  
  getProfile: async (): Promise<User | null> => {
    try {
      const { axiosInstance } = await import('../api/axios.instance');
      const { API_ENDPOINTS } = await import('../api/endpoints');
      
      const response = await axiosInstance.get<unknown, User>(API_ENDPOINTS.AUTH.ME);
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

      const response = await axiosInstance.patch<unknown, User>(
        API_ENDPOINTS.USERS.BY_ID(currentUser.id),
        userData
      );
      
      // Update local storage cache (optional but helpful for sync)
      storage.set(CURRENT_USER_KEY, response);
      
      return response;
    } catch (error) {
      console.error('Update Profile Error:', error);
      throw error;
    }
  },

  changePassword: async (payload: ChangePasswordPayload): Promise<void> => {
    const { axiosInstance } = await import('../api/axios.instance');
    const { API_ENDPOINTS } = await import('../api/endpoints');

    await axiosInstance.patch(API_ENDPOINTS.AUTH.PASSWORD, payload);
  },

  forgotPassword: async (email: string): Promise<void> => {
    const { axiosInstance } = await import('../api/axios.instance');
    const { API_ENDPOINTS } = await import('../api/endpoints');

    await axiosInstance.post(API_ENDPOINTS.AUTH.FORGOT_PASSWORD, { email });
  },

  /**
   * Completes the redirect-based Google sign-in: the backend has already
   * issued the JWT and bounced back with it in the URL. We persist the token,
   * load the profile (which carries the role), and store the session.
   */
  completeGoogleLogin: async (token: string): Promise<User> => {
    storage.set(TOKEN_KEY, token);

    const user = await authService.getProfile();
    if (!user?.role) {
      authService.clearSession();
      throw new Error('Could not load your Google account profile');
    }

    storage.set(CURRENT_USER_KEY, user);
    return user;
  },
};
