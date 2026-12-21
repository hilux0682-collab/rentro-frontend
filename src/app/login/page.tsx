'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AxiosError } from 'axios';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Building2, Phone, Lock, AlertCircle, ShieldCheck } from 'lucide-react';

export default function TenantLoginPage() {
  const router = useRouter();
  const { tenantLogin } = useAuth();

  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      if (!mobileNumber || !password) {
        setErrorMsg('Please provide both mobile number and password.');
        setIsLoading(false);
        return;
      }
      await tenantLogin(mobileNumber, password);
      router.push('/tenant/dashboard');
    } catch (error) {
      const message = (error as AxiosError<{ message?: string }>).response?.data?.message;
      setErrorMsg(message || 'Login failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoFill = () => {
    setErrorMsg('');
    setMobileNumber('9876543210');
    setPassword('tenant123');
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 p-4 sm:p-6">
      {/* Decorative background blobs */}
      <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-teal-500/10 blur-3xl" />

      <div className="relative w-full max-w-md space-y-6">
        {/* Branding Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-500 text-white shadow-xl shadow-emerald-500/20">
            <Building2 className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight sm:text-3xl">Rentro</h1>
          <p className="text-xs text-emerald-200">
            Tenant Portal — Sign in to view rent & receipts
          </p>
        </div>

        {/* Card */}
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">
          {/* Quick Demo Fill */}
          <div className="rounded-2xl bg-slate-950/40 p-3 border border-slate-800/60 text-center space-y-2">
            <p className="text-[11px] font-semibold text-slate-400">⚡ Instant Tenant Demo Login:</p>
            <Button
              variant="secondary"
              size="sm"
              className="w-full text-[11px] h-8 bg-slate-800 text-emerald-300 hover:bg-slate-700"
              onClick={handleDemoFill}
            >
              Fill Tenant Demo Credentials
            </Button>
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="flex items-center gap-2 rounded-xl bg-rose-950/60 border border-rose-800 p-3 text-xs text-rose-300 animate-in fade-in">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Mobile Number"
              type="tel"
              placeholder="9876543210"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              leftIcon={<Phone className="h-4 w-4" />}
              required
            />

            <Input
              label="Password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="h-4 w-4" />}
              required
            />

            <Button
              type="submit"
              variant="success"
              size="lg"
              className="w-full font-bold mt-2"
              isLoading={isLoading}
            >
              Sign In as Tenant
            </Button>
          </form>

          {/* Info Footer */}
          <div className="space-y-3 text-center text-[11px] text-slate-500">
            <p>Use the mobile number registered by your property owner.</p>
            <Link
              href="/admin/login"
              className="inline-flex items-center gap-1.5 text-indigo-400 hover:text-indigo-300 font-semibold transition-colors"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Property Owner / Admin Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
