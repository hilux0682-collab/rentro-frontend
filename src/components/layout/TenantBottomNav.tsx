'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Home, CreditCard, FileText, User } from 'lucide-react';

export const tenantNavItems = [
  { label: 'Home', href: '/tenant/dashboard', icon: Home },
  { label: 'Payments', href: '/tenant/payments', icon: CreditCard },
  { label: 'Receipts', href: '/tenant/receipts', icon: FileText },
  { label: 'Profile', href: '/tenant/profile', icon: User },
];

export const TenantBottomNav: React.FC = () => {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 px-5 pb-4">
      <div className="mx-auto flex w-full max-w-md items-center justify-around rounded-[28px] border border-line bg-glass px-2 py-2 shadow-glass-strong backdrop-blur-xl">
        {tenantNavItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-1 flex-col items-center gap-1 py-1"
            >
              <div
                className={cn(
                  'flex h-8 w-14 items-center justify-center rounded-full transition-all duration-200',
                  isActive ? 'bg-mint' : 'bg-transparent'
                )}
              >
                <Icon
                  className={cn('h-5 w-5 transition-colors', isActive ? 'text-brand' : 'text-slate-400 dark:text-slate-500')}
                  strokeWidth={isActive ? 2.4 : 2}
                />
              </div>
              <span
                className={cn(
                  'text-[10px] font-semibold transition-colors',
                  isActive ? 'text-brand' : 'text-slate-400 dark:text-slate-500'
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
