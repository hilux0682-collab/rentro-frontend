'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { OwnerSidebar } from '@/components/layout/OwnerSidebar';
import { OwnerHeader } from '@/components/layout/OwnerHeader';
import { Loader2 } from 'lucide-react';

export default function OwnerLayout({ children }: { children: React.ReactNode }) {
  const { user, token, isLoading } = useAuth();
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      if (!token || !user || user.role !== 'owner') {
        router.replace('/admin/login');
      }
    }
  }, [user, token, isLoading, router]);

  if (isLoading || !user || user.role !== 'owner') {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-surface">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div
      className="flex min-h-screen bg-surface"
      style={{
        backgroundImage:
          'radial-gradient(700px 480px at 6% 0%, rgba(99,102,241,0.09), transparent 60%), radial-gradient(600px 420px at 100% 100%, rgba(139,92,246,0.10), transparent 60%)',
      }}
    >
      <OwnerSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <div className="flex flex-1 flex-col overflow-x-hidden">
        <OwnerHeader onMenuToggle={() => setIsSidebarOpen(true)} />
        <main className="mx-auto w-full max-w-7xl flex-1 p-4 pb-12 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
