import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { useAccountsStore } from '../../stores/accountsStore';
import { useContactsStore } from '../../stores/contactsStore';
import { useLeadsStore, type Lead } from '../../stores/leadsStore';
import { ShieldCheck, ArrowRight, Building, User, DollarSign } from 'lucide-react';

interface ConvertLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead | null;
}

const convertSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().min(1, 'Email is required').email('Invalid email address'),
  phone: z.string().min(1, 'Phone number is required'),
  companyName: z.string().min(1, 'Company name is required'),
  dealName: z.string().min(1, 'Opportunity deal name is required'),
  dealValue: z.string().min(1, 'Deal value is required').refine((val) => !isNaN(Number(val)) && Number(val) >= 0, 'Must be a positive number'),
  dealStage: z.enum(['Prospecting', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost']),
  contactStatus: z.enum(['prospect', 'active']),
});

type ConvertFormValues = z.infer<typeof convertSchema>;

export const ConvertLeadModal: React.FC<ConvertLeadModalProps> = ({
  isOpen,
  onClose,
  lead,
}) => {
  const { addAccount } = useAccountsStore();
  const { addContact } = useContactsStore();
  const { convertLead } = useLeadsStore();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ConvertFormValues>({
    resolver: zodResolver(convertSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      companyName: '',
      dealName: '',
      dealValue: '10000',
      dealStage: 'Qualification',
      contactStatus: 'prospect',
    },
  });

  useEffect(() => {
    if (lead) {
      reset({
        firstName: lead.firstName,
        lastName: lead.lastName,
        email: lead.email,
        phone: lead.phone,
        companyName: lead.company,
        dealName: `${lead.company} - Enterprise Solution`,
        dealValue: '12000',
        dealStage: 'Qualification',
        contactStatus: 'prospect',
      });
    }
  }, [lead, reset]);

  const onSubmit = async (data: ConvertFormValues) => {
    if (!lead) return;

    await new Promise((resolve) => setTimeout(resolve, 800));

    // 1. Create Account
    const domain = data.email.split('@')[1] || '';
    const accountId = await addAccount({
      name: data.companyName,
      domain,
      industry: 'Technology',
      owner: lead.assignedTo,
      status: 'active',
    });

    // 2. Create Contact
    const contactId = await addContact({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      phone: data.phone,
      accountId,
      status: data.contactStatus,
    });

    // 3. Convert Lead
    await convertLead(lead.id, {
      accountId,
      contactId,
      dealName: data.dealName,
      dealValue: Number(data.dealValue),
      dealStage: data.dealStage,
    });

    // 4. Complete Conversion and close
    alert(`Success! Lead converted.\n\n- Created Account: "${data.companyName}"\n- Created Contact: "${data.firstName} ${data.lastName}"\n- Created Opportunity Deal: "${data.dealName}" ($${Number(data.dealValue).toLocaleString()})`);

    onClose();
  };

  if (!lead) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Convert Lead"
      size="lg"
      footer={
        <div className="flex gap-2 justify-end w-full select-none">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleSubmit(onSubmit)}
            isLoading={isSubmitting}
            leftIcon={<ShieldCheck className="w-4.5 h-4.5" />}
          >
            Convert & Save
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* Intro Alert Box */}
        <div className="bg-orange-50/60 border border-orange-100 rounded-lg p-4 flex gap-3 text-left">
          <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center shrink-0 text-orange-600">
            <ArrowRight className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-orange-950">Conversion Overview</h4>
            <p className="text-xs text-orange-800 leading-relaxed mt-0.5">
              Converting this lead will automatically spawn an **Account** company record, a lifecycle **Contact**, and configure a new **Pipeline Opportunity** deal in a single consolidated action.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 text-left">
          {/* Section 1: Contact Details */}
          <div>
            <div className="flex items-center gap-2 border-b border-stone-100 pb-2 mb-4">
              <User className="w-4 h-4 text-orange-600" />
              <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wide">
                1. Contact Profile
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="First Name"
                placeholder="e.g. Jane"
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <Input
                label="Email Address"
                type="email"
                placeholder="jane.doe@company.com"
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
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-stone-700 select-none">
                  Lifecycle Stage
                </label>
                <select
                  {...register('contactStatus')}
                  className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                >
                  <option value="prospect">Prospect</option>
                  <option value="active">Customer</option>
                </select>
              </div>
            </div>
          </div>

          {/* Section 2: Account Details */}
          <div>
            <div className="flex items-center gap-2 border-b border-stone-100 pb-2 mb-4">
              <Building className="w-4 h-4 text-orange-600" />
              <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wide">
                2. Account Company
              </h3>
            </div>
            <Input
              label="Company / Account Name"
              placeholder="e.g. Acme Corp"
              isRequired
              error={errors.companyName?.message}
              {...register('companyName')}
            />
          </div>

          {/* Section 3: Opportunity Details */}
          <div>
            <div className="flex items-center gap-2 border-b border-stone-100 pb-2 mb-4">
              <DollarSign className="w-4 h-4 text-orange-600" />
              <h3 className="text-sm font-bold text-stone-900 uppercase tracking-wide">
                3. Pipeline Opportunity Deal
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Deal Title"
                placeholder="e.g. Acme Corp - Enterprise Solution"
                isRequired
                error={errors.dealName?.message}
                {...register('dealName')}
              />
              <Input
                label="Estimated Value ($)"
                placeholder="e.g. 50000"
                isRequired
                error={errors.dealValue?.message}
                {...register('dealValue')}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-semibold text-stone-700 select-none">
                  Pipeline Stage
                </label>
                <select
                  {...register('dealStage')}
                  className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
                >
                  <option value="Prospecting">Prospecting</option>
                  <option value="Qualification">Qualification</option>
                  <option value="Proposal">Proposal</option>
                  <option value="Negotiation">Negotiation</option>
                  <option value="Closed Won">Closed Won</option>
                  <option value="Closed Lost">Closed Lost</option>
                </select>
              </div>
            </div>
          </div>
        </form>
      </div>
    </Modal>
  );
};