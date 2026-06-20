import React from 'react';
import { cn } from '../../utils/cn';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  isRequired?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = 'text',
      label,
      error,
      helperText,
      isRequired,
      id,
      disabled,
      ...props
    },
    ref
  ) => {
    const inputId = id || React.useId();

    return (
      <div className="w-full flex flex-col gap-1.5 text-left">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium text-stone-700 flex items-center gap-0.5 select-none"
          >
            {label}
            {isRequired && <span className="text-red-500 font-bold">*</span>}
          </label>
        )}
        <div className="relative">
          <input
            id={inputId}
            ref={ref}
            type={type}
            disabled={disabled}
            className={cn(
              'w-full px-3.5 py-2 text-sm text-stone-900 placeholder-stone-400 bg-white border border-stone-200 rounded-btn transition-colors focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 disabled:bg-stone-50 disabled:text-stone-500 disabled:cursor-not-allowed',
              error && 'border-red-500 focus:border-red-500 focus:ring-red-500',
              className
            )}
            {...props}
          />
        </div>
        {error && (
          <p className="text-xs text-red-600 font-medium leading-none mt-0.5">
            {error}
          </p>
        )}
        {!error && helperText && (
          <p className="text-xs text-stone-500 leading-none mt-0.5">
            {helperText}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
