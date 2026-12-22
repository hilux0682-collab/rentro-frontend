'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, getApiErrorMessage } from '@/lib/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Badge, type BadgeProps } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Select } from '@/components/ui/Select';
import { Input } from '@/components/ui/Input';
import {
  Building2,
  Users,
  DoorClosed,
  DoorOpen,
  AlertTriangle,
  TrendingUp,
  CheckCircle2,
  Phone,
  Search,
  MessageCircle,
  Bell,
  Plus,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency, formatDate, formatMonth } from '@/lib/utils';

interface ReminderTemplate {
  id: string;
  name: string;
  title: string;
  body: string;
  isDefault?: boolean;
}

const DEFAULT_TEMPLATES: ReminderTemplate[] = [
  {
    id: 'friendly-en',
    name: 'Friendly (EN)',
    title: 'Rent Payment Reminder',
    body: 'Hi {name}, this is a friendly reminder from Rentro that your rent for {month} of {amount} is pending (Due: {dueDate}). Please pay at your earliest convenience. Thank you!',
    isDefault: true,
  },
  {
    id: 'friendly-gu',
    name: 'Friendly (ગુજ)',
    title: 'ભાડા ચુકવણી રીમાઇન્ડર',
    body: 'નમસ્તે {name}, Rentro તરફથી રીમાઇન્ડર છે કે {month} મહિનાનું તમારું {amount} ભાડું બાકી છે (છેલ્લી તારીખ: {dueDate}). કૃપા કરીને સમયસર ચુકવણી કરો. આભાર!',
    isDefault: true,
  },
  {
    id: 'urgent-en',
    name: 'Urgent / Final (EN)',
    title: 'Final Rent Reminder',
    body: 'Hi {name}, urgent reminder: your rent payment of {amount} for {month} is pending (Due: {dueDate}). Please complete the payment today to avoid late charges.',
    isDefault: true,
  },
  {
    id: 'urgent-gu',
    name: 'Urgent / Last Day (ગુજ)',
    title: 'તાત્કાલિક ભાડા રીમાઇન્ડર',
    body: 'નમસ્તે {name}, {month} મહિનાનું તમારું {amount} ભાડું આજે ભરવાનું બાકી છે (છેલ્લી તારીખ: {dueDate}). કૃપા કરીને આજે જ ચુકવણી કરો.',
    isDefault: true,
  },
];

const fillTemplate = (text: string, entry: PendingEntry) => {
  const dueAmount = entry.totalAmount - (entry.paidAmount || 0);
  return text
    .replaceAll('{name}', entry.tenant?.name || 'Tenant')
    .replaceAll('{amount}', formatCurrency(dueAmount))
    .replaceAll('{month}', formatMonth(entry.month))
    .replaceAll('{dueDate}', formatDate(entry.dueDate));
};

interface PendingEntry {
  _id: string;
  month: string;
  totalAmount: number;
  paidAmount?: number;
  status: string;
  dueDate: string;
  tenant?: { _id: string; name: string; mobileNumber: string; roomNumber: string };
  property?: { _id: string; name: string };
}

