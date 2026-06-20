import { create } from 'zustand';
import api from '../services/api';

export interface DripStep {
  id: string;
  type: 'Delay' | 'Email';
  delayDays?: number;
  subject?: string;
  content?: string;
}

export interface Campaign {
  id: string;
  name: string;
  type: 'Email' | 'SMS';
  status: 'Draft' | 'Scheduled' | 'Sending' | 'Sent';
  audienceFilter: string;
  audience?: any; // Backend audience object
  scheduleDate?: string;
  senderEmail?: string;
  sentCount: number;
  openRate: number;
  clickRate: number;
  dripSteps: DripStep[];
  createdAt: string;
}

interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface CampaignsStore {
  campaigns: Campaign[];
  pagination: PaginationMeta | null;
  isLoading: boolean;
  error: string | null;
  fetchCampaigns: (page?: number, filters?: any) => Promise<void>;
  addCampaign: (campaign: Omit<Campaign, 'id' | 'createdAt'> & { subject?: string; body?: string }) => Promise<string>;
  updateCampaign: (id: string, updatedFields: Partial<Campaign>) => Promise<void>;
  launchCampaign: (id: string) => Promise<void>;
  deleteCampaign: (id: string) => Promise<void>;
  getCampaign: (id: string) => Promise<Campaign | null>;
}

const normalizeCampaign = (c: any): Campaign => {
  // ✅ FIXED: Don't spread ...c to avoid including unwanted objects
  const statusValue = typeof c.status === 'object' ? 'Draft' : c.status;
  const s = (statusValue || 'draft').toString().toLowerCase();
  
  let normalizedStatus: Campaign['status'] = 'Draft';
  if (s === 'active') normalizedStatus = 'Sending';
  else if (s === 'draft') normalizedStatus = 'Draft';
  else if (s === 'scheduled') normalizedStatus = 'Scheduled';
  else if (s === 'sending') normalizedStatus = 'Sending';
  else if (s === 'sent' || s === 'completed') normalizedStatus = 'Sent';
  
  return {
    id: c._id || c.id,
    name: c.name || '',
    type: c.type === 'email' ? 'Email' : c.type === 'sms' ? 'SMS' : c.type,
    status: normalizedStatus,
    audienceFilter: c.audienceFilter || (typeof c.audience === 'string' ? c.audience : 'All Contacts'),
    audience: typeof c.audience === 'object' ? c.audience : {},
    scheduleDate: c.scheduleDate || c.scheduledAt,
    senderEmail: c.senderEmail || '',
    sentCount: c.sentCount ?? c.stats?.sent ?? 0,
    openRate: c.openRate ?? c.stats?.opened ?? 0,
    clickRate: c.clickRate ?? c.stats?.clicked ?? 0,
    dripSteps: Array.isArray(c.dripSteps) ? c.dripSteps : [],
    createdAt: c.createdAt || new Date().toISOString(),
  };
};

export const useCampaignsStore = create<CampaignsStore>((set) => ({
  campaigns: [],
  pagination: null,
  isLoading: false,
  error: null,

  fetchCampaigns: async (page = 1, filters = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/api/campaigns', {
        params: { page, limit: 20, ...filters },
      });
      const responseData = response.data;

      const rawArray = Array.isArray(responseData.data?.docs)
        ? responseData.data.docs
        : Array.isArray(responseData.data)
        ? responseData.data
        : [];

      const campaigns = rawArray.map(normalizeCampaign);

      const pagination: PaginationMeta = {
        total: responseData.data?.totalDocs || campaigns.length,
        page: responseData.data?.page || 1,
        limit: responseData.data?.limit || 20,
        pages: responseData.data?.totalPages || 1,
      };

      set({ campaigns, pagination, isLoading: false });
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch campaigns';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  addCampaign: async (campaign) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/api/campaigns', {
        ...campaign,
        type: campaign.type.toLowerCase(),
        senderEmail: campaign.senderEmail,
        // Convert audienceFilter string to audience object for backend
        audience: campaign.audience || {},
      });
      const raw = response.data?.data || response.data;
      const newCampaign = normalizeCampaign(raw);
      set((state) => ({
        campaigns: [newCampaign, ...state.campaigns],
        isLoading: false,
      }));
      return newCampaign.id;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to create campaign';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  updateCampaign: async (id, updatedFields) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/api/campaigns/${id}`, updatedFields);
      const raw = response.data?.data || response.data;
      const updatedCampaign = normalizeCampaign(raw);
      set((state) => ({
        campaigns: state.campaigns.map((c) => (c.id === id ? updatedCampaign : c)),
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to update campaign';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  launchCampaign: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post(`/api/campaigns/${id}/start`);
      const raw = response.data?.data || response.data;
      const updatedCampaign = normalizeCampaign(raw);
      set((state) => ({
        campaigns: state.campaigns.map((c) => (c.id === id ? updatedCampaign : c)),
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to launch campaign';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  deleteCampaign: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.delete(`/api/campaigns/${id}`);
      set((state) => ({
        campaigns: state.campaigns.filter((c) => c.id !== id),
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to delete campaign';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  getCampaign: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/api/campaigns/${id}`);
      const raw = response.data?.data || response.data;
      const campaign = normalizeCampaign(raw);
      set({ isLoading: false });
      return campaign;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch campaign';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },
}));