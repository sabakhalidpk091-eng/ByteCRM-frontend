import { create } from 'zustand';
import api from '../services/api';

export interface Deal {
  id: string;
  _id?: string;
  name: string;
  company: string;
  accountId: string;
  contactId: string;
  value: number;
  stage: 'Prospecting' | 'Qualification' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost';
  probability: number;
  closeDate: string;
  owner: string;
  notes: string;
  createdAt: string;
}

interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface DealsStore {
  deals: Deal[];
  pagination: PaginationMeta | null;
  isLoading: boolean;
  error: string | null;
  fetchDeals: (page?: number, filters?: any) => Promise<void>;
  addDeal: (deal: Omit<Deal, 'id' | 'createdAt'>) => Promise<string>;
  updateDeal: (id: string, updatedFields: Partial<Deal>) => Promise<void>;
  deleteDeal: (id: string) => Promise<void>;
  updateDealStage: (id: string, stage: Deal['stage']) => Promise<void>;
  getDeal: (id: string) => Promise<Deal | null>;
}

// Frontend display → Backend enum value
const stageToBackend: Record<string, string> = {
  'Prospecting': 'prospecting',
  'Qualification': 'qualification',
  'Proposal': 'proposal',
  'Negotiation': 'negotiation',
  'Closed Won': 'closed_won',
  'Closed Lost': 'closed_lost',
};

// Backend enum → Frontend display
const stageToFrontend: Record<string, Deal['stage']> = {
  'prospecting': 'Prospecting',
  'qualification': 'Qualification',
  'proposal': 'Proposal',
  'negotiation': 'Negotiation',
  'closed_won': 'Closed Won',
  'closed_lost': 'Closed Lost',
};

const normalizeDeal = (d: any): Deal => ({
  ...d,
  id: d._id || d.id,
  accountId: d.account?._id || d.account || d.accountId,
  contactId: d.contact?._id || d.contact || d.contactId,
  stage: stageToFrontend[d.stage] || d.stage,
});

export const useDealsStore = create<DealsStore>((set) => ({
  deals: [],
  pagination: null,
  isLoading: false,
  error: null,

  fetchDeals: async (page = 1, filters = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/api/opportunities', {
        params: { page, limit: 20, ...filters },
      });
      const responseData = response.data;
      const rawArray =
        Array.isArray(responseData.data?.opportunities)
          ? responseData.data.opportunities
          : Array.isArray(responseData.data?.docs)
          ? responseData.data.docs
          : Array.isArray(responseData.data)
          ? responseData.data
          : [];
      const dealsArray = rawArray.map(normalizeDeal);
      const pagination: PaginationMeta = {
        total: responseData.data?.total || 0,
        page: responseData.data?.page || 1,
        limit: responseData.data?.limit || 20,
        pages: responseData.data?.pages || 1,
      };
      set({ deals: dealsArray, pagination, isLoading: false });
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch deals';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  addDeal: async (deal) => {
    set({ isLoading: true, error: null });
    try {
      const payload = {
        name: deal.name,
        company: deal.company,
        account: deal.accountId,
        contact: deal.contactId,
        value: deal.value,
        stage: stageToBackend[deal.stage] || deal.stage.toLowerCase(),
        probability: deal.probability,
        closeDate: deal.closeDate,
        owner: deal.owner,
        notes: deal.notes,
      };
      const response = await api.post('/api/opportunities', payload);
      const raw = response.data?.data || response.data;
      const newDeal = normalizeDeal(raw);
      set((state) => ({
        deals: Array.isArray(state.deals) ? [...state.deals, newDeal] : [newDeal],
        isLoading: false,
      }));
      return newDeal.id;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to create deal';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  updateDeal: async (id, updatedFields) => {
    set({ isLoading: true, error: null });
    try {
      const payload: any = { ...updatedFields };
      if (updatedFields.accountId) {
        payload.account = updatedFields.accountId;
        delete payload.accountId;
      }
      if (updatedFields.contactId) {
        payload.contact = updatedFields.contactId;
        delete payload.contactId;
      }
      if (updatedFields.stage) {
        payload.stage = stageToBackend[updatedFields.stage] || updatedFields.stage.toLowerCase();
      }
      const response = await api.put(`/api/opportunities/${id}`, payload);
      const raw = response.data?.data || response.data;
      const updatedDeal = normalizeDeal(raw);
      set((state) => ({
        deals: Array.isArray(state.deals)
          ? state.deals.map((d) => (d.id === id ? updatedDeal : d))
          : [],
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to update deal';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  deleteDeal: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.delete(`/api/opportunities/${id}`);
      set((state) => ({
        deals: Array.isArray(state.deals)
          ? state.deals.filter((d) => d.id !== id)
          : [],
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to delete deal';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  updateDealStage: async (id, stage) => {
    set({ isLoading: true, error: null });
    try {
      const backendStage = stageToBackend[stage] || stage.toLowerCase();
      const response = await api.put(`/api/opportunities/${id}`, { stage: backendStage });
      const raw = response.data?.data || response.data;
      const updatedDeal = normalizeDeal(raw);
      set((state) => ({
        deals: Array.isArray(state.deals)
          ? state.deals.map((d) => (d.id === id ? updatedDeal : d))
          : [],
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to update deal stage';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  getDeal: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/api/opportunities/${id}`);
      const raw = response.data?.data || response.data;
      const deal = normalizeDeal(raw);
      set({ isLoading: false });
      return deal;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch deal';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },
}));