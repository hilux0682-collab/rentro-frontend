export interface ReminderTemplate {
  id: string;
  name: string;
  title: string;
  body: string;
  isDefault?: boolean;
}

export const DEFAULT_TEMPLATES: ReminderTemplate[] = [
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

const CUSTOM_KEY = 'rentro_custom_templates';
const SELECTED_KEY = 'rentro_selected_template_id';

export function loadCustomTemplates(): ReminderTemplate[] {
  if (typeof window === 'undefined') return [];
  try {
    const saved = localStorage.getItem(CUSTOM_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function saveCustomTemplates(templates: ReminderTemplate[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(templates));
  } catch {
    // ignore storage errors
  }
}

export function getSelectedTemplateId(): string {
  if (typeof window === 'undefined') return DEFAULT_TEMPLATES[0].id;
  try {
    return localStorage.getItem(SELECTED_KEY) || DEFAULT_TEMPLATES[0].id;
  } catch {
    return DEFAULT_TEMPLATES[0].id;
  }
}

export function setSelectedTemplateId(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(SELECTED_KEY, id);
  } catch {
    // ignore storage errors
  }
}

export function getActiveTemplate(): ReminderTemplate {
  const custom = loadCustomTemplates();
  const all = [...DEFAULT_TEMPLATES, ...custom];
  const selectedId = getSelectedTemplateId();
  return all.find((t) => t.id === selectedId) || DEFAULT_TEMPLATES[0];
}

export function fillTemplate(
  text: string,
  vars: { name: string; amount: string; month: string; dueDate: string }
): string {
  return text
    .replaceAll('{name}', vars.name)
    .replaceAll('{amount}', vars.amount)
    .replaceAll('{month}', vars.month)
    .replaceAll('{dueDate}', vars.dueDate);
}
