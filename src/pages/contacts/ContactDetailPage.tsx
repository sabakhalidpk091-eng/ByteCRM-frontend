import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useContactsStore } from '../../stores/contactsStore';
import { useAccountsStore } from '../../stores/accountsStore';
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
  Phone, 
  Mail, 
  Building2, 
  Layers,
  Clock
} from 'lucide-react';

export const ContactDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { contacts, updateContact, getContact } = useContactsStore();
  const { accounts } = useAccountsStore();

  const [contact, setContact] = useState(contacts.find((c) => c.id === id));
  const [isLoadingContact, setIsLoadingContact] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Fetch contact from API if not in store
  useEffect(() => {
    const loadContact = async () => {
      if (!id) return;
      
      // Check if contact is already in store
      const existingContact = contacts.find((c) => c.id === id);
      if (existingContact) {
        setContact(existingContact);
        return;
      }

      // Fetch from API
      console.log('🔍 Contact not in store, fetching from API:', id);
      setIsLoadingContact(true);
      setLoadError(null);
      
      try {
        const fetchedContact = await getContact(id);
        if (fetchedContact) {
          console.log('✅ Contact loaded from API:', fetchedContact);
          setContact(fetchedContact);
        } else {
          console.log('❌ Contact not found in API');
          setLoadError('Contact not found');
        }
      } catch (error: any) {
        console.error('❌ Failed to load contact:', error);
        setLoadError(error.response?.data?.message || 'Failed to load contact');
      } finally {
        setIsLoadingContact(false);
      }
    };

    loadContact();
  }, [id, contacts, getContact]);

  // Edit Mode States
  const [isEditing, setIsEditing] = useState(false);
  const [formFields, setFormFields] = useState({
    firstName: contact?.firstName || '',
    lastName: contact?.lastName || '',
    email: contact?.email || '',
    phone: contact?.phone || '',
    accountId: contact?.accountId || '',
    status: contact?.status || 'active',
  });

  if (isLoadingContact) {
    return (
      <div className="text-center py-12 space-y-4">
        <Spinner size="lg" />
        <p className="text-stone-500">Loading contact details...</p>
      </div>
    );
  }

  if (loadError || !contact) {
    return (
      <div className="text-center py-12 space-y-4">
        <h3 className="text-lg font-heading font-semibold text-stone-900">Contact Not Found</h3>
        <p className="text-stone-500">{loadError || 'The contact record you are looking for does not exist or has been deleted.'}</p>
        <Button variant="secondary" onClick={() => navigate('/contacts')}>
          Return to Contacts List
        </Button>
      </div>
    );
  }

  const assignedAccount = accounts.find((a) => a.id === contact.accountId);

  const handleStartEdit = () => {
    setFormFields({
      firstName: contact.firstName,
      lastName: contact.lastName,
      email: contact.email,
      phone: contact.phone,
      accountId: contact.accountId,
      status: contact.status,
    });
    setIsEditing(true);
  };

  const handleSave = () => {
    updateContact(contact.id, formFields);
    setIsEditing(false);
  };

  const handleFieldChange = (field: string, value: string) => {
    setFormFields((prev) => ({ ...prev, [field]: value }));
  };

  const statusColors: Record<string, 'green' | 'red' | 'amber'> = {
    active: 'green',
    inactive: 'red',
    prospect: 'amber',
  };

  const statusLabels: Record<string, string> = {
    active: 'Active',
    inactive: 'Inactive',
    prospect: 'Prospect',
  };

  // Mock Related Deals
  const mockDeals = [
    { id: 'deal_1', name: 'Software Upgrade Deal', value: '$12,500', stage: 'Proposal', closeDate: 'June 15, 2026' },
    { id: 'deal_2', name: 'Premium Support Plan', value: '$4,800', stage: 'Closed Won', closeDate: 'May 10, 2026' },
  ];

  // Mock Recent Activities
  const mockActivities = [
    { id: 'act_1', action: 'Log Meeting Summary', details: 'Discussed pricing tier scaling details.', time: 'Today at 10:15 AM' },
    { id: 'act_2', action: 'Sent Email', details: 'Sent follow-up contract file attachments.', time: 'Yesterday at 3:30 PM' },
    { id: 'act_3', action: 'Log Call', details: 'Introduced sales team and scheduled demo.', time: 'May 15, 2026' },
  ];

  return (
    <div className="space-y-6 text-left">
      {/* Detail Back Button & Save Toggles */}
      <div className="flex items-center justify-between select-none">
        <Link
          to="/contacts"
          className="inline-flex items-center gap-2 text-stone-500 hover:text-stone-800 text-xs font-semibold focus:outline-none"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Contacts</span>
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
              Edit Contact
            </Button>
          )}
        </div>
      </div>

      {/* Main Details Panel split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Card Header (1 col) */}
        <Card className="lg:col-span-1 h-fit">
          <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
            <Avatar name={`${contact.firstName} ${contact.lastName}`} size="xl" />
            <div className="space-y-1">
              <h3 className="text-lg font-heading font-extrabold text-stone-900">
                {contact.firstName} {contact.lastName}
              </h3>
              <p className="text-xs text-stone-500">
                Contact ID: <span className="font-mono font-semibold">{contact.id}</span>
              </p>
            </div>
            <Badge variant={statusColors[contact.status] || 'gray'}>
              {statusLabels[contact.status] || contact.status}
            </Badge>

            <div className="w-full border-t border-stone-100 pt-4 text-left space-y-3 text-xs select-none">
              <div className="flex items-center gap-2.5 text-stone-600">
                <Mail className="w-4 h-4 text-stone-400 shrink-0" />
                <span className="truncate">{contact.email}</span>
              </div>
              <div className="flex items-center gap-2.5 text-stone-600">
                <Phone className="w-4 h-4 text-stone-400 shrink-0" />
                <span>{contact.phone}</span>
              </div>
              {assignedAccount && (
                <div className="flex items-center gap-2.5 text-stone-600">
                  <Building2 className="w-4 h-4 text-stone-400 shrink-0" />
                  <Link 
                    to={`/accounts/${assignedAccount.id}`}
                    className="text-orange-600 hover:text-orange-700 font-semibold hover:underline"
                  >
                    {assignedAccount.name}
                  </Link>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Detailed Attribute list (2 cols) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Attributes Profile */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Attributes</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              {isEditing ? (
                // EDIT MODE
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input 
                    label="First Name" 
                    value={formFields.firstName} 
                    onChange={(e) => handleFieldChange('firstName', e.target.value)}
                  />
                  <Input 
                    label="Last Name" 
                    value={formFields.lastName} 
                    onChange={(e) => handleFieldChange('lastName', e.target.value)}
                  />
                  <Input 
                    label="Email address" 
                    type="email" 
                    value={formFields.email} 
                    onChange={(e) => handleFieldChange('email', e.target.value)}
                  />
                  <Input 
                    label="Phone number" 
                    value={formFields.phone} 
                    onChange={(e) => handleFieldChange('phone', e.target.value)}
                  />

                  {/* Account Assign */}
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-xs font-semibold text-stone-500 uppercase tracking-wider select-none">
                      Account assignment
                    </label>
                    <select
                      value={formFields.accountId}
                      onChange={(e) => handleFieldChange('accountId', e.target.value)}
                      className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                    >
                      {accounts.map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Status Dropdown */}
                  <div className="flex flex-col gap-1.5 text-left">
                    <label className="text-xs font-semibold text-stone-500 uppercase tracking-wider select-none">
                      Lifecycle status
                    </label>
                    <select
                      value={formFields.status}
                      onChange={(e) => handleFieldChange('status', e.target.value)}
                      className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="prospect">Prospect</option>
                    </select>
                  </div>
                </div>
              ) : (
                // VIEW MODE
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs select-none">
                  <div>
                    <p className="font-semibold text-stone-400 uppercase tracking-wider mb-1">First Name</p>
                    <p className="text-sm font-semibold text-stone-900">{contact.firstName}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-stone-400 uppercase tracking-wider mb-1">Last Name</p>
                    <p className="text-sm font-semibold text-stone-900">{contact.lastName}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-stone-400 uppercase tracking-wider mb-1">Email Address</p>
                    <p className="text-sm font-semibold text-stone-900">{contact.email}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-stone-400 uppercase tracking-wider mb-1">Phone Number</p>
                    <p className="text-sm font-semibold text-stone-900">{contact.phone}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-stone-400 uppercase tracking-wider mb-1">Associated Account</p>
                    <p className="text-sm font-semibold text-stone-900">
                      {assignedAccount ? assignedAccount.name : 'Unassigned'}
                    </p>
                  </div>
                  <div>
                    <p className="font-semibold text-stone-400 uppercase tracking-wider mb-1">Lead Status</p>
                    <p className="text-sm font-semibold text-stone-900">
                      {statusLabels[contact.status] || contact.status}
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Related Deals Card */}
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
                    {mockDeals.map((deal) => (
                      <tr key={deal.id} className="hover:bg-stone-50/50 transition-colors">
                        <td className="px-6 py-3.5 font-semibold text-stone-900">{deal.name}</td>
                        <td className="px-6 py-3.5">{deal.value}</td>
                        <td className="px-6 py-3.5">
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-orange-50 border border-orange-100 text-[10px] font-bold text-orange-700">
                            <Layers className="w-3 h-3" />
                            {deal.stage}
                          </span>
                        </td>
                        <td className="px-6 py-3.5 text-stone-500">{deal.closeDate}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>

          {/* Contact Activity Feed */}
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
