import type { Category } from '../types/todo';

export const DEFAULT_CATEGORY_ID = 'personal';

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'work', name: 'Работа', color: '#6366f1' },
  { id: 'hobby', name: 'Хобби', color: '#ec4899' },
  { id: 'health', name: 'Здоровье', color: '#10b981' },
  { id: 'personal', name: 'Личное', color: '#0ea5e9' },
  { id: 'family', name: 'Семья', color: '#f59e0b' },
  { id: 'home', name: 'Дом', color: '#8b5cf6' },
  { id: 'car', name: 'Машина', color: '#64748b' },
];

export const CUSTOM_CATEGORY_COLORS = [
  '#14b8a6',
  '#f97316',
  '#84cc16',
  '#a855f7',
  '#ef4444',
  '#06b6d4',
];
