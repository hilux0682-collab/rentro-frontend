'use client';

import React from 'react';
import { Modal } from './Modal';
import { Button } from './Button';
import { Printer, CheckCircle2, Building, User, Calendar, CreditCard } from 'lucide-react';
import { formatCurrency, formatDate, formatMonth } from '@/lib/utils';

export interface ReceiptData {
  _id: string;
  receiptNumber: string;
  month: string;
  amount: number;
  paymentMethod: string;
  paymentDate: string;
  roomNumber: string;
  tenant?: {
    name: string;
    mobileNumber: string;
    aadhaarNumber?: string;
  };
  property?: {
    name: string;
    address: string;
    propertyType: string;
  };
}

export interface ReceiptPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  receipt: ReceiptData | null;
}

export const ReceiptPrintModal: React.FC<ReceiptPrintModalProps> = ({
  isOpen,
  onClose,
  receipt,
}) => {
  if (!receipt) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Payment Receipt" maxWidth="lg">
      <div className="space-y-6">
        {/* Printable Area */}
        <div id="printable-receipt" className="rounded-xl border border-slate-200 bg-gradient-to-b from-slate-50 to-white p-6 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:to-slate-950">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-slate-200 pb-4 dark:border-slate-800 gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Building className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {receipt.property?.name || 'Property Management'}
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">{receipt.property?.address}</p>
            </div>
            <div className="text-left sm:text-right">
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" /> PAID RECEIPT
              </span>
              <p className="mt-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                #{receipt.receiptNumber}
              </p>
            </div>
          </div>

          {/* Body Info Grid */}
          <div className="my-6 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="rounded-lg bg-white p-3 border border-slate-100 dark:bg-slate-900 dark:border-slate-800 space-y-1.5">
              <div className="flex items-center gap-1.5 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                <User className="h-3.5 w-3.5" /> Tenant Details
              </div>
              <p className="font-bold text-slate-900 dark:text-white text-sm">
                {receipt.tenant?.name || 'N/A'}
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                Room No: <span className="font-semibold text-slate-900 dark:text-white">{receipt.roomNumber}</span>
              </p>
              <p className="text-slate-500">Mobile: {receipt.tenant?.mobileNumber}</p>
              {receipt.tenant?.aadhaarNumber && (
                <p className="text-slate-500">Aadhaar: XXXX-XXXX-{receipt.tenant.aadhaarNumber.slice(-4)}</p>
              )}
            </div>

            <div className="rounded-lg bg-white p-3 border border-slate-100 dark:bg-slate-900 dark:border-slate-800 space-y-1.5">
              <div className="flex items-center gap-1.5 text-slate-400 font-semibold uppercase tracking-wider text-[10px]">
                <Calendar className="h-3.5 w-3.5" /> Transaction Info
              </div>
              <p className="text-slate-600 dark:text-slate-300">
                Bill Period: <span className="font-bold text-slate-900 dark:text-white">{formatMonth(receipt.month)}</span>
              </p>
              <p className="text-slate-600 dark:text-slate-300">
                Payment Date: <span className="font-medium text-slate-900 dark:text-white">{formatDate(receipt.paymentDate)}</span>
              </p>
              <p className="flex items-center gap-1 text-slate-600 dark:text-slate-300">
                <CreditCard className="h-3.5 w-3.5 text-slate-400" />
                Mode: <span className="font-semibold text-indigo-600 dark:text-indigo-400">{receipt.paymentMethod}</span>
              </p>
            </div>
          </div>

          {/* Amount Paid Box */}
          <div className="rounded-xl bg-indigo-50/80 p-4 border border-indigo-100 dark:bg-indigo-950/40 dark:border-indigo-900/50 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Total Amount Paid
              </p>
              <p className="text-xs text-indigo-600/80 dark:text-indigo-400/80">Inclusive of Rent & Electricity Charges</p>
            </div>
            <p className="text-2xl font-black text-indigo-700 dark:text-indigo-300">
              {formatCurrency(receipt.amount)}
            </p>
          </div>

          {/* Footer Note */}
          <div className="mt-6 border-t border-dashed border-slate-200 pt-3 text-center text-[11px] text-slate-400">
            This is a computer-generated receipt and requires no physical signature.
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button variant="primary" leftIcon={<Printer className="h-4 w-4" />} onClick={handlePrint}>
            Print / Download
          </Button>
        </div>
      </div>
    </Modal>
  );
};
