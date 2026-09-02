import { create } from 'zustand';
import api from '../services/api';

export interface Contact {
  id: string;
  _id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  accountId: string;
  status: 'active' | 'inactive' | 'prospect';
}

interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

interface ContactsStore {
  contacts: Contact[];
  pagination: PaginationMeta | null;
  isLoading: boolean;
  error: string | null;
  fetchContacts: (page?: number, filters?: any) => Promise<void>;
  addContact: (contact: Omit<Contact, 'id'>) => Promise<string>;
  updateContact: (id: string, contact: Partial<Contact>) => Promise<void>;
  deleteContact: (id: string) => Promise<void>;
  getContact: (id: string) => Promise<Contact | null>;
}

const normalizeContact = (c: any): Contact => ({
  ...c,
  id: c._id || c.id,
  firstName: c.firstName || c.first_name || '',
  lastName: c.lastName || c.last_name || '',
  email: c.email || '',
  phone: c.phone || '',
  accountId: typeof c.account_id === 'object' ? (c.account_id?.id || '') : (c.accountId || c.account_id || ''),
  status: c.status || 'active',
});

export const useContactsStore = create<ContactsStore>((set) => ({
  contacts: [],
  pagination: null,
  isLoading: false,
  error: null,

  fetchContacts: async (page = 1, filters = {}) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/api/contacts', {
        params: { page, limit: 20, ...filters },
      });
      const responseData = response.data;
      const rawArray =
        Array.isArray(responseData.data?.contacts)
          ? responseData.data.contacts
          : Array.isArray(responseData.data?.docs)
            ? responseData.data.docs
            : Array.isArray(responseData.data)
              ? responseData.data
              : [];
      const contactsArray = rawArray.map(normalizeContact);
      const pagination: PaginationMeta = {
        total: responseData.data?.total || 0,
        page: responseData.data?.page || 1,
        limit: responseData.data?.limit || 20,
        pages: responseData.data?.pages || 1,
      };
      set({ contacts: contactsArray, pagination, isLoading: false });
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch contacts';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  addContact: async (contact) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post('/api/contacts', contact);
      const raw = response.data?.data || response.data;
      const newContact = normalizeContact(raw);
      set((state) => ({
        contacts: Array.isArray(state.contacts)
          ? [...state.contacts, newContact]
          : [newContact],
        isLoading: false,
      }));
      return newContact.id;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to create contact';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  updateContact: async (id, updatedFields) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.put(`/api/contacts/${id}`, updatedFields);
      const raw = response.data?.data || response.data;
      const updatedContact = normalizeContact(raw);
      set((state) => ({
        contacts: Array.isArray(state.contacts)
          ? state.contacts.map((c) => (c.id === id ? updatedContact : c))
          : [],
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to update contact';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  deleteContact: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await api.delete(`/api/contacts/${id}`);
      set((state) => ({
        contacts: Array.isArray(state.contacts)
          ? state.contacts.filter((c) => c.id !== id)
          : [],
        isLoading: false,
      }));
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to delete contact';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },

  getContact: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/api/contacts/${id}`);
      const raw = response.data?.data || response.data;
      const contact = normalizeContact(raw);
      set({ isLoading: false });
      return contact;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch contact';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },
}));