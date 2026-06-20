import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../services/api';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  title?: string;
  avatar?: string;
  mfaEnabled?: boolean;
}

interface AuthStore {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, password: string) => Promise<void>;
  getCurrentUser: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,

      setAuth: (user, token) => set({ user, token, isAuthenticated: true, error: null }),

      logout: () => {
        api.defaults.headers.common['Authorization'] = '';
        set({ user: null, token: null, isAuthenticated: false });
      },

      login: async (email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.post('/api/auth/login', { email, password });
          const { data: responseData } = response.data;
          set({
            user: responseData.user,
            token: responseData.token,
            isAuthenticated: true,
            isLoading: false,
          });
          api.defaults.headers.common['Authorization'] = `Bearer ${responseData.token}`;
        } catch (error: any) {
          const errorMsg = error.response?.data?.message || 'Login failed';
          set({ error: errorMsg, isLoading: false });
          throw error;
        }
      },

      register: async (name: string, email: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const response = await api.post('/api/auth/register', { name, email, password });
          const { data: responseData } = response.data;
          set({
            user: responseData.user,
            token: responseData.token,
            isAuthenticated: true,
            isLoading: false,
          });
          api.defaults.headers.common['Authorization'] = `Bearer ${responseData.token}`;
        } catch (error: any) {
          const errorMsg = error.response?.data?.message || 'Registration failed';
          set({ error: errorMsg, isLoading: false });
          throw error;
        }
      },

      forgotPassword: async (email: string) => {
        set({ isLoading: true, error: null });
        try {
          await api.post('/api/auth/forgot-password', { email });
          set({ isLoading: false });
        } catch (error: any) {
          const errorMsg = error.response?.data?.message || 'Failed to send reset email';
          set({ error: errorMsg, isLoading: false });
          throw error;
        }
      },

      resetPassword: async (token: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          await api.post('/api/auth/reset-password', { token, password });
          set({ isLoading: false });
        } catch (error: any) {
          const errorMsg = error.response?.data?.message || 'Password reset failed';
          set({ error: errorMsg, isLoading: false });
          throw error;
        }
      },

      getCurrentUser: async () => {
        set({ isLoading: true });
        try {
          const response = await api.get('/api/auth/me');
          const { data: user } = response.data;
          set({ user, isAuthenticated: true, isLoading: false });
        } catch (error: any) {
          set({ isLoading: false });
          // User not authenticated - this is normal on first load
        }
      },
    }),
    {
      name: 'bytecrm-auth',
    }
  )
);
