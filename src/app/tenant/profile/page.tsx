'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { AxiosError } from 'axios';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
  User,
  Phone,
  Lock,
  Building2,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  PhoneCall,
  Mail,
  BadgeCheck,
} from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function TenantProfilePage() {
  const { user, tenant } = useAuth();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');

    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirmation do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    try {
      const res = await api.post('/auth/change-password', { oldPassword, newPassword });
      if (res.data.success) {
        setSuccessMsg('Password updated successfully!');
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (error) {
      const message = (error as AxiosError<{ message?: string }>).response?.data?.message;
      setErrorMsg(message || 'Failed to change password');
    } finally {
      setIsLoading(false);
    }
  };

  const owner = tenant?.owner;

  const statTile = (label: string, value: string, accent = false) => (
    <div className="rounded-2xl border border-line bg-glass-soft px-3.5 py-3 backdrop-blur-md">
      <span className="text-[10px] font-bold uppercase tracking-wider text-muted">{label}</span>
      <p className={`mt-0.5 text-sm font-bold ${accent ? 'text-brand' : 'text-ink'}`}>{value}</p>
    </div>
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black tracking-tight text-ink">Profile</h1>
        <p className="mt-1 text-xs font-medium text-muted">Your lease details, contact info, and security.</p>
      </div>

      {/* ── Lease & Room Information ───────────────────────── */}
      <section className="rounded-[24px] border border-line bg-glass p-5 shadow-glass backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-mint text-brand">
            <Building2 className="h-4.5 w-4.5" />
          </div>
          <div className="leading-tight">
            <h2 className="text-[15px] font-extrabold text-ink">Lease & Room Information</h2>
            <p className="text-[11px] font-medium text-muted">Verified tenancy details managed by the owner.</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {statTile('Full Name', user?.name || '—')}
          {statTile('Mobile Number', user?.mobileNumber || '—')}
          {statTile(
            'Property & Room',
            `Room #${tenant?.roomNumber || '—'} • ${tenant?.property?.name || 'Residence'}`,
            true
          )}
          {statTile(
            'Aadhaar Number',
            tenant?.aadhaarNumber ? `XXXX-XXXX-${tenant.aadhaarNumber.slice(-4)}` : '—'
          )}
          {statTile('Monthly Rent', formatCurrency(tenant?.monthlyRent || 0))}
          {statTile('Security Deposit', formatCurrency(tenant?.deposit || 0))}
          {statTile('Move-In Date', formatDate(tenant?.moveInDate))}
          {statTile('Status', tenant?.status || '—', true)}
        </div>
      </section>

      {/* ── Owner Contact ──────────────────────────────────── */}
      <section className="rounded-[24px] border border-line bg-gradient-to-br from-mint to-cyan-soft p-5 shadow-glass">
        <div className="flex items-center gap-3">
          <div className="relative shrink-0">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-brand to-emerald-500 text-base font-bold text-white">
              {owner?.name ? owner.name.charAt(0).toUpperCase() : 'O'}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full border-2 border-white bg-emerald-500">
              <BadgeCheck className="h-2.5 w-2.5 text-white" />
            </span>
          </div>
          <div className="leading-tight">
            <h2 className="text-[15px] font-extrabold text-ink">{owner?.name || 'Property Owner'}</h2>
            <p className="text-[11px] font-medium text-muted flex items-center gap-1">
              <ShieldCheck className="h-3 w-3 text-brand" /> Your verified landlord
            </p>
          </div>
        </div>

        <div className="mt-4 space-y-2.5">
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-glass-soft px-4 py-3 backdrop-blur-md">
            <Phone className="h-4 w-4 text-brand" />
            <span className="text-xs font-semibold text-muted">Mobile</span>
            <span className="ml-auto text-xs font-bold text-ink">{owner?.mobileNumber || 'N/A'}</span>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-glass-soft px-4 py-3 backdrop-blur-md">
            <Mail className="h-4 w-4 text-brand" />
            <span className="text-xs font-semibold text-muted">Email</span>
            <span className="ml-auto truncate text-xs font-bold text-ink">{owner?.email || 'N/A'}</span>
          </div>
        </div>

        {owner?.mobileNumber && (
          <a
            href={`tel:${owner.mobileNumber}`}
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand to-emerald-500 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/30 transition-all hover:brightness-105 active:scale-[0.98]"
          >
            <PhoneCall className="h-4 w-4" /> Call Owner
          </a>
        )}
      </section>

      {/* ── Change Password ────────────────────────────────── */}
      <section className="rounded-[24px] border border-line bg-glass p-5 shadow-glass backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-lavender text-violet-500 dark:text-violet-300">
            <Lock className="h-4.5 w-4.5" />
          </div>
          <div className="leading-tight">
            <h2 className="text-[15px] font-extrabold text-ink">Change Password</h2>
            <p className="text-[11px] font-medium text-muted">Update your tenant portal password.</p>
          </div>
        </div>

        <form onSubmit={handleChangePassword} className="mt-4 space-y-4">
          {successMsg && (
            <div className="flex items-center gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
              {successMsg}
            </div>
          )}
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-2xl bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-600 dark:bg-rose-500/15 dark:text-rose-400">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-500" />
              {errorMsg}
            </div>
          )}

          <Input
            label="Current Password"
            type="password"
            placeholder="••••••••"
            value={oldPassword}
            onChange={(e) => setOldPassword(e.target.value)}
            required
          />

          <div className="grid grid-cols-1 gap-4">
            <Input
              label="New Password"
              type="password"
              placeholder="••••••••"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
            />
            <Input
              label="Confirm New Password"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <Button type="submit" variant="success" isLoading={isLoading} className="w-full rounded-full py-3">
            Update Password
          </Button>
        </form>
      </section>

      <p className="flex items-center justify-center gap-1.5 pb-2 text-center text-[10px] font-medium text-muted">
        <User className="h-3 w-3" /> Rentro • Version 1.0
      </p>
    </div>
  );
}
