import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Drawer } from '../ui/Drawer';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { useAccountsStore } from '../../stores/accountsStore';
import { useContactsStore } from '../../stores/contactsStore';
import { useDealsStore } from '../../stores/dealsStore';
import { useLeadsStore } from '../../stores/leadsStore';

interface LogActivityDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: any) => void;
}

const activitySchema = z.object({
  type: z.enum(['call', 'email', 'meeting', 'note']),
  subject: z.string().min(1, 'Activity subject is required'),
  date: z.string().min(1, 'Date and Time is required'),
  duration: z.coerce.number().int().positive().optional(),
  description: z.string().optional(),
  linkedType: z.enum(['contact', 'account', 'deal', 'lead', 'none']),
  linkedId: z.string().optional(),
});

type ActivityFormValues = z.infer<typeof activitySchema>;

export const LogActivityDrawer: React.FC<LogActivityDrawerProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const { accounts, fetchAccounts } = useAccountsStore();
  const { contacts, fetchContacts } = useContactsStore();
  const { deals, fetchDeals } = useDealsStore();
  const { leads, fetchLeads } = useLeadsStore();

  useEffect(() => {
    if (isOpen) {
      fetchAccounts();
      fetchContacts();
      fetchDeals();
      fetchLeads();
    }
  }, [isOpen]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ActivityFormValues>({
    resolver: zodResolver(activitySchema) as any,
    defaultValues: {
      type: 'call',
      subject: '',
      date: '',
      duration: 15,
      description: '',
      linkedType: 'none',
      linkedId: '',
    },
  });

  const selectedType = watch('type');
  const selectedLinkedType = watch('linkedType');
  const isNote = selectedType === 'note';

  useEffect(() => {
    if (isOpen) {
      const now = new Date();
      const offsetMs = now.getTimezoneOffset() * 60 * 1000;
      const localISOTime = new Date(now.getTime() - offsetMs).toISOString().slice(0, 16);
      setValue('date', localISOTime);
    }
  }, [isOpen, setValue]);

  useEffect(() => {
    if (!isOpen) {
      reset({
        type: 'call',
        subject: '',
        date: '',
        duration: 15,
        description: '',
        linkedType: 'none',
        linkedId: '',
      });
    }
  }, [isOpen, reset]);

  const onFormSubmit = (data: ActivityFormValues) => {
    const payload: any = {
      type: data.type,
      subject: data.subject,
      date: data.date,
      description: data.description || '',
    };

    if (!isNote && data.duration) {
      payload.duration = Number(data.duration);
    }

    if (data.linkedType !== 'none' && data.linkedId) {
      payload.relatedTo = {
        type: data.linkedType,
        id: data.linkedId,
      };
    }

    onSubmit(payload);
    onClose();
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Log Customer Activity"
      footer={
        <div className="flex gap-2 justify-end w-full select-none">
          <Button variant="secondary" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button variant="primary" onClick={(handleSubmit as any)(onFormSubmit)} type="button">
            Log Activity
          </Button>
        </div>
      }
    >
      <form onSubmit={(handleSubmit as any)(onFormSubmit)} className="space-y-4 text-left">
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-stone-700 select-none">
            Activity Type
          </label>
          <select
            {...register('type')}
            className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
          >
            <option value="call">📞 Call Log</option>
            <option value="email">📧 Email Correspondence</option>
            <option value="meeting">📅 Meeting Event</option>
            <option value="note">📝 General Note</option>
          </select>
        </div>

        <Input
          label="Subject / Title"
          placeholder="e.g. Scoping Call, Proposal Email, Onsite Demo"
          isRequired
          error={errors.subject?.message}
          {...register('subject')}
        />

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-stone-700 select-none flex items-center gap-0.5">
              Date & Time
              <span className="text-red-500 font-bold">*</span>
            </label>
            <input
              type="datetime-local"
              {...register('date')}
              className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            />
            {errors.date?.message && (
              <p className="text-xs text-red-600 font-medium leading-none mt-0.5">
                {errors.date.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-stone-700 select-none">
              Duration (minutes)
            </label>
            <select
              {...register('duration')}
              disabled={isNote}
              className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 disabled:bg-stone-50 disabled:text-stone-400 disabled:cursor-not-allowed"
            >
              <option value={5}>5 mins</option>
              <option value={15}>15 mins</option>
              <option value={30}>30 mins</option>
              <option value={45}>45 mins</option>
              <option value={60}>1 hour</option>
              <option value={120}>2 hours</option>
              <option value={480}>All Day</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-stone-700 select-none">
              Relate to Category
            </label>
            <select
              {...register('linkedType')}
              className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            >
              <option value="none">None</option>
              <option value="contact">Contact</option>
              <option value="account">Account</option>
              <option value="deal">Deal</option>
              <option value="lead">Lead</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-stone-700 select-none">
              Select Record Target
            </label>
            <select
              {...register('linkedId')}
              disabled={selectedLinkedType === 'none'}
              className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 disabled:bg-stone-50 disabled:text-stone-400 disabled:cursor-not-allowed"
            >
              <option value="">Select Target...</option>
              {selectedLinkedType === 'contact' &&
                contacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.firstName} {c.lastName}
                  </option>
                ))}
              {selectedLinkedType === 'account' &&
                accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              {selectedLinkedType === 'deal' &&
                deals.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              {selectedLinkedType === 'lead' &&
                leads.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.firstName} {l.lastName} ({l.company})
                  </option>
                ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-stone-700 select-none">
            Activity Notes & Details
          </label>
          <textarea
            {...register('description')}
            rows={5}
            placeholder="Log summary of conversation, key points, objection handling, or internal notes..."
            className="w-full px-3.5 py-2 text-sm text-stone-900 placeholder-stone-400 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
          />
        </div>
      </form>
    </Drawer>
  );
};

export default LogActivityDrawer;