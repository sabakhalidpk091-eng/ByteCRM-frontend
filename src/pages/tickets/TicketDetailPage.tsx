import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTicketsStore } from '../../stores/ticketsStore';
import { Button } from '../../components/ui/Button';
import { 
  ArrowLeft, 
  Send, 
  Clock, 
  ShieldAlert, 
  Tag
} from 'lucide-react';

export const TicketDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { tickets, updateTicket, addReply } = useTicketsStore();

  const ticket = tickets.find((t) => t.id === id);

  const [newMessage, setNewMessage] = useState('');

  if (!ticket) {
    return (
      <div className="text-center py-20 text-stone-400 select-none">
        <ShieldAlert className="w-12 h-12 text-stone-300 mx-auto mb-3" />
        <h3 className="font-heading font-bold text-stone-800 text-base">Ticket Not Found</h3>
        <p className="text-xs text-stone-500 mt-1 max-w-xs mx-auto">
          The ticket record you are trying to view does not exist or has been deleted.
        </p>
        <Button variant="secondary" size="sm" className="mt-4" onClick={() => navigate('/tickets')}>
          Back to Tickets
        </Button>
      </div>
    );
  }

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    addReply(ticket.id, {
      authorName: 'Jane Doe', // Mock Agent
      authorRole: 'Agent',
      message: newMessage.trim(),
    });
    setNewMessage('');
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateTicket(ticket.id, { status: e.target.value as any });
  };

  const handlePriorityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateTicket(ticket.id, { priority: e.target.value as any });
  };

  const handleSlaChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateTicket(ticket.id, { slaStatus: e.target.value as any });
  };

  const formatMessageDate = (dateTimeStr: string) => {
    const d = new Date(dateTimeStr);
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <div className="space-y-6 text-left">
      {/* Navigation Header */}
      <div className="flex items-center gap-3 select-none">
        <button
          onClick={() => navigate('/tickets')}
          className="p-2 border border-stone-200 hover:bg-stone-50 text-stone-600 hover:text-stone-900 rounded-btn transition-colors cursor-pointer focus:outline-none"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Support Tickets / Conversation</span>
          <h2 className="text-xl font-heading font-extrabold text-stone-950 tracking-tight leading-snug">
            {ticket.subject}
          </h2>
        </div>
      </div>

      {/* Ticket Details Panel Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Conversation Stream (Left side, 2 cols) */}
        <div className="lg:col-span-2 space-y-5">
          {/* Main Description */}
          <div className="bg-white border border-stone-200 rounded-card p-6 shadow-sm">
            <div className="flex items-start gap-4">
              <span className="w-10 h-10 rounded-full bg-orange-50 border border-orange-100 flex items-center justify-center text-orange-600 font-semibold select-none flex-shrink-0">
                {ticket.contactName.split(' ').map((n) => n[0]).join('')}
              </span>
              <div className="space-y-3 min-w-0 flex-1">
                <div>
                  <h3 className="text-sm font-bold text-stone-900 leading-tight">
                    {ticket.contactName}
                  </h3>
                  <p className="text-[10px] text-stone-400 mt-0.5">
                    Original query logged {new Date(ticket.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="bg-stone-50 border border-stone-200/60 p-4 rounded-card">
                  <p className="text-xs text-stone-700 leading-relaxed whitespace-pre-wrap">
                    {ticket.description}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Conversation replies feed */}
          <div className="space-y-4 select-none">
            {ticket.replies.map((reply) => {
              const isAgent = reply.authorRole === 'Agent';
              return (
                <div 
                  key={reply.id} 
                  className={`flex gap-4 ${isAgent ? 'flex-row-reverse' : ''}`}
                >
                  {/* Author avatar */}
                  <span className={`w-8 h-8 rounded-full border flex items-center justify-center font-bold text-xs select-none flex-shrink-0 ${
                    isAgent 
                      ? 'bg-orange-600 border-orange-600 text-white' 
                      : 'bg-stone-100 border-stone-200 text-stone-600'
                  }`}>
                    {reply.authorName.split(' ').map((n) => n[0]).join('')}
                  </span>

                  {/* Message bubble */}
                  <div className={`max-w-[75%] space-y-1.5 ${isAgent ? 'text-right' : 'text-left'}`}>
                    <div className="flex items-center gap-2 text-[10px] text-stone-400">
                      <span className="font-bold text-stone-600">{reply.authorName}</span>
                      <span>•</span>
                      <span className="flex items-center gap-0.5">
                        <Clock className="w-3 h-3" />
                        {formatMessageDate(reply.createdAt)}
                      </span>
                    </div>
                    <div className={`p-4 rounded-card border shadow-sm ${
                      isAgent 
                        ? 'bg-orange-50/50 border-orange-100/60 text-stone-800 text-left' 
                        : 'bg-white border-stone-200 text-stone-800 text-left'
                    }`}>
                      <p className="text-xs leading-relaxed whitespace-pre-wrap">{reply.message}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Reply Form */}
          <div className="bg-white border border-stone-200 rounded-card p-4 shadow-sm select-none">
            <form onSubmit={handleSendReply} className="space-y-3">
              <div className="relative">
                <textarea
                  rows={4}
                  placeholder="Type your reply here to update client..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm text-stone-900 placeholder-stone-400 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 resize-none"
                />
              </div>
              <div className="flex justify-end">
                <Button
                  variant="primary"
                  type="submit"
                  disabled={!newMessage.trim()}
                  rightIcon={<Send className="w-4 h-4" />}
                >
                  Send Reply
                </Button>
              </div>
            </form>
          </div>
        </div>

        {/* Configuration Panel (Right side, 1 col) */}
        <div className="space-y-5 select-none">
          <div className="bg-white border border-stone-200 rounded-card p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 border-b border-stone-100 pb-2.5">
              <Tag className="w-4.5 h-4.5 text-orange-600" />
              <h3 className="font-heading font-bold text-stone-900 text-sm">Ticket Properties</h3>
            </div>

            {/* Status Option */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Ticket Status</span>
              <select
                value={ticket.status}
                onChange={handleStatusChange}
                className="w-full bg-stone-50 border border-stone-200 px-3 py-2 rounded-btn text-xs text-stone-900 font-semibold focus:outline-none focus:border-orange-500"
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
                <option value="Closed">Closed</option>
              </select>
            </div>

            {/* Priority Option */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Ticket Priority</span>
              <select
                value={ticket.priority}
                onChange={handlePriorityChange}
                className="w-full bg-stone-50 border border-stone-200 px-3 py-2 rounded-btn text-xs text-stone-900 font-semibold focus:outline-none focus:border-orange-500"
              >
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>
            </div>

            {/* SLA Option */}
            <div className="flex flex-col gap-1.5">
              <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">SLA Status Target</span>
              <select
                value={ticket.slaStatus}
                onChange={handleSlaChange}
                className="w-full bg-stone-50 border border-stone-200 px-3 py-2 rounded-btn text-xs text-stone-900 font-semibold focus:outline-none focus:border-orange-500"
              >
                <option value="On Track">On Track</option>
                <option value="At Risk">At Risk</option>
                <option value="Breached">Breached</option>
              </select>
            </div>

            {/* Static properties */}
            <div className="pt-2.5 border-t border-stone-100 space-y-3.5 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-400">Assigned Agent:</span>
                <span className="font-bold text-stone-800">{ticket.assignedTo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Client Contact:</span>
                <span className="font-bold text-stone-800">{ticket.contactName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Created At:</span>
                <span className="font-semibold text-stone-600">
                  {new Date(ticket.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-stone-400">Last Active:</span>
                <span className="font-semibold text-stone-600">
                  {new Date(ticket.updatedAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default TicketDetailPage;
