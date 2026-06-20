import React, { useState, useMemo, useEffect } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { useLeadsStore, type Lead } from '../../stores/leadsStore';
import { DataTable } from '../../components/ui/DataTable';
import { Pagination } from '../../components/ui/Pagination';
import { LeadScoreBadge } from '../../components/leads/LeadScoreBadge';
import { ConvertLeadModal } from '../../components/leads/ConvertLeadModal';
import { LeadDrawer } from '../../components/leads/LeadDrawer';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Avatar } from '../../components/ui/Avatar';
import { Search, Plus, Filter, Edit, Trash2, ShieldCheck } from 'lucide-react';

export const LeadsPage: React.FC = () => {
  const { leads, pagination, fetchLeads, addLead, updateLead, deleteLead, isLoading } = useLeadsStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [sourceFilter, setSourceFilter] = useState<string>('ALL');
  const [scoreFilter, setScoreFilter] = useState<string>('ALL');
  const [assigneeFilter, setAssigneeFilter] = useState<string>('ALL');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [isConvertModalOpen, setIsConvertModalOpen] = useState(false);
  const [convertingLead, setConvertingLead] = useState<Lead | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchLeads(currentPage);
  }, [currentPage]);

  const filteredLeads = useMemo(() => {
    if (!Array.isArray(leads)) return [];
    return leads.filter((l) => {
      const fullName = `${l.firstName} ${l.lastName}`.toLowerCase();
      const matchesSearch =
        fullName.includes(searchQuery.toLowerCase()) ||
        l.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (l.company || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.phone.includes(searchQuery);
      const matchesStatus = statusFilter === 'ALL' || l.status === statusFilter;
      const matchesSource = sourceFilter === 'ALL' || l.source === sourceFilter;
      const matchesAssignee = assigneeFilter === 'ALL' || l.assignedTo === assigneeFilter;
      let matchesScore = true;
      if (scoreFilter === 'HOT') matchesScore = l.score >= 70;
      else if (scoreFilter === 'WARM') matchesScore = l.score >= 40 && l.score < 70;
      else if (scoreFilter === 'COLD') matchesScore = l.score < 40;
      return matchesSearch && matchesStatus && matchesSource && matchesAssignee && matchesScore;
    });
  }, [leads, searchQuery, statusFilter, sourceFilter, assigneeFilter, scoreFilter]);

  const handleOpenCreateDrawer = () => {
    setEditingLead(null);
    setIsDrawerOpen(true);
  };

  const handleOpenEditDrawer = (e: React.MouseEvent, lead: Lead) => {
    e.stopPropagation();
    setEditingLead(lead);
    setIsDrawerOpen(true);
  };

  const handleOpenConvertModal = (e: React.MouseEvent, lead: Lead) => {
    e.stopPropagation();
    setConvertingLead(lead);
    setIsConvertModalOpen(true);
  };

  const handleDeleteLead = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this lead?')) {
      deleteLead(id);
    }
  };

  const handleDrawerSubmit = (data: Omit<Lead, 'id' | 'createdAt'>) => {
    if (editingLead) {
      updateLead(editingLead.id, data);
    } else {
      addLead(data);
    }
    setIsDrawerOpen(false);
  };

  const columns = useMemo<ColumnDef<Lead>[]>(() => [
    {
      accessorKey: 'name',
      header: 'Name',
      cell: ({ row }) => {
        const l = row.original;
        return (
          <div className="flex items-center gap-3 text-left">
            <Avatar name={`${l.firstName} ${l.lastName}`} size="sm" />
            <div>
              <div className="font-semibold text-stone-900 leading-tight">
                {l.firstName} {l.lastName}
              </div>
              <div className="text-xs text-stone-500 font-medium mt-0.5">
                {l.company}
              </div>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: 'email',
      header: 'Email / Phone',
      cell: ({ row }) => {
        const l = row.original;
        return (
          <div className="text-left">
            <div className="font-medium text-stone-800 leading-normal">{l.email}</div>
            <div className="text-xs text-stone-500">{l.phone}</div>
          </div>
        );
      },
    },
    {
      accessorKey: 'source',
      header: 'Source',
      cell: ({ getValue }) => {
        const val = getValue() as string;
        return (
          <span className="font-semibold text-stone-700 bg-stone-100 px-2 py-0.5 rounded text-xs select-none">
            {val}
          </span>
        );
      },
    },
    {
      accessorKey: 'score',
      header: 'Lead Score',
      cell: ({ getValue }) => {
        const score = getValue() as number;
        return <LeadScoreBadge score={score} />;
      },
    },
    {
      accessorKey: 'status',
      header: 'Status',
      cell: ({ getValue }) => {
        const status = getValue() as string;
        const colors: Record<string, 'blue' | 'amber' | 'green' | 'red' | 'gray'> = {
          new: 'blue',
          contacted: 'amber',
          qualified: 'green',
          unqualified: 'red',
          converted: 'gray',
        };
        return (
          <Badge variant={colors[status] || 'gray'}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Badge>
        );
      },
    },
    {
      accessorKey: 'assignedTo',
      header: 'Assigned To',
      cell: ({ getValue }) => {
        const name = getValue() as string;
        return (
          <div className="flex items-center gap-1.5 justify-start">
            <Avatar name={name || 'U'} size="sm" />
            <span className="font-medium text-stone-700 text-xs">{name}</span>
          </div>
        );
      },
    },
    {
      accessorKey: 'createdAt',
      header: 'Created',
      cell: ({ getValue }) => {
        const val = getValue() as string;
        return (
          <span className="text-xs text-stone-500 font-medium">
            {val ? new Date(val).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            }) : '-'}
          </span>
        );
      },
    },
    {
      id: 'actions',
      header: 'Actions',
      cell: ({ row }) => {
        const l = row.original;
        const isConverted = l.status === 'converted';
        return (
          <div className="flex gap-2 items-center">
            <button
              onClick={(e) => handleOpenConvertModal(e, l)}
              disabled={isConverted}
              className={`p-1 rounded transition-colors ${
                isConverted
                  ? 'text-stone-300 bg-stone-50 cursor-not-allowed'
                  : 'hover:bg-orange-50 text-orange-600 hover:text-orange-700 cursor-pointer'
              }`}
              title={isConverted ? 'Lead already converted' : 'Convert lead'}
            >
              <ShieldCheck className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => handleOpenEditDrawer(e, l)}
              className="p-1 hover:bg-stone-100 rounded text-stone-500 hover:text-stone-700 transition-colors cursor-pointer"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => handleDeleteLead(e, l.id)}
              className="p-1 hover:bg-red-50 rounded text-stone-400 hover:text-red-600 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        );
      },
    },
  ], []);

  return (
    <div className="space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
        <div>
          <h2 className="text-2xl font-heading font-extrabold text-stone-950 tracking-tight">
            Leads Management
          </h2>
          <p className="text-sm text-stone-500">
            Track potential sales accounts, score leads based on warmth, and convert opportunities.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={handleOpenCreateDrawer}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          Add Lead Opportunity
        </Button>
      </div>

      <div className="bg-white border border-stone-200 rounded-card p-4 shadow-sm select-none">
        <div className="flex items-center gap-2 mb-3 border-b border-stone-100 pb-2">
          <Filter className="w-4 h-4 text-orange-600" />
          <span className="text-xs font-bold text-stone-700 uppercase tracking-wide">
            Filter Controls
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3.5 items-end">
          <div className="md:col-span-2 flex flex-col gap-1">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Search Term</span>
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-stone-400">
                <Search className="w-4 h-4" />
              </span>
              <input
                type="text"
                placeholder="Search name, company, email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 pl-9 pr-4 py-2 rounded-btn text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Lifecycle Status</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-stone-50 border border-stone-200 px-3 py-2 rounded-btn text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors w-full"
            >
              <option value="ALL">All Statuses</option>
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="qualified">Qualified</option>
              <option value="unqualified">Unqualified</option>
              <option value="converted">Converted</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Lead Source</span>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="bg-stone-50 border border-stone-200 px-3 py-2 rounded-btn text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors w-full"
            >
              <option value="ALL">All Sources</option>
              <option value="web">Website</option>
              <option value="referral">Referral</option>
              <option value="cold">Cold Call</option>
              <option value="social">Social</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Score Range</span>
            <select
              value={scoreFilter}
              onChange={(e) => setScoreFilter(e.target.value)}
              className="bg-stone-50 border border-stone-200 px-3 py-2 rounded-btn text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors w-full"
            >
              <option value="ALL">All Scores</option>
              <option value="HOT">Hot Leads (70-100)</option>
              <option value="WARM">Warm Leads (40-69)</option>
              <option value="COLD">Cold Leads (0-39)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider">Assigned Owner</span>
            <select
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              className="bg-stone-50 border border-stone-200 px-3 py-2 rounded-btn text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors w-full"
            >
              <option value="ALL">All Owners</option>
              <option value="Jane Doe">Jane Doe</option>
              <option value="John Smith">John Smith</option>
              <option value="Sarah Connor">Sarah Connor</option>
            </select>
          </div>
        </div>
      </div>

      <DataTable columns={columns} data={filteredLeads} />

      {/* Pagination */}
      {pagination && (
        <Pagination
          currentPage={currentPage}
          totalPages={pagination.pages}
          totalItems={pagination.total}
          itemsPerPage={pagination.limit}
          onPageChange={setCurrentPage}
          isLoading={isLoading}
          itemName="leads"
        />
      )}

      <LeadDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        lead={editingLead}
        onSubmit={handleDrawerSubmit}
      />

      <ConvertLeadModal
        isOpen={isConvertModalOpen}
        onClose={() => {
          setIsConvertModalOpen(false);
          setConvertingLead(null);
        }}
        lead={convertingLead}
      />
    </div>
  );
};