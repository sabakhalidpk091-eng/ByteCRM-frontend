import React from 'react';
import { Badge } from '../ui/Badge';

interface LeadScoreBadgeProps {
  score: number;
}

export const LeadScoreBadge: React.FC<LeadScoreBadgeProps> = ({ score }) => {
  let variant: 'green' | 'amber' | 'red' = 'red';
  let label = 'Cold';

  if (score >= 70) {
    variant = 'green';
    label = 'Hot';
  } else if (score >= 40) {
    variant = 'amber';
    label = 'Warm';
  }

  return (
    <Badge variant={variant} className="gap-1.5 px-2.5 py-0.5 font-semibold text-xs border">
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
        variant === 'green' 
          ? 'bg-green-500 shadow-sm shadow-green-500/30' 
          : variant === 'amber' 
            ? 'bg-amber-500 shadow-sm shadow-amber-500/30' 
            : 'bg-red-500 shadow-sm shadow-red-500/30'
      }`} />
      <span>{score} — {label}</span>
    </Badge>
  );
};
