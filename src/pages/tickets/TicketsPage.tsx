import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTicketsStore } from '../../stores/ticketsStore';
import { TicketDrawer } from '../../components/tickets/TicketDrawer';
import { Button } from '../../components/ui/Button';
import { 
  Ticket as TicketIcon, 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  MessageSquare, 
  User
} from 'lucide-react';

export const TicketsPage: React.FC = () => {
  const navigate = useNavigate();
  const { tickets, fetchTickets, addTicket, deleteTicket } = useTicketsStore();

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Fetch tickets on mount
  useEffect(() => {
    fetchTickets();
  }, []);

  // Filters State
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [slaFilter, setSlaFilter] = useState('ALL');

  // Filter Logic
  const filteredTickets = useMemo(() => {
    return tickets.filter((t) => {
      const matchesSearch = t.subject.toLowerCase().includes(search.toLowerCase()) ||
                            t.contactName.toLowerCase().includes(search.toLowerCase());
      const matchesPriority = priorityFilter === 'ALL' || t.priority.toLowerCase() === priorityFilter.toLowerCase();
      const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
      const matchesSla = slaFilter === 'ALL' || t.slaStatus === slaFilter;

      return matchesSearch && matchesPriority && matchesStatus && matchesSla;
    });
  }, [tickets, search, priorityFilter, statusFilter, slaFilter]);

  const getPriorityStyle = (priority: string) => {
    const p = priority.toLowerCase();
    switch (p) {
      case 'high':
      case 'urgent':
        return 'bg-red-50 text-red-700 border-red-100 font-bold';
      case 'medium':
        return 'bg-amber-50 text-amber-700 border-amber-200 font-bold';
      case 'low':
        return 'bg-blue-50 text-blue-700 border-blue-100 font-bold';
      default:
        return 'bg-stone-50 text-stone-600 border-stone-200';
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Open':
        return 'bg-sky-50 text-sky-700 border-sky-100 font-semibold';
      case 'In Progress':
        return 'bg-indigo-50 text-indigo-700 border-indigo-100 font-semibold';
      case 'Resolved':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100 font-semibold';
      case 'Closed':
        return 'bg-stone-100 text-stone-600 border-stone-200 font-semibold';
      default:
        return 'bg-stone-50 text-stone-600 border-stone-200';
    }
  };

  const getSlaStyle = (sla: string) => {
    switch (sla) {
      case 'On Track':
        return 'bg-green-50 text-green-700 border-green-200 font-bold';
      case 'At Risk':
        return 'bg-amber-50 text-amber-700 border-amber-200 font-bold';
      case 'Breached':
        return 'bg-red-50 text-red-700 border-red-200 font-bold';
      default:
        return 'bg-stone-50 text-stone-600 border-stone-200';
    }
  };

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this ticket log?')) {
      deleteTicket(id);
    }
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none">
        <div>
          <h2 className="text-2xl font-heading font-extrabold text-stone-950 tracking-tight flex items-center gap-2">
            <TicketIcon className="w-6 h-6 text-orange-600" />
            Support Tickets
          </h2>
          <p className="text-sm text-stone-500">
            Track customer technical issue reports, manage SLAs, and log conversation replies.
          </p>
        </div>
        <Button
          variant="primary"
          onClick={() => setIsDrawerOpen(true)}
          leftIcon={<Plus className="w-4 h-4" />}
        >
          New Ticket
        </Button>
      </div>

      {/* Filters Bar */}
      <div className="bg-white border border-stone-200 rounded-card p-4 shadow-sm select-none">
        <div className="flex items-center gap-2 mb-3 border-b border-stone-100 pb-2">
          <Filter className="w-4 h-4 text-orange-600" />
          <span className="text-xs font-bold text-stone-700 uppercase tracking-wide">
            Filter Ticket Registry
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3.5 items-end">
          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Search Subject/Client</span>
            <div className="relative">
              <span className="absolute inset-y-0 left-3 flex items-center text-stone-400">
                <Search className="w-3.5 h-3.5" />
              </span>
              <input
                type="text"
                placeholder="Search subject or contact..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 pl-9 pr-3 py-1.5 rounded-btn text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors h-8"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Priority</span>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-btn text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors w-full h-8"
            >
              <option value="ALL">All Priorities</option>
              <option value="high">🔴 High</option>
              <option value="medium">🟡 Medium</option>
              <option value="low">🔵 Low</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Ticket Status</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-btn text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors w-full h-8"
            >
              <option value="ALL">All Statuses</option>
              <option value="Open">Open</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
              <option value="Closed">Closed</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">SLA Status</span>
            <select
              value={slaFilter}
              onChange={(e) => setSlaFilter(e.target.value)}
              className="bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-btn text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors w-full h-8"
            >
              <option value="ALL">All SLA States</option>
              <option value="On Track">🟢 On Track</option>
              <option value="At Risk">🟡 At Risk</option>
              <option value="Breached">🔴 Breached</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-stone-200 rounded-card shadow-sm overflow-hidden select-none">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200 text-[10px] font-bold text-stone-500 uppercase tracking-wider">
                <th className="py-3 px-5">Ticket Subject</th>
                <th className="py-3 px-5">Contact Name</th>
                <th className="py-3 px-5">Priority</th>
                <th className="py-3 px-5">Status</th>
                <th className="py-3 px-5">SLA Deadline</th>
                <th className="py-3 px-5">Assigned Agent</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredTickets.map((t) => (
                <tr
                  key={t.id}
                  onClick={() => navigate(`/tickets/${t.id}`)}
                  className="hover:bg-stone-50/50 cursor-pointer transition-colors"
                >
                  <td className="py-4 px-5">
                    <div className="min-w-0 max-w-sm">
                      <p className="font-semibold text-stone-900 text-xs sm:text-sm truncate">
                        {t.subject}
                      </p>
                      <p className="text-[10px] text-stone-400 mt-0.5 truncate">
                        ID: {t.id} • Created {new Date(t.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </td>
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-2 text-stone-700">
                      <User className="w-3.5 h-3.5 text-stone-400" />
                      <span className="text-xs font-semibold">{t.contactName}</span>
                    </div>
                  </td>
                  <td className="py-4 px-5">
                    <span className={`px-2 py-0.5 border rounded text-[9px] ${getPriorityStyle(t.priority)}`}>
                      {t.priority.charAt(0).toUpperCase() + t.priority.slice(1)}
                    </span>
                  </td>
                  <td className="py-4 px-5">
                    <span className={`px-2 py-0.5 border rounded text-[9px] ${getStatusStyle(t.status)}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="py-4 px-5">
                    <span className={`px-2.5 py-0.5 border rounded-full text-[9px] ${getSlaStyle(t.slaStatus)}`}>
                      {t.slaStatus}
                    </span>
                  </td>
                  <td className="py-4 px-5">
                    <span className="text-xs text-stone-600 font-semibold">{t.assignedTo}</span>
                  </td>
                  <td className="py-4 px-5 text-right" onClick={(e) => e.stopPropagation()}>
                    <div className="flex justify-end gap-1.5 md:opacity-100">
                      <button
                        onClick={() => navigate(`/tickets/${t.id}`)}
                        className="p-1 hover:bg-stone-100 rounded text-stone-600 hover:text-stone-800 transition-colors"
                        title="View conversation thread"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                      <button
                        onClick={(e) => handleDelete(e, t.id)}
                        className="p-1 hover:bg-red-50 rounded text-stone-400 hover:text-red-600 transition-colors"
                        title="Delete ticket record"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredTickets.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 px-5 text-center text-stone-400">
                    <TicketIcon className="w-12 h-12 text-stone-300 stroke-[1.5] mx-auto mb-3" />
                    <h3 className="font-heading font-bold text-stone-800 text-sm">No Support Tickets Found</h3>
                    <p className="text-xs text-stone-500 mt-1 max-w-xs mx-auto">
                      Adjust filters or click "New Ticket" to create a client query.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ticket Drawer */}
      <TicketDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        onSubmit={addTicket}
      />
    </div>
  );
};

export default TicketsPage;