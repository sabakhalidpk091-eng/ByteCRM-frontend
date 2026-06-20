import React from 'react';
import { cn } from '../../utils/cn';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'green' | 'red' | 'amber' | 'blue' | 'gray';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  className,
  variant = 'gray',
  ...props
}) => {
  const variants = {
    green: 'bg-green-50 text-green-700 border-green-200/60',
    red: 'bg-red-50 text-red-700 border-red-200/60',
    amber: 'bg-amber-50 text-amber-700 border-amber-200/60',
    blue: 'bg-blue-50 text-blue-700 border-blue-200/60',
    gray: 'bg-stone-50 text-stone-700 border-stone-200/80',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border select-none',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
