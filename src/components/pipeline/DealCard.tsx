import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { type Deal } from '../../stores/dealsStore';
import { Badge } from '../ui/Badge';
import { GripVertical, Calendar, DollarSign, User } from 'lucide-react';

interface DealCardProps {
  deal: Deal;
  onEditClick: (deal: Deal) => void;
}

export const DealCard: React.FC<DealCardProps> = ({ deal, onEditClick }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: deal.id,
  });

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.35 : 1,
    zIndex: isDragging ? 50 : undefined,
  };

  // Check if target close date is overdue relative to "2026-05-20" (current mock system date)
  const isOverdue = React.useMemo(() => {
    const today = new Date('2026-05-20');
    const closeDate = new Date(deal.closeDate);
    return closeDate < today && deal.stage !== 'Closed Won' && deal.stage !== 'Closed Lost';
  }, [deal.closeDate, deal.stage]);

  // Formatted date string
  const formattedCloseDate = React.useMemo(() => {
    return new Date(deal.closeDate).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [deal.closeDate]);

  // Probability colors
  const probabilityVariant = React.useMemo(() => {
    if (deal.probability >= 70) return 'green';
    if (deal.probability >= 40) return 'amber';
    return 'red';
  }, [deal.probability]);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative bg-white border ${
        isDragging ? 'border-orange-500 ring-2 ring-orange-500/20 shadow-lg' : 'border-stone-200 hover:border-stone-300 shadow-sm'
      } rounded-lg p-4 select-none transition-all duration-150 text-left flex gap-3 items-start cursor-pointer hover:shadow`}
      onClick={() => onEditClick(deal)}
    >
      {/* Drag Grip Handle */}
      <div
        {...listeners}
        {...attributes}
        className="text-stone-400 hover:text-stone-600 p-0.5 mt-0.5 rounded cursor-grab active:cursor-grabbing hover:bg-stone-50 transition-colors shrink-0"
        onClick={(e) => e.stopPropagation()} // Prevent clicking the handle from opening edit drawer
        title="Drag to update stage"
      >
        <GripVertical className="w-4 h-4" />
      </div>

      {/* Main Details */}
      <div className="flex-1 min-w-0">
        <h4 className="font-semibold text-stone-900 text-sm leading-snug group-hover:text-orange-600 transition-colors truncate">
          {deal.name}
        </h4>
        <p className="text-xs text-stone-500 mt-0.5 truncate font-medium">
          {deal.company}
        </p>

        {/* Core Attributes */}
        <div className="mt-3 space-y-2 select-none">
          {/* Deal Value */}
          <div className="flex items-center gap-1 text-stone-700">
            <DollarSign className="w-3.5 h-3.5 text-stone-500 shrink-0" />
            <span className="text-xs font-bold font-heading">
              {deal.value.toLocaleString(undefined, { minimumFractionDigits: 0 })}
            </span>
          </div>

          {/* Close Date */}
          <div className="flex items-center gap-1.5">
            <Calendar className={`w-3.5 h-3.5 shrink-0 ${isOverdue ? 'text-red-500' : 'text-stone-400'}`} />
            <span
              className={`text-[10px] font-semibold tracking-wide ${
                isOverdue ? 'text-red-600 animate-pulse font-bold' : 'text-stone-500'
              }`}
            >
              {formattedCloseDate} {isOverdue && '(OVERDUE)'}
            </span>
          </div>
        </div>

        {/* Badges Footer */}
        <div className="mt-4 flex items-center justify-between gap-2 border-t border-stone-100 pt-2.5">
          <Badge variant={probabilityVariant} className="px-1.5 py-0.5 text-[9px] font-bold tracking-wide">
            {deal.probability}% Win Prob
          </Badge>
          
          <div className="flex items-center gap-1 text-stone-500">
            <User className="w-3 h-3" />
            <span className="text-[10px] font-medium truncate max-w-[80px]" title={`Assigned to ${deal.owner}`}>
              {deal.owner}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
