'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { ReceiptPrintModal, type ReceiptData } from '@/components/ui/ReceiptPrintModal';
import { FileText, Printer, CheckCircle2, ChevronRight } from 'lucide-react';
import { formatCurrency, formatMonth } from '@/lib/utils';

export default function TenantReceiptsPage() {
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptData | null>(null);

  const { data: receipts = [], isLoading } = useQuery({
    queryKey: ['tenant-receipts'],
    queryFn: async () => {
      const res = await api.get('/receipts');
      return res.data.data;
    },
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black tracking-tight text-ink">Receipts</h1>
        <p className="mt-1 text-xs font-medium text-muted">Official receipts issued for your paid rents.</p>
      </div>

      {isLoading ? (
        <div className="space-y-3 animate-pulse">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-36 rounded-[24px] bg-glass shadow-glass" />
          ))}
        </div>
      ) : receipts.length === 0 ? (
        <div className="rounded-[24px] border border-line bg-glass px-6 py-12 text-center shadow-glass backdrop-blur-xl">
          <FileText className="mx-auto h-10 w-10 text-slate-300" />
          <h3 className="mt-3 text-base font-bold text-ink">No Receipts Available</h3>
          <p className="mt-1 text-xs text-muted">Receipts will be accessible once rent payments are confirmed.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {receipts.map((r: ReceiptData) => (
            <div
              key={r._id}
              className="rounded-[24px] border border-line bg-glass p-4 shadow-glass backdrop-blur-xl"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-mint text-brand">
                    <FileText className="h-4.5 w-4.5" />
                  </div>
                  <div className="leading-tight">
                    <p className="font-mono text-xs font-bold text-brand">#{r.receiptNumber}</p>
                    <p className="text-sm font-extrabold text-ink">{formatMonth(r.month)}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" /> Paid
                </span>
              </div>

              <div className="mt-3 flex items-end justify-between rounded-2xl border border-line bg-glass-soft px-4 py-3 backdrop-blur-md">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted">Amount Paid</p>
                  <p className="mt-0.5 text-xl font-black text-ink">{formatCurrency(r.amount)}</p>
                </div>
                <p className="pb-0.5 text-[11px] font-semibold text-muted">via {r.paymentMethod}</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedReceipt(r)}
                className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-line bg-glass-strong py-2.5 text-xs font-bold text-ink shadow-sm transition-colors hover:bg-white dark:hover:bg-white/15"
              >
                <Printer className="h-3.5 w-3.5 text-brand" /> View / Print <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Printable Receipt Modal */}
      <ReceiptPrintModal
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        receipt={selectedReceipt}
      />
    </div>
  );
}
