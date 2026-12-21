'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/components/providers/ThemeProvider';
import { subscribeToPushNotifications } from '@/lib/push';
import { getApiErrorMessage } from '@/lib/api';
import { toast } from 'sonner';
import { Bell, LogOut, Sun, Moon } from 'lucide-react';

export const TenantHeader: React.FC = () => {
  const { user, tenant, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const name = user?.name || 'Tenant';
  const initial = name.charAt(0).toUpperCase();

  const handleEnableNotifications = async () => {
    try {
      await subscribeToPushNotifications();
      toast.success('Push notifications enabled! You will receive rent reminders.');
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, error instanceof Error ? error.message : 'Could not enable notifications.')
      );
    }
  };

  return (
    <header className="sticky top-0 z-30 px-5 pt-4">
      <div className="mx-auto flex w-full max-w-md items-center justify-between rounded-[22px] border border-line bg-glass px-4 py-3 shadow-glass backdrop-blur-xl">
        {/* Profile */}
        <div className="flex items-center gap-3">
          <div className="relative shrink-0">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-brand to-emerald-400 text-base font-bold text-white shadow-md shadow-emerald-500/30">
              {initial}
            </div>
            <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-emerald-500" />
          </div>
          <div className="leading-tight">
            <h1 className="text-[15px] font-extrabold text-ink">{name}</h1>
            <p className="mt-0.5 text-[11px] font-semibold text-muted">
              <span className="text-brand">Room #{tenant?.roomNumber || '—'}</span>
              <span className="mx-1 text-slate-300 dark:text-slate-600">•</span>
              {tenant?.property?.name || 'Residence'}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-glass-strong text-ink shadow-sm transition-colors hover:bg-white dark:hover:bg-white/15"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            type="button"
            aria-label="Enable notifications"
            onClick={handleEnableNotifications}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-line bg-glass-strong text-ink shadow-sm transition-colors hover:bg-white dark:hover:bg-white/15"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-rose-500" />
          </button>
          <button
            type="button"
            aria-label="Logout"
            onClick={logout}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-glass-strong text-rose-500 shadow-sm transition-colors hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
