'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { TenantHeader } from '@/components/layout/TenantHeader';
import { TenantBottomNav } from '@/components/layout/TenantBottomNav';
import { Loader2 } from 'lucide-react';

export default function TenantLayout({ children }: { children: React.ReactNode }) {
  const { user, token, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (!token || !user || user.role !== 'tenant') {
        router.replace('/login');
      }
    }
  }, [user, token, isLoading, router]);

  if (isLoading || !user || user.role !== 'tenant') {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-surface">
        <Loader2 className="h-8 w-8 animate-spin text-brand" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface pb-10">
      <TenantHeader />
      <main className="mx-auto w-full max-w-md px-5 pt-5 pb-36">{children}</main>
      <TenantBottomNav />
    </div>
  );
}
