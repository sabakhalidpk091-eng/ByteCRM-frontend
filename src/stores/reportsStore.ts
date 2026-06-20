import { create } from 'zustand';
import api from '../services/api';

export interface RevenueData {
  month: string;
  Closed: number;
  Projected: number;
}

export interface LeadFunnelData {
  stage: string;
  count: number;
}

export interface TicketSlaData {
  name: string;
  value: number;
  color: string;
}

export interface DashboardMetrics {
  closedRevenueYTD: number;
  leadConversionRate: number;
  slaTargetMet: number;
}

export interface DashboardAnalytics {
  revenueData: RevenueData[];
  leadFunnelData: LeadFunnelData[];
  ticketSlaData: TicketSlaData[];
  metrics: DashboardMetrics;
}

interface ReportsStore {
  analytics: DashboardAnalytics | null;
  isLoading: boolean;
  error: string | null;
  fetchDashboardAnalytics: () => Promise<void>;
}

export const useReportsStore = create<ReportsStore>((set) => ({
  analytics: null,
  isLoading: false,
  error: null,

  fetchDashboardAnalytics: async () => {
    set({ isLoading: true, error: null });
    try {
      console.log('📡 Fetching dashboard analytics from API...');
      const response = await api.get('/api/reports/dashboard-analytics');
      console.log('📊 API Response:', response.data);
      const analytics = response.data?.data || response.data;
      console.log('✅ Analytics data:', analytics);
      set({ analytics, isLoading: false });
    } catch (error: any) {
      console.error('❌ Error fetching analytics:', error);
      const errorMsg = error.response?.data?.message || 'Failed to fetch dashboard analytics';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },
}));
