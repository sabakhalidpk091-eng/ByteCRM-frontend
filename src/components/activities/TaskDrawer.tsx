import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Trash2 } from 'lucide-react';
import { Drawer } from '../ui/Drawer';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { type Task } from '../../stores/tasksStore';
import { useAccountsStore } from '../../stores/accountsStore';
import { useContactsStore } from '../../stores/contactsStore';
import { useDealsStore } from '../../stores/dealsStore';
import { useLeadsStore } from '../../stores/leadsStore';
import { useUsersStore } from '../../stores/usersStore';
import { useAuthStore } from '../../stores/authStore';

interface TaskDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  task: Task | null;
  onSubmit: (data: Omit<Task, 'id' | 'createdAt' | 'status'> & { status?: string }) => void;
  onDelete?: (id: string) => void;
}

const taskSchema = z.object({
  title: z.string().min(1, 'Task title is required'),
  dueDate: z.string().min(1, 'Due date is required'),
  priority: z.enum(['high', 'medium', 'low']),
  assignedTo: z.string().min(1, 'Please assign this task to someone'),
  linkedType: z.enum(['Contact', 'Account', 'Deal', 'Lead', 'None']),
  linkedId: z.string().optional(),
});

type TaskFormValues = z.infer<typeof taskSchema>;

export const TaskDrawer: React.FC<TaskDrawerProps> = ({
  isOpen,
  onClose,
  task,
  onSubmit,
  onDelete,
}) => {
  const { accounts, fetchAccounts } = useAccountsStore();
  const { contacts, fetchContacts } = useContactsStore();
  const { deals, fetchDeals } = useDealsStore();
  const { leads, fetchLeads } = useLeadsStore();
  const { users, fetchUsers, isLoading: isLoadingUsers } = useUsersStore();
  const { user: loggedInUser } = useAuthStore();

  useEffect(() => {
    if (isOpen) {
      fetchAccounts();
      fetchContacts();
      fetchDeals();
      fetchLeads();
      fetchUsers();
    }
  }, [isOpen]);

  // Fallback: agar users API fail ho toh logged-in user use karo
  const availableUsers = users.length > 0
    ? users
    : loggedInUser
      ? [{ id: loggedInUser.id || '', name: loggedInUser.name || loggedInUser.email, email: loggedInUser.email, role: loggedInUser.role || 'admin' }]
      : [];

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<TaskFormValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      title: '',
      dueDate: '',
      priority: 'medium',
      assignedTo: '',
      linkedType: 'None',
      linkedId: '',
    },
  });

  const selectedLinkedType = watch('linkedType');

  useEffect(() => {
    if (task) {
      reset({
        title: task.title,
        dueDate: task.dueDate,
        priority: (task.priority?.toLowerCase() as 'high' | 'medium' | 'low') || 'medium',
        assignedTo: task.assignedTo || '',
        linkedType: task.linkedType || 'None',
        linkedId: task.linkedId || '',
      });
    } else {
      reset({
        title: '',
        dueDate: new Date().toISOString().split('T')[0],
        priority: 'medium',
        assignedTo: loggedInUser?.id || '',
        linkedType: 'None',
        linkedId: '',
      });
    }
  }, [task, reset, isOpen, loggedInUser]);

  const onFormSubmit = (data: TaskFormValues) => {
    let linkedName = '';
    if (data.linkedType !== 'None' && data.linkedId) {
      if (data.linkedType === 'Contact') {
        const c = contacts.find((contact) => contact.id === data.linkedId);
        if (c) linkedName = `${c.firstName} ${c.lastName}`;
      } else if (data.linkedType === 'Account') {
        const a = accounts.find((acc) => acc.id === data.linkedId);
        if (a) linkedName = a.name;
      } else if (data.linkedType === 'Deal') {
        const d = deals.find((deal) => deal.id === data.linkedId);
        if (d) linkedName = d.name;
      } else if (data.linkedType === 'Lead') {
        const l = leads.find((lead) => lead.id === data.linkedId);
        if (l) linkedName = `${l.firstName} ${l.lastName}`;
      }
    }

    onSubmit({
      title: data.title,
      dueDate: data.dueDate,
      priority: data.priority,
      assignedTo: data.assignedTo,
      linkedType: data.linkedType,
      linkedId: data.linkedType !== 'None' ? data.linkedId : undefined,
      linkedName: data.linkedType !== 'None' ? linkedName : undefined,
      status: task?.status || 'pending',
    });
    onClose();
  };

  const handleDelete = () => {
    if (task && onDelete) {
      if (confirm('Are you sure you want to delete this task?')) {
        onDelete(task.id);
        onClose();
      }
    }
  };

  const drawerFooter = (
    <div className="flex justify-between items-center w-full select-none">
      <div>
        {task && onDelete && (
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
          {task ? 'Save Changes' : 'Create Task'}
        </Button>
      </div>
    </div>
  );

  return (
    <Drawer
      isOpen={isOpen}
      onClose={onClose}
      title={task ? 'Edit Task Record' : 'New Task Record'}
      footer={drawerFooter}
    >
      <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4 text-left">
        <Input
          label="Task Description"
          placeholder="e.g. Follow up email on draft contract markup"
          isRequired
          error={errors.title?.message}
          {...register('title')}
        />

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Due Date"
            type="date"
            isRequired
            error={errors.dueDate?.message}
            {...register('dueDate')}
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-stone-700 select-none">
              Task Priority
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
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-semibold text-stone-700 select-none">
            Assigned Owner <span className="text-red-500">*</span>
          </label>
          <select
            {...register('assignedTo')}
            disabled={isLoadingUsers && availableUsers.length === 0}
            className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 disabled:bg-stone-50 disabled:text-stone-400 disabled:cursor-not-allowed"
          >
            <option value="">
              {isLoadingUsers ? 'Loading...' : 'Select Assigned Owner...'}
            </option>
            {availableUsers.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.role})
              </option>
            ))}
          </select>
          {errors.assignedTo && (
            <span className="text-xs text-red-500">{errors.assignedTo.message}</span>
          )}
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
              <option value="None">None</option>
              <option value="Contact">Contact</option>
              <option value="Account">Account</option>
              <option value="Deal">Deal</option>
              <option value="Lead">Lead</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-stone-700 select-none">
              Select Record Target
            </label>
            <select
              {...register('linkedId')}
              disabled={selectedLinkedType === 'None'}
              className="w-full px-3.5 py-2 text-sm text-stone-900 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 disabled:bg-stone-50 disabled:text-stone-400 disabled:cursor-not-allowed"
            >
              <option value="">Select Target...</option>
              {selectedLinkedType === 'Contact' &&
                contacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.firstName} {c.lastName}
                  </option>
                ))}
              {selectedLinkedType === 'Account' &&
                accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              {selectedLinkedType === 'Deal' &&
                deals.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              {selectedLinkedType === 'Lead' &&
                leads.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.firstName} {l.lastName} ({l.company})
                  </option>
                ))}
            </select>
          </div>
        </div>
      </form>
    </Drawer>
  );
};

export default TaskDrawer;