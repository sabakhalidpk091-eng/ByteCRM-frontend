import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Trash2 } from 'lucide-react';
import { Drawer } from '../ui/Drawer';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { type Deal } from '../../stores/dealsStore';
import { useAccountsStore } from '../../stores/accountsStore';
import { useContactsStore } from '../../stores/contactsStore';
import { useAuthStore } from '../../stores/authStore';

interface DealDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  deal: Deal | null;
  onSubmit: (data: Omit<Deal, 'id' | 'createdAt'>) => void;
  onDelete?: (id: string) => void;
}

const dealSchema = z.object({
  name: z.string().min(1, 'Deal name is required'),
  accountId: z.string().min(1, 'Associated account is required'),
  contactId: z.string().min(1, 'Associated contact is required'),
  value: z.string()
    .min(1, 'Deal value is required')
    .refine((val) => !isNaN(Number(val)) && Number(val) >= 0, 'Value must be a positive number'),
  stage: z.enum(['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost']),
  probability: z.string()
    .min(1, 'Win probability is required')
    .refine((val) => !isNaN(Number(val)) && Number(val) >= 0 && Number(val) <= 100, 'Probability must be between 0 and 100'),
  closeDate: z.string().min(1, 'Target close date is required'),
  owner: z.string().min(1, 'Assigned owner is required'),
  notes: z.string().optional(),
});

type DealFormValues = z.infer<typeof dealSchema>;

