import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { ColumnDef } from '@tanstack/react-table';
import { useContactsStore, type Contact } from '../../stores/contactsStore';
import { useAccountsStore } from '../../stores/accountsStore';
import { DataTable } from '../../components/ui/DataTable';
import { Drawer } from '../../components/ui/Drawer';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { Search, Plus, Filter, Edit, Trash2 } from 'lucide-react';

const contactSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  phone: z.string().min(1, 'Phone number is required'),
  accountId: z.string().optional(),
  status: z.enum(['active', 'inactive', 'prospect']),
});

type ContactFormValues = z.infer<typeof contactSchema>;

export const ContactsPage: React.FC = () => {
  const navigate = useNavigate();
  const { contacts, fetchContacts, addContact, updateContact, deleteContact } = useContactsStore();
  const { accounts } = useAccountsStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);

  useEffect(() => {
    fetchContacts();
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      accountId: '',
      status: 'active',
    },
  });

  const filteredContacts = useMemo(() => {
    return contacts.filter((c) => {
      const fullName = `${c.firstName} ${c.lastName}`.toLowerCase();
      const matchesSearch =
        fullName.includes(searchQuery.toLowerCase()) ||
        c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.phone.includes(searchQuery);
      const matchesStatus = statusFilter === 'ALL' || c.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [contacts, searchQuery, statusFilter]);

  const handleOpenCreateDrawer = () => {
    setEditingContact(null);
    reset({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      accountId: '',
      status: 'active',
    });
    setIsDrawerOpen(true);
  };

  const handleOpenEditDrawer = (e: React.MouseEvent, contact: Contact) => {
    e.stopPropagation();
    setEditingContact(contact);
    reset({
      firstName: contact.firstName,
      lastName: contact.lastName,
      email: contact.email,
      phone: contact.phone,
      accountId: contact.accountId,
      status: contact.status,
    });
    setIsDrawerOpen(true);
  };

  const handleDeleteContact = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this contact?')) {
      deleteContact(id);
    }
  };

  const onSubmit = (data: ContactFormValues) => {
    const contactData: Omit<Contact, 'id'> = {
      ...data,
      accountId: data.accountId ?? '',
    };

    if (editingContact) {
      updateContact(editingContact.id, contactData);
    } else {
      addContact(contactData);
    }
    setIsDrawerOpen(false);
  };

  const columns = useMemo<ColumnDef<Contact>[]>(() => [
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row }) => {
        const c = row.original;
        return (
          <div className="flex items-center gap-3">
            <Avatar name={`${c.firstName} ${c.lastName}`} size="sm" />
            <div className="font-semibold text-stone-900">
              {c.firstName} {c.lastName}
            </div>
          </div>
        );
      },
    },
    { accessorKey: 'email', header: 'Email' },
    { accessorKey: 'phone', header: 'Phone' },
    {
      accessorKey: 'accountId',
      header: 'Account',
      cell: ({ getValue }) => {
        const id = getValue() as string;
        const matchingAccount = accounts.find((a) => a.id === id);
        return (
          <span className="font-medium text-stone-700">
            {matchingAccount ? matchingAccount.name : 'Unassigned'}
          </span>
        );
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ getValue }) => {
        const status = getValue() as string;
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
        return (
          <Badge variant={statusColors[status] || 'amber'}>
            {statusLabels[status] || status}
          </Badge>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const c = row.original;
        return (
          <div className="flex gap-2">
            <button
              onClick={(e) => handleOpenEditDrawer(e, c)}
              className="p-1 hover:bg-stone-100 rounded text-stone-500 hover:text-stone-700 transition-colors cursor-pointer"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => handleDeleteContact(e, c.id)}
              className="p-1 hover:bg-red-50 rounded text-stone-400 hover:text-red-600 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        );
      },
    },
  ], [accounts]);

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
        <div>
          <h2 className="text-2xl font-heading font-extrabold text-stone-950 tracking-tight">
            Contacts
          </h2>
          <p className="text-sm text-stone-500">
            Create, update, and manage CRM contact records.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={handleOpenCreateDrawer}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Add Contact
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center select-none">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-3 flex items-center text-stone-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-stone-200 pl-9 pr-4 py-2 rounded-btn text-sm text-stone-900 placeholder-stone-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-stone-500 flex items-center gap-1.5 whitespace-nowrap">
            <Filter className="w-3.5 h-3.5" /> Filter:
          </span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-stone-200 px-3 py-2 rounded-btn text-sm text-stone-800 focus:outline-none focus:border-orange-500 transition-colors"
          >
            <option value="ALL">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="prospect">Prospect</option>
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredContacts}
        onRowClick={(row) => navigate(`/contacts/${row.id}`)}
      />

      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={editingContact ? 'Edit Contact' : 'Create Contact'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsDrawerOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSubmit(onSubmit)}>
              {editingContact ? 'Save Changes' : 'Save Contact'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              placeholder="e.g. John"
              isRequired
              error={errors.firstName?.message}
              {...register('firstName')}
            />
            <Input
              label="Last Name"
              placeholder="e.g. Doe"
              isRequired
              error={errors.lastName?.message}
              {...register('lastName')}
            />
          </div>

          <Input
            label="Email Address"
            type="email"
            placeholder="john.doe@company.com"
            isRequired
            error={errors.email?.message}
            {...register('email')}
          />

          <Input
            label="Phone Number"
            placeholder="+1 (555) 000-0000"
            isRequired
            error={errors.phone?.message}
            {...register('phone')}
          />

          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-sm font-semibold text-stone-700 select-none">
              Assign Account <span className="text-stone-400">(Optional)</span>
            </label>
            <select
              {...register('accountId')}
              className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            >
              <option value="">-- No Account --</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-sm font-semibold text-stone-700 select-none">
              Lifecycle Status
            </label>
            <select
              {...register('status')}
              className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="prospect">Prospect</option>
            </select>
          </div>
        </form>
      </Drawer>
    </div>
  );
};