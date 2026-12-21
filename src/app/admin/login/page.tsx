'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { getApiErrorMessage } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ShieldCheck, Mail, Lock, UserCheck, Eye, EyeOff } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const { ownerLogin } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      if (!email || !password) {
        toast.error('Please provide both email and password.');
        setIsLoading(false);
        return;
      }
      await ownerLogin(email, password);
      router.push('/owner/dashboard');
    } catch (error) {
      toast.error(getApiErrorMessage(error, 'Login failed. Please verify credentials.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoFill = () => {
    setEmail('owner@demo.com');
    setPassword('password123');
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
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight sm:text-3xl">Rentro Admin</h1>
          <p className="text-xs text-indigo-200">
            Owner Portal — Manage properties, tenants & rent
          </p>
        </div>

        {/* Card */}
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8 shadow-2xl backdrop-blur-xl space-y-6">
          {/* Quick Demo Fill */}
          <div className="rounded-2xl bg-slate-950/40 p-3 border border-slate-800/60 text-center space-y-2">
            <p className="text-[11px] font-semibold text-slate-400">⚡ Instant Owner Demo Login:</p>
            <Button
              variant="secondary"
              size="sm"
              className="w-full text-[11px] h-8 bg-slate-800 text-indigo-300 hover:bg-slate-700"
              onClick={handleDemoFill}
            >
              Fill Owner Demo Credentials
            </Button>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <Input
              label="Email Address"
              type="email"
              placeholder="owner@demo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              leftIcon={<Mail className="h-4 w-4" />}
              required
            />

            <Input
              label="Password"
              type={showPassword ? 'text' : 'password'}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              leftIcon={<Lock className="h-4 w-4" />}
              rightIcon={
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="hover:text-slate-200 transition-colors cursor-pointer"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              }
              required
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full font-bold mt-2"
              isLoading={isLoading}
            >
              Sign In as Owner
            </Button>
          </form>

          {/* Info Footer */}
          <div className="space-y-3 text-center text-[11px] text-slate-500">
            <p>Owner credentials created upon system registration.</p>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-semibold transition-colors"
            >
              <UserCheck className="h-3.5 w-3.5" />
              Back to Tenant Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
