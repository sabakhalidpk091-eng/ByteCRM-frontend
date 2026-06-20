import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { ColumnDef } from '@tanstack/react-table';
import { useAccountsStore, type Account } from '../../stores/accountsStore';
import { DataTable } from '../../components/ui/DataTable';
import { Drawer } from '../../components/ui/Drawer';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Search, Plus, Filter, Edit, Trash2 } from 'lucide-react';

const accountSchema = z.object({
  name: z.string().min(1, 'Account name is required'),
  domain: z.string().min(1, 'Domain name is required').regex(/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, 'Invalid domain pattern (e.g. acme.com)'),
  industry: z.string().min(1, 'Industry is required'),
  owner: z.string().min(1, 'Owner assignment is required'),
  status: z.enum(['active', 'inactive']),
});

type AccountFormValues = z.infer<typeof accountSchema>;

export const AccountsPage: React.FC = () => {
  const navigate = useNavigate();
  const { accounts, fetchAccounts, addAccount, updateAccount, deleteAccount } = useAccountsStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);

  useEffect(() => {
    fetchAccounts();
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AccountFormValues>({
    resolver: zodResolver(accountSchema),
    defaultValues: {
      name: '',
      domain: '',
      industry: '',
      owner: '',
      status: 'active',
    },
  });

  const filteredAccounts = useMemo(() => {
    if (!Array.isArray(accounts)) return [];
    return accounts.filter((a) => {
      const matchesSearch =
        a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (a.domain || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (a.industry || '').toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'ALL' || a.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [accounts, searchQuery, statusFilter]);

  const handleOpenCreateDrawer = () => {
    setEditingAccount(null);
    reset({ name: '', domain: '', industry: '', owner: 'Jane Doe', status: 'active' });
    setIsDrawerOpen(true);
  };

  const handleOpenEditDrawer = (e: React.MouseEvent, account: Account) => {
    e.stopPropagation();
    setEditingAccount(account);
    reset({
      name: account.name,
      domain: account.domain,
      industry: account.industry,
      owner: account.owner,
      status: account.status,
    });
    setIsDrawerOpen(true);
  };

  const handleDeleteAccount = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this account?')) {
      deleteAccount(id);
    }
  };

  const onSubmit = (data: AccountFormValues) => {
    if (editingAccount) {
      updateAccount(editingAccount.id, data);
    } else {
      addAccount(data);
    }
    setIsDrawerOpen(false);
  };

  const columns = useMemo<ColumnDef<Account>[]>(() => [
    {
      accessorKey: 'name',
      header: 'Account Name',
      cell: ({ row }) => {
        const a = row.original;
        return (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-orange-50 border border-orange-100 flex items-center justify-center font-bold text-orange-600 text-sm shadow-sm select-none">
              {a.name.slice(0, 2).toUpperCase()}
            </div>
            <div className="font-semibold text-stone-900">{a.name}</div>
          </div>
        );
      },
    },
    {
      accessorKey: 'domain',
      header: 'Domain',
      cell: ({ getValue }) => (
        <span className="font-mono text-stone-500">{getValue() as string}</span>
      ),
    },
    { accessorKey: 'industry', header: 'Industry' },
    {
      accessorKey: 'owner',
      header: 'Account Owner',
      cell: ({ getValue }) => (
        <span className="font-semibold text-stone-700">{getValue() as string}</span>
      ),
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ getValue }) => {
        const status = getValue() as string;
        return (
          <Badge variant={status === 'active' ? 'green' : 'red'}>
            {status === 'active' ? 'Active' : 'Inactive'}
          </Badge>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const a = row.original;
        return (
          <div className="flex gap-2">
            <button
              onClick={(e) => handleOpenEditDrawer(e, a)}
              className="p-1 hover:bg-stone-100 rounded text-stone-500 hover:text-stone-700 transition-colors cursor-pointer"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => handleDeleteAccount(e, a.id)}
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
            Accounts
          </h2>
          <p className="text-sm text-stone-500">
            Create, update, and manage CRM company account records.
          </p>
        </div>
        <Button variant="primary" onClick={handleOpenCreateDrawer} leftIcon={<Plus className="w-4 h-4" />}>
          Add Account
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center select-none">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-3 flex items-center text-stone-400">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search account name, domain, or industry..."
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
          </select>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filteredAccounts}
        onRowClick={(row) => navigate(`/accounts/${row.id}`)}
      />

      <Drawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        title={editingAccount ? 'Edit Account' : 'Create Account'}
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsDrawerOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSubmit(onSubmit)}>
              {editingAccount ? 'Save Changes' : 'Save Account'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Account Name" placeholder="e.g. Acme Corporation" isRequired error={errors.name?.message} {...register('name')} />
          <Input label="Domain" placeholder="e.g. acme.com" isRequired error={errors.domain?.message} {...register('domain')} />
          <Input label="Industry" placeholder="e.g. Technology, Medical, Retail" isRequired error={errors.industry?.message} {...register('industry')} />
          <Input label="Account Owner" placeholder="e.g. Jane Doe" isRequired error={errors.owner?.message} {...register('owner')} />
          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-sm font-semibold text-stone-700 select-none">Account Status</label>
            <select
              {...register('status')}
              className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </form>
      </Drawer>
    </div>
  );
};