'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MonthPickerProps {
  value: string; // "YYYY-MM"
  onChange: (value: string) => void;
  label?: string;
}

const MONTH_FORMATTER = new Intl.DateTimeFormat('en-IN', { month: 'short' });
const MONTH_YEAR_FORMATTER = new Intl.DateTimeFormat('en-IN', { month: 'short', year: 'numeric' });

export const MonthPicker: React.FC<MonthPickerProps> = ({ value, onChange, label }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const months = useMemo(() => {
    const list: { value: string; label: string; year: string }[] = [];
    const now = new Date();
    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      list.push({
        value: `${yyyy}-${mm}`,
        label: MONTH_FORMATTER.format(d),
        year: String(yyyy),
      });
    }
    return list;
  }, []);

  // Close popover on outside click
  useEffect(() => {
    if (!isOpen) return;
    const handle = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [isOpen]);

  const selectedLabel = value
    ? MONTH_YEAR_FORMATTER.format(new Date(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, 1))
    : 'Select month';

  return (
    <div className="w-full space-y-1.5" ref={containerRef}>
      {label && (
        <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
          {label}
        </label>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        className={cn(
          'flex w-full items-center gap-2 rounded-xl border border-line bg-glass-soft px-3.5 py-2.5 text-sm shadow-sm backdrop-blur-md transition-colors',
          'focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:focus:border-indigo-400',
          isOpen && 'border-indigo-500 ring-2 ring-indigo-500/20'
        )}
      >
        <CalendarDays className="h-4 w-4 text-slate-400" />
        <span className={cn(value ? 'text-ink' : 'text-slate-400')}>{selectedLabel}</span>
      </button>

      {isOpen && (
        <div className="z-20 mt-1.5 w-full rounded-2xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900">
          <div className="grid grid-cols-4 gap-1.5">
            {months.map((m) => {
              const isSelected = m.value === value;
              return (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => {
                    onChange(m.value);
                    setIsOpen(false);
                  }}
                  className={cn(
                    'flex flex-col items-center rounded-xl border px-1 py-2 text-[11px] font-semibold transition-all duration-150',
                    isSelected
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-500/50 dark:hover:bg-indigo-950/40'
                  )}
                >
                  <span>{m.label}</span>
                  <span
                    className={cn(
                      'text-[10px]',
                      isSelected ? 'text-indigo-100' : 'text-slate-400 dark:text-slate-500'
                    )}
                  >
                    {m.year}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
