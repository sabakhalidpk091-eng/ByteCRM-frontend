import { create } from 'zustand';
import api from '../services/api';

export interface Lead {
  id: string;
  _id?: string;
  firstName: string;
  lastName: string;
  company: string;
  email: string;
  phone: string;
  source: 'web' | 'referral' | 'cold' | 'social' | 'other';
  score: number;
  status: 'new' | 'contacted' | 'qualified' | 'unqualified' | 'converted';
  assignedTo: string;
  createdAt: string;
}

interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface LeadsStore {
  leads: Lead[];
  pagination: PaginationMeta | null;
  isLoading: boolean;
  error: string | null;
  fetchLeads: (page?: number, filters?: any) => Promise<void>;
  addLead: (lead: Omit<Lead, 'id' | 'createdAt'>) => Promise<string>;
  updateLead: (id: string, updatedFields: Partial<Lead>) => Promise<void>;
  deleteLead: (id: string) => Promise<void>;
  convertLead: (id: string, conversionData?: any) => Promise<void>;
  getLead: (id: string) => Promise<Lead | null>;
}

const normalizeLead = (l: any): Lead => ({
  ...l,
  id: l._id || l.id,
});

export const useLeadsStore = create<LeadsStore>((set) => ({
  leads: [],
  pagination: null,
  isLoading: false,
  error: null,

  fetchLeads: async (page = 1, filters = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/api/leads', {
        params: { page, limit: 20, ...filters },
      });
      const responseData = response.data;
      const rawArray =
        Array.isArray(responseData.data?.leads)
          ? responseData.data.leads
          : Array.isArray(responseData.data?.docs)
          ? responseData.data.docs
          : Array.isArray(responseData.data)
          ? responseData.data
          : [];
      const leadsArray = rawArray.map(normalizeLead);
      const pagination: PaginationMeta = {
        total: responseData.data?.total || 0,
        page: responseData.data?.page || 1,
        limit: responseData.data?.limit || 20,
        pages: responseData.data?.pages || 1,
      };
      set({ leads: leadsArray, pagination, isLoading: false });
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch leads';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  addLead: async (lead) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/api/leads', lead);
      const raw = response.data?.data || response.data;
      const newLead = normalizeLead(raw);
      set((state) => ({
        leads: Array.isArray(state.leads) ? [...state.leads, newLead] : [newLead],
        isLoading: false,
      }));
      return newLead.id;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to create lead';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  updateLead: async (id, updatedFields) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/api/leads/${id}`, updatedFields);
      const raw = response.data?.data || response.data;
      const updatedLead = normalizeLead(raw);
      set((state) => ({
        leads: Array.isArray(state.leads)
          ? state.leads.map((l) => (l.id === id ? updatedLead : l))
          : [],
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to update lead';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  deleteLead: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.delete(`/api/leads/${id}`);
      set((state) => ({
        leads: Array.isArray(state.leads)
          ? state.leads.filter((l) => l.id !== id)
          : [],
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to delete lead';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  convertLead: async (id, conversionData) => {
    set({ isLoading: true, error: null });
    try {
      await api.post(`/api/leads/${id}/convert`, conversionData);
      set((state) => ({
        leads: Array.isArray(state.leads)
          ? state.leads.map((l) =>
              l.id === id ? { ...l, status: 'converted' as const } : l
            )
          : [],
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to convert lead';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  getLead: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/api/leads/${id}`);
      const raw = response.data?.data || response.data;
      const lead = normalizeLead(raw);
      set({ isLoading: false });
      return lead;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch lead';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },
}));