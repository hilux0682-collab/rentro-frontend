'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { formatCurrency, formatDate, formatMonth } from '@/lib/utils';
import {
  Home as HomeIcon,
  FileText,
  Zap,
  Wallet,
  History,
  Headset,
  PhoneCall,
  ChevronRight,
  CalendarDays,
  Building2,
  Clock,
  Check,
  ArrowUpRight,
} from 'lucide-react';

const formatDateTime = (dateString?: string): string => {
  if (!dateString) return 'N/A';
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(dateString));
};

export default function TenantDashboardPage() {
  const { user, tenant } = useAuth();

  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['tenant-dashboard'],
    queryFn: async () => {
      const res = await api.get('/dashboard/tenant');
      return res.data.data;
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-52 rounded-[24px] bg-glass shadow-glass" />
        <div className="h-56 rounded-[24px] bg-glass shadow-glass" />
        <div className="h-44 rounded-[24px] bg-glass shadow-glass" />
        <div className="h-24 rounded-[24px] bg-glass shadow-glass" />
      </div>
    );
  }

  const { currentMonthRent, latestElectricity } = dashboardData || {};

  const name = user?.name || 'Tenant';
  const firstName = name.split(' ')[0];
  const property = tenant?.property;
  const owner = tenant?.owner;
  const roomLabel = `Room #${tenant?.roomNumber || '—'} • ${property?.name || 'Residence'}`;
  const isPaid = currentMonthRent?.status === 'Paid';
  const monthLabel = formatMonth(currentMonthRent?.month || new Date().toISOString().slice(0, 7));
  const dueAmount = currentMonthRent?.totalAmount ?? tenant?.monthlyRent ?? 0;

  return (
    <div className="space-y-5">
      {/* ── Welcome Hero Card ─────────────────────────────── */}
      <section className="relative overflow-hidden rounded-[24px] border border-line shadow-glass">
        {/* pastel gradient: soft yellow-green → pale cyan, across the whole card */}
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-r from-[#EEF6DB] via-[#E7F3E9] to-[#D8F1FA] dark:from-emerald-600 dark:via-emerald-700 dark:to-emerald-800"
        />

        {/* house illustration — blended across the full card so there is no visible seam */}
        <div aria-hidden className="absolute inset-0 opacity-100 dark:opacity-0">
          <div
            className="absolute inset-0 bg-cover bg-center opacity-40"
            style={{ backgroundImage: "url('/bg-image.png')" }}
          />
          {/* keep the left side clean so the illustration reads as sitting on the right */}
          <div className="absolute inset-0 bg-gradient-to-r from-white/60 via-white/15 to-transparent" />
          {/* soften top/bottom so it looks painted-in */}
          <div className="absolute inset-0 bg-gradient-to-b from-white/25 via-transparent to-white/15" />
        </div>

        <div className="relative z-10 p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/70 px-3 py-1 text-[11px] font-bold text-ink backdrop-blur-md dark:border-white/10 dark:bg-white/15 dark:text-white">
              <Building2 className="h-3.5 w-3.5 text-brand dark:text-emerald-300" />
              {roomLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-1 text-[10px] font-bold text-ink backdrop-blur-md dark:bg-white/15 dark:text-white">
              <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-500">
                <Check className="h-2.5 w-2.5 text-white" strokeWidth={3.5} />
              </span>
              Verified Tenant
            </span>
          </div>

          <h1 className="mt-4 text-2xl font-black tracking-tight text-ink dark:text-white">
            Hello, {firstName}! 👏
          </h1>
          <p className="mt-1 text-xs font-semibold text-muted dark:text-white/80">
            Welcome back, {property?.address || 'your home'}
          </p>

          {/* monthly rent frosted panel */}
          <div className="mt-5 flex items-center justify-between rounded-2xl border border-white/70 bg-white/60 px-4 py-3.5 backdrop-blur-md dark:border-white/10 dark:bg-black/25">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-muted dark:text-emerald-100/90">
                Monthly Rent
              </p>
              <p className="mt-0.5 text-2xl font-black text-ink dark:text-white">
                {formatCurrency(tenant?.monthlyRent || 0)}
              </p>
            </div>
            {isPaid ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100/70 px-3 py-1.5 text-[11px] font-bold text-emerald-700 backdrop-blur-md dark:bg-emerald-500/20 dark:text-emerald-300">
                <ArrowUpRight className="h-3.5 w-3.5" /> On Time
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100/70 px-3 py-1.5 text-[11px] font-bold text-amber-600 backdrop-blur-md dark:bg-amber-500/20 dark:text-amber-300">
                <Clock className="h-3 w-3" /> Pending
              </span>
            )}
          </div>
        </div>
      </section>

      {/* ── Current Month Bill Card ────────────────────────── */}
      <section className="rounded-[24px] border border-line bg-glass p-5 shadow-glass backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-mint text-brand">
              <FileText className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <h2 className="text-[15px] font-extrabold text-ink">Current Month Bill</h2>
              <p className="text-[11px] font-medium text-muted">({monthLabel})</p>
            </div>
          </div>
          {isPaid ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Paid
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-[11px] font-bold text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
              <Clock className="h-3 w-3" /> Pending
            </span>
          )}
        </div>

        {/* itemized bill */}
        <div className="mt-4 space-y-2.5 rounded-2xl border border-line bg-glass-soft px-4 py-3.5 backdrop-blur-md">
          <div className="flex items-center justify-between text-[13px]">
            <span className="flex items-center gap-2 font-medium text-muted">
              <HomeIcon className="h-3.5 w-3.5" /> Room Rent
            </span>
            <span className="font-bold text-ink">
              {formatCurrency(currentMonthRent?.rentAmount ?? tenant?.monthlyRent ?? 0)}
            </span>
          </div>
          <div className="flex items-center justify-between text-[13px]">
            <span className="flex items-center gap-2 font-medium text-muted">
              <Zap className="h-3.5 w-3.5" /> Electricity Charges
            </span>
            <span className="font-bold text-ink dark:text-amber-300">
              {formatCurrency(currentMonthRent?.electricityBill || 0)}
            </span>
          </div>
          <div className="border-t border-dashed border-slate-200 dark:border-slate-700" />
          <div className="flex items-center justify-between text-sm">
            <span className="font-extrabold text-ink">Total Due</span>
            <span className="text-lg font-black text-brand">{formatCurrency(dueAmount)}</span>
          </div>
        </div>

        {/* due date + CTA */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-2 text-[11px] font-bold text-amber-600 dark:bg-amber-500/15 dark:text-amber-400">
            <CalendarDays className="h-3.5 w-3.5" />
            Due Date: {formatDate(currentMonthRent?.dueDate)}
          </span>
          {isPaid ? (
            <Link
              href="/tenant/receipts"
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-5 py-2.5 text-[13px] font-bold text-emerald-600 transition-colors hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-400 dark:hover:bg-emerald-500/25"
            >
              View Receipt <ChevronRight className="h-4 w-4" />
            </Link>
          ) : (
            <Link
              href="/tenant/payments"
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-brand to-emerald-500 px-5 py-2.5 text-[13px] font-bold text-white shadow-lg shadow-emerald-500/30 transition-all hover:brightness-105 active:scale-[0.98]"
            >
              Pay Now <ChevronRight className="h-4 w-4" />
            </Link>
          )}
        </div>
      </section>

      {/* ── Power Reading Card ─────────────────────────────── */}
      <section className="relative overflow-hidden rounded-[24px] border border-line bg-gradient-to-br from-lavender to-cyan-soft p-5 shadow-glass">
        {/* subtle waveform decoration */}
        <svg
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 w-full text-violet-500/10 dark:text-violet-300/10"
          viewBox="0 0 400 96"
          fill="none"
          preserveAspectRatio="none"
        >
          <path
            d="M0 60 Q 25 20 50 55 T 100 45 T 150 65 T 200 30 T 250 55 T 300 40 T 350 60 T 400 35"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M0 75 Q 25 45 50 70 T 100 60 T 150 78 T 200 50 T 250 70 T 300 58 T 350 75 T 400 55"
            stroke="currentColor"
            strokeWidth="1.5"
          />
        </svg>

        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-yellow-soft text-amber-500 dark:text-amber-400">
                <Zap className="h-5 w-5" />
              </div>
              <div className="leading-tight">
                <h2 className="text-[15px] font-extrabold text-ink">Power Reading</h2>
                <p className="text-[11px] font-medium text-muted">Latest recorded meter reading for your room.</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="More reading details"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-line bg-glass-strong text-ink shadow-sm transition-colors hover:bg-white dark:hover:bg-white/15"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {latestElectricity ? (
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-line bg-glass-strong p-4 backdrop-blur-md">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Current Reading</p>
                <p className="mt-1 text-xl font-black text-violet-600 dark:text-violet-300">
                  {Number(latestElectricity.currentReading).toLocaleString('en-IN')}{' '}
                  <span className="text-xs font-bold text-muted">kWh</span>
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-glass-strong p-4 backdrop-blur-md">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Recorded On</p>
                <p className="mt-1 text-[13px] font-bold leading-snug text-ink">
                  {formatDateTime(latestElectricity.createdAt)}
                </p>
              </div>
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-line bg-glass-soft px-4 py-5 text-center text-xs font-medium text-muted backdrop-blur-md">
              No electricity reading recorded for this cycle yet.
            </p>
          )}
        </div>
      </section>

      {/* ── Quick Actions ──────────────────────────────────── */}
      <section className="grid grid-cols-4 gap-3">
        <Link
          href="/tenant/payments"
          className="flex flex-col items-center gap-2 rounded-[22px] border border-line bg-mint p-3.5 shadow-glass backdrop-blur-md transition-all active:scale-[0.97]"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-glass-strong text-brand shadow-sm">
            <Wallet className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-bold text-ink">Pay Rent</span>
        </Link>

        <Link
          href="/tenant/payments"
          className="flex flex-col items-center gap-2 rounded-[22px] border border-line bg-cyan-soft p-3.5 shadow-glass backdrop-blur-md transition-all active:scale-[0.97]"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-glass-strong text-sky-500 shadow-sm dark:text-sky-400">
            <History className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-bold text-ink">View History</span>
        </Link>

        <a
          href={owner?.email ? `mailto:${owner.email}` : undefined}
          className="flex flex-col items-center gap-2 rounded-[22px] border border-line bg-yellow-soft p-3.5 shadow-glass backdrop-blur-md transition-all active:scale-[0.97]"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-glass-strong text-amber-500 shadow-sm dark:text-amber-400">
            <Headset className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-bold text-ink">Raise Complaint</span>
        </a>

        <a
          href={owner?.mobileNumber ? `tel:${owner.mobileNumber}` : undefined}
          className="flex flex-col items-center gap-2 rounded-[22px] border border-line bg-pink-soft p-3.5 shadow-glass backdrop-blur-md transition-all active:scale-[0.97]"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-glass-strong text-rose-400 shadow-sm dark:text-rose-300">
            <PhoneCall className="h-5 w-5" />
          </div>
          <span className="text-[10px] font-bold text-ink">Contact Care</span>
        </a>
      </section>
    </div>
  );
}
