import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Drawer } from '../ui/Drawer';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { type Ticket } from '../../stores/ticketsStore';
import { useContactsStore } from '../../stores/contactsStore';
import { useAuthStore } from '../../stores/authStore';

interface TicketDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt' | 'replies'>) => void;
}

const ticketSchema = z.object({
  subject: z.string().min(1, 'Subject is required'),
  contactId: z.string().min(1, 'Contact selection is required'),
  priority: z.enum(['high', 'medium', 'low']),
  assignedTo: z.string().min(1, 'Assigned agent is required'),
  description: z.string().min(1, 'Issue description is required'),
});

type TicketFormValues = z.infer<typeof ticketSchema>;

export const TicketDrawer: React.FC<TicketDrawerProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const { contacts, fetchContacts } = useContactsStore();
  const { user } = useAuthStore();

  useEffect(() => {
    fetchContacts();
  }, []);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<TicketFormValues>({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      subject: '',
      contactId: '',
      priority: 'medium',
      assignedTo: user?.name || user?.email || '',
      description: '',
    },
  });

  React.useEffect(() => {
    if (!isOpen) {
      reset({
        subject: '',
        contactId: '',
        priority: 'medium',
        assignedTo: user?.name || user?.email || '',
        description: '',
      });
    }
  }, [isOpen, reset, user]);

  const onFormSubmit = (data: TicketFormValues) => {
    const contact = contacts.find((c) => c.id === data.contactId);
    const contactName = contact ? `${contact.firstName} ${contact.lastName}` : 'Unknown';

    onSubmit({
      subject: data.subject,
      contactId: data.contactId,
      contactName,
      priority: data.priority,
      status: 'Open',
      slaStatus: 'On Track',
      assignedTo: data.assignedTo,
      description: data.description,
    });
    onClose();
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title="Create Support Ticket"
      footer={
        <div className="flex gap-2 justify-end w-full select-none">
          <Button variant="secondary" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit(onFormSubmit)} type="button">
            Create Ticket
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4 text-left">
        <Input
          label="Ticket Subject"
          placeholder="e.g. Can't access billings tab, server errors on dashboard"
          isRequired
          error={errors.subject?.message}
          {...register('subject')}
        />

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-stone-700 select-none flex items-center gap-0.5">
            Relate to Contact
            <span className="text-red-500 font-bold">*</span>
          </label>
          <select
            {...register('contactId')}
            className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
          >
            <option value="">Select Contact...</option>
            {contacts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.firstName} {c.lastName} ({c.email})
              </option>
            ))}
          </select>
          {errors.contactId?.message && (
            <p className="text-xs text-red-600 font-medium mt-0.5">{errors.contactId.message}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-stone-700 select-none">
              Priority
            </label>
            <select
              {...register('priority')}
              className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            >
              <option value="high">🔴 High Priority</option>
              <option value="medium">🟡 Medium Priority</option>
              <option value="low">🔵 Low Priority</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-stone-700 select-none">
              Assign Agent
            </label>
            <Input
              placeholder="Agent name"
              error={errors.assignedTo?.message}
              {...register('assignedTo')}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-stone-700 select-none flex items-center gap-0.5">
            Issue Description
            <span className="text-red-500 font-bold">*</span>
          </label>
          <textarea
            {...register('description')}
            rows={5}
            placeholder="Outline user complaints, steps to reproduce, browser specifications or configurations details..."
            className="w-full px-3.5 py-2 text-sm text-stone-900 placeholder-stone-400 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
          />
          {errors.description?.message && (
            <p className="text-xs text-red-600 font-medium mt-0.5">{errors.description.message}</p>
          )}
        </div>
      </form>
    </Drawer>
  );
};

export default TicketDrawer;