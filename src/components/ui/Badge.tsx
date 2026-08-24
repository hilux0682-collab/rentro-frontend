import React from 'react';
import { cn } from '@/lib/utils';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'paid' | 'pending' | 'partial' | 'active' | 'inactive' | 'info' | 'default';
  size?: 'sm' | 'md';
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  className,
  ...props
}) => {
  const variantStyles = {
    paid: 'bg-mint text-emerald-700 border-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/20',
    pending: 'bg-yellow-soft text-amber-700 border-amber-100 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/20',
    partial: 'bg-orange-50 text-orange-700 border-orange-100 dark:bg-orange-500/15 dark:text-orange-400 dark:border-orange-500/20',
    active: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-800',
    inactive: 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
    info: 'bg-cyan-soft text-sky-700 border-sky-100 dark:bg-sky-500/15 dark:text-sky-400 dark:border-sky-500/20',
    default: 'bg-glass-soft text-muted border-line',
  };

  const sizeStyles = {
    sm: 'px-2 py-0.5 text-xs font-semibold',
    md: 'px-2.5 py-1 text-xs font-semibold',
  };

  // Resolve status string to variant
  let resolvedVariant = variant;
  if (typeof children === 'string') {
    const textLower = children.toLowerCase();
    if (textLower === 'paid') resolvedVariant = 'paid';
    else if (textLower === 'pending') resolvedVariant = 'pending';
    else if (textLower === 'partial') resolvedVariant = 'partial';
    else if (textLower === 'active') resolvedVariant = 'active';
    else if (textLower === 'inactive' || textLower === 'moved out') resolvedVariant = 'inactive';
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border transition-colors',
        variantStyles[resolvedVariant],
        sizeStyles[size],
        className
      )}
      {...props}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-75" />
      {children}
    </span>
  );
};
