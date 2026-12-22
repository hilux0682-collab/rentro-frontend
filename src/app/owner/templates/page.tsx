'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { toast } from 'sonner';
import {
  MessageSquareText,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
} from 'lucide-react';
import {
  DEFAULT_TEMPLATES,
  type ReminderTemplate,
  loadCustomTemplates,
  saveCustomTemplates,
  getSelectedTemplateId,
  setSelectedTemplateId,
} from '@/lib/templates';

export default function OwnerTemplatesPage() {
  const [customTemplates, setCustomTemplates] = useState<ReminderTemplate[]>([]);
  const [activeId, setActiveId] = useState<string>(DEFAULT_TEMPLATES[0].id);

  // Create / Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<ReminderTemplate | null>(null);
  const [deletingTemplate, setDeletingTemplate] = useState<ReminderTemplate | null>(null);
  const [name, setName] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  useEffect(() => {
    setCustomTemplates(loadCustomTemplates());
    setActiveId(getSelectedTemplateId());
  }, []);

  const allTemplates = [...DEFAULT_TEMPLATES, ...customTemplates];

  const handleSetActive = (id: string) => {
    setActiveId(id);
    setSelectedTemplateId(id);
    toast.success('Active reminder template updated!');
  };

  const openCreateModal = () => {
    setEditingTemplate(null);
    setName('');
    setTitle('');
    setBody('');
    setIsModalOpen(true);
  };

  const openEditModal = (tpl: ReminderTemplate) => {
    setEditingTemplate(tpl);
    setName(tpl.name);
    setTitle(tpl.title);
    setBody(tpl.body);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !body.trim()) {
      toast.error('Please enter template name and message body.');
      return;
    }

    if (editingTemplate) {
      const next = customTemplates.map((t) =>
        t.id === editingTemplate.id
          ? { ...t, name: name.trim(), title: title.trim() || 'Rentro Reminder', body: body.trim() }
          : t
      );
      setCustomTemplates(next);
      saveCustomTemplates(next);
      toast.success('Template updated successfully.');
    } else {
      const created: ReminderTemplate = {
        id: `custom-${Date.now()}`,
        name: name.trim(),
        title: title.trim() || 'Rentro Reminder',
        body: body.trim(),
      };
      const next = [...customTemplates, created];
      setCustomTemplates(next);
      saveCustomTemplates(next);
      setActiveId(created.id);
      setSelectedTemplateId(created.id);
      toast.success('Template created & set as active!');
    }

    setIsModalOpen(false);
  };

  const handleDelete = () => {
    if (!deletingTemplate) return;
    const next = customTemplates.filter((t) => t.id !== deletingTemplate.id);
    setCustomTemplates(next);
    saveCustomTemplates(next);
    if (activeId === deletingTemplate.id) {
      setActiveId(DEFAULT_TEMPLATES[0].id);
      setSelectedTemplateId(DEFAULT_TEMPLATES[0].id);
    }
    setDeletingTemplate(null);
    toast.success('Template deleted.');
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-ink sm:text-3xl">
            Notification Templates
          </h1>
          <p className="mt-1 text-sm text-muted">
            Create, edit, and choose the active message template used for Push & WhatsApp reminders.
          </p>
        </div>
        <Button variant="primary" leftIcon={<Plus className="h-4 w-4" />} onClick={openCreateModal}>
          New Template
        </Button>
      </div>

      {/* Placeholders Helper */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <MessageSquareText className="h-4 w-4 text-indigo-500" />
          <span className="font-semibold text-muted">Available placeholders:</span>
          {['{name}', '{amount}', '{month}', '{dueDate}'].map((ph) => (
            <code
              key={ph}
              className="rounded-lg border border-line bg-glass-soft px-2 py-0.5 font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-400"
            >
              {ph}
            </code>
          ))}
        </div>
      </Card>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {allTemplates.map((tpl) => {
          const isActive = tpl.id === activeId;
          return (
            <Card
              key={tpl.id}
              className={`flex flex-col justify-between gap-4 transition-colors ${
                isActive ? 'ring-2 ring-indigo-500' : ''
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-black text-ink">{tpl.name}</h3>
                    <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400">
                      Title: {tpl.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isActive && (
                      <Badge variant="paid" size="sm">
                        Active
                      </Badge>
                    )}
                    {tpl.isDefault ? (
                      <Badge variant="default" size="sm">
                        Preset
                      </Badge>
                    ) : null}
                  </div>
                </div>
                <p className="rounded-xl border border-line bg-glass-soft p-3 text-xs leading-relaxed text-muted">
                  {tpl.body}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
                <Button
                  variant={isActive ? 'success' : 'outline'}
                  size="sm"
                  leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                  disabled={isActive}
                  onClick={() => handleSetActive(tpl.id)}
                >
                  {isActive ? 'Selected' : 'Set Active'}
                </Button>

                {!tpl.isDefault && (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(tpl)}
                      aria-label="Edit template"
                      className="rounded-lg p-1.5 text-muted hover:bg-glass-soft hover:text-indigo-600"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingTemplate(tpl)}
                      aria-label="Delete template"
                      className="rounded-lg p-1.5 text-muted hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTemplate ? 'Edit Reminder Template' : 'Create New Template'}
        description="Use {name}, {amount}, {month}, and {dueDate} as dynamic placeholders."
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Template Name"
            placeholder="e.g. Polite Gujarati"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
          <Input
            label="Push Notification Title"
            placeholder="e.g. ભાડા રીમાઇન્ડર"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-muted">
              Message Body
            </label>
            <textarea
              rows={4}
              placeholder="Hi {name}, your rent of {amount} for {month} is pending (Due: {dueDate})."
              value={body}
              onChange={(e) => setBody(e.target.value)}
              required
              className="w-full rounded-xl border border-line bg-glass-soft px-3.5 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" type="button" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              {editingTemplate ? 'Update Template' : 'Save Template'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deletingTemplate}
        onClose={() => setDeletingTemplate(null)}
        title="Delete Template"
        description="This custom reminder template will be permanently removed."
      >
        {deletingTemplate && (
          <div className="space-y-4">
            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-xs dark:border-rose-900/60 dark:bg-rose-950/30">
              <p className="font-bold text-ink">{deletingTemplate.name}</p>
              <p className="mt-1 text-muted">{deletingTemplate.body}</p>
            </div>
            <div className="flex justify-end gap-3">
              <Button variant="secondary" onClick={() => setDeletingTemplate(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={handleDelete}>
                Delete Template
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
