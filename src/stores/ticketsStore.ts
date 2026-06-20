import { create } from 'zustand';
import api from '../services/api';

export interface TicketReply {
  id: string;
  authorName: string;
  authorRole: 'Agent' | 'Customer';
  message: string;
  createdAt: string;
}

export interface Ticket {
  id: string;
  _id?: string;
  subject: string;
  contactId: string;
  contactName: string;
  priority: 'high' | 'medium' | 'low';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  slaStatus: 'On Track' | 'At Risk' | 'Breached';
  assignedTo: string;
  description: string;
  replies: TicketReply[];
  createdAt: string;
  updatedAt: string;
}

interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface TicketsStore {
  tickets: Ticket[];
  pagination: PaginationMeta | null;
  isLoading: boolean;
  error: string | null;
  fetchTickets: (page?: number, filters?: any) => Promise<void>;
  addTicket: (ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt' | 'replies'>) => Promise<string>;
  updateTicket: (id: string, updatedFields: Partial<Ticket>) => Promise<void>;
  addReply: (ticketId: string, reply: Omit<TicketReply, 'id' | 'createdAt'>) => Promise<void>;
  deleteTicket: (id: string) => Promise<void>;
  getTicket: (id: string) => Promise<Ticket | null>;
}

const normalizeTicket = (t: any): Ticket => {
  // Convert backend status to frontend format
  const statusMap: Record<string, Ticket['status']> = {
    'open': 'Open',
    'in_progress': 'In Progress',
    'on_hold': 'Open', // Map on_hold to Open for display
    'resolved': 'Resolved',
    'closed': 'Closed',
  };
  
  // Convert backend priority to frontend format
  const priorityMap: Record<string, Ticket['priority']> = {
    'low': 'low',
    'medium': 'medium',
    'high': 'high',
    'urgent': 'high', // Map urgent to high for display
  };
  
  return {
    ...t,
    id: t._id || t.id,
    contactId: t.contact?._id || t.contact?.id || t.contact || t.contactId || '',
    contactName: t.contact
      ? `${t.contact.firstName || ''} ${t.contact.lastName || ''}`.trim()
      : t.contactName || '',
    assignedTo: typeof t.assignedTo === 'object'
      ? t.assignedTo?.name || t.assignedTo?.email || ''
      : t.assignedTo || '',
    status: statusMap[t.status] || 'Open',
    priority: priorityMap[t.priority] || 'medium',
    slaStatus: t.slaStatus || 'On Track',
    replies: Array.isArray(t.replies) ? t.replies : [],
  };
};

export const useTicketsStore = create<TicketsStore>((set) => ({
  tickets: [],
  pagination: null,
  isLoading: false,
  error: null,

  fetchTickets: async (page = 1, filters = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/api/tickets', {
        params: { page, limit: 20, ...filters },
      });
      const responseData = response.data;
      const rawArray =
        Array.isArray(responseData.data?.tickets)
          ? responseData.data.tickets
          : Array.isArray(responseData.data?.docs)
          ? responseData.data.docs
          : Array.isArray(responseData.data)
          ? responseData.data
          : [];
      const ticketsArray = rawArray.map(normalizeTicket);
      const pagination: PaginationMeta = {
        total: responseData.data?.total || 0,
        page: responseData.data?.page || 1,
        limit: responseData.data?.limit || 20,
        pages: responseData.data?.pages || 1,
      };
      set({ tickets: ticketsArray, pagination, isLoading: false });
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch tickets';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  addTicket: async (ticket) => {
    set({ isLoading: true, error: null });
    try {
      // Convert frontend values to backend format
      const statusMap: Record<string, string> = {
        'Open': 'open',
        'In Progress': 'in_progress',
        'Resolved': 'resolved',
        'Closed': 'closed',
      };
      
      const payload = {
        subject: ticket.subject,
        contact: ticket.contactId,
        priority: ticket.priority.toLowerCase(), // Ensure lowercase
        assignedTo: ticket.assignedTo,
        description: ticket.description,
        status: statusMap[ticket.status] || 'open',
      };
      
      console.log('[TICKETS] Creating ticket with payload:', payload);
      
      const response = await api.post('/api/tickets', payload);
      const raw = response.data?.data || response.data;
      
      console.log('[TICKETS] Backend response:', raw);
      
      const newTicket = normalizeTicket(raw);
      set((state) => ({
        tickets: [newTicket, ...state.tickets],
        isLoading: false,
      }));
      return newTicket.id;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to create ticket';
      console.error('[TICKETS] Create error:', error.response?.data || error.message);
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  updateTicket: async (id, updatedFields) => {
    set({ isLoading: true, error: null });
    try {
      const payload: any = { ...updatedFields };
      if (updatedFields.contactId) {
        payload.contact = updatedFields.contactId;
        delete payload.contactId;
      }
      const response = await api.put(`/api/tickets/${id}`, payload);
      const raw = response.data?.data || response.data;
      const updatedTicket = normalizeTicket(raw);
      set((state) => ({
        tickets: state.tickets.map((t) => (t.id === id ? updatedTicket : t)),
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to update ticket';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  addReply: async (ticketId, reply) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post(`/api/tickets/${ticketId}/replies`, reply);
      const raw = response.data?.data || response.data;
      const updatedTicket = normalizeTicket(raw);
      set((state) => ({
        tickets: state.tickets.map((t) => (t.id === ticketId ? updatedTicket : t)),
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to add reply';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  deleteTicket: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.delete(`/api/tickets/${id}`);
      set((state) => ({
        tickets: state.tickets.filter((t) => t.id !== id),
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to delete ticket';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  getTicket: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/api/tickets/${id}`);
      const raw = response.data?.data || response.data;
      const ticket = normalizeTicket(raw);
      set({ isLoading: false });
      return ticket;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch ticket';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },
}));