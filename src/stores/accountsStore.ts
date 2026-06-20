import { create } from 'zustand';
import api from '../services/api';

export interface Account {
  id: string;
  _id?: string;
  name: string;
  domain: string;
  industry: string;
  owner: string;
  status: 'active' | 'inactive';
}

interface AccountsStore {
  accounts: Account[];
  isLoading: boolean;
  error: string | null;
  fetchAccounts: () => Promise<void>;
  addAccount: (account: Omit<Account, 'id' | '_id'>) => Promise<string>;
  updateAccount: (id: string, updatedFields: Partial<Account>) => void;
  deleteAccount: (id: string) => void;
  getAccount: (id: string) => Promise<Account | null>;
}

const normalizeAccount = (a: any): Account => ({
  ...a,
  id: a._id || a.id,
});

export const useAccountsStore = create<AccountsStore>((set) => ({
  accounts: [],
  isLoading: false,
  error: null,

  fetchAccounts: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get('/api/accounts');
      const responseData = response.data;
      const rawArray =
        Array.isArray(responseData.data?.accounts)
          ? responseData.data.accounts
          : Array.isArray(responseData.data?.docs)
          ? responseData.data.docs
          : Array.isArray(responseData.data)
          ? responseData.data
          : [];
      set({ accounts: rawArray.map(normalizeAccount), isLoading: false });
    } catch (error: any) {
      set({ error: 'Failed to fetch accounts', isLoading: false });
    }
  },

  addAccount: async (account) => {
    try {
      const response = await api.post('/api/accounts', account);
      const raw = response.data?.data || response.data;
      const newAccount = normalizeAccount(raw);
      set((state) => ({
        accounts: [...state.accounts, newAccount],
      }));
      return newAccount.id;
    } catch (error: any) {
      throw error;
    }
  },

  updateAccount: (id, updatedFields) => set((state) => ({
    accounts: state.accounts.map((acc) =>
      acc.id === id ? { ...acc, ...updatedFields } : acc
    ),
  })),

  deleteAccount: (id) => set((state) => ({
    accounts: state.accounts.filter((acc) => acc.id !== id),
  })),

  getAccount: async (id) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/api/accounts/${id}`);
      const raw = response.data?.data || response.data;
      const account = normalizeAccount(raw);
      set({ isLoading: false });
      return account;
    } catch (error: any) {
      const errorMsg = error.response?.data?.message || 'Failed to fetch account';
      set({ error: errorMsg, isLoading: false });
      throw error;
    }
  },
}));