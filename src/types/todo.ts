export interface Category {
  id: string;
  name: string;
  color: string;
  isCustom?: boolean;
}

export interface Todo {
  id: string;
  text: string;
  completed: boolean;
  categoryId: string;
  createdAt: number;
  updatedAt: number;
}

export type FilterType = 'all' | 'active' | 'completed';

export type CategoryFilter = 'all' | string;

export type Theme = 'light' | 'dark';

export interface ValidationResult {
  valid: boolean;
  trimmed: string;
  error: string | null;
}

export interface StorageSaveResult {
  ok: boolean;
  error?: string;
}
