import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAccountsStore } from '../../stores/accountsStore';
import { useContactsStore } from '../../stores/contactsStore';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { Spinner } from '../../components/ui/Spinner';
import { 
  ArrowLeft, 
  Edit2, 
  Save, 
  X, 
  Clock, 
  Building2, 
  Globe, 
  Briefcase, 
  Layers,
  ArrowRight
} from 'lucide-react';

export const AccountDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { accounts, updateAccount, getAccount } = useAccountsStore();
  const { contacts } = useContactsStore();

  const [account, setAccount] = useState(accounts.find((a) => a.id === id));
  const [isLoadingAccount, setIsLoadingAccount] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Fetch account from API if not in store
  useEffect(() => {
    const loadAccount = async () => {
      if (!id) return;
      
      // Check if account is already in store
      const existingAccount = accounts.find((a) => a.id === id);
      if (existingAccount) {
        setAccount(existingAccount);
        return;
      }

      // Fetch from API
      console.log('🔍 Account not in store, fetching from API:', id);
      setIsLoadingAccount(true);
      setLoadError(null);
      
      try {
        const fetchedAccount = await getAccount(id);
        if (fetchedAccount) {
          console.log('✅ Account loaded from API:', fetchedAccount);
          setAccount(fetchedAccount);
        } else {
          console.log('❌ Account not found in API');
          setLoadError('Account not found');
        }
      } catch (error: any) {
        console.error('❌ Failed to load account:', error);
        setLoadError(error.response?.data?.message || 'Failed to load account');
      } finally {
        setIsLoadingAccount(false);
      }
    };

    loadAccount();
  }, [id, accounts, getAccount]);

  // Edit Mode States
  const [isEditing, setIsEditing] = useState(false);
  const [formFields, setFormFields] = useState({
    name: account?.name || '',
    domain: account?.domain || '',
    industry: account?.industry || '',
    owner: account?.owner || '',
    status: account?.status || 'active',
  });

  if (isLoadingAccount) {
    return (
      <div className="text-center py-12 space-y-4">
        <Spinner size="lg" />
        <p className="text-stone-500">Loading account details...</p>
      </div>
    );
  }

  if (loadError || !account) {
    return (
      <div className="text-center py-12 space-y-4">
        <h3 className="text-lg font-heading font-semibold text-stone-900">Account Not Found</h3>
        <p className="text-stone-500">{loadError || 'The company account record you are looking for does not exist or has been deleted.'}</p>
        <Button variant="secondary" onClick={() => navigate('/accounts')}>
          Return to Accounts List
        </Button>
      </div>
    );
  }

  // Find associated contacts dynamically from the contacts store
  const associatedContacts = contacts.filter((c) => c.accountId === account.id);

  const handleStartEdit = () => {
    setFormFields({
      name: account.name,
      domain: account.domain,
      industry: account.industry,
      owner: account.owner,
      status: account.status,
    });
    setIsEditing(true);
  };

  const handleSave = () => {
    updateAccount(account.id, formFields);
    setIsEditing(false);
  };

  const handleFieldChange = (field: string, value: string) => {
    setFormFields((prev) => ({ ...prev, [field]: value }));
  };

  // Mock Opportunities
  const mockOpportunities = [
    { id: 'deal_1', name: 'Software Upgrade Deal', value: '$12,500', stage: 'Proposal', closeDate: 'June 15, 2026' },
  ];

  // Mock Recent Activities
  const mockActivities = [
    { id: 'act_1', action: 'Account Created', details: 'Initial company profile initialized.', time: 'May 1, 2026' },
    { id: 'act_2', action: 'Domain Confirmed', details: 'System verified valid domain record.', time: 'May 2, 2026' },
  ];

  return (
    <div className="space-y-6 text-left">
      {/* Back Button and Actions Toggles */}
      <div className="flex items-center justify-between select-none">
        <Link
          to="/accounts"
          className="inline-flex items-center gap-2 text-stone-500 hover:text-stone-800 text-xs font-semibold focus:outline-none"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Accounts</span>
        </Link>
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <Button 
                variant="ghost" 
                size="sm" 
                leftIcon={<X className="w-3.5 h-3.5" />} 
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </Button>
              <Button 
                variant="primary" 
                size="sm" 
                leftIcon={<Save className="w-3.5 h-3.5" />} 
                onClick={handleSave}
              >
                Save Attributes
              </Button>
            </>
          ) : (
            <Button 
              variant="secondary" 
              size="sm" 
              leftIcon={<Edit2 className="w-3.5 h-3.5" />} 
              onClick={handleStartEdit}
            >
              Edit Account
            </Button>
          )}
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Profile Details Block (1 col) */}
        <Card className="lg:col-span-1 h-fit">
          <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-orange-50 border border-orange-100 flex items-center justify-center font-extrabold text-orange-600 text-2xl shadow-sm select-none">
              {account.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-heading font-extrabold text-stone-900">
                {account.name}
              </h3>
              <p className="text-xs text-stone-500">
                Account ID: <span className="font-mono font-semibold">{account.id}</span>
              </p>
            </div>
            <Badge variant={account.status === 'active' ? 'green' : account.status === 'inactive' ? 'red' : 'gray'}>
              {account.status === 'active' ? 'Active' : account.status === 'inactive' ? 'Inactive' : account.status}
            </Badge>

            <div className="w-full border-t border-stone-100 pt-4 text-left space-y-3 text-xs select-none">
              <div className="flex items-center gap-2.5 text-stone-600">
                <Globe className="w-4 h-4 text-stone-400 shrink-0" />
                <a 
                  href={`https://${account.domain}`} 
                  target="_blank" 
                  rel="noreferrer"
                  className="font-mono hover:text-orange-600 hover:underline"
                >
                  {account.domain}
                </a>
              </div>
              <div className="flex items-center gap-2.5 text-stone-600">
                <Briefcase className="w-4 h-4 text-stone-400 shrink-0" />
                <span>Industry: {account.industry}</span>
              </div>
              <div className="flex items-center gap-2.5 text-stone-600">
                <Building2 className="w-4 h-4 text-stone-400 shrink-0" />
                <span>Owner: {account.owner}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Dynamic Lists & Forms Grid (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Attributes Profile */}
          <Card>
            <CardHeader>
              <CardTitle>Account Details</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {isEditing ? (
                // EDIT MODE
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input 
                    label="Account Name" 
                    value={formFields.name} 
                    onChange={(e) => handleFieldChange('name', e.target.value)}
                  />
                  <Input 
                    label="Domain" 
                    value={formFields.domain} 
                    onChange={(e) => handleFieldChange('domain', e.target.value)}
                  />
                  <Input 
                    label="Industry" 
                    value={formFields.industry} 
                    onChange={(e) => handleFieldChange('industry', e.target.value)}
                  />
                  <Input 
                    label="Account Owner" 
                    value={formFields.owner} 
                    onChange={(e) => handleFieldChange('owner', e.target.value)}
                  />

                  {/* Status Dropdown */}
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-xs font-semibold text-stone-500 uppercase tracking-wider select-none">
                      Account Status
                    </label>
                    <select
                      value={formFields.status}
                      onChange={(e) => handleFieldChange('status', e.target.value)}
                      className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                </div>
              ) : (
                // VIEW MODE
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs select-none">
                  <div>
                    <p className="font-semibold text-stone-400 uppercase tracking-wider mb-1">Company Name</p>
                    <p className="text-sm font-semibold text-stone-900">{account.name}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-stone-400 uppercase tracking-wider mb-1">Domain</p>
                    <p className="text-sm font-semibold text-stone-900 font-mono">{account.domain}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-stone-400 uppercase tracking-wider mb-1">Industry</p>
                    <p className="text-sm font-semibold text-stone-900">{account.industry}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-stone-400 uppercase tracking-wider mb-1">Owner</p>
                    <p className="text-sm font-semibold text-stone-900">{account.owner}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-stone-400 uppercase tracking-wider mb-1">Status</p>
                    <p className="text-sm font-semibold text-stone-900">
                      {account.status === 'active' ? 'Active' : account.status === 'inactive' ? 'Inactive' : account.status}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Associated Contacts Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Associated Contacts</CardTitle>
              <Badge variant="blue">{associatedContacts.length} Contacts</Badge>
            </CardHeader>
            <CardContent className="p-0">
              {associatedContacts.length > 0 ? (
                <div className="divide-y divide-stone-100 select-none">
                  {associatedContacts.map((contact) => (
                    <div key={contact.id} className="flex items-center justify-between p-4 hover:bg-stone-50/50 transition-colors">
                      <div className="flex items-center gap-3 text-xs text-left">
                        <Avatar name={`${contact.firstName} ${contact.lastName}`} size="sm" />
                        <div>
                          <p className="font-semibold text-stone-900">
                            {contact.firstName} {contact.lastName}
                          </p>
                          <p className="text-stone-500 font-medium">{contact.email}</p>
                        </div>
                      </div>
                      <Link 
                        to={`/contacts/${contact.id}`}
                        className="p-1.5 border border-stone-200 rounded-lg hover:bg-white hover:border-stone-300 text-stone-500 hover:text-stone-800 transition-colors shadow-xs"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-stone-400 font-medium select-none">
                  No contacts currently assigned to this account.
                </div>
              )}
            </CardContent>
          </Card>

          {/* Related Opportunities Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Related Opportunities</CardTitle>
              <Badge variant="blue">Pipeline</Badge>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto select-none">
                <table className="w-full text-left text-xs border-collapse">
                  <thead className="bg-stone-50 text-stone-500 uppercase font-semibold border-b border-stone-100">
                    <tr>
                      <th className="px-6 py-3">Deal Name</th>
                      <th className="px-6 py-3">Value</th>
                      <th className="px-6 py-3">Stage</th>
                      <th className="px-6 py-3">Close Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-stone-700">
                    {mockOpportunities.map((opp) => (
                      <tr key={opp.id} className="hover:bg-stone-50/50 transition-colors">
                        <td className="px-6 py-3.5 font-semibold text-stone-900">{opp.name}</td>
                        <td className="px-6 py-3.5">{opp.value}</td>
                        <td className="px-6 py-3.5">
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-orange-50 border border-orange-100 text-[10px] font-bold text-orange-700">
                            <Layers className="w-3 h-3" />
                            {opp.stage}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-stone-500">{opp.closeDate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Account Activity Timeline Card */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Touchpoints</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-stone-100">
                {mockActivities.map((act) => (
                  <div key={act.id} className="flex gap-4 p-4 text-xs select-none">
                    <div className="p-2.5 rounded-xl bg-stone-50 border border-stone-200/60 text-stone-500 shrink-0 h-fit">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div className="flex-1 space-y-0.5">
                      <p className="font-semibold text-stone-900">{act.action}</p>
                      <p className="text-stone-500">{act.details}</p>
                      <p className="text-[10px] text-stone-400 font-medium">{act.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
};
