'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Building2,
  Users,
  CreditCard,
  Zap,
  FileText,
  Settings,
  X,
  Shield,
  MessageSquareText,
} from 'lucide-react';

export interface OwnerSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ownerNavItems = [
  { label: 'Dashboard', href: '/owner/dashboard', icon: LayoutDashboard },
  { label: 'Properties', href: '/owner/properties', icon: Building2 },
  { label: 'Tenants', href: '/owner/tenants', icon: Users },
  { label: 'Rent Collection', href: '/owner/rent', icon: CreditCard },
  { label: 'Electricity', href: '/owner/electricity', icon: Zap },
  { label: 'Receipts', href: '/owner/receipts', icon: FileText },
  { label: 'Templates', href: '/owner/templates', icon: MessageSquareText },
  { label: 'Settings', href: '/owner/settings', icon: Settings },
];

export const OwnerSidebar: React.FC<OwnerSidebarProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={cn(
          'fixed top-0 bottom-0 left-0 z-50 flex w-72 flex-col border-r border-line bg-glass shadow-glass backdrop-blur-xl transition-transform duration-300 ease-in-out lg:static lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Header Branding */}
        <div className="flex h-16 items-center justify-between border-b border-line px-6">
          <Link href="/owner/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/25">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-extrabold tracking-tight text-ink">Rentro</span>
              <span className="block text-[10px] font-bold uppercase tracking-widest text-indigo-600">
                Owner Portal
              </span>
            </div>
          </Link>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted hover:bg-glass-soft hover:text-ink lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 py-6">
          {ownerNavItems.map((item) => {
            const isActive = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200',
                  isActive
                    ? 'bg-indigo-600 font-semibold text-white shadow-md shadow-indigo-500/20'
                    : 'text-muted hover:bg-glass-soft hover:text-ink'
                )}
              >
                <Icon className={cn('h-5 w-5', isActive ? 'text-white' : 'text-muted')} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer info */}
        <div className="border-t border-line p-4 text-center text-xs text-muted">
          <p className="font-semibold text-ink">Rentro v1.0</p>
          <p className="text-[10px]">Owner Management Hub</p>
        </div>
      </aside>
    </>
  );
};
