import { create } from 'zustand';
import api from '../services/api';

interface User {
  _id: string;
  id?: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'agent';
  title?: string;
  avatar?: string;
  isActive: boolean;
}

interface UsersState {
  users: User[];
  currentUser: User | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  fetchUsers: () => Promise<void>;
  fetchCurrentUser: (id: string) => Promise<void>;
  updateProfile: (id: string, data: Partial<User>) => Promise<void>;
  inviteTeamMember: (data: { name: string; email: string; role: string }) => Promise<void>;
  updateUserRole: (id: string, role: string) => Promise<void>;
  updateNotificationPreferences: (userId: string, preferences: any) => Promise<void>;
}

export const useUsersStore = create<UsersState>((set) => ({
  users: [],
  currentUser: null,
  isLoading: false,
  error: null,

  fetchUsers: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/api/users');
      set({ users: response.data.data.users, isLoading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to fetch users', isLoading: false });
    }
  },

  fetchCurrentUser: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/api/users/${id}`);
      set({ currentUser: response.data.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to fetch user', isLoading: false });
    }
  },

  updateProfile: async (id: string, data: Partial<User>) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/api/users/${id}/profile`, data);
      set({ currentUser: response.data.data, isLoading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to update profile', isLoading: false });
      throw error;
    }
  },

  inviteTeamMember: async (data: { name: string; email: string; role: string }) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/api/users/invite', data);
      const newUser = response.data.data;
      set(state => ({ 
        users: [...state.users, newUser], 
        isLoading: false 
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to invite team member', isLoading: false });
      throw error;
    }
  },

  updateUserRole: async (id: string, role: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/api/users/${id}/role`, { role });
      const updatedUser = response.data.data;
      set(state => ({
        users: state.users.map(u => u._id === id ? updatedUser : u),
        isLoading: false
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to update role', isLoading: false });
      throw error;
    }
  },

  updateNotificationPreferences: async (userId: string, preferences: any) => {
    set({ isLoading: true, error: null });
    try {
      await api.put(`/api/users/${userId}/preferences`, preferences);
      set({ isLoading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to update preferences', isLoading: false });
      throw error;
    }
  },
}));
