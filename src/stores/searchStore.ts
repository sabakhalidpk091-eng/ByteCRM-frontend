import { create } from 'zustand';
import api from '../services/api';

interface SearchResult {
  id: string;
  type: 'contact' | 'lead' | 'account' | 'opportunity' | 'activity';
  title: string;
  subtitle: string;
  url: string;
}

interface SearchState {
  query: string;
  results: SearchResult[];
  isSearching: boolean;
  error: string | null;
  
  setQuery: (query: string) => void;
  search: (query: string) => Promise<void>;
  clearResults: () => void;
}

export const useSearchStore = create<SearchState>((set) => ({
  query: '',
  results: [],
  isSearching: false,
  error: null,

  setQuery: (query: string) => set({ query }),

  search: async (query: string) => {
    if (!query.trim()) {
      set({ results: [], query: '' });
      return;
    }

    set({ isSearching: true, error: null, query });

    try {
      // Search across multiple endpoints
      const [contactsRes, leadsRes, accountsRes, opportunitiesRes] = await Promise.all([
        api.get('/api/contacts', { params: { search: query, limit: 5 } }).catch(() => ({ data: { data: { contacts: [] } } })),
        api.get('/api/leads', { params: { search: query, limit: 5 } }).catch(() => ({ data: { data: { leads: [] } } })),
        api.get('/api/accounts', { params: { search: query, limit: 5 } }).catch(() => ({ data: { data: { accounts: [] } } })),
        api.get('/api/opportunities', { params: { search: query, limit: 5 } }).catch(() => ({ data: { data: { opportunities: [] } } })),
      ]);

      const results: SearchResult[] = [];

      // Process contacts
      const contacts = contactsRes.data.data?.contacts || [];
      contacts.forEach((contact: any) => {
        const contactId = contact._id || contact.id;
        results.push({
          id: contactId,
          type: 'contact',
          title: `${contact.firstName} ${contact.lastName}`,
          subtitle: contact.email || contact.company || 'Contact',
          url: `/contacts/${contactId}`, // Direct link to contact detail
        });
      });

      // Process leads
      const leads = leadsRes.data.data?.leads || [];
      leads.forEach((lead: any) => {
        results.push({
          id: lead._id || lead.id,
          type: 'lead',
          title: `${lead.firstName} ${lead.lastName}`,
          subtitle: lead.email || lead.company || 'Lead',
          url: `/leads`, // Keep list for now (no lead detail page exists)
        });
      });

      // Process accounts
      const accounts = accountsRes.data.data?.accounts || [];
      accounts.forEach((account: any) => {
        const accountId = account._id || account.id;
        results.push({
          id: accountId,
          type: 'account',
          title: account.name,
          subtitle: account.industry || 'Account',
          url: `/accounts/${accountId}`, // Direct link to account detail
        });
      });

      // Process opportunities
      const opportunities = opportunitiesRes.data.data?.opportunities || [];
      opportunities.forEach((opp: any) => {
        results.push({
          id: opp._id || opp.id,
          type: 'opportunity',
          title: opp.name,
          subtitle: `$${opp.value?.toLocaleString() || 0} - ${opp.stage}`,
          url: `/pipeline`, // Go to pipeline
        });
      });

      set({ results, isSearching: false });
    } catch (error: any) {
      set({ 
        error: error.response?.data?.message || 'Search failed', 
        isSearching: false,
        results: []
      });
    }
  },

  clearResults: () => set({ results: [], query: '', error: null }),
}));
