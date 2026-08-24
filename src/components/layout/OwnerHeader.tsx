'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/components/providers/ThemeProvider';
import { Menu, LogOut, User as UserIcon, Sun, Moon } from 'lucide-react';
import { Button } from '../ui/Button';

export interface OwnerHeaderProps {
  onMenuToggle: () => void;
}

export const OwnerHeader: React.FC<OwnerHeaderProps> = ({ onMenuToggle }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 px-4 pt-4 sm:px-6">
      <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between rounded-[22px] border border-line bg-glass px-4 py-3 shadow-glass backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <button
            onClick={onMenuToggle}
            className="rounded-xl p-2 text-muted hover:bg-glass-soft hover:text-ink lg:hidden"
          >
            <Menu className="h-6 w-6" />
          </button>
          <div>
            <h1 className="text-base font-bold text-ink sm:text-lg">
              Welcome back, {user?.name || 'Owner'} 👋
            </h1>
            <p className="hidden text-xs text-muted sm:block">Overview & Management Console</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5 rounded-full border border-line bg-glass-soft py-1.5 pl-1.5 pr-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-xs font-bold text-white">
              {user?.name ? user.name.charAt(0).toUpperCase() : <UserIcon className="h-4 w-4" />}
            </div>
            <div className="hidden text-left md:block">
              <p className="text-xs font-bold leading-tight text-ink">{user?.name}</p>
              <p className="text-[10px] font-semibold uppercase text-indigo-600">{user?.role}</p>
            </div>
          </div>

          <button
            type="button"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-glass-strong text-ink shadow-sm transition-colors hover:bg-white dark:hover:bg-white/15"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Button
            variant="outline"
            size="sm"
            onClick={logout}
            leftIcon={<LogOut className="h-4 w-4 text-rose-500" />}
            className="hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
          >
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </div>
    </header>
  );
};
