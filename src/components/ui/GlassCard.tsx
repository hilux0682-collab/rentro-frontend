import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Frosted-glass card used across the tenant portal.
 * Translucent white surface, backdrop blur, thin light border, soft shadow.
 */
export const GlassCard: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({ className, children, ...props }) => {
  return (
    <div
      className={cn(
        'rounded-[24px] border border-line bg-glass p-5 shadow-glass backdrop-blur-xl',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
