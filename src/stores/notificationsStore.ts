import { create } from 'zustand';
import api from '../services/api';

export interface NotificationItem {
  id: string;
  title: string;
  description: string;
  type: 'lead' | 'ticket' | 'deal' | 'activity' | 'system';
  isRead: boolean;
  createdAt: string;
}

interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface NotificationsStore {
  notifications: NotificationItem[];
  pagination: PaginationMeta | null;
  isLoading: boolean;
  error: string | null;
  fetchNotifications: (page?: number) => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  addNotification: (notification: NotificationItem) => void; // For real-time Socket.IO updates
  deleteNotification: (id: string) => Promise<void>;
}

export const useNotificationsStore = create<NotificationsStore>((set) => ({
  notifications: [],
  pagination: null,
  isLoading: false,
  error: null,

  fetchNotifications: async (page = 1) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/api/notifications', {
        params: { page, limit: 50 },
      });
      const { data, pagination } = response.data;
      set({ notifications: data, pagination, isLoading: false });
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch notifications';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  markAsRead: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.put(`/api/notifications/${id}/read`);
      set((state) => ({
        notifications: state.notifications.map((n) =>
          n.id === id ? { ...n, isRead: true } : n
        ),
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to mark notification as read';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  markAllAsRead: async () => {
    set({ isLoading: true, error: null });
    try {
      await api.put('/api/notifications/read-all');
      set((state) => ({
        notifications: state.notifications.map((n) => ({ ...n, isRead: true })),
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to mark all as read';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  addNotification: (notification) =>
    set((state) => ({
      notifications: [notification, ...state.notifications],
    })),

  deleteNotification: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.delete(`/api/notifications/${id}`);
      set((state) => ({
        notifications: state.notifications.filter((n) => n.id !== id),
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to delete notification';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },
}));

export default useNotificationsStore;