export default function OwnerDashboardPage() {
  const queryClient = useQueryClient();
  const [selectedPendingEntry, setSelectedPendingEntry] = useState<PendingEntry | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Bank Transfer' | 'Cash' | 'Cheque' | 'Card'>('UPI');
  const [searchQuery, setSearchQuery] = useState('');
  const [customTemplates, setCustomTemplates] = useState<ReminderTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('friendly-en');
  const [isTemplateModalOpen, setIsTemplateModalOpen] = useState(false);
  const [newTplName, setNewTplName] = useState('');
  const [newTplTitle, setNewTplTitle] = useState('');
  const [newTplBody, setNewTplBody] = useState('');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('rentro_custom_templates');
      if (saved) setCustomTemplates(JSON.parse(saved));
      const savedId = localStorage.getItem('rentro_selected_template_id');
      if (savedId) setSelectedTemplateId(savedId);
    } catch {
      // ignore storage errors
    }
  }, []);

  const allTemplates = [...DEFAULT_TEMPLATES, ...customTemplates];
  const activeTemplate =
    allTemplates.find((t) => t.id === selectedTemplateId) || DEFAULT_TEMPLATES[0];

  const handleSelectTemplate = (id: string) => {
    setSelectedTemplateId(id);
    try {
      localStorage.setItem('rentro_selected_template_id', id);
    } catch {
      // ignore
    }
  };

  const handleAddTemplate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTplName.trim() || !newTplBody.trim()) {
      toast.error('Please enter template name and message.');
      return;
    }
    const created: ReminderTemplate = {
      id: `custom-${Date.now()}`,
      name: newTplName.trim(),
      title: newTplTitle.trim() || 'Rentro Reminder',
      body: newTplBody.trim(),
    };
    const next = [...customTemplates, created];
    setCustomTemplates(next);
    setSelectedTemplateId(created.id);
    try {
      localStorage.setItem('rentro_custom_templates', JSON.stringify(next));
      localStorage.setItem('rentro_selected_template_id', created.id);
    } catch {
      // ignore
    }
    setNewTplName('');
    setNewTplTitle('');
    setNewTplBody('');
    setIsTemplateModalOpen(false);
    toast.success('Custom template saved & selected!');
  };

  const handleDeleteTemplate = (id: string) => {
    const next = customTemplates.filter((t) => t.id !== id);
    setCustomTemplates(next);
    if (selectedTemplateId === id) {
      handleSelectTemplate('friendly-en');
    }
    try {
      localStorage.setItem('rentro_custom_templates', JSON.stringify(next));
    } catch {
      // ignore
    }
    toast.success('Template deleted.');
  };

  // Fetch Dashboard Stats
  const { data: statsData, isLoading } = useQuery({
    queryKey: ['owner-dashboard'],
    queryFn: async () => {
      const res = await api.get('/dashboard/owner');
      return res.data.data;
    },
  });

  // Mark as Paid Mutation
  const markAsPaidMutation = useMutation({
    mutationFn: async ({ id, method }: { id: string; method: string }) => {
      const res = await api.put(`/rent/${id}/status`, {
        status: 'Paid',
        paymentMethod: method,
        paymentDate: new Date(),
      });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owner-dashboard'] });
      setSelectedPendingEntry(null);
      toast.success('Payment marked as paid & receipt generated!');
    },
    onError: () => {
      toast.error('Failed to update payment status. Please try again.');
    },
  });

  // Send Push Reminder Mutation
  const pushReminderMutation = useMutation({
    mutationFn: async (entry: PendingEntry) => {
      const res = await api.post(`/notifications/remind/${entry._id}`, {
        customTitle: fillTemplate(activeTemplate.title, entry),
        customBody: fillTemplate(activeTemplate.body, entry),
      });
      return res.data;
    },
    onSuccess: (data) => {
      toast.success(data?.message || 'Push notification sent!');
    },
    onError: (error) => {
      toast.error(getApiErrorMessage(error, 'Failed to send push notification.'));
    },
  });

  const handleWhatsAppReminder = (entry: PendingEntry) => {
    const mobile = entry.tenant?.mobileNumber;
    if (!mobile) {
      toast.error('Tenant mobile number not found.');
      return;
    }
    const cleanPhone = mobile.replace(/\D/g, '');
    const phone = cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone;
    const message = fillTemplate(activeTemplate.body, entry);
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 rounded-lg bg-glass shadow-glass" />
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-glass shadow-glass" />
          ))}
        </div>
      </div>
    );
  }

  const stats = statsData || {
    totalProperties: 0,
    totalTenants: 0,
    occupiedRooms: 0,
    vacantRooms: 0,
    pendingRent: 0,
    thisMonthCollection: 0,
    pendingTenants: [],
  };

  const statCards = [
    {
      title: 'Total Properties',
      value: stats.totalProperties,
      icon: Building2,
      color: 'from-blue-500 to-indigo-600',
      textColor: 'text-blue-600 dark:text-blue-400',
      bgColor: 'bg-blue-50 dark:bg-blue-950/40',
    },
    {
      title: 'Total Tenants',
      value: stats.totalTenants,
      icon: Users,
      color: 'from-violet-500 to-purple-600',
      textColor: 'text-violet-600 dark:text-violet-400',
      bgColor: 'bg-violet-50 dark:bg-violet-950/40',
    },
    {
      title: 'Occupied Rooms',
      value: stats.occupiedRooms,
      icon: DoorClosed,
      color: 'from-emerald-500 to-teal-600',
      textColor: 'text-emerald-600 dark:text-emerald-400',
      bgColor: 'bg-emerald-50 dark:bg-emerald-950/40',
    },
    {
      title: 'Vacant Rooms',
      value: stats.vacantRooms,
      icon: DoorOpen,
      color: 'from-amber-500 to-orange-600',
      textColor: 'text-amber-600 dark:text-amber-400',
      bgColor: 'bg-amber-50 dark:bg-amber-950/40',
    },
    {
      title: 'Pending Rent',
      value: formatCurrency(stats.pendingRent),
      icon: AlertTriangle,
      color: 'from-rose-500 to-red-600',
      textColor: 'text-rose-600 dark:text-rose-400',
      bgColor: 'bg-rose-50 dark:bg-rose-950/40',
    },
    {
      title: 'This Month Collection',
      value: formatCurrency(stats.thisMonthCollection),
      icon: TrendingUp,
      color: 'from-cyan-500 to-blue-600',
      textColor: 'text-cyan-600 dark:text-cyan-400',
      bgColor: 'bg-cyan-50 dark:bg-cyan-950/40',
    },
  ];

  const filteredPending = (stats.pendingTenants || []).filter((entry: PendingEntry) => {
    const tenantName = entry.tenant?.name?.toLowerCase() || '';
    const roomNo = entry.tenant?.roomNumber?.toLowerCase() || '';
    return tenantName.includes(searchQuery.toLowerCase()) || roomNo.includes(searchQuery.toLowerCase());
  });

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <div>
        <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
          Dashboard Overview
        </h1>
        <p className="mt-1 text-sm text-muted">
          Real-time metrics for properties, rooms, collections, and pending payments.
        </p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Card key={idx} className="relative overflow-hidden">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                    {card.title}
                  </p>
                  <p className="text-xl sm:text-2xl font-black text-ink">
                    {card.value}
                  </p>
                </div>
                <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.bgColor} ${card.textColor}`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Pending Rent Quick Action Card */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-rose-500" />
                Pending Rent & Action Hub
              </CardTitle>
              <CardDescription>
                List of tenants with pending dues. Mark payments as paid instantly.
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              <div className="flex items-center gap-1.5">
                <select
                  value={selectedTemplateId}
                  onChange={(e) => handleSelectTemplate(e.target.value)}
                  className="h-9 rounded-xl border border-line bg-glass-soft px-3 text-xs font-semibold text-ink focus:border-indigo-500 focus:outline-none"
                >
                  {allTemplates.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                </select>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Plus className="h-3.5 w-3.5" />}
                  onClick={() => setIsTemplateModalOpen(true)}
                  className="h-9 text-xs"
                >
                  Template
                </Button>
              </div>
              <div className="w-full sm:w-56">
                <Input
                  placeholder="Search tenant or room..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  leftIcon={<Search className="h-4 w-4" />}
                  className="h-9 text-xs"
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredPending.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line py-8 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
              <p className="mt-2 text-sm font-bold text-ink">
                No Pending Payments Found
              </p>
              <p className="text-xs text-muted">All tenants are up to date on rent payments!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-line uppercase tracking-wider text-muted">
                  <tr>
                    <th className="py-3 px-3">Tenant</th>
                    <th className="py-3 px-3">Property & Room</th>
                    <th className="py-3 px-3">Month</th>
                    <th className="py-3 px-3">Due Amount</th>
                    <th className="py-3 px-3">Due Date</th>
                    <th className="py-3 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredPending.map((entry: PendingEntry) => (
                    <tr key={entry._id} className="transition-colors hover:bg-glass-soft">
                      <td className="py-3 px-3">
                        <p className="font-bold text-ink">{entry.tenant?.name || 'N/A'}</p>
                        <p className="text-[10px] text-muted flex items-center gap-1">
                          <Phone className="h-3 w-3" /> {entry.tenant?.mobileNumber}
                        </p>
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-medium text-muted">
                          {entry.property?.name || 'Property'}
                        </p>
                        <p className="text-[10px] font-semibold text-indigo-600">
                          Room #{entry.tenant?.roomNumber || 'N/A'}
                        </p>
                      </td>
                      <td className="py-3 px-3 font-semibold text-ink">
                        {formatMonth(entry.month)}
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-extrabold text-rose-600 dark:text-rose-400">
                          {formatCurrency(entry.totalAmount - (entry.paidAmount || 0))}
                        </p>
                        <Badge variant={entry.status.toLowerCase() as BadgeProps['variant']} size="sm">
                          {entry.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 text-muted">{formatDate(entry.dueDate)}</td>
                      <td className="py-3 px-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<Bell className="h-3.5 w-3.5 text-indigo-500" />}
                            isLoading={pushReminderMutation.isPending && pushReminderMutation.variables?._id === entry._id}
                            onClick={() => pushReminderMutation.mutate(entry)}
                            className="hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-600 dark:hover:bg-indigo-500/10"
                          >
                            Push
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            leftIcon={<MessageCircle className="h-3.5 w-3.5 text-emerald-500" />}
                            onClick={() => handleWhatsAppReminder(entry)}
                            className="hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-500/10"
                          >
                            Remind
                          </Button>
                          <Button
                            variant="success"
                            size="sm"
                            leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                            onClick={() => setSelectedPendingEntry(entry)}
                          >
                            Mark Paid
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Custom Template Manager Modal */}
      <Modal
        isOpen={isTemplateModalOpen}
        onClose={() => setIsTemplateModalOpen(false)}
        title="Manage Reminder Templates"
        description="Use {name}, {amount}, {month}, and {dueDate} as dynamic placeholders."
      >
        <div className="space-y-4">
          <form onSubmit={handleAddTemplate} className="space-y-3">
            <Input
              label="Template Name"
              placeholder="e.g. Polite Gujarati"
              value={newTplName}
              onChange={(e) => setNewTplName(e.target.value)}
              required
            />
            <Input
              label="Push Notification Title"
              placeholder="e.g. ભાડા રીમાઇન્ડર"
              value={newTplTitle}
              onChange={(e) => setNewTplTitle(e.target.value)}
            />
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
                Message Body
              </label>
              <textarea
                rows={3}
                placeholder="Hi {name}, your rent of {amount} for {month} is pending (Due: {dueDate})."
                value={newTplBody}
                onChange={(e) => setNewTplBody(e.target.value)}
                required
                className="w-full rounded-xl border border-line bg-glass-soft px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" type="button" onClick={() => setIsTemplateModalOpen(false)}>
                Close
              </Button>
              <Button variant="primary" type="submit">
                Save Template
              </Button>
            </div>
          </form>

          {customTemplates.length > 0 && (
            <div className="border-t border-line pt-3 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                Your Custom Templates
              </p>
              {customTemplates.map((t) => (
                <div
                  key={t.id}
                  className="flex items-start justify-between gap-2 rounded-xl border border-line bg-glass-soft p-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-ink">{t.name}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{t.body}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteTemplate(t.id)}
                    className="rounded-lg p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                    aria-label="Delete template"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* Quick Mark as Paid Modal */}
      <Modal
        isOpen={!!selectedPendingEntry}
        onClose={() => setSelectedPendingEntry(null)}
        title="Confirm Rent Payment"
        description="Mark rent as paid and auto-generate receipt for tenant."
      >
        {selectedPendingEntry && (
          <div className="space-y-4">
            <div className="rounded-xl bg-glass-soft p-4 border border-line space-y-1">
              <p className="text-xs text-muted">Tenant: <span className="font-bold text-ink">{selectedPendingEntry.tenant?.name}</span></p>
              <p className="text-xs text-muted">Room: <span className="font-semibold text-indigo-600">#{selectedPendingEntry.tenant?.roomNumber}</span></p>
              <p className="text-xs text-muted">Month: <span className="font-semibold text-ink">{formatMonth(selectedPendingEntry.month)}</span></p>
              <p className="text-lg font-black text-emerald-600 dark:text-emerald-400 mt-2">
                Total Dues: {formatCurrency(selectedPendingEntry.totalAmount - (selectedPendingEntry.paidAmount || 0))}
              </p>
            </div>

            <Select
              label="Select Payment Method"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value as 'UPI' | 'Bank Transfer' | 'Cash' | 'Cheque' | 'Card')}
              options={[
                { label: 'UPI (GPay / PhonePe / Paytm)', value: 'UPI' },
                { label: 'Bank Transfer (NEFT / IMPS)', value: 'Bank Transfer' },
                { label: 'Cash', value: 'Cash' },
                { label: 'Cheque', value: 'Cheque' },
                { label: 'Card', value: 'Card' },
              ]}
            />

            <div className="flex justify-end gap-3 pt-3">
              <Button variant="secondary" onClick={() => setSelectedPendingEntry(null)}>
                Cancel
              </Button>
              <Button
                variant="success"
                isLoading={markAsPaidMutation.isPending}
                onClick={() =>
                  markAsPaidMutation.mutate({
                    id: selectedPendingEntry._id,
                    method: paymentMethod,
                  })
                }
              >
                Confirm Payment & Generate Receipt
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
