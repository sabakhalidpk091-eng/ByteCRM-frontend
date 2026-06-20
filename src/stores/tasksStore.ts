import { create } from 'zustand';
import api from '../services/api';

export interface Task {
  id: string;
  _id?: string;
  title: string;
  dueDate: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  linkedType: 'Contact' | 'Account' | 'Deal' | 'Lead' | 'None';
  linkedId?: string;
  linkedName?: string;
  assignedTo: string;
  createdAt: string;
}

interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface TasksStore {
  tasks: Task[];
  pagination: PaginationMeta | null;
  isLoading: boolean;
  error: string | null;
  fetchTasks: (page?: number, filters?: any) => Promise<void>;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'status'> & { status?: string }) => Promise<string>;
  updateTask: (id: string, updatedFields: Partial<Task>) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  toggleTaskStatus: (id: string) => Promise<void>;
  getTask: (id: string) => Promise<Task | null>;
}

const normalizeTask = (t: any): Task => {
  // Map backend fields (contact, account, opportunity) to frontend format (linkedType, linkedId)
  let linkedType: 'Contact' | 'Account' | 'Deal' | 'Lead' | 'None' = 'None';
  let linkedId: string | undefined;
  let linkedName: string | undefined;

  if (t.contact) {
    linkedType = 'Contact';
    linkedId = typeof t.contact === 'object' ? t.contact._id || t.contact.id : t.contact;
    linkedName = typeof t.contact === 'object' ? `${t.contact.firstName} ${t.contact.lastName}` : undefined;
  } else if (t.account) {
    linkedType = 'Account';
    linkedId = typeof t.account === 'object' ? t.account._id || t.account.id : t.account;
    linkedName = typeof t.account === 'object' ? t.account.name : undefined;
  } else if (t.opportunity) {
    linkedType = 'Deal';
    linkedId = typeof t.opportunity === 'object' ? t.opportunity._id || t.opportunity.id : t.opportunity;
    linkedName = typeof t.opportunity === 'object' ? t.opportunity.name : undefined;
  }

  // Normalize assignedTo to ensure it's always an ID string
  const assignedToId = typeof t.assignedTo === 'object' ? (t.assignedTo._id || t.assignedTo.id) : t.assignedTo;

  return {
    ...t,
    id: t._id || t.id,
    linkedType,
    linkedId,
    linkedName,
    assignedTo: assignedToId || '',
  };
};

export const useTasksStore = create<TasksStore>((set, get) => ({
  tasks: [],
  pagination: null,
  isLoading: false,
  error: null,

  fetchTasks: async (page = 1, filters = {}) => {
    set({ isLoading: true, error: null });
    try {
      console.log('📥 Fetching tasks from API...', { page, filters });
      const response = await api.get('/api/tasks', {
        params: { page, limit: 20, ...filters },
      });
      const responseData = response.data;
      console.log('📦 Raw response:', responseData);
      
      const rawArray =
        Array.isArray(responseData.data?.tasks)
          ? responseData.data.tasks
          : Array.isArray(responseData.data?.docs)
          ? responseData.data.docs
          : Array.isArray(responseData.data)
          ? responseData.data
          : [];
      const tasksArray = rawArray.map(normalizeTask);
      const pagination: PaginationMeta = {
        total: responseData.data?.total || 0,
        page: responseData.data?.page || 1,
        limit: responseData.data?.limit || 20,
        pages: responseData.data?.pages || 1,
      };
      set({ tasks: tasksArray, pagination, isLoading: false });
      console.log('✅ Tasks loaded:', tasksArray.length);
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'Failed to fetch tasks';
      console.error('❌ Fetch tasks failed:', errorMsg);
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  addTask: async (task) => {
    set({ isLoading: true, error: null });
    try {
      console.log('📝 Creating task with data:', task);
      const response = await api.post('/api/tasks', task);
      console.log('✅ Task created successfully:', response.data);
      
      const raw = response.data?.data || response.data;
      const newTask = normalizeTask(raw);
      set((state) => ({
        tasks: Array.isArray(state.tasks) ? [...state.tasks, newTask] : [newTask],
        isLoading: false,
      }));
      return newTask.id;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || error.message || 'Failed to create task';
      console.error('❌ Task creation failed:', errorMsg, error.response?.data);
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  updateTask: async (id, updatedFields) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/api/tasks/${id}`, updatedFields);
      const raw = response.data?.data || response.data;
      const updatedTask = normalizeTask(raw);
      set((state) => ({
        tasks: Array.isArray(state.tasks)
          ? state.tasks.map((t) => (t.id === id ? updatedTask : t))
          : [],
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to update task';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  deleteTask: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.delete(`/api/tasks/${id}`);
      set((state) => ({
        tasks: Array.isArray(state.tasks)
          ? state.tasks.filter((t) => t.id !== id)
          : [],
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to delete task';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  toggleTaskStatus: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const currentTask = get().tasks.find((t) => t.id === id);
      if (!currentTask) return;
      const newStatus = currentTask.status === 'completed' ? 'pending' : 'completed';
      const response = await api.put(`/api/tasks/${id}`, { status: newStatus });
      const raw = response.data?.data || response.data;
      const updatedTask = normalizeTask(raw);
      set((state) => ({
        tasks: Array.isArray(state.tasks)
          ? state.tasks.map((t) => (t.id === id ? updatedTask : t))
          : [],
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to toggle task status';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  getTask: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/api/tasks/${id}`);
      const raw = response.data?.data || response.data;
      const task = normalizeTask(raw);
      set({ isLoading: false });
      return task;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch task';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },
}));