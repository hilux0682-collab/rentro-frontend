'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AxiosError } from 'axios';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Building2, Phone, Mail, Lock, ShieldCheck, UserCheck, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const router = useRouter();
  const { ownerLogin, tenantLogin } = useAuth();

  const [activeTab, setActiveTab] = useState<'owner' | 'tenant'>('owner');
  const [email, setEmail] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      if (activeTab === 'owner') {
        if (!email || !password) {
          setErrorMsg('Please provide both email and password.');
          setIsLoading(false);
          return;
        }
        await ownerLogin(email, password);
        router.push('/owner/dashboard');
      } else {
        if (!mobileNumber || !password) {
          setErrorMsg('Please provide both mobile number and password.');
          setIsLoading(false);
          return;
        }
        await tenantLogin(mobileNumber, password);
        router.push('/tenant/dashboard');
      }
    } catch (error) {
      const message = (error as AxiosError<{ message?: string }>).response?.data?.message;
      setErrorMsg(message || 'Login failed. Please verify credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoFill = (role: 'owner' | 'tenant') => {
    setErrorMsg('');
    if (role === 'owner') {
      setActiveTab('owner');
      setEmail('owner@demo.com');
      setPassword('password123');
    } else {
      setActiveTab('tenant');
      setMobileNumber('9876543210');
      setPassword('tenant123');
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 p-4 sm:p-6">
      {/* Decorative background blobs */}
      <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl" />

      <div className="relative w-full max-w-md space-y-6">
        {/* Branding Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-500 to-violet-500 text-white shadow-xl shadow-indigo-500/20">
            <Building2 className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight sm:text-3xl">Rentro</h1>
          <p className="text-xs text-indigo-200">
            Production-Ready Mobile Tenant Management Platform
          </p>
        </div>

        {/* Card */}
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">
          {/* Role Tabs */}
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-slate-950/80 p-1.5 border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setActiveTab('owner');
                setErrorMsg('');
              }}
              className={cn(
                'flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-all duration-200',
                activeTab === 'owner'
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white'
              )}
            >
              <ShieldCheck className="h-4 w-4" /> Owner Portal
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('tenant');
                setErrorMsg('');
              }}
              className={cn(
                'flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition-all duration-200',
                activeTab === 'tenant'
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
                  : 'text-slate-400 hover:text-white'
              )}
            >
              <UserCheck className="h-4 w-4" /> Tenant Portal
            </button>
          </div>

          {/* Quick Demo Fill Bar */}
          <div className="rounded-2xl bg-slate-950/40 p-3 border border-slate-800/60 text-center space-y-2">
            <p className="text-[11px] font-semibold text-slate-400">⚡ Instant Demo Login:</p>
            <div className="flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                className="w-1/2 text-[11px] h-8 bg-slate-800 text-indigo-300 hover:bg-slate-700"
                onClick={() => handleDemoFill('owner')}
              >
                Owner Demo
              </Button>
              <Button
                variant="secondary"
                size="sm"
                className="w-1/2 text-[11px] h-8 bg-slate-800 text-emerald-300 hover:bg-slate-700"
                onClick={() => handleDemoFill('tenant')}
              >
                Tenant Demo
              </Button>
            </div>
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
            {activeTab === 'owner' ? (
              <Input
                label="Email Address"
                type="email"
                placeholder="owner@demo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                leftIcon={<Mail className="h-4 w-4" />}
                required
              />
            ) : (
              <Input
                label="Mobile Number"
                type="tel"
                placeholder="9876543210"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                leftIcon={<Phone className="h-4 w-4" />}
                required
              />
            )}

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
              variant={activeTab === 'owner' ? 'primary' : 'success'}
              size="lg"
              className="w-full font-bold mt-2"
              isLoading={isLoading}
            >
              Sign In as {activeTab === 'owner' ? 'Owner' : 'Tenant'}
            </Button>
          </form>

          {/* Info Footer */}
          <div className="text-center text-[11px] text-slate-500">
            {activeTab === 'owner' ? (
              <p>Owner credentials created upon system registration.</p>
            ) : (
              <p>Tenants use the mobile number registered by their property owner.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
