import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Drawer } from '../ui/Drawer';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { type Lead } from '../../stores/leadsStore';

interface LeadDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead | null;
  onSubmit: (data: Omit<Lead, 'id' | 'createdAt'>) => void;
}

const leadSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  company: z.string().min(1, 'Company name is required'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  phone: z.string().min(1, 'Phone number is required'),
  source: z.enum(['web', 'referral', 'cold', 'social', 'other']),
  score: z.coerce.number().min(0).max(100),
  status: z.enum(['new', 'contacted', 'qualified', 'unqualified', 'converted']),
  assignedTo: z.string().default(''),
});

type LeadFormValues = z.infer<typeof leadSchema>;

export const LeadDrawer: React.FC<LeadDrawerProps> = ({
  isOpen,
  onClose,
  lead,
  onSubmit,
}) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LeadFormValues>({
    resolver: zodResolver(leadSchema) as any,
    defaultValues: {
      firstName: '',
      lastName: '',
      company: '',
      email: '',
      phone: '',
      source: 'web',
      score: 50,
      status: 'new',
      assignedTo: '',
    },
  });

  useEffect(() => {
    if (lead) {
      reset({
        firstName: lead.firstName,
        lastName: lead.lastName,
        company: lead.company,
        email: lead.email,
        phone: lead.phone,
        source: lead.source,
        score: lead.score,
        status: lead.status,
        assignedTo: lead.assignedTo ?? '',
      });
    } else {
      reset({
        firstName: '',
        lastName: '',
        company: '',
        email: '',
        phone: '',
        source: 'web',
        score: 50,
        status: 'new',
        assignedTo: '',
      });
    }
  }, [lead, reset, isOpen]);

  const onFormSubmit = (data: LeadFormValues) => {
    onSubmit({
      firstName: data.firstName,
      lastName: data.lastName,
      company: data.company,
      email: data.email,
      phone: data.phone,
      source: data.source,
      score: data.score,
      status: data.status,
      assignedTo: data.assignedTo,
    });
    onClose();
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={lead ? 'Edit Lead' : 'Create Lead'}
      footer={
        <div className="flex gap-2 justify-end w-full select-none">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSubmit(onFormSubmit as any)}>
            {lead ? 'Save Changes' : 'Save Lead'}
          </Button>
        </div>
      }
    >
      <form className="space-y-4 text-left">
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="First Name"
            placeholder="e.g. Mark"
            isRequired
            error={errors.firstName?.message}
            {...register('firstName')}
          />
          <Input
            label="Last Name"
            placeholder="e.g. Zucker"
            isRequired
            error={errors.lastName?.message}
            {...register('lastName')}
          />
        </div>

        <Input
          label="Company Name"
          placeholder="e.g. Metaverse Inc"
          isRequired
          error={errors.company?.message}
          {...register('company')}
        />

        <Input
          label="Email Address"
          type="email"
          placeholder="mark@metaverse.com"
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

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-stone-700 select-none">
            Lead Source
          </label>
          <select
            {...register('source')}
            className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
          >
            <option value="web">Website</option>
            <option value="referral">Referral</option>
            <option value="cold">Cold Call</option>
            <option value="social">Social</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Lead Score (0-100)"
            type="number"
            placeholder="50"
            isRequired
            error={errors.score?.message}
            {...register('score')}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-stone-700 select-none">
              Lifecycle Status
            </label>
            <select
              {...register('status')}
              className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
            >
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="unqualified">Unqualified</option>
              <option value="converted">Converted</option>
            </select>
          </div>
        </div>

        <input type="hidden" {...register('assignedTo')} />
      </form>
    </Drawer>
  );
};