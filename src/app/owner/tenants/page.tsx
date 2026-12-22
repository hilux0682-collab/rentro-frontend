'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { api, getApiErrorMessage } from '@/lib/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge, type BadgeProps } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { DatePicker } from '@/components/ui/DatePicker';
import { Users, Plus, Edit, Trash2, Phone, Search, LogOut, Printer, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency, formatDate } from '@/lib/utils';

interface SettlementReceipt {
  receiptNumber: string;
  tenant: { _id: string; name: string; mobileNumber: string; roomNumber: string };
  property?: { _id: string; name: string; address?: string };
  moveOutDate: string;
  deposit: number;
  pendingRent: number;
  extraElectricity: number;
  damages: number;
  totalDeductions: number;
  finalBalance: number;
  settlementType: 'Refund' | 'Due' | 'Settled';
  remarks?: string;
  settledAt: string;
}

interface TenantItem {
  _id: string;
  name: string;
  mobileNumber: string;
  aadhaarNumber: string;
  roomNumber: string;
  monthlyRent: number;
  deposit: number;
  moveInDate: string;
  status: string;
  property?: { _id: string; name: string };
}

interface PropertyOption {
  _id: string;
  name: string;
}

export default function OwnerTenantsPage() {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTenant, setEditingTenant] = useState<TenantItem | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [settlingTenant, setSettlingTenant] = useState<TenantItem | null>(null);
  const [moveOutDate, setMoveOutDate] = useState(new Date().toISOString().slice(0, 10));
  const [extraElectricity, setExtraElectricity] = useState(0);
  const [damages, setDamages] = useState(0);
  const [settlementRemarks, setSettlementRemarks] = useState('');
  const [settlementReceipt, setSettlementReceipt] = useState<SettlementReceipt | null>(null);

  // Filters & Search
  const [selectedPropertyFilter, setSelectedPropertyFilter] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Form State
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [password, setPassword] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [property, setProperty] = useState('');
  const [roomNumber, setRoomNumber] = useState('');
  const [monthlyRent, setMonthlyRent] = useState(15000);
  const [deposit, setDeposit] = useState(30000);
  const [moveInDate, setMoveInDate] = useState(new Date().toISOString().slice(0, 10));
  const [status, setStatus] = useState('Active');
  const [errorMsg, setErrorMsg] = useState('');

  // Fetch Properties for Dropdown
  const { data: properties = [] } = useQuery<PropertyOption[]>({
    queryKey: ['properties'],
    queryFn: async () => {
      const res = await api.get('/properties');
      return res.data.data;
    },
  });

  // Fetch Tenants List
  const { data: tenants = [], isLoading } = useQuery<TenantItem[]>({
    queryKey: ['tenants', selectedPropertyFilter, selectedStatusFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedPropertyFilter) params.append('propertyId', selectedPropertyFilter);
      if (selectedStatusFilter) params.append('status', selectedStatusFilter);
      const res = await api.get(`/tenants?${params.toString()}`);
      return res.data.data;
    },
  });

  const openAddModal = () => {
    setEditingTenant(null);
    setName('');
    setMobileNumber('');
    setPassword('tenant123');
    setAadhaarNumber('');
    setProperty(properties[0]?._id || '');
    setRoomNumber('');
    setMonthlyRent(15000);
    setDeposit(30000);
    setMoveInDate(new Date().toISOString().slice(0, 10));
    setStatus('Active');
    setErrorMsg('');
    setIsModalOpen(true);
  };

  const openEditModal = (t: TenantItem) => {
    setEditingTenant(t);
    setName(t.name);
    setMobileNumber(t.mobileNumber);
    setPassword('');
    setAadhaarNumber(t.aadhaarNumber);
    setProperty(t.property?._id || '');
    setRoomNumber(t.roomNumber);
    setMonthlyRent(t.monthlyRent);
    setDeposit(t.deposit);
    setMoveInDate(new Date(t.moveInDate).toISOString().slice(0, 10));
    setStatus(t.status);
    setErrorMsg('');
    setIsModalOpen(true);
  };

  // Save Mutation
  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name,
        mobileNumber,
        password: editingTenant ? (password || undefined) : password,
        aadhaarNumber,
        property,
        roomNumber,
        monthlyRent: Number(monthlyRent),
        deposit: Number(deposit),
        moveInDate,
        status,
      };

      if (editingTenant) {
        const res = await api.put(`/tenants/${editingTenant._id}`, payload);
        return res.data;
      } else {
        const res = await api.post('/tenants', payload);
        return res.data;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenants'] });
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      setIsModalOpen(false);
    },
    onError: (error) => {
      const message = (error as AxiosError<{ message?: string }>).response?.data?.message;
      setErrorMsg(message || 'Failed to save tenant details');
    },
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await api.delete(`/tenants/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenants'] });
      queryClient.invalidateQueries({ queryKey: ['properties'] });
      setDeletingId(null);
    },
    onError: (error) => {
      const message = (error as AxiosError<{ message?: string }>).response?.data?.message;
      alert(message || 'Failed to delete tenant');
    },
  });

  // Fetch settlement preview when Move-Out modal is opened
  const { data: settlementPreview, isLoading: isPreviewLoading } = useQuery<{
    deposit: number;
    pendingRent: number;
  }>({
    queryKey: ['settlement-preview', settlingTenant?._id],
    queryFn: async () => {
      const res = await api.get(`/tenants/${settlingTenant?._id}/settlement-preview`);
      return res.data.data;
    },
    enabled: !!settlingTenant,
  });

  // Move-Out & Settle Mutation
  const moveOutMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post(`/tenants/${settlingTenant?._id}/move-out`, {
        moveOutDate,
        extraElectricity: Number(extraElectricity) || 0,
        damages: Number(damages) || 0,
        remarks: settlementRemarks,
      });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['tenants'] });
      queryClient.invalidateQueries({ queryKey: ['owner-dashboard'] });
      setSettlingTenant(null);
      setSettlementReceipt(data.data);
      toast.success('Tenant moved out & settlement receipt generated!');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to process move-out settlement.'));
    },
  });

  const openMoveOutModal = (t: TenantItem) => {
    setSettlingTenant(t);
    setMoveOutDate(new Date().toISOString().slice(0, 10));
    setExtraElectricity(0);
    setDamages(0);
    setSettlementRemarks('');
  };

  const previewDeposit = settlementPreview?.deposit ?? settlingTenant?.deposit ?? 0;
  const previewPendingRent = settlementPreview?.pendingRent ?? 0;
  const previewDeductions =
    previewPendingRent + (Number(extraElectricity) || 0) + (Number(damages) || 0);
  const previewFinalBalance = previewDeposit - previewDeductions;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name || !mobileNumber || (!editingTenant && !password) || !aadhaarNumber || !property || !roomNumber) {
      setErrorMsg('Please complete all required fields.');
      return;
    }
    saveMutation.mutate();
  };

  const filteredTenants = tenants.filter((t: TenantItem) => {
    const term = searchQuery.toLowerCase();
    return t.name.toLowerCase().includes(term) || t.mobileNumber.includes(term) || t.roomNumber.toLowerCase().includes(term);
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
            Tenant Directory & Accounts
          </h1>
          <p className="mt-1 text-sm text-muted">
            Manage tenant records, room assignments, rent terms, and mobile login accounts.
          </p>
        </div>
        <Button variant="primary" leftIcon={<Plus className="h-4 w-4" />} onClick={openAddModal}>
          Add New Tenant
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            placeholder="Search name, mobile, or room..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="h-4 w-4" />}
          />
          <Select
            value={selectedPropertyFilter}
            onChange={(e) => setSelectedPropertyFilter(e.target.value)}
            options={[
              { label: 'All Properties', value: '' },
              ...properties.map((p) => ({ label: p.name, value: p._id })),
            ]}
          />
          <Select
            value={selectedStatusFilter}
            onChange={(e) => setSelectedStatusFilter(e.target.value)}
            options={[
              { label: 'All Statuses', value: '' },
              { label: 'Active', value: 'Active' },
              { label: 'Inactive', value: 'Inactive' },
              { label: 'Moved Out', value: 'Moved Out' },
            ]}
          />
        </div>
      </Card>

      {/* Tenant Table / Cards List */}
      {isLoading ? (
        <div className="space-y-3 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 rounded-2xl bg-glass shadow-glass" />
          ))}
        </div>
      ) : filteredTenants.length === 0 ? (
        <Card className="py-12 text-center">
          <Users className="mx-auto h-12 w-12 text-muted/50" />
          <h3 className="mt-3 text-lg font-bold text-ink">No Tenants Found</h3>
          <p className="text-xs text-muted mt-1">Add a tenant to assign them a room and generate credentials.</p>
          <Button variant="primary" className="mt-4" onClick={openAddModal}>
            Add First Tenant
          </Button>
        </Card>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-line bg-glass shadow-glass backdrop-blur-xl">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-line uppercase tracking-wider text-muted">
              <tr>
                <th className="py-3.5 px-4">Tenant Name</th>
                <th className="py-3.5 px-4">Mobile & Login</th>
                <th className="py-3.5 px-4">Property & Room</th>
                <th className="py-3.5 px-4">Monthly Rent</th>
                <th className="py-3.5 px-4">Deposit</th>
                <th className="py-3.5 px-4">Move-in Date</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredTenants.map((t: TenantItem) => (
                <tr key={t._id} className="transition-colors hover:bg-glass-soft">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-ink text-sm">{t.name}</p>
                    <p className="text-[10px] text-muted">Aadhaar: {t.aadhaarNumber}</p>
                  </td>
                  <td className="py-3.5 px-4 font-mono">
                    <div className="flex items-center gap-1 text-muted">
                      <Phone className="h-3.5 w-3.5 text-indigo-500" />
                      {t.mobileNumber}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold text-ink">
                      {t.property?.name || 'Property'}
                    </p>
                    <p className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                      Room #{t.roomNumber}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 font-extrabold text-ink">
                    {formatCurrency(t.monthlyRent)}
                  </td>
                  <td className="py-3.5 px-4 text-muted">{formatCurrency(t.deposit)}</td>
                  <td className="py-3.5 px-4 text-muted">{formatDate(t.moveInDate)}</td>
                  <td className="py-3.5 px-4">
                    <Badge variant={t.status.toLowerCase() as BadgeProps['variant']}>{t.status}</Badge>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {t.status !== 'Moved Out' && (
                        <button
                          onClick={() => openMoveOutModal(t)}
                          title="Move-Out & Deposit Settlement"
                          className="rounded-lg p-1.5 text-muted hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-500/10"
                        >
                          <LogOut className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        onClick={() => openEditModal(t)}
                        className="rounded-lg p-1.5 text-muted hover:bg-glass-soft hover:text-indigo-600"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => setDeletingId(t._id)}
                        className="rounded-lg p-1.5 text-muted hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add / Edit Tenant Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTenant ? 'Edit Tenant Information' : 'Add New Tenant'}
        description="Creates tenant profile & generates login account using mobile number."
      >
        <form onSubmit={handleSave} className="space-y-4">
          {errorMsg && (
            <div className="rounded-xl bg-rose-50 p-3 text-xs text-rose-600 dark:bg-rose-950/40 dark:text-rose-400">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Full Name"
              placeholder="e.g. Rahul Sharma"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
            <Input
              label="Mobile Number (Login ID)"
              placeholder="e.g. 9876543210"
              value={mobileNumber}
              onChange={(e) => setMobileNumber(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label={editingTenant ? 'Password (Leave blank to keep current)' : 'Account Password'}
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required={!editingTenant}
            />
            <Input
              label="Aadhaar Number"
              placeholder="12-digit Aadhaar No"
              value={aadhaarNumber}
              onChange={(e) => setAadhaarNumber(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Assigned Property"
              value={property}
              onChange={(e) => setProperty(e.target.value)}
              options={properties.map((p) => ({ label: p.name, value: p._id }))}
            />
            <Input
              label="Room / Flat Number"
              placeholder="e.g. 101"
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Monthly Rent (₹)"
              type="number"
              min={0}
              value={monthlyRent}
              onChange={(e) => setMonthlyRent(parseFloat(e.target.value) || 0)}
              required
            />
            <Input
              label="Security Deposit (₹)"
              type="number"
              min={0}
              value={deposit}
              onChange={(e) => setDeposit(parseFloat(e.target.value) || 0)}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <DatePicker label="Move-In Date" value={moveInDate} onChange={setMoveInDate} />
            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              options={[
                { label: 'Active', value: 'Active' },
                { label: 'Inactive', value: 'Inactive' },
                { label: 'Moved Out', value: 'Moved Out' },
              ]}
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" isLoading={saveMutation.isPending}>
              {editingTenant ? 'Update Tenant' : 'Create Tenant Account'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Move-Out & Deposit Settlement Modal */}
      <Modal
        isOpen={!!settlingTenant}
        onClose={() => setSettlingTenant(null)}
        title="Move-Out & Deposit Settlement"
        description={
          settlingTenant
            ? `Calculate final settlement for ${settlingTenant.name} (Room #${settlingTenant.roomNumber}).`
            : undefined
        }
      >
        {settlingTenant && (
          <div className="space-y-4">
            <div className="space-y-1.5 rounded-xl border border-line bg-glass-soft p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-muted">Security Deposit</span>
                <span className="font-bold text-ink">{formatCurrency(previewDeposit)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Pending Rent (Auto-calculated)</span>
                <span className="font-bold text-rose-600 dark:text-rose-400">
                  {isPreviewLoading ? 'Calculating...' : `- ${formatCurrency(previewPendingRent)}`}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Extra Electricity (₹)"
                type="number"
                min={0}
                value={extraElectricity}
                onChange={(e) => setExtraElectricity(parseFloat(e.target.value) || 0)}
              />
              <Input
                label="Damages / Cleaning (₹)"
                type="number"
                min={0}
                value={damages}
                onChange={(e) => setDamages(parseFloat(e.target.value) || 0)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <DatePicker label="Move-Out Date" value={moveOutDate} onChange={setMoveOutDate} />
              <Input
                label="Remarks (Optional)"
                placeholder="e.g. Keys returned"
                value={settlementRemarks}
                onChange={(e) => setSettlementRemarks(e.target.value)}
              />
            </div>

            <div
              className={`rounded-xl border p-4 text-center ${
                previewFinalBalance >= 0
                  ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/50 dark:bg-emerald-950/30'
                  : 'border-rose-200 bg-rose-50/70 dark:border-rose-900/50 dark:bg-rose-950/30'
              }`}
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                {previewFinalBalance > 0
                  ? 'Final Refund to Tenant'
                  : previewFinalBalance < 0
                  ? 'Final Due from Tenant'
                  : 'Fully Settled'}
              </p>
              <p
                className={`mt-1 text-2xl font-black ${
                  previewFinalBalance >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {formatCurrency(Math.abs(previewFinalBalance))}
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button variant="secondary" onClick={() => setSettlingTenant(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                isLoading={moveOutMutation.isPending}
                onClick={() => moveOutMutation.mutate()}
              >
                Confirm Move-Out & Generate Receipt
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Settlement Receipt Modal */}
      <Modal
        isOpen={!!settlementReceipt}
        onClose={() => setSettlementReceipt(null)}
        title="Final Settlement Receipt"
        description="Save or print this receipt for move-out records."
      >
        {settlementReceipt && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-line bg-glass-soft p-4 space-y-2">
              <div className="flex items-center justify-between border-b border-line pb-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  <span className="font-black text-ink text-sm">Rentro Settlement</span>
                </div>
                <span className="font-mono text-[11px] font-bold text-indigo-600">
                  {settlementReceipt.receiptNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Tenant</span>
                <span className="font-bold text-ink">{settlementReceipt.tenant.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Property / Room</span>
                <span className="font-semibold text-ink">
                  {settlementReceipt.property?.name || 'Property'} · Room #{settlementReceipt.tenant.roomNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Move-Out Date</span>
                <span className="font-semibold text-ink">{formatDate(settlementReceipt.moveOutDate)}</span>
              </div>
              <div className="border-t border-dashed border-line pt-2 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-muted">Security Deposit</span>
                  <span className="font-bold text-ink">{formatCurrency(settlementReceipt.deposit)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Pending Rent</span>
                  <span className="font-semibold text-rose-500">- {formatCurrency(settlementReceipt.pendingRent)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Extra Electricity</span>
                  <span className="font-semibold text-rose-500">- {formatCurrency(settlementReceipt.extraElectricity)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Damages / Cleaning</span>
                  <span className="font-semibold text-rose-500">- {formatCurrency(settlementReceipt.damages)}</span>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-line pt-2 text-sm font-black">
                <span className="text-ink">
                  {settlementReceipt.settlementType === 'Refund'
                    ? 'Refund Amount'
                    : settlementReceipt.settlementType === 'Due'
                    ? 'Balance Due'
                    : 'Final Balance'}
                </span>
                <span
                  className={
                    settlementReceipt.finalBalance >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }
                >
                  {formatCurrency(Math.abs(settlementReceipt.finalBalance))}
                </span>
              </div>
              {settlementReceipt.remarks && (
                <p className="pt-1 text-[11px] text-muted">Note: {settlementReceipt.remarks}</p>
              )}
            </div>

            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setSettlementReceipt(null)}>
                Close
              </Button>
              <Button
                variant="primary"
                leftIcon={<Printer className="h-4 w-4" />}
                onClick={() => window.print()}
              >
                Print Receipt
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deletingId}
        onClose={() => setDeletingId(null)}
        title="Delete Tenant Account"
        description="Deleting this tenant will also remove their user login credentials and associated access."
      >
        <div className="space-y-4">
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setDeletingId(null)}>
              Cancel
            </Button>
            <Button
              variant="danger"
              isLoading={deleteMutation.isPending}
              onClick={() => deletingId && deleteMutation.mutate(deletingId)}
            >
              Confirm Delete
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