export const DealDrawer: React.FC<DealDrawerProps> = ({
  isOpen,
  onClose,
  deal,
  onSubmit,
  onDelete,
}) => {
  const { accounts, fetchAccounts } = useAccountsStore();
  const { contacts, fetchContacts } = useContactsStore();
  const { user } = useAuthStore();

  useEffect(() => {
    if (isOpen) {
      fetchAccounts();
      fetchContacts();
    }
  }, [isOpen]);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<DealFormValues>({
    resolver: zodResolver(dealSchema),
    defaultValues: {
      name: '',
      accountId: '',
      contactId: '',
      value: '',
      stage: 'Prospecting',
      probability: '20',
      closeDate: '',
      owner: user?.name || user?.email || 'Admin',
      notes: '',
    },
  });

  const selectedAccountId = watch('accountId');

  const filteredContacts = React.useMemo(() => {
    if (!selectedAccountId) return contacts;
    const filtered = contacts.filter((c) => c.accountId === selectedAccountId);
    return filtered.length > 0 ? filtered : contacts;
  }, [contacts, selectedAccountId]);

  const selectedStage = watch('stage');
  useEffect(() => {
    if (!deal && isOpen) {
      const stageProbabilities: Record<string, string> = {
        Prospecting: '20',
        Qualification: '40',
        Proposal: '60',
        Negotiation: '80',
        'Closed Won': '100',
        'Closed Lost': '0',
      };
      if (selectedStage in stageProbabilities) {
        setValue('probability', stageProbabilities[selectedStage]);
      }
    }
  }, [selectedStage, deal, setValue, isOpen]);

  useEffect(() => {
    if (deal) {
      reset({
        name: deal.name,
        accountId: deal.accountId,
        contactId: deal.contactId,
        value: String(deal.value),
        stage: deal.stage,
        probability: String(deal.probability),
        closeDate: deal.closeDate,
        owner: deal.owner,
        notes: deal.notes || '',
      });
    } else {
      reset({
        name: '',
        accountId: accounts[0]?.id || '',
        contactId: '',
        value: '',
        stage: 'Prospecting',
        probability: '20',
        closeDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        owner: user?.name || user?.email || 'Admin',
        notes: '',
      });
    }
  }, [deal, reset, isOpen, accounts, user]);

  const onFormSubmit = (data: DealFormValues) => {
    const selectedAccount = accounts.find((a) => a.id === data.accountId);
    const company = selectedAccount ? selectedAccount.name : 'Unknown Company';
    onSubmit({
      ...data,
      company,
      value: Number(data.value),
      probability: Number(data.probability),
      notes: data.notes || '',
    });
    onClose();
  };

  const handleDelete = () => {
    if (deal && onDelete) {
      if (confirm('Are you sure you want to delete this deal?')) {
        onDelete(deal.id);
        onClose();
      }
    }
  };

  const drawerFooter = (
    <div className="flex justify-between items-center w-full select-none">
      <div>
        {deal && onDelete && (
          <Button
            variant="danger"
            onClick={handleDelete}
            leftIcon={<Trash2 className="w-4 h-4" />}
            type="button"
          >
            Delete
          </Button>
        )}
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" onClick={onClose} type="button">
          Cancel
        </Button>
        <Button variant="primary" onClick={handleSubmit(onFormSubmit)} type="button">
          {deal ? 'Save Changes' : 'Create Deal'}
        </Button>
      </div>
    </div>
  );

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={deal ? 'Edit Deal Opportunity' : 'New Deal Opportunity'}
      footer={drawerFooter}
    >
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4 text-left">
        <Input
          label="Deal Name"
          placeholder="e.g. Acme Corp - Enterprise Software"
          isRequired
          error={errors.name?.message}
          {...register('name')}
        />

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-stone-700 select-none flex items-center gap-0.5">
              Account Company
              <span className="text-red-500 font-bold">*</span>
            </label>
            <select
              {...register('accountId')}
              className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            >
              <option value="" disabled>Select Account</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.name}
                </option>
              ))}
            </select>
            {errors.accountId?.message && (
              <p className="text-xs text-red-600 font-medium leading-none mt-0.5">
                {errors.accountId.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-stone-700 select-none flex items-center gap-0.5">
              Contact Person
              <span className="text-red-500 font-bold">*</span>
            </label>
            <select
              {...register('contactId')}
              className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            >
              <option value="" disabled>Select Contact</option>
              {filteredContacts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.firstName} {c.lastName}
                </option>
              ))}
            </select>
            {errors.contactId?.message && (
              <p className="text-xs text-red-600 font-medium leading-none mt-0.5">
                {errors.contactId.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Deal Value ($)"
            placeholder="e.g. 50000"
            isRequired
            error={errors.value?.message}
            {...register('value')}
          />
          <Input
            label="Win Probability (%)"
            placeholder="e.g. 20"
            isRequired
            error={errors.probability?.message}
            {...register('probability')}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-stone-700 select-none flex items-center gap-0.5">
              Pipeline Stage
              <span className="text-red-500 font-bold">*</span>
            </label>
            <select
              {...register('stage')}
              className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            >
              <option value="Prospecting">Prospecting</option>
              <option value="Qualification">Qualification</option>
              <option value="Proposal">Proposal</option>
              <option value="Negotiation">Negotiation</option>
              <option value="Closed Won">Closed Won</option>
              <option value="Closed Lost">Closed Lost</option>
            </select>
            {errors.stage?.message && (
              <p className="text-xs text-red-600 font-medium leading-none mt-0.5">
                {errors.stage.message}
              </p>
            )}
          </div>

          <Input
            label="Close Date"
            type="date"
            isRequired
            error={errors.closeDate?.message}
            {...register('closeDate')}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-stone-700 select-none flex items-center gap-0.5">
            Assigned Owner
            <span className="text-red-500 font-bold">*</span>
          </label>
          <Input
            placeholder="Assigned owner name"
            isRequired
            error={errors.owner?.message}
            {...register('owner')}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-stone-700 select-none">
            Notes & Details
          </label>
          <textarea
            {...register('notes')}
            rows={3}
            placeholder="Add background context, negotiation milestones..."
            className="w-full px-3.5 py-2 text-sm text-stone-900 placeholder-stone-400 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
          />
        </div>
      </form>
    </Drawer>
  );
};