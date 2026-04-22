import Dexie, { type Table } from 'dexie';

export interface SectionColumn {
  id: string;
  label: string;
  type: 'text' | 'number' | 'email' | 'phone' | 'date' | 'rating' | 'select' | 'tags' | 'currency' | 'progress';
  required: boolean;
  showInPreview: boolean;
}

export interface Section {
  id?: number;
  name: string;
  emoji: string;
  color: string;
  description: string;
  columns: SectionColumn[];
  primaryFieldId: string;
  createdAt: number;
  updatedAt: number;
}

export interface Entry {
  id?: number;
  sectionId: string;
  data: Record<string, any>;
  highlight?: {
    type: 'star' | 'hot' | 'vip' | 'urgent' | 'priority';
    note?: string;
    expiry?: number;
  };
  reminder?: {
    time: number;
    completed: boolean;
    recurring?: 'daily' | 'weekly' | 'monthly' | 'none';
  };
  tags: string[];
  createdAt: number;
  updatedAt: number;
  eventDate?: number;
}

export interface NexusDB extends Dexie {
  sections: Table<Section>;
  entries: Table<Entry>;
}

export const db = new Dexie('NexusDatabase') as NexusDB;

db.version(1).stores({
  sections: '++id, name, createdAt',
  entries: '++id, sectionId, createdAt, eventDate, *tags',
});

export const getInitialSections = (): Section[] => [
  {
    name: 'Sales Leads',
    emoji: '💼',
    color: '#00F5FF',
    description: 'Fresh potential customers and follow-ups',
    columns: [
      { id: 'name', label: 'Contact Name', type: 'text', required: true, showInPreview: true },
      { id: 'phone', label: 'Phone', type: 'phone', required: false, showInPreview: true },
      { id: 'stage', label: 'Pipeline Stage', type: 'select', required: true, showInPreview: true },
      { id: 'value', label: 'Potential Value', type: 'currency', required: false, showInPreview: true },
    ],
    primaryFieldId: 'name',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  },
  {
    name: 'Field Expenses',
    emoji: '💸',
    color: '#FF4F6B',
    description: 'Track your daily travel and meeting costs',
    columns: [
      { id: 'item', label: 'Item/Service', type: 'text', required: true, showInPreview: true },
      { id: 'amount', label: 'Amount', type: 'currency', required: true, showInPreview: true },
      { id: 'date', label: 'Date', type: 'date', required: true, showInPreview: true },
    ],
    primaryFieldId: 'item',
    createdAt: Date.now(),
    updatedAt: Date.now(),
  }
];
