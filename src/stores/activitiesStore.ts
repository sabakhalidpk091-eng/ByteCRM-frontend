import { create } from 'zustand';
import api from '../services/api';

export interface Activity {
  id: string;
  _id?: string;
  type: 'call' | 'email' | 'meeting' | 'note';
  subject: string;
  description?: string;
  date: string;
  duration?: number;
  relatedTo?: {
    type: string;
    id: string;
  };
  createdAt: string;
}

interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface ActivitiesStore {
  activities: Activity[];
  pagination: PaginationMeta | null;
  isLoading: boolean;
  error: string | null;
  fetchActivities: (page?: number, filters?: any) => Promise<void>;
  addActivity: (activity: any) => Promise<string>;
  deleteActivity: (id: string) => Promise<void>;
  getActivity: (id: string) => Promise<Activity | null>;
}

const normalizeActivity = (a: any): Activity => ({
  ...a,
  id: a._id || a.id,
});

export const useActivitiesStore = create<ActivitiesStore>((set) => ({
  activities: [],
  pagination: null,
  isLoading: false,
  error: null,

  fetchActivities: async (page = 1, filters = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/api/activities', {
        params: { page, limit: 20, ...filters },
      });
      const responseData = response.data;
      const rawArray =
        Array.isArray(responseData.data?.activities)
          ? responseData.data.activities
          : Array.isArray(responseData.data?.docs)
          ? responseData.data.docs
          : Array.isArray(responseData.data)
          ? responseData.data
          : [];
      const activitiesArray = rawArray.map(normalizeActivity);
      const pagination: PaginationMeta = {
        total: responseData.data?.total || 0,
        page: responseData.data?.page || 1,
        limit: responseData.data?.limit || 20,
        pages: responseData.data?.pages || 1,
      };
      set({ activities: activitiesArray, pagination, isLoading: false });
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch activities';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  addActivity: async (activity) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/api/activities', activity);
      const raw = response.data?.data || response.data;
      const newActivity = normalizeActivity(raw);
      set((state) => ({
        activities: Array.isArray(state.activities)
          ? [newActivity, ...state.activities]
          : [newActivity],
        isLoading: false,
      }));
      return newActivity.id;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to create activity';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  deleteActivity: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.delete(`/api/activities/${id}`);
      set((state) => ({
        activities: Array.isArray(state.activities)
          ? state.activities.filter((act) => act.id !== id)
          : [],
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to delete activity';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  getActivity: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/api/activities/${id}`);
      const raw = response.data?.data || response.data;
      const activity = normalizeActivity(raw);
      set({ isLoading: false });
      return activity;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch activity';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },
}));