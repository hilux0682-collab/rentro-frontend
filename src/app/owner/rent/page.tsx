'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { api } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge, type BadgeProps } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { MonthPicker } from '@/components/ui/MonthPicker';
import { DatePicker } from '@/components/ui/DatePicker';
import { ReceiptPrintModal, type ReceiptData } from '@/components/ui/ReceiptPrintModal';
import { CreditCard, Plus, CheckCircle2, Search, FileText, Zap, X, Trash2, TrendingUp, CalendarDays, Wallet } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency, formatMonth } from '@/lib/utils';

interface RentEntry {
  _id: string;
  month: string;
  rentAmount: number;
  electricityBill: number;
  totalAmount: number;
  paidAmount?: number;
  status: 'Paid' | 'Pending' | 'Partial';
  paymentMethod?: string;
  tenant?: { _id: string; name: string; roomNumber: string };
  property?: { _id: string; name: string };
}

interface TenantItem {
  _id: string;
  name: string;
  roomNumber: string;
  monthlyRent: number;
  property?: { _id: string; name: string };
}

interface ElectricityReading {
  _id: string;
  month: string;
  totalBill: number;
  tenant?: { _id: string };
}

export default function OwnerRentPage() {
  const queryClient = useQueryClient();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [updatingEntry, setUpdatingEntry] = useState<RentEntry | null>(null);
  const [deletingEntry, setDeletingEntry] = useState<RentEntry | null>(null);
  const [selectedReceipt, setSelectedReceipt] = useState<ReceiptData | null>(null);

  // Filters
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [monthFilter, setMonthFilter] = useState(new Date().toISOString().slice(0, 7));

  // Form State for New Rent Entry
  const [selectedTenantId, setSelectedTenantId] = useState('');
  const [entryMonth, setEntryMonth] = useState(new Date().toISOString().slice(0, 7));
  const [rentAmount, setRentAmount] = useState(15000);
  const [electricityBill, setElectricityBill] = useState(0);
  const [dueDate, setDueDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 5).toISOString().slice(0, 10));
  const [status, setStatus] = useState('Pending');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch Tenants only when the Create Bill modal is opened
  const { data: tenants = [] } = useQuery<TenantItem[]>({
    queryKey: ['tenants'],
    queryFn: async () => {
      const res = await api.get('/tenants');
      return res.data.data;
    },
    enabled: isAddModalOpen,
  });

  // Fetch Rent Entries
  const { data: rentEntries = [], isLoading } = useQuery({
    queryKey: ['rent-entries', statusFilter, monthFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter) params.append('status', statusFilter);
      if (monthFilter) params.append('month', monthFilter);
      const res = await api.get(`/rent?${params.toString()}`);
      return res.data.data;
    },
  });

  // Fetch all rent entries for collection summary (all-time & month-wise)
  const { data: allRentEntries = [] } = useQuery<RentEntry[]>({
    queryKey: ['rent-entries-all'],
    queryFn: async () => {
      const res = await api.get('/rent');
      return res.data.data;
    },
  });

  // Delete Rent Entry Mutation
  const deleteRentMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/rent/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rent-entries'] });
      queryClient.invalidateQueries({ queryKey: ['rent-entries-all'] });
      queryClient.invalidateQueries({ queryKey: ['owner-dashboard'] });
      setDeletingEntry(null);
      toast.success('Rent entry deleted successfully.');
    },
    onError: () => {
      toast.error('Failed to delete rent entry.');
    },
  });

  // Compute collection totals
  const getCollectedAmount = (entry: RentEntry) => {
    if (entry.status === 'Paid') return entry.paidAmount || entry.totalAmount;
    if (entry.status === 'Partial') return entry.paidAmount || 0;
    return 0;
  };

  const totalCollectedAllTime = allRentEntries.reduce((sum, e) => sum + getCollectedAmount(e), 0);
  const selectedMonthEntries = monthFilter
    ? allRentEntries.filter((e) => e.month === monthFilter)
    : allRentEntries;
  const selectedMonthCollected = selectedMonthEntries.reduce((sum, e) => sum + getCollectedAmount(e), 0);
  const selectedMonthPending = selectedMonthEntries.reduce(
    (sum, e) => sum + Math.max(0, e.totalAmount - getCollectedAmount(e)),
    0
  );

  // Month-wise breakdown (latest 6 months)
  const monthWiseMap = allRentEntries.reduce<Record<string, { collected: number; pending: number }>>((acc, entry) => {
    if (!acc[entry.month]) acc[entry.month] = { collected: 0, pending: 0 };
    const collected = getCollectedAmount(entry);
    acc[entry.month].collected += collected;
    acc[entry.month].pending += Math.max(0, entry.totalAmount - collected);
    return acc;
  }, {});
  const monthWiseSummary = Object.entries(monthWiseMap)
    .sort(([a], [b]) => b.localeCompare(a))
    .slice(0, 6);

  // Fetch Electricity Readings only when the Create Bill modal is opened
  const { data: electricityReadings = [] } = useQuery<ElectricityReading[]>({
    queryKey: ['electricity-readings'],
    queryFn: async () => {
      const res = await api.get('/electricity');
      return res.data.data;
    },
    enabled: isAddModalOpen,
  });

  // Source of the autofilled electricity amount (for the info note)
  const [autofillSource, setAutofillSource] = useState<ElectricityReading | null>(null);

  // Auto-select first tenant once tenants finish loading after modal opens
  useEffect(() => {
    if (isAddModalOpen && !selectedTenantId && tenants.length > 0) {
      const firstTenant = tenants[0];
      setSelectedTenantId(firstTenant._id);
      setRentAmount(firstTenant.monthlyRent);
      applyElectricityAutofill(firstTenant._id, entryMonth);
    }
  }, [isAddModalOpen, selectedTenantId, tenants, entryMonth]);

  // Autofill the electricity bill whenever a meter reading exists for tenant + month
  const applyElectricityAutofill = (tenantId: string, month: string) => {
    if (!tenantId || !month) {
      setAutofillSource(null);
      return;
    }
    const reading = electricityReadings.find(
      (r) => r.tenant?._id === tenantId && r.month === month
    );
    if (reading) {
      setElectricityBill(Number(reading.totalBill) || 0);
      setAutofillSource(reading);
    } else {
      setAutofillSource(null);
      setElectricityBill(0);
    }
  };

  // Auto-fill tenant rent amount when selecting tenant in form
  const handleTenantSelect = (tenantId: string) => {
    setSelectedTenantId(tenantId);
    const t = tenants.find((item) => item._id === tenantId);
    if (t) {
      setRentAmount(t.monthlyRent);
    }
    applyElectricityAutofill(tenantId, entryMonth);
  };

  const handleMonthChange = (month: string) => {
    setEntryMonth(month);
    applyElectricityAutofill(selectedTenantId, month);
  };

  const openCreateModal = () => {
    const month = new Date().toISOString().slice(0, 7);
    const firstTenant = tenants[0];
    if (firstTenant) {
      setSelectedTenantId(firstTenant._id);
      setRentAmount(firstTenant.monthlyRent);
      applyElectricityAutofill(firstTenant._id, month);
    } else {
      setSelectedTenantId('');
      setRentAmount(15000);
      setElectricityBill(0);
      setAutofillSource(null);
    }
    setEntryMonth(month);
    setStatus('Pending');
    setPaymentMethod('UPI');
    setErrorMsg('');
    setIsAddModalOpen(true);
  };

  // Create Rent Entry Mutation
  const createRentMutation = useMutation({
    mutationFn: async () => {
      const tenant = tenants.find((t) => t._id === selectedTenantId);
      if (!tenant) throw new Error('Selected tenant is invalid');

      const res = await api.post('/rent', {
        tenant: selectedTenantId,
        property: tenant.property?._id || tenant.property,
        month: entryMonth,
        rentAmount: Number(rentAmount),
        electricityBill: Number(electricityBill),
        dueDate,
        status,
        paymentMethod,
        paidAmount: status === 'Paid' ? Number(rentAmount) + Number(electricityBill) : 0,
        paymentDate: status === 'Paid' ? new Date() : undefined,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rent-entries'] });
      queryClient.invalidateQueries({ queryKey: ['rent-entries-all'] });
      queryClient.invalidateQueries({ queryKey: ['owner-dashboard'] });
      setIsAddModalOpen(false);
    },
    onError: (error) => {
      const message = (error as AxiosError<{ message?: string }>).response?.data?.message;
      setErrorMsg(message || 'Failed to create rent entry');
    },
  });

  // Update Status Mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, newStatus, method }: { id: string; newStatus: string; method?: string }) => {
      const res = await api.put(`/rent/${id}/status`, {
        status: newStatus,
        paymentMethod: method,
        paymentDate: newStatus === 'Paid' ? new Date() : undefined,
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['rent-entries'] });
      queryClient.invalidateQueries({ queryKey: ['rent-entries-all'] });
      queryClient.invalidateQueries({ queryKey: ['owner-dashboard'] });
      setUpdatingEntry(null);
    },
  });

  // View Receipt handler
  const handleViewReceipt = async (rentEntryId: string) => {
    try {
      const res = await api.post('/receipts/generate', { rentEntryId });
      if (res.data.success) {
        setSelectedReceipt(res.data.data);
      }
    } catch {
      alert('Failed to load receipt');
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!selectedTenantId || !entryMonth || rentAmount === undefined || !dueDate) {
      setErrorMsg('Please complete all required fields.');
      return;
    }
    createRentMutation.mutate();
  };

  const filteredEntries = rentEntries.filter((entry: RentEntry) => {
    const term = searchQuery.toLowerCase();
    const tenantName = entry.tenant?.name?.toLowerCase() || '';
    const roomNo = entry.tenant?.roomNumber?.toLowerCase() || '';
    return tenantName.includes(term) || roomNo.includes(term);
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
            Rent Collection & Invoicing
          </h1>
          <p className="mt-1 text-sm text-muted">
            Generate monthly bills, record payments, and issue payment receipts.
          </p>
        </div>
        <Button variant="primary" leftIcon={<Plus className="h-4 w-4" />} onClick={openCreateModal}>
          Create Monthly Bill
        </Button>
      </div>

      {/* Collection Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">Total Collected (All Time)</p>
              <p className="mt-1 text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {formatCurrency(totalCollectedAllTime)}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                {monthFilter ? formatMonth(monthFilter) : 'Selected Month'} Collected
              </p>
              <p className="mt-1 text-2xl font-black text-indigo-600 dark:text-indigo-400">
                {formatCurrency(selectedMonthCollected)}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                {monthFilter ? formatMonth(monthFilter) : 'Selected Month'} Pending
              </p>
              <p className="mt-1 text-2xl font-black text-rose-600 dark:text-rose-400">
                {formatCurrency(selectedMonthPending)}
              </p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
              <CalendarDays className="h-5 w-5" />
            </div>
          </div>
        </Card>
      </div>

      {/* Month-wise Breakdown */}
      {monthWiseSummary.length > 0 && (
        <Card className="p-4">
          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-muted">Month-wise Collection</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {monthWiseSummary.map(([month, data]) => (
              <button
                key={month}
                type="button"
                onClick={() => setMonthFilter(month)}
                className={`rounded-xl border p-3 text-left transition-colors ${
                  monthFilter === month
                    ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40'
                    : 'border-line bg-glass-soft hover:bg-glass'
                }`}
              >
                <p className="text-[11px] font-bold text-ink">{formatMonth(month)}</p>
                <p className="mt-1 text-xs font-black text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(data.collected)}
                </p>
                {data.pending > 0 && (
                  <p className="text-[10px] font-semibold text-rose-500">
                    Due: {formatCurrency(data.pending)}
                  </p>
                )}
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            placeholder="Search tenant or room..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
          <MonthPicker value={monthFilter} onChange={setMonthFilter} />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={[
              { label: 'All Statuses', value: '' },
              { label: 'Paid', value: 'Paid' },
              { label: 'Pending', value: 'Pending' },
              { label: 'Partial', value: 'Partial' },
            ]}
          />
        </div>
      </Card>

      {/* Rent Entries Table */}
      {isLoading ? (
        <div className="space-y-3 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-glass shadow-glass" />
          ))}
        </div>
      ) : filteredEntries.length === 0 ? (
        <Card className="py-12 text-center">
          <CreditCard className="mx-auto h-12 w-12 text-muted/50" />
          <h3 className="mt-3 text-lg font-bold text-ink">No Rent Entries Found</h3>
          <p className="text-xs text-muted mt-1">Create monthly rent entries for your active tenants.</p>
          <Button variant="primary" className="mt-4" onClick={openCreateModal}>
            Create Rent Entry
          </Button>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-glass shadow-glass backdrop-blur-xl">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line uppercase tracking-wider text-muted">
              <tr>
                <th className="py-3.5 px-4">Tenant & Room</th>
                <th className="py-3.5 px-4">Month</th>
                <th className="py-3.5 px-4">Rent</th>
                <th className="py-3.5 px-4">Electricity</th>
                <th className="py-3.5 px-4">Total Amount</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Payment Method</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredEntries.map((entry: RentEntry) => (
                <tr key={entry._id} className="transition-colors hover:bg-glass-soft">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-ink text-sm">{entry.tenant?.name || 'N/A'}</p>
                    <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                      Room #{entry.tenant?.roomNumber} • {entry.property?.name}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-ink">
                    {formatMonth(entry.month)}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-ink">
                    {formatCurrency(entry.rentAmount)}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-amber-600 dark:text-amber-400">
                    {formatCurrency(entry.electricityBill)}
                  </td>
                  <td className="py-3.5 px-4 font-black text-ink text-sm">
                    {formatCurrency(entry.totalAmount)}
                  </td>
                  <td className="py-3.5 px-4">
                    <Badge variant={entry.status.toLowerCase() as BadgeProps['variant']}>{entry.status}</Badge>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-muted">{entry.paymentMethod || '—'}</td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {entry.status === 'Paid' ? (
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<FileText className="h-3.5 w-3.5 text-indigo-600" />}
                          onClick={() => handleViewReceipt(entry._id)}
                        >
                          Receipt
                        </Button>
                      ) : (
                        <Button
                          variant="success"
                          size="sm"
                          leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                          onClick={() => setUpdatingEntry(entry)}
                        >
                          Mark Paid
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        aria-label="Delete rent entry"
                        onClick={() => setDeletingEntry(entry)}
                        className="text-rose-500 hover:border-rose-300 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Create Rent Entry Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Create Monthly Rent Entry"
        description="Generates rent & electricity bill entry for the selected month."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {errorMsg && (
            <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
              {errorMsg}
            </div>
          )}

          <Select
            label="Select Tenant"
            value={selectedTenantId}
            onChange={(e) => handleTenantSelect(e.target.value)}
            options={tenants.map((t) => ({
              label: `${t.name} (Room #${t.roomNumber} - ${t.property?.name || 'Property'})`,
              value: t._id,
            }))}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <MonthPicker label="Billing Month" value={entryMonth} onChange={handleMonthChange} />
            <DatePicker label="Due Date" value={dueDate} onChange={setDueDate} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Rent Amount (₹)"
              type="number"
              min={0}
              value={rentAmount}
              onChange={(e) => setRentAmount(parseFloat(e.target.value) || 0)}
              required
            />
            <Input
              label="Electricity Bill (₹)"
              type="number"
              min={0}
              value={electricityBill}
              onChange={(e) => setElectricityBill(parseFloat(e.target.value) || 0)}
            />
          </div>

          {autofillSource && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
              <Zap className="h-3.5 w-3.5 shrink-0" />
              <span className="flex-1">
                Auto-filled from meter reading · {formatMonth(autofillSource.month)} ·{' '}
                {formatCurrency(autofillSource.totalBill)}
              </span>
              <button
                type="button"
                aria-label="Clear autofilled amount"
                onClick={() => {
                  setElectricityBill(0);
                  setAutofillSource(null);
                }}
                className="rounded-full p-1 text-emerald-500 transition-colors hover:bg-emerald-100 dark:hover:bg-emerald-900/40"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <div className="flex items-center justify-between rounded-xl bg-indigo-50 p-3 text-xs font-bold text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300">
            <span>Total Payable Amount:</span>
            <span className="text-base font-black">{formatCurrency(Number(rentAmount) + Number(electricityBill))}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Payment Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              options={[
                { label: 'Pending', value: 'Pending' },
                { label: 'Paid', value: 'Paid' },
                { label: 'Partial', value: 'Partial' },
              ]}
            />
            <Select
              label="Payment Method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              options={[
                { label: 'UPI', value: 'UPI' },
                { label: 'Bank Transfer', value: 'Bank Transfer' },
                { label: 'Cash', value: 'Cash' },
                { label: 'Cheque', value: 'Cheque' },
                { label: 'Card', value: 'Card' },
              ]}
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button variant="secondary" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={createRentMutation.isPending}>
              Generate Bill Entry
            </Button>
          </div>
        </form>
      </Modal>

      {/* Quick Mark Paid Modal */}
      <Modal
        isOpen={!!updatingEntry}
        onClose={() => setUpdatingEntry(null)}
        title="Mark Rent Entry as Paid"
        description="Select payment mode to confirm receipt generation."
      >
        {updatingEntry && (
          <div className="space-y-4">
            <div className="space-y-1 rounded-xl border border-line bg-glass-soft p-4 text-xs">
              <p className="text-muted">Tenant: <span className="font-bold text-ink">{updatingEntry.tenant?.name}</span></p>
              <p className="text-muted">Room: <span className="font-semibold text-indigo-600">#{updatingEntry.tenant?.roomNumber}</span></p>
              <p className="text-muted">Total Due: <span className="font-black text-emerald-600 text-sm">{formatCurrency(updatingEntry.totalAmount)}</span></p>
            </div>

            <Select
              label="Payment Mode"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              options={[
                { label: 'UPI', value: 'UPI' },
                { label: 'Bank Transfer', value: 'Bank Transfer' },
                { label: 'Cash', value: 'Cash' },
                { label: 'Cheque', value: 'Cheque' },
                { label: 'Card', value: 'Card' },
              ]}
            />

            <div className="flex justify-end gap-3 pt-3">
              <Button variant="secondary" onClick={() => setUpdatingEntry(null)}>
                Cancel
              </Button>
              <Button
                variant="success"
                isLoading={updateStatusMutation.isPending}
                onClick={() =>
                  updateStatusMutation.mutate({
                    id: updatingEntry._id,
                    newStatus: 'Paid',
                    method: paymentMethod,
                  })
                }
              >
                Confirm Payment & Issue Receipt
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deletingEntry}
        onClose={() => setDeletingEntry(null)}
        title="Delete Rent Entry"
        description="This action cannot be undone. Any linked receipt will also be removed."
      >
        {deletingEntry && (
          <div className="space-y-4">
            <div className="space-y-1 rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-xs dark:border-rose-900/60 dark:bg-rose-950/30">
              <p className="text-muted">
                Tenant: <span className="font-bold text-ink">{deletingEntry.tenant?.name || 'N/A'}</span>
              </p>
              <p className="text-muted">
                Month: <span className="font-semibold text-ink">{formatMonth(deletingEntry.month)}</span>
              </p>
              <p className="text-muted">
                Amount: <span className="font-black text-rose-600 dark:text-rose-400">{formatCurrency(deletingEntry.totalAmount)}</span>
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setDeletingEntry(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                isLoading={deleteRentMutation.isPending}
                onClick={() => deleteRentMutation.mutate(deletingEntry._id)}
              >
                Delete Entry
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Receipt Modal */}
      <ReceiptPrintModal
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        receipt={selectedReceipt}
      />
    </div>
  );
}
