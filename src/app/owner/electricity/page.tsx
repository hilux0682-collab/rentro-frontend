'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { MonthPicker } from '@/components/ui/MonthPicker';
import { Zap, Plus, Calculator } from 'lucide-react';
import { formatCurrency, formatMonth } from '@/lib/utils';

interface TenantOption {
  _id: string;
  name: string;
  roomNumber: string;
  property?: { _id: string; name: string };
}

interface ElectricityReadingItem {
  _id: string;
  month: string;
  previousReading: number;
  currentReading: number;
  unitsConsumed: number;
  ratePerUnit: number;
  totalBill: number;
  tenant?: { _id: string; name: string; roomNumber: string };
  property?: { _id: string; name: string };
}

export default function OwnerElectricityPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [selectedTenantId, setSelectedTenantId] = useState('');
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [previousReading, setPreviousReading] = useState(100);
  const [currentReading, setCurrentReading] = useState(250);
  const [ratePerUnit, setRatePerUnit] = useState(8);
  const [errorMsg, setErrorMsg] = useState('');

  // Auto Calculations
  const unitsConsumed = Math.max(0, Number(currentReading) - Number(previousReading));
  const totalBill = Math.round(unitsConsumed * Number(ratePerUnit) * 100) / 100;

  // Fetch Tenants for dropdown
  const { data: tenants = [] } = useQuery<TenantOption[]>({
    queryKey: ['tenants'],
    queryFn: async () => {
      const res = await api.get('/tenants');
      return res.data.data;
    },
  });

  // Fetch Electricity Readings List
  const { data: readings = [], isLoading } = useQuery<ElectricityReadingItem[]>({
    queryKey: ['electricity-readings'],
    queryFn: async () => {
      const res = await api.get('/electricity');
      return res.data.data;
    },
  });

  const openAddModal = () => {
    if (tenants.length > 0) {
      setSelectedTenantId(tenants[0]._id);
    }
    setMonth(new Date().toISOString().slice(0, 7));
    setPreviousReading(100);
    setCurrentReading(250);
    setRatePerUnit(8);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  // Create / Update Reading Mutation
  const saveReadingMutation = useMutation({
    mutationFn: async () => {
      const tenant = tenants.find((t) => t._id === selectedTenantId);
      if (!tenant) throw new Error('Invalid tenant selection');

      const res = await api.post('/electricity', {
        tenant: selectedTenantId,
        property: tenant.property?._id || tenant.property,
        month,
        previousReading: Number(previousReading),
        currentReading: Number(currentReading),
        ratePerUnit: Number(ratePerUnit),
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['electricity-readings'] });
      setIsModalOpen(false);
    },
    onError: (error) => {
      const message = (error as AxiosError<{ message?: string }>).response?.data?.message;
      setErrorMsg(message || 'Failed to record meter reading');
    },
  });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (Number(currentReading) < Number(previousReading)) {
      setErrorMsg('Current reading cannot be lower than previous reading.');
      return;
    }
    saveReadingMutation.mutate();
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
            Electricity Meter Readings
          </h1>
          <p className="mt-1 text-sm text-muted">
            Record unit readings, compute consumption, and auto-calculate power bills.
          </p>
        </div>
        <Button variant="primary" leftIcon={<Plus className="h-4 w-4" />} onClick={openAddModal}>
          Record Meter Reading
        </Button>
      </div>

      {/* Electricity Readings Table */}
      {isLoading ? (
        <div className="space-y-3 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-glass shadow-glass" />
          ))}
        </div>
      ) : readings.length === 0 ? (
        <Card className="py-12 text-center">
          <Zap className="mx-auto h-12 w-12 text-amber-500/50" />
          <h3 className="mt-3 text-lg font-bold text-ink">No Meter Readings</h3>
          <p className="text-xs text-muted mt-1">Add electricity meter readings to auto-calculate monthly bills.</p>
          <Button variant="primary" className="mt-4" onClick={openAddModal}>
            Record First Reading
          </Button>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-glass shadow-glass backdrop-blur-xl">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line uppercase tracking-wider text-muted">
              <tr>
                <th className="py-3.5 px-4">Tenant & Property</th>
                <th className="py-3.5 px-4">Month</th>
                <th className="py-3.5 px-4">Prev Reading</th>
                <th className="py-3.5 px-4">Curr Reading</th>
                <th className="py-3.5 px-4">Units Consumed</th>
                <th className="py-3.5 px-4">Rate / Unit</th>
                <th className="py-3.5 px-4 text-right">Total Electricity Bill</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {readings.map((r: ElectricityReadingItem) => (
                <tr key={r._id} className="transition-colors hover:bg-glass-soft">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-ink text-sm">{r.tenant?.name || 'N/A'}</p>
                    <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                      Room #{r.tenant?.roomNumber} • {r.property?.name}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-ink">
                    {formatMonth(r.month)}
                  </td>
                  <td className="py-3.5 px-4 font-mono text-muted">{r.previousReading} units</td>
                  <td className="py-3.5 px-4 font-mono text-muted">{r.currentReading} units</td>
                  <td className="py-3.5 px-4 font-bold text-amber-600 dark:text-amber-400">
                    {r.unitsConsumed} units
                  </td>
                  <td className="py-3.5 px-4 text-muted">₹{r.ratePerUnit} / unit</td>
                  <td className="py-3.5 px-4 text-right font-black text-ink text-sm">
                    {formatCurrency(r.totalBill)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Record Reading Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Record Electricity Reading"
        description="Units and total bill will be calculated automatically."
      >
        <form onSubmit={handleSave} className="space-y-4">
          {errorMsg && (
            <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
              {errorMsg}
            </div>
          )}

          <Select
            label="Select Tenant"
            value={selectedTenantId}
            onChange={(e) => setSelectedTenantId(e.target.value)}
            options={tenants.map((t) => ({
              label: `${t.name} (Room #${t.roomNumber} - ${t.property?.name || 'Property'})`,
              value: t._id,
            }))}
          />

          <MonthPicker label="Month" value={month} onChange={setMonth} />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Previous Meter Reading"
              type="number"
              min={0}
              value={previousReading}
              onChange={(e) => setPreviousReading(parseFloat(e.target.value) || 0)}
              required
            />
            <Input
              label="Current Meter Reading"
              type="number"
              min={0}
              value={currentReading}
              onChange={(e) => setCurrentReading(parseFloat(e.target.value) || 0)}
              required
            />
          </div>

          <Input
            label="Rate Per Unit (₹)"
            type="number"
            min={0}
            step="0.5"
            value={ratePerUnit}
            onChange={(e) => setRatePerUnit(parseFloat(e.target.value) || 0)}
            required
          />

          {/* Real-time Computation Preview */}
          <div className="rounded-xl bg-gradient-to-r from-amber-50 to-orange-50 p-4 border border-amber-200/80 dark:from-amber-950/40 dark:to-orange-950/40 dark:border-amber-900/50 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
              <Calculator className="h-4 w-4" /> Live Calculation Breakdown
            </div>
            <div className="flex justify-between text-xs text-amber-900 dark:text-amber-200">
              <span>Units Consumed: <strong>{currentReading} - {previousReading} = {unitsConsumed} Units</strong></span>
              <span className="font-extrabold text-sm">{formatCurrency(totalBill)}</span>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={saveReadingMutation.isPending}>
              Save Reading & Calculation
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
