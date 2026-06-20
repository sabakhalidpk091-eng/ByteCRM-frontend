import React, { useState, useMemo } from 'react';
import { type Activity, useActivitiesStore } from '../../stores/activitiesStore';
import { Phone, Mail, Calendar, FileText, Trash2, Clock, Tag, X } from 'lucide-react';
import { Button } from '../ui/Button';

interface ActivityTimelineProps {
  onLogClick: () => void;
}

export const ActivityTimeline: React.FC<ActivityTimelineProps> = ({ onLogClick }) => {
  const { activities, deleteActivity } = useActivitiesStore();

  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleClearFilters = () => {
    setTypeFilter('ALL');
    setStartDate('');
    setEndDate('');
    setSearchQuery('');
  };

  const filteredActivities = useMemo(() => {
    if (!Array.isArray(activities)) return [];
    return activities.filter((act) => {
      if (typeFilter !== 'ALL' && act.type !== typeFilter) return false;

      if (startDate) {
        const actDate = new Date((act.date || '').split('T')[0]);
        const filterStart = new Date(startDate);
        if (actDate < filterStart) return false;
      }
      if (endDate) {
        const actDate = new Date((act.date || '').split('T')[0]);
        const filterEnd = new Date(endDate);
        if (actDate > filterEnd) return false;
      }

      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesSubject = (act.subject || '').toLowerCase().includes(query);
        const matchesDesc = (act.description || '').toLowerCase().includes(query);
        if (!matchesSubject && !matchesDesc) return false;
      }

      return true;
    });
  }, [activities, typeFilter, startDate, endDate, searchQuery]);

  const getActivityIcon = (type: Activity['type']) => {
    switch (type) {
      case 'call':
        return { icon: Phone, colorClass: 'bg-blue-50 text-blue-600 border-blue-100' };
      case 'email':
        return { icon: Mail, colorClass: 'bg-green-50 text-green-600 border-green-100' };
      case 'meeting':
        return { icon: Calendar, colorClass: 'bg-purple-50 text-purple-600 border-purple-100' };
      case 'note':
        return { icon: FileText, colorClass: 'bg-amber-50 text-amber-600 border-amber-100' };
      default:
        return { icon: FileText, colorClass: 'bg-stone-50 text-stone-600 border-stone-100' };
    }
  };

  const formatActivityDate = (dateTimeStr: string) => {
    if (!dateTimeStr) return '';
    const d = new Date(dateTimeStr);
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this activity log?')) {
      deleteActivity(id);
    }
  };

  return (
    <div className="space-y-5 text-left">
      <div className="bg-white border border-stone-200 rounded-card p-4 shadow-sm select-none">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3.5 items-end">
          <div className="md:col-span-2 flex flex-col gap-1">
            <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Search Timeline</label>
            <input
              type="text"
              placeholder="Search title, notes, contact..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-btn text-xs text-stone-900 placeholder-stone-400 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-colors h-8"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Activity Type</label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="bg-stone-50 border border-stone-200 px-3 py-1.5 rounded-btn text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors w-full h-8"
            >
              <option value="ALL">All Types</option>
              <option value="call">📞 Call</option>
              <option value="email">📧 Email</option>
              <option value="meeting">📅 Meeting</option>
              <option value="note">📝 Note</option>
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">Start Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-stone-50 border border-stone-200 px-3 py-1 rounded-btn text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors w-full h-8"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-bold text-stone-500 uppercase tracking-wider">End Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-stone-50 border border-stone-200 px-3 py-1 rounded-btn text-xs text-stone-800 focus:outline-none focus:border-orange-500 transition-colors w-full h-8"
            />
          </div>
        </div>

        {(typeFilter !== 'ALL' || startDate || endDate || searchQuery) && (
          <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5">
            <span className="text-[11px] text-stone-500 font-semibold">
              Showing {filteredActivities.length} of {activities.length} activity records
            </span>
            <button
              onClick={handleClearFilters}
              className="text-[10px] text-orange-600 hover:text-orange-700 font-bold flex items-center gap-1 transition-colors select-none focus:outline-none"
            >
              <X className="w-3 h-3" /> Clear All Filters
            </button>
          </div>
        )}
      </div>

      <div className="bg-white border border-stone-200 rounded-card p-6 shadow-sm relative">
        {filteredActivities.length > 0 ? (
          <div className="relative border-l-2 border-stone-200 ml-4 pl-6 space-y-6 py-1 select-none">
            {filteredActivities.map((act) => {
              const config = getActivityIcon(act.type);
              const IconComponent = config.icon;

              return (
                <div key={act.id} className="relative group text-left">
                  <span className={`absolute -left-[45px] top-0 w-8 h-8 rounded-full border flex items-center justify-center shadow-sm z-10 transition-transform group-hover:scale-110 ${config.colorClass}`}>
                    <IconComponent className="w-4 h-4" />
                  </span>

                  <div className="bg-stone-50/50 hover:bg-stone-50 border border-stone-200/60 hover:border-stone-200 p-4 rounded-card transition-all duration-150 relative">
                    <button
                      onClick={() => handleDelete(act.id)}
                      className="absolute top-4 right-4 text-stone-400 hover:text-red-600 p-1 hover:bg-red-50 rounded-btn transition-colors focus:outline-none opacity-0 group-hover:opacity-100"
                      title="Delete activity log"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="text-[10px] font-bold text-orange-600 bg-orange-50 border border-orange-100 px-2 py-0.5 rounded uppercase tracking-wider">
                        {act.type}
                      </span>
                      <h4 className="font-semibold text-stone-900 text-sm leading-snug">
                        {act.subject}
                      </h4>
                      <span className="text-stone-300 text-xs hidden sm:inline">•</span>
                      <span className="text-[10px] text-stone-500 font-semibold">
                        {formatActivityDate(act.date)}
                      </span>
                    </div>

                    {act.description && (
                      <p className="text-xs text-stone-600 mt-2 leading-relaxed whitespace-pre-line max-w-3xl">
                        {act.description}
                      </p>
                    )}

                    <div className="mt-3.5 pt-2.5 border-t border-stone-200/40 flex flex-wrap items-center justify-between gap-3 text-[10px] text-stone-500 font-medium">
                      <div className="flex items-center gap-1.5">
                        {act.duration && (
                          <div className="flex items-center gap-1 text-stone-500">
                            <Clock className="w-3.5 h-3.5 text-stone-400" />
                            <span>Duration: {act.duration} mins</span>
                          </div>
                        )}
                      </div>

                      {act.relatedTo && (
                        <div className="flex items-center gap-1 bg-white border border-stone-200 text-stone-600 px-2 py-0.5 rounded shadow-sm">
                          <Tag className="w-3.5 h-3.5 text-stone-400" />
                          <span className="text-stone-400">{act.relatedTo.type}:</span>
                          <span className="font-bold text-stone-800">{act.relatedTo.id}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 px-4 text-stone-400 select-none">
            <FileText className="w-12 h-12 text-stone-300 stroke-[1.5] mb-3" />
            <h3 className="font-heading font-bold text-stone-800 text-base">No Matching Activities</h3>
            <p className="text-xs text-stone-500 mt-1 max-w-xs text-center">
              Try adjusting your search criteria, type selections, date ranges, or log a brand new activity.
            </p>
            <Button variant="primary" size="sm" className="mt-4" onClick={onLogClick}>
              Log New Activity
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};