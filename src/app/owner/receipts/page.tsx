'use client';

import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ReceiptPrintModal, type ReceiptData } from '@/components/ui/ReceiptPrintModal';
import { FileText, Search, Printer, CheckCircle2 } from 'lucide-react';
import { formatCurrency, formatMonth } from '@/lib/utils';

interface ReceiptItem {
  _id: string;
  receiptNumber: string;
  roomNumber: string;
  month: string;
  amount: number;
  paymentMethod: string;
  paymentDate: string;
  tenant?: { name: string; mobileNumber: string; aadhaarNumber?: string };
  property?: { name: string; address: string; propertyType: string };
}

export default function OwnerReceiptsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptData | null>(null);

  const { data: receipts = [], isLoading } = useQuery({
    queryKey: ['receipts'],
    queryFn: async () => {
      const res = await api.get('/receipts');
      return res.data.data;
    },
  });

  const filteredReceipts = receipts.filter((r: ReceiptItem) => {
    const term = searchQuery.toLowerCase();
    const tName = r.tenant?.name?.toLowerCase() || '';
    const rNum = r.receiptNumber?.toLowerCase() || '';
    const room = r.roomNumber?.toLowerCase() || '';
    return tName.includes(term) || rNum.includes(term) || room.includes(term);
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
          Receipts Repository
        </h1>
        <p className="mt-1 text-sm text-muted">
          Generated payment receipts for all completed rent collections.
        </p>
      </div>

      {/* Search Bar */}
      <Card className="p-4">
        <Input
          placeholder="Search by receipt number, tenant name, or room number..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          leftIcon={<Search className="h-4 w-4" />}
        />
      </Card>

      {/* Receipts Grid / List */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-40 rounded-2xl bg-glass shadow-glass" />
          ))}
        </div>
      ) : filteredReceipts.length === 0 ? (
        <Card className="py-12 text-center">
          <FileText className="mx-auto h-12 w-12 text-muted/50" />
          <h3 className="mt-3 text-lg font-bold text-ink">No Receipts Generated</h3>
          <p className="text-xs text-muted mt-1">Receipts are automatically issued when rent is marked as paid.</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredReceipts.map((r: ReceiptItem) => (
            <Card key={r._id} className="relative flex flex-col justify-between transition-all hover:border-indigo-300 dark:hover:border-indigo-700">
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-line pb-2.5">
                  <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
                    #{r.receiptNumber}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" /> {r.paymentMethod}
                  </span>
                </div>

                <div className="space-y-1">
                  <p className="font-bold text-ink text-base">{r.tenant?.name || 'N/A'}</p>
                  <p className="text-xs text-muted">
                    Room #{r.roomNumber} • {r.property?.name}
                  </p>
                  <p className="text-xs text-muted">
                    Month: <strong className="text-ink">{formatMonth(r.month)}</strong>
                  </p>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase text-muted">Paid Amount</p>
                  <p className="text-lg font-black text-ink">{formatCurrency(r.amount)}</p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Printer className="h-3.5 w-3.5" />}
                  onClick={() => setSelectedReceipt(r)}
                >
                  View / Print
                </Button>
              </div>
            </Card>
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
